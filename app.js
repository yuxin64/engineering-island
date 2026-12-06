'use strict';

const stations = [
  {
    id: 'survey', name: '基地調查', type: '測量與地工調查', position: [22, 28],
    summary: '工程開始前，先確認基地高程、周邊設施及地下地層，了解現地哪些條件會影響配置與施工。',
    work: ['測量地形與既有構造物，建立測量控制點', '鑽探取樣，調查土層、岩盤與地下水位', '盤點鄰房、地下管線與施工出入口'],
    output: '地形測量圖、地質調查報告、既有設施圖。',
    example: '如果鑽探發現局部回填層偏厚，設計團隊會把這項差異納入基礎方案和沉陷評估。',
  },
  {
    id: 'design', name: '規劃設計', type: '建築與工程設計', position: [28, 46],
    summary: '把使用需求、基地條件和工程經費轉成可施工的配置。建築、結構、機電團隊會共同確認彼此交界。',
    work: ['比較配置、工程量與施工可行性', '協調樓層淨高、管線路徑與設備維修空間', '整合設計圖說與工程預算'],
    output: '配置圖、設計圖說、工程數量與預算書。',
    example: '當通風風管與主梁在同一高度交會，建築、結構和機電團隊要在開工前協調管線路徑。',
  },
  {
    id: 'foundation', name: '基礎與開挖', type: '地下工程', position: [82, 25],
    summary: '地面以下的工程負責把上部荷重傳給地盤，也要控制開挖過程對鄰房及道路的影響。',
    work: ['依地層與周邊條件選擇基礎及開挖支撐方式', '檢查開挖支撐與排水狀況', '量測周邊地表沉陷及擋土構造變位'],
    output: '開挖與支撐紀錄、監測資料、基礎查驗紀錄。',
    example: '工地每進入一個開挖層，團隊會對照支撐查驗紀錄與監測結果，再決定是否進入下一層。',
  },
  {
    id: 'structure', name: '主體結構', type: '梁柱與樓板', position: [50, 25],
    summary: '柱、梁與樓板組成建築骨架。施工時要確認材料、接合位置與現場尺寸符合設計圖說。',
    work: ['核對施工圖及材料證明', '查驗鋼筋、模板或鋼構接合', '協調預埋件與樓板開孔位置'],
    output: '材料試驗紀錄、施工查驗表、結構竣工圖。',
    example: '澆置樓板混凝土前，結構與機電團隊會共同核對套管位置，避免日後鑿除或重做。',
  },
  {
    id: 'utility', name: '機電與管線', type: '供電、給排水與消防', position: [74, 45],
    summary: '機電設備讓空間能照明、通風、給水與排水。圖上每條管線也必須留有檢修與更換的空間。',
    work: ['整合設備與管線的安裝順序', '檢查管線標示、維修空間及設備接線', '進行試壓、功能測試與系統聯動測試'],
    output: '管線竣工圖、設備清冊、測試及試運轉紀錄。',
    example: '泵浦裝妥後，團隊會在試運轉時記錄壓力與流量，也會確認隔離閥能從走道操作。',
  },
  {
    id: 'bridge', name: '道路與橋梁', type: '交通與公共設施', position: [17, 64],
    summary: '道路、橋梁與步行空間把工區連回既有路網。施工還要維持周邊人車通行，以及雨天排水。',
    work: ['銜接道路縱坡、人行空間與排水系統', '規劃分段施工、臨時動線及交通維持', '查驗鋪面平整度與橋梁附屬設施'],
    output: '交通維持計畫、鋪面與橋梁查驗紀錄、公共設施竣工圖。',
    example: '橋頭同時碰到路面與下方管線時，團隊會先確認管線位置和材料，再安排各工項的施工順序。',
  },
  {
    id: 'safety', name: '品質與工安', type: '施工查驗與風險管理', position: [50, 67],
    summary: '每個工項都要確認施作品質及現場安全。施工前盤點風險，施工中按檢查點查驗並記錄缺失。',
    work: ['安排材料抽驗、工序查驗及缺失追蹤', '檢查開挖區防護、吊掛作業與人車動線', '將查驗、改善與複查結果留下紀錄'],
    output: '品質查驗紀錄、安全巡檢表、缺失改善紀錄。',
    example: '道路施工期間，可將運料車與人行動線分流，並在工序交接時檢查圍設與臨時通道。',
  },
  {
    id: 'maintenance', name: '驗收與維護', type: '工程移交與營運', position: [85, 63],
    summary: '開放使用前，管理單位依驗收結果接收設施和資料。啟用後再以巡檢結果安排保養與修繕。',
    work: ['逐項核對驗收缺失是否改善', '移交竣工圖、操作手冊及保固資料', '建立設施巡檢紀錄及修繕優先順序'],
    output: '驗收紀錄、設施履歷、維護手冊與巡檢計畫。',
    example: '豪雨過後巡檢濱水公園時，可把積水位置和照片標在設施圖上，供排水改善時比對。',
  },
];

