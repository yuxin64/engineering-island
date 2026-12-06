'use strict';

class EngineeringIslandView {
  constructor(element, { onFrame, onSelect, onUnavailable }) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!context) throw new Error('WebGL 2 unavailable');

    this.element = element;
    this.onFrame = onFrame;
    this.onSelect = onSelect;
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, context });
    this.renderer.setClearColor(0x101e2e, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    this.scene = new THREE.Scene();
    this.model = buildIsland(THREE);
    this.scene.add(this.model.scene);
    this.scene.add(new THREE.HemisphereLight(0xecf4ff, 0x909282, 2.0));
    const key = new THREE.DirectionalLight(0xffedce, 2.0);
    key.position.set(-12, 22, 10);
    key.castShadow = true;
    const shadowSize = element.clientWidth < 550 ? 768 : 1536;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    Object.assign(key.shadow.camera, { left: -18, right: 18, top: 17, bottom: -17, near: 4, far: 48 });
    key.shadow.normalBias = .025;
    key.shadow.bias = -.0003;
    this.scene.add(key);

    this.camera = new THREE.OrthographicCamera(-20, 20, 10, -10, .1, 90);
    this.center = new THREE.Vector3();
    this.raycaster = new THREE.Raycaster();
    this.pointers = new Map();
    this.events = new AbortController();
    this.frame = 0;
    this.width = 0;
    this.height = 0;
    this.needsView = false;
    this.inView = true;
    this.motionPlaying = false;
    this.motionElapsed = 0;
    this.motionTick = null;

    canvas.className = 'island-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    element.prepend(canvas);
    element.classList.add('is-3d');
    element.tabIndex = 0;
    element.setAttribute('role', 'group');
    element.setAttribute('aria-label', '3D 工程島地圖。方向鍵旋轉，加號與減號縮放，Home 回到全景。');

    const listen = (name, handler, options) => {
      element.addEventListener(name, handler.bind(this), { ...options, signal: this.events.signal });
    };
    listen('pointerdown', this.pointerDown);
    listen('pointermove', this.pointerMove);
    listen('pointerup', this.pointerUp);
    listen('pointercancel', this.pointerCancel);
    listen('lostpointercapture', this.pointerCancel);
    listen('keydown', this.keyDown);
    listen('contextmenu', event => event.preventDefault());
    listen('wheel', this.wheel, { passive: false });
    canvas.addEventListener('webglcontextlost', onUnavailable, { once: true, signal: this.events.signal });
    this.observer = new ResizeObserver(() => this.requestFrame());
    this.observer.observe(element);
    this.visibilityObserver = new IntersectionObserver(([entry]) => {
      this.inView = entry.isIntersecting;
      this.updateVisibleFrame();
    });
    this.visibilityObserver.observe(element);
    document.addEventListener('visibilitychange', () => this.updateVisibleFrame(), { signal: this.events.signal });
    this.reset();
  }

  requestFrame() {
    this.needsView = true;
    this.scheduleFrame();
  }

  scheduleFrame() {
    if (!this.frame && this.inView && !document.hidden) this.frame = requestAnimationFrame(time => this.draw(time));
  }

  updateVisibleFrame() {
    if (this.inView && !document.hidden) {
      this.requestFrame();
      return;
    }
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.motionTick = null;
  }

  playMotion(playing) {
    this.motionPlaying = playing;
    this.motionTick = null;
    if (playing) this.scheduleFrame();
  }

  advanceMotion(time) {
    if (!this.motionPlaying) return false;
    if (this.motionTick === null) this.motionTick = time;
    const interval = time - this.motionTick;
    if (interval < 32) return false;
    this.motionTick = time;
    this.motionElapsed += Math.min(interval, 100) / 1000;
    this.model.animateSite(this.motionElapsed);
    return true;
  }

  draw(time) {
    this.frame = 0;
    const viewChanged = this.needsView;
    const actorsMoved = this.advanceMotion(time);
    if (viewChanged || actorsMoved) {
      const width = this.element.clientWidth;
      const height = this.element.clientHeight;
      if (width && height) {
        this.needsView = false;
        if (viewChanged) this.updateCamera(width, height);
        this.renderer.render(this.scene, this.camera);
        if (viewChanged) this.updateProjection(width, height);
      }
    }
    if (this.motionPlaying) this.scheduleFrame();
  }

  updateCamera(width, height) {
    if (width !== this.width || height !== this.height) {
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      this.renderer.setSize(width, height, false);
      this.width = width;
      this.height = height;
    }

    const aspect = width / height;
    const span = Math.max(17.85, 30.8 / aspect);
    const horizontal = span * aspect / 2;
    Object.assign(this.camera, { left: -horizontal, right: horizontal, top: span / 2, bottom: -span / 2, zoom: this.zoom });
    this.camera.updateProjectionMatrix();
    const reach = Math.cos(this.elevation) * 42;
    this.camera.position.set(
      this.center.x + Math.sin(this.yaw) * reach,
      this.center.y + Math.sin(this.elevation) * 42,
      this.center.z + Math.cos(this.yaw) * reach,
    );
    this.camera.lookAt(this.center);
  }

  updateProjection(width, height) {
    const projected = new Map();
    for (const [id, point] of this.model.anchors) {
      const vector = point.clone().project(this.camera);
      projected.set(id, { x: (vector.x + 1) * width / 2, y: (1 - vector.y) * height / 2 });
    }
    this.onFrame({ projected, width, height, zoom: this.zoom, isOverhead: this.elevation > 1.48, yaw: this.yaw });
  }

  highlight(selection, phase) {
    for (const [id, ring] of this.model.highlights) {
      ring.visible = id === selection || Boolean(phase?.includes(id));
      ring.material.opacity = id === selection ? .92 : .56;
    }
    this.requestFrame();
  }

  rotate(amount, tilt = 0) {
    this.yaw = (this.yaw + amount) % (Math.PI * 2);
    this.elevation = Math.max(.24, Math.min(1.553, this.elevation + tilt));
    this.requestFrame();
  }

  magnify(value) {
    this.zoom = Math.max(.85, Math.min(2.4, value));
    this.requestFrame();
  }

  overhead() {
    this.elevation = this.elevation > 1.48 ? .69 : 1.553;
    this.requestFrame();
  }

  reset() {
    this.yaw = .38;
    this.elevation = .69;
    this.zoom = 1;
    this.center.set(-1.83, .55, .08);
    this.requestFrame();
  }

  pan(dx, dy) {
    if (!this.height) return;
    const span = this.camera.top - this.camera.bottom;
    const scale = span / (this.height * this.zoom);
    const forward = dy * scale / Math.sin(this.elevation);
    this.center.x = THREE.MathUtils.clamp(this.center.x - dx * scale * Math.cos(this.yaw) - forward * Math.sin(this.yaw), -15, 12);
    this.center.z = THREE.MathUtils.clamp(this.center.z + dx * scale * Math.sin(this.yaw) - forward * Math.cos(this.yaw), -10, 10);
    this.requestFrame();
  }

  pointerDown(event) {
    if (event.target.closest('button') || (event.pointerType === 'mouse' && event.button > 2)) return;
    const { clientX: x, clientY: y, pointerId } = event;
    this.pointers.set(pointerId, { x, y, startX: x, startY: y, moved: false, pan: event.shiftKey || event.button !== 0 });
    if (this.pointers.size > 1) {
      for (const pointer of this.pointers.values()) pointer.moved = true;
    }
    this.element.setPointerCapture(pointerId);
    this.element.classList.add('is-dragging');
  }

  pointerMove(event) {
    const pointer = this.pointers.get(event.pointerId);
    if (!pointer) return;
    const { clientX: x, clientY: y } = event;
    if (!pointer.moved && Math.hypot(x - pointer.startX, y - pointer.startY) < 5) return;
    const dx = x - pointer.x;
    const dy = y - pointer.y;
    const other = Array.from(this.pointers.values()).find(candidate => candidate !== pointer);
    if (other) {
      const before = Math.hypot(pointer.x - other.x, pointer.y - other.y);
      const after = Math.hypot(x - other.x, y - other.y);
      if (before > 15) this.magnify(this.zoom * after / before);
      this.pan(dx / 2, dy / 2);
    } else if (pointer.pan || event.shiftKey) {
      this.pan(dx, dy);
    } else {
      this.rotate(-dx * .0085, dy * .006);
    }
    Object.assign(pointer, { x, y, moved: true });
  }

  pointerUp(event) {
    const pointer = this.pointers.get(event.pointerId);
    this.pointerCancel(event);
    if (!pointer || pointer.moved || event.button !== 0) return;
    this.pick(event.clientX, event.clientY);
  }

  pointerCancel(event) {
    this.pointers.delete(event.pointerId);
    if (!this.pointers.size) this.element.classList.remove('is-dragging');
  }

  pick(clientX, clientY) {
    const bounds = this.element.getBoundingClientRect();
    const point = new THREE.Vector2((clientX - bounds.left) / bounds.width * 2 - 1, 1 - (clientY - bounds.top) / bounds.height * 2);
    this.raycaster.setFromCamera(point, this.camera);
    const hit = new THREE.Vector3();
    let closest = Infinity;
    let selected = null;
    for (const [id, box] of this.model.hitBoxes) {
      if (!this.raycaster.ray.intersectBox(box, hit)) continue;
      const distance = this.raycaster.ray.origin.distanceToSquared(hit);
      if (distance < closest) {
        closest = distance;
        selected = id;
      }
    }
    if (selected) this.onSelect(selected);
  }

  wheel(event) {
    if (event.ctrlKey) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? this.height : 1;
    this.magnify(this.zoom * Math.exp(-event.deltaY * unit * .0014));
  }

  keyDown(event) {
    if (event.target !== this.element) return;
    const actions = {
      ArrowLeft: () => this.rotate(-.16), ArrowRight: () => this.rotate(.16),
      ArrowUp: () => this.rotate(0, .14), ArrowDown: () => this.rotate(0, -.14),
      '+': () => this.magnify(this.zoom * 1.18), '=': () => this.magnify(this.zoom * 1.18),
      '-': () => this.magnify(this.zoom / 1.18), Home: () => this.reset(),
    };
    const handler = Object.hasOwn(actions, event.key) && actions[event.key];
    if (handler) { event.preventDefault(); handler(); }
  }

  destroy() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.visibilityObserver.disconnect();
    this.events.abort();
    const geometries = new Set();
    const materials = new Set();
    this.scene.traverse(item => {
      if (item.geometry) geometries.add(item.geometry);
      if (item.material) materials.add(item.material);
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    this.renderer.dispose();
    this.canvas.remove();
    this.element.classList.remove('is-3d', 'is-dragging');
    this.element.removeAttribute('tabindex');
    this.element.removeAttribute('role');
    this.element.removeAttribute('aria-label');
  }
}
