function saveVision() {
  localStorage.setItem('hadarah_vision_items', JSON.stringify(state.visionItems));
}

function renderVisionBoardPage(container) {
  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Vision &amp; Inspiration Board</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">🌸 Stickers</button>
    </div>
    <div class="vision-toolbar">
      <label class="btn-teal" style="cursor:pointer;display:inline-flex;align-items:center;">
        🖼️ Upload Photo
        <input type="file" accept="image/*" onchange="uploadVisionImage(event)" style="display:none;" />
      </label>
      <button class="btn-gold" onclick="addVisionItem('text')">✍️ + Text Box</button>
      <button class="btn-outline" onclick="addVisionItem('banner')">🏷️ + Banner</button>
      <button class="btn-outline" onclick="addVisionItem('frame')">✨ + Gold Frame</button>
    </div>
    <div id="visionCanvas" class="vision-board-canvas"></div>
  `);
  renderVisionItems();
}

function uploadVisionImage(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      const maxW = 340;
      const scale = Math.min(1, maxW / img.width);
      c.width = img.width * scale;
      c.height = img.height * scale;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      state.visionItems.push({ type: 'img', src: c.toDataURL('image/jpeg', 0.8), x: 30, y: 30, scale: 1, rot: 0, locked: false });
      saveVision(); renderVisionItems();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function addVisionItem(type) {
  const defaults = {
    text: { type: 'text', text: 'Tap to write your vision or affirmation...', x: 40, y: 50, scale: 1, rot: 0, locked: false },
    banner: { type: 'banner', text: '2026 VISION & MILESTONES', x: 50, y: 25, scale: 1, rot: 0, locked: false },
    frame: { type: 'frame', text: 'Dream Big & Stay Grounded', x: 60, y: 80, scale: 1, rot: 0, locked: false }
  };
  state.visionItems.push(defaults[type]);
  saveVision(); renderVisionItems();
}

function renderVisionItems() {
  const board = document.getElementById('visionCanvas');
  if (!board) return;
  board.innerHTML = '';

  state.visionItems.forEach((it, i) => {
    const el = document.createElement('div');
    el.className = 'placed-sticker vision-node' + (it.locked ? ' locked' : '');
    el.style.left = it.x + 'px';
    el.style.top = it.y + 'px';

    let inner = '';
    if (it.type === 'img') inner = `<img src="${it.src}" class="vision-photo" />`;
    else if (it.type === 'banner') inner = `<div class="vision-banner" contenteditable="${!it.locked}" onblur="editVisionText(${i},this.innerText)">${it.text}</div>`;
    else if (it.type === 'frame') inner = `<div class="vision-gold-frame" contenteditable="${!it.locked}" onblur="editVisionText(${i},this.innerText)">${it.text}</div>`;
    else inner = `<div class="vision-textbox" contenteditable="${!it.locked}" onblur="editVisionText(${i},this.innerText)">${it.text}</div>`;

    el.innerHTML = `
      <div class="sticker-tools">
        <button class="st-btn" onclick="modVision(${i},'scale',0.12)">+</button>
        <button class="st-btn" onclick="modVision(${i},'scale',-0.12)">−</button>
        <button class="st-btn" onclick="modVision(${i},'rot',10)">↻</button>
        <button class="st-btn" onclick="modVision(${i},'lock',0)">${it.locked ? '🔒' : '🔓'}</button>
        <button class="st-btn" onclick="delVision(${i})">✕</button>
      </div>
      <div style="transform:scale(${it.scale}) rotate(${it.rot}deg);transform-origin:center;">${inner}</div>
    `;

    el.onpointerdown = (e) => {
      if (e.target.classList.contains('st-btn') || e.target.isContentEditable) return;
      board.querySelectorAll('.placed-sticker').forEach(n => n.classList.remove('active'));
      el.classList.add('active');
      if (it.locked) return;
      const sx = e.clientX - it.x, sy = e.clientY - it.y;
      el.setPointerCapture(e.pointerId);
      el.onpointermove = (ev) => {
        it.x = Math.max(0, ev.clientX - sx);
        it.y = Math.max(0, ev.clientY - sy);
        el.style.left = it.x + 'px';
        el.style.top = it.y + 'px';
      };
      el.onpointerup = () => { el.onpointermove = null; saveVision(); };
    };
    board.appendChild(el);
  });
}

function editVisionText(i, val) { state.visionItems[i].text = val; saveVision(); }
function modVision(i, p, d) {
  const it = state.visionItems[i];
  if (p === 'scale') it.scale = Math.max(0.5, Math.min(2.2, it.scale + d));
  if (p === 'rot') it.rot = (it.rot + d) % 360;
  if (p === 'lock') it.locked = !it.locked;
  saveVision(); renderVisionItems();
}
function delVision(i) { state.visionItems.splice(i, 1); saveVision(); renderVisionItems(); }