const links = [
  ['survey', 'design', '測量與地質資料是配置、基礎方案與預算的設計輸入。'],
  ['survey', 'foundation', '地層和地下水資料影響開挖支撐及排水方案。'],
  ['design', 'structure', '平面配置與使用需求影響柱距、樓板及結構系統。'],
  ['design', 'utility', '建築與機電共同確認設備空間和管線路徑。'],
  ['foundation', 'structure', '基礎及預埋件的查驗結果，是上部結構施工的交接資料。'],
  ['structure', 'utility', '梁柱、樓板與機電管線須協調預留孔及施工順序。'],
  ['structure', 'safety', '材料抽驗及結構工序查驗必須留下可追溯的紀錄。'],
  ['utility', 'bridge', '道路與管線工程要協調開挖順序、覆土條件及鋪面復舊。'],
  ['bridge', 'safety', '人車分流、施工圍設和鋪面查驗須配合道路施工階段。'],
  ['utility', 'maintenance', '系統測試、設備清冊和竣工圖是維護團隊的交接資料。'],
  ['safety', 'maintenance', '缺失改善與複查紀錄供正式驗收及後續巡檢參考。'],
];

const phases = [
  { name: '前期調查', stations: ['survey', 'design'], summary: '先讀懂基地：確認地形、地層、既有設施及工程範圍，找出需要深入調查的風險。' },
  { name: '整合設計', stations: ['design', 'structure', 'utility', 'bridge'], summary: '將使用需求轉成圖說，協調建物、管線與道路的介面，確認主要工程量和預算。' },
  { name: '地下施工', stations: ['foundation', 'survey', 'safety'], summary: '放樣後進行開挖、支撐與基礎作業，依工序查驗並持續監測基地周邊。' },
  { name: '主體與設施施工', stations: ['structure', 'utility', 'bridge', 'safety'], summary: '建造主體結構並穿插設備與管線安裝，最後完成道路及周邊設施的銜接與查驗。' },
  { name: '驗收與營運', stations: ['maintenance', 'utility', 'bridge', 'safety'], summary: '完成測試、缺失改善及驗收，移交圖說和設備資料，讓管理團隊接手巡檢與保養。' },
];

