'use strict';

function buildIsland(THREE) {
  const scene = new THREE.Group();
  const land = new THREE.Group();
  const accents = new THREE.Group();
  scene.add(land, accents);

  const palette = {
    concrete: 0xbcbcb0, cream: 0xede2c8, metal: 0x98adba, steel: 0x41758d, glass: 0x345269,
    asphalt: 0x424d57, roadPaint: 0xf4e6bf, dark: 0x263744, orange: 0xef8e39, yellow: 0xf8c055,
    soil: 0x9a7954, lawn: 0x819371, trail: 0xc7b692, pipe: 0x40939f, water: 0x67c4c8,
    rock: 0x657481,
  };
  const cube = new THREE.BoxGeometry();
  const round = new THREE.CylinderGeometry(1, 1, 1, 24);
  const taper = new THREE.CylinderGeometry(.07, 1, 1, 12);
  const ball = new THREE.IcosahedronGeometry(1, 1);
  const up = new THREE.Vector3(0, 1, 0);
  const materials = new Map();

  function material(color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({ color }));
    return materials.get(color);
  }

  function solid(group, geometry, color, x, y, z, width = 1, height = 1, depth = 1) {
    const item = new THREE.Mesh(geometry, material(color));
    item.position.set(x, y, z);
    item.scale.set(width, height, depth);
    item.castShadow = true;
    item.receiveShadow = true;
    group.add(item);
    return item;
  }

  function box(group, x, z, width, depth, height, color, bottom = 0) {
    return solid(group, cube, color, x, bottom + height / 2, z, width, height, depth);
  }

  function cylinder(group, x, z, radius, height, color, bottom = 0) {
    return solid(group, round, color, x, bottom + height / 2, z, radius, height, radius);
  }

  function bar(group, from, to, width, color, geometry = cube) {
    const start = new THREE.Vector3(...from);
    const direction = new THREE.Vector3(...to).sub(start);
    const middle = start.addScaledVector(direction, .5);
    const item = solid(group, geometry, color, middle.x, middle.y, middle.z, width, direction.length(), width);
    item.quaternion.setFromUnitVectors(up, direction.normalize());
    return item;
  }

  function groupAt(parent, x, z, y = 0) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  function surface(group, outline, height, color, holes = []) {
    const contours = [outline, ...holes].map(path => path.map(([x, z]) => new THREE.Vector2(x, -z)));
    const shape = new THREE.Shape(contours[0]);
    shape.holes = contours.slice(1).map(contour => new THREE.Path(contour));
    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateX(-Math.PI / 2);
    const item = solid(group, geometry, color, 0, height, 0);
    item.castShadow = false;
    return item;
  }

  function rim(group, top, bottom, upper, lower, colors) {
    const vertices = [];
    const tones = [];
    for (let i = 0; i < top.length; i++) {
      const next = (i + 1) % top.length;
      const a = [top[i][0], upper, top[i][1]];
      const b = [top[next][0], upper, top[next][1]];
      const c = [bottom[i][0], lower, bottom[i][1]];
      const d = [bottom[next][0], lower, bottom[next][1]];
      vertices.push(...a, ...b, ...c, ...b, ...d, ...c);
      const color = new THREE.Color(colors[i % colors.length]);
      for (let j = 0; j < 6; j++) tones.push(color.r, color.g, color.b);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3));
    geometry.computeVertexNormals();
    const band = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    band.receiveShadow = true;
    group.add(band);
  }

  function waterLine(outline, level, color, opacity) {
    const vertices = outline.flatMap(([x, z]) => [x, level, z]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    scene.add(new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity })));
  }

  const edge = [
    [-10.2, -5.2], [-7.7, -6.9], [-3.6, -7.8], [.2, -7.35], [4.1, -7.6], [8.4, -6.5],
    [10.3, -4.4], [10.8, -1.9], [10.9, 1.2], [10.4, 4.2], [8.5, 6.25], [6.2, 7.3],
    [2.2, 7.55], [-1.4, 7.15], [-5.6, 7.25], [-8.5, 5.8], [-10.5, 4.25], [-11.05, 1.4], [-11.35, -1.9],
  ];
  const stationLocations = {
    survey: [-7, -4.4, 1.35, 2.35, 1.65],
    design: [-6.9, -.55, 2.8, 2.5, 1.65],
    foundation: [6.76, -3.60, 1.10, 2.60, 1.85],
    structure: [-.5, -4.45, 4.35, 2.55, 2.1],
    utility: [6.65, .05, 1.9, 2.5, 1.3],
    bridge: [-11.9, 2.25, 2.4, 2.85, .95],
    safety: [-1.15, 4.9, 1.15, 2.5, 1.65],
    maintenance: [6.6, 4.88, 1.9, 2.6, 1.75],
  };
  const [pitX, pitZ] = stationLocations.foundation;
  const pit = [[-2.48, -1.72], [2.48, -1.72], [2.48, 1.72], [-2.48, 1.72]].map(([x, z]) => [x + pitX, z + pitZ]);
  const expand = (points, scale, center = [0, 0]) => points.map(([x, z]) => [center[0] + (x - center[0]) * scale, center[1] + (z - center[1]) * scale]);
  const shelves = [edge, expand(edge, 1.015), expand(edge, 1.052), expand(edge, 1.027), expand(edge, 1.078)];
  rim(land, shelves[0], shelves[1], 0, -.5, [0x899489, 0x79867b, 0x8b9885]);
  rim(land, shelves[1], shelves[2], -.5, -1.25, [0xa99a7e, 0x988c77, 0x8e806a]);
  rim(land, shelves[2], shelves[3], -1.25, -1.4, [0x596873, 0x596472, 0x6c7985]);
  rim(land, shelves[3], shelves[4], -1.4, -2.65, [0x566775, 0x647681, 0x52616b, 0x75838a]);
  surface(land, edge, 0, 0xa9ae91, [pit]);

  const outcrop = [[-15.4, 1.5], [-14.45, .85], [-13.75, 1.35], [-13.52, 2.75], [-13.9, 3.45], [-15.1, 3.65], [-15.7, 2.9]];
  rim(land, outcrop, expand(outcrop, 1.16, [-14.7, 2.2]), -.05, -2.55, [0x526774, 0x6c7e86, 0x788382]);
  surface(land, outcrop, -.05, 0xa2a68a);

  waterLine(expand(edge, 1.11), -2.4, 0x8be2d3, .6);
  waterLine(expand(edge, 1.2), -2.42, 0x569caa, .39);
  waterLine(expand(edge, 1.31), -2.44, 0x569caa, .23);
  waterLine(expand(outcrop, 1.26, [-14.7, 2.2]), -2.41, 0x8be2d3, .4);
  const wash = surface(land, expand(edge, 1.31), -2.48, 0x32728c);
  wash.material = new THREE.MeshBasicMaterial({ color: 0x358eab, transparent: true, opacity: .2 });
  wash.receiveShadow = false;

  function noise(index) {
    const value = Math.sin(index * 778.347 + 132.31) * 23541.371;
    return value - Math.floor(value);
  }

  const ripple = [];
  for (let i = 0; i < 96; i++) {
    const angle = noise(i * 3) * Math.PI * 2;
    const radius = 1.01 + noise(i * 3 + 1) * .62;
    const x = Math.cos(angle) * 12.8 * radius;
    const z = Math.sin(angle) * 8.9 * radius;
    const width = .15 + noise(i * 3 + 2) * .94;
    ripple.push(x, -2.42, z, x + width, -2.42, z + width * .12);
  }
  const rippleGeometry = new THREE.BufferGeometry();
  rippleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(ripple, 3));
  scene.add(new THREE.LineSegments(rippleGeometry, new THREE.LineBasicMaterial({ color: 0x76c6d3, transparent: true, opacity: .29 })));

  for (let i = 0; i < edge.length; i++) {
    const a = shelves[4][i];
    const b = shelves[4][(i + 1) % edge.length];
    for (let j = 0; j < 6; j++) {
      const t = (j + .2 + noise(i * 10 + j) * .55) / 6;
      const x = (a[0] + (b[0] - a[0]) * t) * 1.016;
      const z = (a[1] + (b[1] - a[1]) * t) * 1.016;
      const size = .16 + noise(i * 12 + j + 200) * .27;
      solid(land, ball, j % 2 ? 0x84928f : palette.rock, x, -2.35 + size / 2, z, size * 1.35, size, size * 1.05).rotation.y = i + j;
    }
  }

  function tree(group, x, z, scale = 1, version = 0) {
    const height = (.57 + noise(version) * .3) * scale;
    cylinder(group, x, z, .055 * scale, height, 0x806044);
    const colors = [0x668853, 0x849c63, 0x4b795f];
    solid(group, ball, colors[version % 3], x, height + .18 * scale, z, .43 * scale, .55 * scale, .38 * scale).rotation.y = version;
    solid(group, ball, colors[(version + 1) % 3], x + .24 * scale, height, z - .13 * scale, .28 * scale, .37 * scale, .30 * scale);
  }

  function cones(group, x, z, count, step, bottom = 0) {
    for (let i = 0; i < count; i++) {
      const position = x + i * step;
      box(group, position, z, .19, .19, .04, palette.dark, bottom);
      solid(group, taper, palette.orange, position, bottom + .16, z, .082, .24, .082);
      cylinder(group, position, z, .054, .037, palette.cream, bottom + .125);
    }
  }

  function road(group, x, z, length, width, turns = false, centerLine = true) {
    const strip = groupAt(group, x, z, .025);
    if (turns) strip.rotation.y = Math.PI / 2;
    box(strip, 0, 0, length, width + .32, .046, palette.concrete);
    box(strip, 0, 0, length, width, .06, palette.asphalt);
    for (const side of [-1, 1]) box(strip, 0, side * (width / 2 - .095), length, .029, .012, palette.roadPaint, .059);
    if (centerLine) {
      for (let at = -length / 2 + .35; at < length / 2 - .24; at += .65) box(strip, at, 0, .32, .036, .012, palette.roadPaint, .059);
    }
  }

  const haulRoute = { west: -8.55, east: 7.55, z: 2.25, shoulder: .33, height: .085 };
  for (const x of [haulRoute.west - .46, haulRoute.east + .46]) {
    box(land, x, haulRoute.z, 2.05, 1.93, .07, palette.concrete);
    box(land, x, haulRoute.z, 1.94, 1.81, .08, palette.asphalt);
  }
  road(land, -.6, haulRoute.z, 19.7, 1.42);
  road(land, -3.51, -2.2, 7.3, 1.08, true);
  road(land, 3.56, -2.3, 7.5, 1.08, true);
  box(land, -3.51, 2.25, 1.08, 1.44, .062, palette.asphalt, .03);
  box(land, 3.56, 2.25, 1.08, 1.44, .062, palette.asphalt, .03);
  for (let stripe = 0; stripe < 7; stripe++) box(land, 3.05 + stripe * .16, 1.64, .08, .36, .012, palette.roadPaint, .102);
  const roadside = [[-9.9,-3.5],[-9,-5.8],[-6,-6.45],[-4.5,-6.65],[-2.9,-6.4],[2.9,-6.55],[4.6,-6.25],[8.9,-5.65],[10.05,-1.9],[10.05,.2],[9.9,1.3],[9.56,3.83],[8.62,6.32],[4.42,6.72],[2.8,6.70],[1.45,4.03],[-3.35,6.43],[-4.66,4.38],[-6.55,5.5],[-7.93,4.27],[-9.32,3.55],[-9.64,-1.3]];
  roadside.forEach(([x, z], i) => tree(land, x, z, .64 + noise(i) * .39, i));
  for (const x of [-8.4, -5.1, -1.9, 1.5, 5.1, 8.7]) {
    cylinder(land, x, 1.44, .025, .85, palette.metal);
    box(land, x, 1.56, .09, .28, .05, palette.dark, .82);
  }

  const staging = groupAt(land, .04, -.41);
  box(staging, 0, 0, 4.68, 2.62, .055, 0xb4ad97);
  for (const z of [-1.20, 1.20]) box(staging, 0, z, 4.48, .031, .01, 0xe2cfac, .055);
  for (const x of [-2.21, 2.21]) box(staging, x, 0, .031, 2.40, .01, 0xe2cfac, .055);
  for (const x of [-1.35, -.64]) {
    box(staging, x, -.38, .52, 1.33, .11, 0x997756, .055);
    for (let i = 0; i < 4; i++) box(staging, x - .18 + i * .12, -.38, .075, 1.41, .094, palette.steel, .165);
  }
  box(staging, 1.10, -.55, 1.65, .78, .66, 0xa76c43, .055);
  for (let i = 0; i < 11; i++) box(staging, .357 + i * .149, -.155, .038, .027, .57, 0xc68654, .092);
  box(staging, 1.71, .58, .47, .39, .27, palette.cream, .055);
  box(staging, 1.04, .58, .52, .32, .19, palette.concrete, .055);
  cones(staging, -1.77, .91, 6, .61, .055);

  const stationGroups = Object.fromEntries(Object.entries(stationLocations).map(([id, [x, z]]) => [id, groupAt(land, x, z)]));

  function surveyLot(group) {
    box(group, -.04, 0, 5.35, 3.28, .085, palette.lawn);
    for (let step = -2; step <= 2; step++) {
      box(group, step * .82, .3, .025, 2.13, .008, 0xb5bc89, .087);
      for (const z of [-.9, 1.28]) {
        cylinder(group, step * .87, z, .032, .43, palette.cream, .085);
        cylinder(group, step * .87, z, .037, .08, palette.orange, .35);
      }
    }
    for (const [x, z, color] of [[-.59, .51, palette.yellow], [1.47, .23, palette.metal]]) {
      for (let leg = 0; leg < 3; leg++) {
        const angle = leg * Math.PI * 2 / 3;
        bar(group, [x + Math.cos(angle) * .28, .086, z + Math.sin(angle) * .28], [x, .77, z], .033, color, round);
      }
      cylinder(group, x, z, .105, .09, palette.dark, .73);
      box(group, x, z, .19, .155, .16, color, .82);
      box(group, x, z + .087, .105, .018, .06, palette.glass, .87);
    }
    box(group, -.94, -1.05, 1.63, .94, .79, palette.concrete, .09);
    box(group, -.94, -1.05, 1.78, 1.07, .10, palette.cream, .88);
    box(group, -.94, -.57, .58, .023, .55, palette.dark, .09);
    for (let at = 0; at < 3; at++) box(group, 1.38 + at * .32, -1.06, .24, .53, .14, 0x9c7651, .09);
  }

  function designOffice(group) {
    box(group, 0, 0, 5.2, 3.12, .12, 0xcabc9c);
    box(group, -.14, -.17, 4.36, 1.77, 2.13, palette.cream, .12);
    box(group, -.14, -.17, 4.56, 1.94, .15, palette.concrete, 2.25);
    box(group, -1.33, -.4, 1.25, .54, .24, palette.steel, 2.4);
    box(group, .86, -.44, .82, .62, .31, palette.concrete, 2.4);
    for (let level = 0; level < 2; level++) {
      const base = .54 + level * .98;
      for (let column = 0; column < 8; column++) {
        const x = -1.96 + column * .52;
        for (const z of [-1.062, .721]) {
          if (!level && z > 0 && (column === 3 || column === 4)) continue;
          box(group, x, z, .37, .034, .53, palette.glass, base);
          box(group, x, z + .014, .025, .04, .53, palette.metal, base);
          box(group, x, z + .013, .41, .08, .04, palette.concrete, base - .025);
        }
      }
      for (const x of [-2.334, 2.052]) box(group, x, -.17, .025, .93, .56, palette.glass, base);
    }
    box(group, -.13, .728, .91, .035, .91, palette.glass, .12);
    box(group, -.13, .75, .055, .07, .91, palette.metal, .12);
    box(group, -.13, .96, 1.38, .63, .1, palette.steel, 1.13);
    for (const x of [-.76, .50]) cylinder(group, x, 1.16, .035, 1.02, palette.metal, .12);
    tree(group, -1.98, 1.19, .49, 3);
    tree(group, 1.82, 1.21, .54, 6);
  }

  function excavator(group, x, z, bottom) {
    const rig = groupAt(group, x, z, bottom);
    rig.rotation.y = .30;
    for (const track of [-.28, .28]) {
      box(rig, -.09, track, 1.15, .23, .22, palette.dark);
      for (let l = 0; l < 9; l++) box(rig, -.57 + l * .12, track, .027, .255, .025, palette.metal, .204);
    }
    cylinder(rig, -.08, 0, .28, .12, palette.dark, .22);
    box(rig, -.28, 0, .71, .57, .41, palette.orange, .33);
    box(rig, .01, -.17, .39, .33, .62, palette.yellow, .33);
    box(rig, .019, -.35, .26, .018, .35, palette.glass, .49);
    box(rig, .215, -.17, .018, .24, .35, palette.glass, .49);
    const arm = [[.09,.52,.12],[.75,1.35,.12],[1.28,.88,.12],[1.51,.29,.12]];
    for (let i = 1; i < arm.length; i++) bar(rig, arm[i - 1], arm[i], .14, palette.orange);
    bar(rig, [.28,.66,.16], [.72,1.12,.16], .065, palette.metal, round);
    box(rig, 1.58, .12, .27, .32, .18, 0x7e644a, .12).rotation.z = -.30;
  }

  function foundationPit(group) {
    box(group, 0, 0, 4.96, 3.44, .08, palette.soil, -1.18);
    for (const side of [-1, 1]) {
      box(group, 0, side * 1.71, 5.08, .13, 1.27, 0x7c6551, -1.15);
      box(group, side * 2.47, 0, .13, 3.47, 1.27, 0x7c6551, -1.15);
      for (let i = 0; i < 12; i++) box(group, -2.39 + i * .435, side * 1.63, .13, .137, 1.23, 0x887265, -1.12);
      for (let i = 0; i < 8; i++) box(group, side * 2.39, -1.48 + i * .42, .15, .15, 1.23, 0x927b60, -1.12);
      box(group, 0, side * 1.55, 4.89, .11, .12, palette.steel, -.42);
      box(group, side * 2.31, 0, .11, 3.13, .12, palette.steel, -.42);
    }
    for (const x of [-1.61, 1.61]) bar(group, [x, -.38, -1.51], [x, -.38, 1.51], .078, palette.metal, round);
    for (const x of [-2.44, -1.61, -.79, .05, .89, 1.68, 2.44]) {
      for (const z of [-1.88, 1.88]) cylinder(group, x, z, .036, .46, palette.yellow);
    }
    for (const z of [-1.88, 1.88]) box(group, 0, z, 4.9, .035, .035, palette.yellow, .4);
    excavator(group, -.57, .57, -1.1);
    for (let i = 0; i < 11; i++) {
      const size = .11 + noise(i + 90) * .22;
      solid(group, ball, 0xb29268, 1.12 + noise(i + 29) * .72, -1.1 + size / 2, -.91 + noise(i + 40) * .36, size, size, size * 1.15);
    }
  }

  function crane(group) {
    const mast = groupAt(group, -2.54, -.42);
    const height = 5.94;
    box(mast, 0, 0, .78, .78, .22, palette.concrete);
    for (const x of [-.19, .19]) for (const z of [-.19, .19]) bar(mast, [x,.21,z], [x,height,z], .055, palette.orange);
    for (let rung = .27; rung < height - .35; rung += .43) {
      for (const side of [-.19, .19]) {
        bar(mast, [-.19,rung,side], [.19,rung,side], .038, palette.orange);
        bar(mast, [-.19,rung,side], [.19,rung + .43,side], .033, palette.orange);
        bar(mast, [side,rung,-.19], [side,rung + .43,.19], .034, palette.orange);
      }
    }
    cylinder(mast, 0, 0, .26, .11, palette.dark, height - .14);
    const boom = groupAt(mast, 0, 0, height);
    boom.rotation.y = -.19;
    for (const z of [-.09, .09]) bar(boom, [-1.33,0,z], [5.2,0,z], .062, palette.orange);
    bar(boom, [-1.33,.22,0], [5.2,.22,0], .046, palette.orange);
    for (let x = -1.3; x < 4.96; x += .44) {
      for (const z of [-.09, .09]) {
        bar(boom, [x,0,z], [x + .21,.22,0], .035, palette.orange);
        bar(boom, [x + .21,.22,0], [x + .43,0,z], .035, palette.orange);
      }
    }
    bar(boom, [0,.15,0], [.1,.85,0], .076, palette.orange);
    bar(boom, [.1,.85,0], [-1.24,.2,0], .019, palette.dark);
    bar(boom, [.1,.85,0], [3.75,.2,0], .019, palette.dark);
    box(boom, -1.11, 0, .38, .36, .27, palette.concrete, -.23);
    box(boom, .02, .27, .35, .32, .31, palette.cream, -.28);
    box(boom, .041, .435, .27, .016, .19, palette.glass, -.21);
    bar(boom, [3.42,0,0], [3.42,-1.13,0], .018, palette.dark);
    box(boom, 3.42, 0, .15, .16, .15, palette.yellow, -1.28);
  }

  function structureFrame(group) {
    box(group, .05, 0, 5.6, 3.79, .15, 0xb7ac92);
    const xs = [-1.84, -.62, .64, 1.88];
    const zs = [-1.27, .04, 1.31];
    for (const x of xs) for (const z of zs) {
      box(group, x, z, .35, .35, .11, palette.concrete, .15);
      box(group, x, z, .121, .121, 4.37, palette.steel, .24);
    }
    box(group, .6, -.52, .67, .85, 4.19, palette.concrete, .15);
    for (let story = 1; story <= 4; story++) {
      const y = story * 1.03 + .24;
      for (const z of zs) bar(group, [xs[0],y,z], [xs[3],y,z], .101, palette.steel);
      for (const x of xs) bar(group, [x,y,zs[0]], [x,y,zs[2]], .101, palette.steel);
      if (story !== 4) box(group, .20, .01, 3.16, 2.63, .10, palette.concrete, y + .05);
      for (const z of [-1.32, 1.36]) {
        bar(group, [-1.84,y - .95,z], [-.62,y,z], .071, palette.metal);
        bar(group, [-1.84,y,z], [-.62,y - .95,z], .071, palette.metal);
      }
    }
    for (let i = 0; i < 6; i++) box(group, 1.8 - i * .20, 1.72, .16, .37, .49, palette.orange, .15);
    crane(group);
  }

  function utilities(group) {
    box(group, 0, .04, 5.16, 2.42, .13, palette.concrete);
    for (const x of [-1.74, -.60]) {
      cylinder(group, x, -.43, .53, 1.43, palette.cream, .13);
      cylinder(group, x, -.43, .56, .069, palette.metal, 1.52);
      cylinder(group, x, -.43, .46, .043, palette.concrete, 1.588);
      cylinder(group, x + .114, -.43, .126, .074, palette.steel, 1.63);
      bar(group, [x,.39,.00], [x,.39,.51], .075, palette.pipe, round);
      bar(group, [x,.39,.51], [x,.21,.51], .075, palette.pipe, round);
      for (let rung = .24; rung < 1.5; rung += .16) box(group, x + .21, -.95, .22, .025, .025, palette.metal, rung);
    }
    bar(group, [-1.74,.21,.51], [1.42,.21,.51], .075, palette.pipe, round);
    for (const x of [-1.17, -.12, .92]) cylinder(group, x, .51, .066, .11, palette.yellow, .24);
    for (const x of [.71, 1.83]) {
      box(group, x, -.09, 1.02, 1.48, .23, palette.cream, .13);
      box(group, x, -.09, .89, 1.34, .033, palette.water, .371);
      for (let rib = 0; rib < 4; rib++) box(group, x, -.58 + rib * .33, .86, .03, .025, 0x8fdae0, .402);
      for (const z of [-.84, .66]) box(group, x, z, 1.05, .048, .045, palette.metal, .404);
    }
  }

  function bridge(group) {
    box(group, -.42, 0, 5.43, 1.72, .24, palette.concrete, -.27);
    box(group, -.42, 0, 5.43, 1.40, .11, palette.asphalt, -.035);
    for (let x = -2.92; x < 1.98; x += .58) box(group, x, 0, .32, .035, .012, palette.roadPaint, .075);
    for (const z of [-.81, .81]) {
      box(group, -.68, z, .45, .46, 2.95, palette.concrete, -2.24);
      box(group, -.68, z, .254, .29, 2.51, palette.cream, .13);
      box(group, -.68, z, .32, .33, .106, palette.steel, 2.63);
      box(group, -.42, z, 5.43, .054, .048, palette.metal, .27);
      for (let x = -2.9; x <= 2.1; x += .46) cylinder(group, x, z, .025, .21, palette.metal, .075);
      for (let i = 0; i < 4; i++) {
        bar(group, [-.68,2.48 - i * .28,z], [-2.64 + i * .41,.17,z], .023, palette.cream, round);
        bar(group, [-.68,2.48 - i * .28,z], [1.59 - i * .46,.17,z], .023, palette.cream, round);
      }
    }
    box(group, -.68, 0, .23, 1.61, .155, palette.cream, 2.1);
    box(group, 1.14, 0, .45, 1.34, 1.59, palette.concrete, -1.82);
  }

  function truck(group, x, z, base, service = false) {
    const vehicle = groupAt(group, x, z, base);
    const paint = service ? palette.cream : palette.orange;
    const wheels = [];
    box(vehicle, 0, 0, 1.66, .65, .14, palette.dark, .18);
    box(vehicle, -.55, 0, .56, .66, .56, paint, .31);
    box(vehicle, -.839, 0, .019, .47, .24, palette.glass, .57);
    for (const side of [-1, 1]) {
      box(vehicle, -.56, side * .34, .35, .021, .22, palette.glass, .55);
      box(vehicle, -.851, side * .211, .018, .12, .09, 0xffe2a0, .37);
      box(vehicle, .786, side * .24, .023, .10, .078, 0xc1472a, .29);
    }
    if (service) {
      box(vehicle, .24, 0, .97, .66, .40, palette.steel, .31);
      box(vehicle, .25, 0, 1.02, .69, .077, palette.cream, .71);
      for (const side of [-1, 1]) box(vehicle, .25, side * .337, .81, .015, .071, palette.yellow, .40);
      cylinder(vehicle, -.45, 0, .068, .063, palette.orange, .87);
    } else {
      box(vehicle, .26, 0, .94, .63, .096, paint, .32);
      for (const z of [-.30, .30]) box(vehicle, .25, z, .96, .07, .35, paint, .40);
      for (const x of [-.25, .74]) box(vehicle, x, 0, .061, .64, .35, paint, .40);
    }
    const axles = service ? [-.55, .55] : [-.55, .29, .63];
    for (const x of axles) for (const side of [-1, 1]) {
      const wheel = groupAt(vehicle, x, side * .34, .183);
      solid(wheel, round, palette.dark, 0, 0, 0, .183, .092, .183).rotation.x = Math.PI / 2;
      solid(wheel, round, palette.metal, 0, 0, side * .052, .092, .032, .092).rotation.x = Math.PI / 2;
      box(wheel, .03, side * .073, .092, .012, .027, palette.dark, -.014);
      wheels.push(wheel);
    }
    return { vehicle, wheels };
  }

  function safetyLot(group) {
    box(group, 0, 0, 5.45, 3.08, .11, 0xb7a586);
    box(group, 0, -.11, 4.92, 2.33, .04, 0xa39175, .11);
    box(group, .31, .33, 2.45, .71, .057, 0x705d4d, .15);
    for (let i = 0; i < 12; i++) {
      const x = -.82 + i * .207;
      bar(group, [x,.21,-.02],[x,.21,.68], .023, palette.dark, round);
      if (!(i % 2)) box(group, x, .33, .037, .72, .11, 0x816645, .14);
    }
    for (const z of [0, .64]) bar(group, [-.9,.28,z],[1.57,.28,z], .023, palette.dark, round);
    truck(group, -.75, -.69, .15);
    cones(group, -2.38, 1.22, 12, .43, .11);
    cones(group, -2.34, -1.28, 10, .50, .11);
    for (let i = 0; i < 3; i++) bar(group, [1.21,.241,-.75 + i * .23], [2.22,.241,-.75 + i * .23], .10, palette.concrete, round);
  }

  function publicPark(group) {
    box(group, .04, 0, 5.05, 2.87, .085, palette.lawn);
    box(group, .04, .53, 4.98, .56, .095, palette.trail);
    box(group, .68, .02, .55, 2.67, .095, palette.trail);
    box(group, 1.21, -.41, 1.7, 1.32, .105, palette.trail);
    for (const x of [.52, 1.78]) for (const z of [-.92,.031]) box(group, x, z, .09, .09, 1.14, 0x835d43, .105);
    for (let i = 0; i < 15; i++) box(group, .35 + i * .114, -.443, .072, 1.37, .107, 0xb77a51, 1.255);
    for (const x of [-1.55, -.51, 1.63]) {
      box(group, x, .96, .58, .20, .065, 0xa77c57, .32);
      box(group, x, 1.05, .58, .045, .16, 0xa77c57, .345);
      for (const dx of [-.19, .19]) box(group, x + dx, .96, .046, .14, .24, palette.metal, .085);
    }
    for (const [i, [x, z, scale]] of [[-2.02,-.82,1],[-1.23,-.53, .85],[-.47,-.85,1.1],[2.21,-.74,.76],[-2.02,1.02,.67],[2.22,1.03,.63]].entries()) tree(group, x, z, scale, i + 2);
    for (const x of [-2.31, -1.13, .05, 1.22, 2.39]) cylinder(group, x, 1.39, .035, .31, palette.metal, .08);
    box(group, .03, 1.39, 4.76, .035, .037, palette.metal, .38);
  }

  surveyLot(stationGroups.survey);
  designOffice(stationGroups.design);
  foundationPit(stationGroups.foundation);
  structureFrame(stationGroups.structure);
  utilities(stationGroups.utility);
  bridge(stationGroups.bridge);
  safetyLot(stationGroups.safety);
  publicPark(stationGroups.maintenance);

  function batchSolids(group) {
    group.updateMatrixWorld(true);
    const batches = new Map();
    group.traverse(item => {
      if (!item.isMesh || ![cube, round, taper, ball].includes(item.geometry)) return;
      const key = `${item.geometry.id}:${item.material.id}`;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(item);
    });
    for (const items of batches.values()) {
      if (items.length < 3) continue;
      const { geometry, material } = items[0];
      const batch = new THREE.InstancedMesh(geometry, material, items.length);
      batch.castShadow = true;
      batch.receiveShadow = true;
      items.forEach((item, index) => {
        batch.setMatrixAt(index, item.matrixWorld);
        item.removeFromParent();
      });
      batch.computeBoundingSphere();
      group.add(batch);
    }
  }

  batchSolids(land);

  function buildSiteMotion() {
    const moving = new THREE.Group();
    scene.add(moving);
    const cap = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const shadowShape = new THREE.CircleGeometry(1, 14);
    const shadowMaterial = new THREE.MeshBasicMaterial({ color: 0x26303b, transparent: true, opacity: .26, depthWrite: false });

    function shadow(parent, width, depth) {
      const mark = new THREE.Mesh(shadowShape, shadowMaterial);
      mark.rotation.x = -Math.PI / 2;
      mark.position.y = .006;
      mark.scale.set(width, depth, 1);
      parent.add(mark);
    }

    function circuit(west, east, z, offset, height, runout) {
      const route = new THREE.CurvePath();
      const near = z - offset;
      const far = z + offset;
      const point = (x, depth) => new THREE.Vector3(x, height, depth);
      route.add(new THREE.LineCurve3(point(west, near), point(east, near)));
      route.add(new THREE.CubicBezierCurve3(point(east, near), point(east + runout, near), point(east + runout, far), point(east, far)));
      route.add(new THREE.LineCurve3(point(east, far), point(west, far)));
      route.add(new THREE.CubicBezierCurve3(point(west, far), point(west - runout, far), point(west - runout, near), point(west, near)));
      return route;
    }

    function pathFollower(group, route, speed, start) {
      const length = route.getLength();
      const tangent = new THREE.Vector3();
      return seconds => {
        const distance = seconds * speed + start * length;
        const progress = distance % length / length;
        route.getPoint(progress, group.position);
        route.getTangent(progress, tangent);
        group.rotation.y = Math.atan2(tangent.z, -tangent.x);
        return distance;
      };
    }

    const { west, east, z, shoulder, height } = haulRoute;
    const truckCircuit = circuit(west, east, z, shoulder, height, 1.02);
    const drivers = [false, true].map((service, i) => {
      const { vehicle, wheels } = truck(moving, 0, 0, 0, service);
      vehicle.name = service ? '工地巡檢車' : '土方工程車';
      const size = service ? .69 : .79;
      vehicle.scale.setScalar(size);
      shadow(vehicle, .92, .46);
      const advance = pathFollower(vehicle, truckCircuit, 1.15, i ? .58 : .20);
      return seconds => {
        const distance = advance(seconds);
        for (const wheel of wheels) wheel.rotation.z = -distance / (.183 * size);
      };
    });

    function walkingWorker(name, x1, x2, z, y, start, vest, helmet) {
      const person = groupAt(moving, 0, 0, 0);
      person.name = name;
      shadow(person, .12, .093);
      const body = groupAt(person, 0, 0);
      const pants = 0x293f52;
      const skin = 0xbf855c;
      box(body, 0, 0, .15, .20, .24, vest, .25);
      box(body, 0, 0, .155, .205, .038, palette.cream, .318);
      solid(body, ball, skin, -.012, .553, 0, .081, .095, .078);
      solid(body, cap, helmet, -.014, .621, 0, .109, .104, .108);
      cylinder(body, -.038, 0, .119, .025, helmet, .61);

      const legs = [];
      const arms = [];
      for (const side of [-1, 1]) {
        const leg = groupAt(body, 0, side * .052, .27);
        box(leg, 0, 0, .077, .081, .224, pants, -.224);
        box(leg, -.036, 0, .144, .087, .046, palette.dark, -.258);
        legs.push(leg);

        const arm = groupAt(body, 0, side * .121, .452);
        box(arm, .006, 0, .065, .063, .174, vest, -.174);
        box(arm, -.008, 0, .066, .062, .057, skin, -.219);
        arms.push(arm);
      }

      const route = circuit(x1, x2, z, .057, y, .21);
      const follow = pathFollower(person, route, .57, start);
      return seconds => {
        const stride = follow(seconds) * Math.PI * 2 / .47;
        const swing = Math.sin(stride) * .53;
        body.position.y = .012 + .022 * Math.abs(Math.cos(stride));
        legs[0].rotation.z = swing;
        legs[1].rotation.z = -swing;
        arms[0].rotation.z = -swing * .73;
        arms[1].rotation.z = swing * .73;
      };
    }

    const walkers = [
      walkingWorker('材料區施工人員', -1.67, 1.47, .775, .055, .30, 0xf27833, 0xffd166),
      walkingWorker('設計區施工人員', -8.40, -5.59, .91, .12, .63, 0xe8b63c, 0xffffff),
      walkingWorker('品管區施工人員', -3.18, .70, 6.31, .11, .41, 0xf77b46, 0xffc63a),
      walkingWorker('維護區施工人員', 4.96, 8.54, 5.41, .095, .17, 0xbac637, 0xf3eee3),
    ];
    moving.traverse(item => { if (item.isMesh) item.castShadow = false; });
    const actors = [...drivers, ...walkers];
    return elapsed => { for (const update of actors) update(elapsed); };
  }

  const animateSite = buildSiteMotion();
  animateSite(0);
  const anchors = new Map();
  const hitBoxes = new Map();
  const highlights = new Map();
  for (const [id, [x, z, height, dx, dz]] of Object.entries(stationLocations)) {
    anchors.set(id, new THREE.Vector3(x, height, z));
    hitBoxes.set(id, new THREE.Box3(new THREE.Vector3(x - dx, -.98, z - dz), new THREE.Vector3(x + dx, height, z + dz)));
    const ring = new THREE.Mesh(new THREE.RingGeometry(.84, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffbb71, transparent: true, opacity: .78, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, .17, z);
    ring.scale.set(dx * 1.12, dz * 1.25, 1);
    ring.visible = false;
    accents.add(ring);
    highlights.set(id, ring);
  }

  return { scene, anchors, hitBoxes, highlights, animateSite };
}