const byId = Object.fromEntries(stations.map(station => [station.id, station]));
const panel = document.querySelector('#panel');
const sidebar = document.querySelector('#sidebar');
const pinLayer = document.querySelector('#pins');
const connectionLayer = document.querySelector('#connections');
const leaderLayer = document.querySelector('#leaders');
const mapWindow = document.querySelector('#map-window');
const mapPlane = document.querySelector('#map-plane');
const zoomIn = document.querySelector('#zoom-in');
const zoomOut = document.querySelector('#zoom-out');
const rotateLeft = document.querySelector('#rotate-left');
const rotateRight = document.querySelector('#rotate-right');
const overheadButton = document.querySelector('#overhead-map');
const motionToggle = document.querySelector('#toggle-motion');
const viewControls = [rotateLeft, rotateRight, overheadButton, motionToggle].filter(Boolean);
const labelToggle = document.querySelector('#toggle-labels');
const linkToggle = document.querySelector('#toggle-links');
const guide = document.querySelector('#guide');
const mobile = matchMedia('(max-width: 725px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const state = { view: 'map', tab: 'stations', query: '', selection: null, phase: 0, labels: true, links: false };
let zoom = 1;
let offset = [0, 0];
let drag = null;
let islandView = null;
let motionEnabled = !reducedMotion.matches;

const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const related = id => links.flatMap(([from, to]) => from === id ? [to] : to === id ? [from] : []);
const chip = id => `<button type="button" class="chip" data-station="${id}">${byId[id].name}</button>`;
const formatNumber = number => String(number).padStart(2, '0');

pinLayer.innerHTML = stations.map(({ id, name, position: [x, y] }) => `
  <button type="button" class="pin" data-station="${id}" aria-label="${name}" aria-pressed="false" style="--pin-x:${x}%;--pin-y:${y}%">
    <span class="pin-icon">${icon(id)}</span><span class="pin-label" aria-hidden="true">${name}</span>
  </button>`).join('');
connectionLayer.innerHTML = links.map(([from, to]) => {
  const [x1, y1] = byId[from].position;
  const [x2, y2] = byId[to].position;
  return `<line data-from="${from}" data-to="${to}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}).join('');
leaderLayer.innerHTML = stations.map(({ id }) => `<g data-leader="${id}"><line/><circle r="3"/></g>`).join('');
const pinButtons = [...pinLayer.querySelectorAll('.pin')];
const connectionLines = [...connectionLayer.querySelectorAll('line')];
const leaders = new Map([...leaderLayer.children].map(group => [group.dataset.leader, group]));

function setLine(line, first, second) {
  line.setAttribute('x1', first.x);
  line.setAttribute('y1', first.y);
  line.setAttribute('x2', second.x);
  line.setAttribute('y2', second.y);
}

function arrangePins({ projected, width, height }) {
  const placed = [];
  const measured = pinButtons.map(pin => ({ pin, xSize: pin.offsetWidth, ySize: pin.offsetHeight }));
  measured.sort((a, b) => Number(b.pin.dataset.station === state.selection) - Number(a.pin.dataset.station === state.selection));

  for (const { pin, xSize, ySize } of measured) {
    const id = pin.dataset.station;
    const anchor = projected.get(id);
    const marker = leaders.get(id);
    const offscreen = anchor.x < -5 || anchor.x > width + 5 || anchor.y < -5 || anchor.y > height + 5;
    pin.classList.toggle('pin-offscreen', offscreen);
    marker.toggleAttribute('hidden', offscreen);
    if (offscreen) continue;

    const dx = xSize / 2 + 10;
    const dy = ySize / 2 + 6;
    const offsets = [[0, -dy], [0, dy], [-dx, -dy], [dx, -dy], [-dx, dy], [dx, dy], [0, -dy * 2.25], [0, dy * 2.25], [-dx * 1.8, 0], [dx * 1.8, 0]];
    let bestScore = Infinity;
    let best;
    for (const [ox, oy] of offsets) {
      const x = Math.max(xSize / 2 + 4, Math.min(width - xSize / 2 - 4, anchor.x + ox));
      const y = Math.max(ySize / 2 + 4, Math.min(height - ySize / 2 - 4, anchor.y + oy));
      const box = { left: x - xSize / 2 - 3, right: x + xSize / 2 + 3, top: y - ySize / 2 - 3, bottom: y + ySize / 2 + 3 };
      let score = Math.hypot(x - anchor.x, y - anchor.y) + Number(oy > 0) * 2;
      for (const item of placed) {
        const overlapX = Math.max(0, Math.min(box.right, item.right) - Math.max(box.left, item.left));
        const overlapY = Math.max(0, Math.min(box.bottom, item.bottom) - Math.max(box.top, item.top));
        score += overlapX * overlapY * 2;
      }
      if (score < bestScore) { bestScore = score; best = { x, y, box }; }
    }
    placed.push(best.box);
    pin.style.setProperty('--pin-x', `${best.x}px`);
    pin.style.setProperty('--pin-y', `${best.y}px`);
    const [line, dot] = marker.children;
    setLine(line, anchor, best);
    dot.setAttribute('cx', anchor.x);
    dot.setAttribute('cy', anchor.y);
  }
}

function update3DMap(frame) {
  const { projected, width, height, zoom: scale, isOverhead, yaw } = frame;
  const viewBox = `0 0 ${width} ${height}`;
  connectionLayer.setAttribute('viewBox', viewBox);
  leaderLayer.setAttribute('viewBox', viewBox);
  for (const line of connectionLines) setLine(line, projected.get(line.dataset.from), projected.get(line.dataset.to));
  arrangePins(frame);
  overheadButton.setAttribute('aria-pressed', String(isOverhead));
  zoomIn.disabled = scale >= 2.4;
  zoomOut.disabled = scale <= .85;
  document.querySelector('.compass .needle').setAttribute('transform', `rotate(${yaw * 180 / Math.PI} 24 24)`);
}

function useIllustration() {
  islandView?.destroy();
  islandView = null;
  viewControls.forEach(button => { button.hidden = true; });
  document.querySelector('#guide-camera').hidden = true;
  document.querySelector('#mode-title').textContent = 'ILLUSTRATED ENGINEERING ATLAS';
  document.querySelector('#map-instruction').textContent = '目前以鳥瞰圖呈現。點選站點可查看工程內容。';
  document.querySelector('.compass .needle').removeAttribute('transform');
  for (const pin of pinButtons) {
    const [x, y] = byId[pin.dataset.station].position;
    pin.style.setProperty('--pin-x', `${x}%`);
    pin.style.setProperty('--pin-y', `${y}%`);
    pin.classList.remove('pin-offscreen');
  }
  connectionLayer.setAttribute('viewBox', '0 0 100 100');
  for (const line of connectionLines) {
    const [x1, y1] = byId[line.dataset.from].position;
    const [x2, y2] = byId[line.dataset.to].position;
    setLine(line, { x: x1, y: y1 }, { x: x2, y: y2 });
  }
  setZoom(1);
}

function initializeIsland() {
  try {
    islandView = new EngineeringIslandView(mapWindow, { onFrame: update3DMap, onSelect: selectStation, onUnavailable: useIllustration });
    viewControls.forEach(button => { button.hidden = false; });
    setSiteMotion(motionEnabled);
    document.querySelector('#guide-camera').hidden = false;
    document.querySelector('#mode-title').textContent = '3D ENGINEERING ATLAS';
    updateMapInstruction();
  } catch {
    useIllustration();
  }
}

function setSiteMotion(enabled) {
  motionEnabled = enabled;
  if (!motionToggle) return;
  motionToggle.setAttribute('aria-pressed', String(enabled));
  motionToggle.title = enabled ? '暫停工地動態' : '播放工地動態';
  motionToggle.querySelector('use').setAttribute('href', enabled ? '#i-pause' : '#i-play');
  islandView?.playMotion(enabled);
}

function updateMapInstruction() {
  if (!islandView) return;
  document.querySelector('#map-instruction').textContent = mobile.matches
    ? '單指拖曳旋轉，雙指捏合縮放。點選站點查看工項。'
    : '拖曳旋轉、滾輪縮放。點選模型或站點標籤查看工項。';
}

function renderResults() {
  const query = state.query.trim().toLocaleLowerCase();
  let rows;
  if (state.tab === 'stations') {
    rows = stations.filter(station => [station.name, station.type, station.summary, ...station.work, station.output, station.example].join(' ').toLocaleLowerCase().includes(query));
    rows = rows.map(({ id, name }) => `<li><button type="button" class="index-row" data-station="${id}"><span class="item-icon">${icon(id)}</span><span class="index-name">${name}</span><span class="chevron">${icon('chevron')}</span></button></li>`);
  } else {
    rows = links.filter(([from, to, text]) => `${byId[from].name} ${byId[to].name} ${text}`.toLocaleLowerCase().includes(query));
    rows = rows.map(([from, to, text]) => `<li class="flow-row"><div class="flow-names"><button type="button" class="text-button" data-station="${from}">${byId[from].name}</button>${icon('link')}<button type="button" class="text-button" data-station="${to}">${byId[to].name}</button></div><p>${text}</p></li>`);
  }
  panel.querySelector('#results').innerHTML = rows.length ? `<ul class="index-list">${rows.join('')}</ul>` : '<p class="empty">找不到相符的結果，請試試其他關鍵字。</p>';
  panel.querySelector('#result-count').textContent = state.query.trim() ? `找到 ${rows.length} 筆結果` : '';
}

function renderIndex() {
  panel.innerHTML = `
    <p class="eyebrow">THE ENGINEERING INDEX</p>
    <h2 class="panel-title" tabindex="-1">工程索引</h2>
    <p class="panel-caption">${stations.length} 個工程站點 · ${phases.length} 個專案階段</p>
    <label class="search-field">${icon('search')}<input type="search" id="search" aria-label="搜尋工項或關鍵字" placeholder="搜尋工項或關鍵字…" autocomplete="off"></label>
    <div class="index-tabs" aria-label="索引分類">
      <button type="button" data-tab="stations" aria-pressed="${state.tab === 'stations'}">工程站點</button>
      <button type="button" data-tab="links" aria-pressed="${state.tab === 'links'}">協作關係</button>
    </div>
    <p class="result-count" id="result-count" role="status"></p><div id="results"></div>`;
  panel.querySelector('#search').value = state.query;
  renderResults();
}

function renderDetail() {
  const station = byId[state.selection];
  const backLabel = state.view === 'timeline' ? '返回施工時間軸' : '返回工程索引';
  panel.innerHTML = `<div class="detail">
    <button type="button" class="back" data-back>${icon('chevron')}${backLabel}</button>
    <span class="detail-icon">${icon(station.id)}</span>
    <p class="eyebrow">${station.type}</p>
    <h2 class="panel-title" tabindex="-1">${station.name}</h2>
    <p>${station.summary}</p>
    <section class="detail-section"><h3>現場工作</h3><ul class="detail-list">${station.work.map(item => `<li>${item}</li>`).join('')}</ul></section>
    <section class="detail-section"><h3>交付成果</h3><p>${station.output}</p></section>
    <section class="detail-section"><h3>場景示例</h3><p>${station.example}</p></section>
    <section class="detail-section"><h3>協作站點</h3><div class="chips">${related(station.id).map(chip).join('')}</div></section>
  </div>`;
}

function renderPhase() {
  panel.querySelectorAll('[data-phase]').forEach(button => {
    if (Number(button.dataset.phase) === state.phase) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  const phase = phases[state.phase];
  panel.querySelector('#phase-detail').innerHTML = `<h3>${phase.name}</h3><p>${phase.summary}</p><div class="chips">${phase.stations.map(chip).join('')}</div>`;
}

function renderTimeline() {
  panel.innerHTML = `
    <p class="eyebrow">PROJECT TIMELINE</p>
    <h2 class="panel-title" tabindex="-1">施工時間軸</h2>
    <p class="panel-caption">選擇一個階段，在地圖上查看參與站點。</p>
    <ol class="phase-list">${phases.map((phase, index) => `<li><button type="button" class="phase-button" data-phase="${index}"><span aria-hidden="true">${formatNumber(index + 1)}</span>${phase.name}</button></li>`).join('')}</ol>
    <div class="phase-detail" id="phase-detail" aria-live="polite"></div>`;
  renderPhase();
}

function renderMap() {
  const activePhase = state.view === 'timeline' && !state.selection ? phases[state.phase].stations : null;
  pinLayer.classList.toggle('icon-only', !state.labels);
  pinButtons.forEach(pin => {
    const id = pin.dataset.station;
    pin.setAttribute('aria-pressed', String(id === state.selection));
    pin.classList.toggle('is-phase', Boolean(activePhase?.includes(id)));
    pin.classList.toggle('is-dimmed', Boolean(activePhase && !activePhase.includes(id)));
  });
  connectionLayer.classList.toggle('visible', state.links);
  connectionLines.forEach(line => {
    line.classList.toggle('strong', state.selection === line.dataset.from || state.selection === line.dataset.to);
  });
  labelToggle.setAttribute('aria-pressed', String(state.labels));
  linkToggle.setAttribute('aria-pressed', String(state.links));
  islandView?.highlight(state.selection, activePhase);
}

function renderPanel({ focus = false, show = false } = {}) {
  if (state.selection) renderDetail();
  else if (state.view === 'timeline') renderTimeline();
  else renderIndex();
  sidebar.scrollTop = 0;
  if (focus) panel.querySelector('h2').focus({ preventScroll: true });
  if (show && mobile.matches) {
    sidebar.scrollIntoView({ block: 'start' });
  }
  document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === state.view)));
  renderMap();
}

function selectStation(id) {
  state.selection = id;
  renderPanel({ focus: true, show: true });
}

panel.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.station) selectStation(button.dataset.station);
  if (button.hasAttribute('data-back')) {
    state.selection = null;
    renderPanel({ focus: true, show: true });
  }
  if (button.dataset.tab) {
    state.tab = button.dataset.tab;
    panel.querySelectorAll('[data-tab]').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
    renderResults();
  }
  if (button.dataset.phase !== undefined) {
    state.phase = Number(button.dataset.phase);
    renderPhase();
    renderMap();
  }
});

panel.addEventListener('input', event => {
  if (event.target.id !== 'search') return;
  state.query = event.target.value;
  renderResults();
});

pinLayer.addEventListener('click', event => {
  const pin = event.target.closest('button');
  if (pin) selectStation(pin.dataset.station);
});

document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
  state.view = button.dataset.view;
  state.selection = null;
  renderPanel({ show: state.view === 'timeline' });
}));

document.querySelector('.brand').addEventListener('click', event => {
  event.preventDefault();
  Object.assign(state, { view: 'map', tab: 'stations', query: '', selection: null, phase: 0, labels: true, links: false });
  if (islandView) islandView.reset();
  else setZoom(1);
  renderPanel();
  window.scrollTo({ top: 0 });
});

labelToggle.addEventListener('click', () => { state.labels = !state.labels; renderMap(); });
linkToggle.addEventListener('click', () => { state.links = !state.links; renderMap(); });
motionToggle?.addEventListener('click', () => setSiteMotion(!motionEnabled));
reducedMotion.addEventListener('change', event => setSiteMotion(!event.matches));
document.querySelector('#help').addEventListener('click', () => guide.showModal());

function positionMap() {
  const maxX = mapPlane.offsetWidth * (zoom - 1) / 2;
  const maxY = mapPlane.offsetHeight * (zoom - 1) / 2;
  offset = [Math.max(-maxX, Math.min(maxX, offset[0])), Math.max(-maxY, Math.min(maxY, offset[1]))];
  mapPlane.style.setProperty('--x', `${offset[0]}px`);
  mapPlane.style.setProperty('--y', `${offset[1]}px`);
}

function setZoom(value) {
  zoom = Math.max(1, Math.min(2, value));
  mapPlane.style.setProperty('--zoom', zoom);
  mapPlane.style.setProperty('--inverse-zoom', 1 / zoom);
  mapWindow.classList.toggle('is-zoomed', zoom > 1);
  zoomIn.disabled = zoom === 2;
  zoomOut.disabled = zoom === 1;
  positionMap();
}

zoomIn.addEventListener('click', () => {
  if (islandView) islandView.magnify(islandView.zoom * 1.2);
  else setZoom(zoom + .25);
});
zoomOut.addEventListener('click', () => {
  if (islandView) islandView.magnify(islandView.zoom / 1.2);
  else setZoom(zoom - .25);
});
rotateLeft.addEventListener('click', () => islandView?.rotate(-Math.PI / 8));
rotateRight.addEventListener('click', () => islandView?.rotate(Math.PI / 8));
overheadButton.addEventListener('click', () => islandView?.overhead());
document.querySelector('#reset-map').addEventListener('click', () => {
  if (islandView) islandView.reset();
  else setZoom(1);
});
window.addEventListener('resize', () => { if (!islandView) positionMap(); });
mobile.addEventListener('change', updateMapInstruction);

mapWindow.addEventListener('pointerdown', event => {
  if (islandView || zoom === 1 || event.button !== 0 || !event.isPrimary || event.target.closest('button')) return;
  drag = { pointer: event.pointerId, x: event.clientX - offset[0], y: event.clientY - offset[1] };
  mapWindow.setPointerCapture(event.pointerId);
  mapWindow.classList.add('is-dragging');
});

mapWindow.addEventListener('pointermove', event => {
  if (drag?.pointer !== event.pointerId) return;
  offset = [event.clientX - drag.x, event.clientY - drag.y];
  positionMap();
});

mapWindow.addEventListener('lostpointercapture', () => {
  if (islandView) return;
  drag = null;
  mapWindow.classList.remove('is-dragging');
});

setZoom(1);
initializeIsland();
renderPanel();
