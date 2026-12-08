state.stickers = JSON.parse(localStorage.getItem('hadarah_stickers') || '{}');

// Add filenames here later when you upload PNGs to assets/stickers/
const customStickerFiles = [];

const svgStickers = [
  { id: 'bloom-teal', svg: '<svg viewBox="0 0 80 80" width="70"><circle cx="40" cy="40" r="18" fill="#4e8b92" opacity="0.75"/><circle cx="28" cy="30" r="14" fill="#1d5b63" opacity="0.65"/><circle cx="52" cy="32" r="14" fill="#c96b3b" opacity="0.65"/><circle cx="40" cy="40" r="7" fill="#c59b48"/></svg>' },
  { id: 'bloom-amber', svg: '<svg viewBox="0 0 80 80" width="70"><circle cx="40" cy="38" r="18" fill="#c96b3b" opacity="0.75"/><circle cx="30" cy="48" r="14" fill="#c59b48" opacity="0.7"/><circle cx="50" cy="46" r="13" fill="#4e8b92" opacity="0.6"/><circle cx="40" cy="40" r="6" fill="#fffdf9"/></svg>' },
  { id: 'olive-sprig', svg: '<svg viewBox="0 0 90 60" width="80"><path d="M10 50 Q45 30 80 12" stroke="#1d5b63" stroke-width="2.5" fill="none"/><ellipse cx="30" cy="32" rx="9" ry="4" transform="rotate(-25 30 32)" fill="#4e8b92"/><ellipse cx="52" cy="22" rx="9" ry="4" transform="rotate(-25 52 22)" fill="#4e8b92"/><ellipse cx="44" cy="37" rx="9" ry="4" transform="rotate(20 44 37)" fill="#c59b48"/><ellipse cx="66" cy="26" rx="9" ry="4" transform="rotate(20 66 26)" fill="#4e8b92"/></svg>' },
  { id: 'gold-wreath', svg: '<svg viewBox="0 0 80 80" width="70"><circle cx="40" cy="40" r="28" stroke="#c59b48" stroke-width="2.5" stroke-dasharray="6 3" fill="none"/><circle cx="40" cy="12" r="4" fill="#c96b3b"/><circle cx="40" cy="68" r="4" fill="#1d5b63"/></svg>' },
  { id: 'banner-grace', svg: '<svg viewBox="0 0 120 40" width="105"><rect x="4" y="6" width="112" height="28" rx="14" fill="#1d5b63"/><text x="60" y="24" fill="#fffdf9" font-family="Georgia" font-size="12" text-anchor="middle">GRACE &amp; PEACE</text></svg>' },
  { id: 'banner-focus', svg: '<svg viewBox="0 0 120 40" width="105"><rect x="4" y="6" width="112" height="28" rx="14" fill="#c96b3b"/><text x="60" y="24" fill="#fffdf9" font-family="Georgia" font-size="12" text-anchor="middle">TODAY\'S FOCUS</text></svg>' },
  { id: 'coffee-cup', svg: '<svg viewBox="0 0 70 70" width="58"><rect x="18" y="24" width="30" height="28" rx="6" fill="#c59b48"/><path d="M48 30 Q58 30 58 38 Q58 46 48 46" stroke="#c59b48" stroke-width="3.5" fill="none"/><path d="M26 16 Q29 10 26 6 M36 16 Q39 10 36 6" stroke="#4e8b92" stroke-width="2" fill="none"/></svg>' },
  { id: 'gold-heart', svg: '<svg viewBox="0 0 70 70" width="56"><path d="M35 58 C12 42 10 22 24 18 C31 16 35 23 35 23 C35 23 39 16 46 18 C60 22 58 42 35 58 Z" fill="#c59b48" opacity="0.88"/></svg>' },
  { id: 'sparkle-star', svg: '<svg viewBox="0 0 70 70" width="56"><path d="M35 8 L41 29 L62 35 L41 41 L35 62 L29 41 L8 35 L29 29 Z" fill="#c96b3b" opacity="0.85"/></svg>' }
];

function getPageStickerKey() {
  if (state.currentView === 'cover') return 'page-cover';
    if (state.currentView === 'journal') return 'journal-' + formatKey(state.selectedDate);
  if (state.currentView === 'divider') return 'div-' + (state.activeDivider || 'yearly');
  if (state.currentView === 'day') return 'day-' + formatKey(state.selectedDate);
  if (state.currentView === 'week') {
    const start = new Date(state.selectedDate);
    start.setDate(start.getDate() - start.getDay());
    return 'week-' + formatKey(start);
  }
  if (state.currentView === 'index') return 'page-index';
  if (state.currentView === 'year') return 'page-year-' + state.viewDate.getFullYear();
  if (state.currentView === 'template') return 'tpl-' + (state.activeTemplate || 'notes');
  return 'month-' + state.viewDate.getFullYear() + '-' + state.viewDate.getMonth() + '-' + state.monthTab;
}

function initStickerDrawer() {
  if (document.getElementById('stickerDrawer')) return;
  const drawer = document.createElement('aside');
  drawer.id = 'stickerDrawer';
  drawer.className = 'sticker-drawer';

  const svgThumbs = svgStickers.map((s, idx) =>
    `<div class="sticker-thumb" onclick="addSvgSticker(${idx})">${s.svg}</div>`
  ).join('');

  const imgThumbs = customStickerFiles.map(file =>
    `<div class="sticker-thumb" onclick="addImgSticker('assets/stickers/${file}')"><img src="assets/stickers/${file}" style="max-width:56px;max-height:56px;" /></div>`
  ).join('');

  drawer.innerHTML = `
    <div class="drawer-head">
      <h3>Scrapbook Stickers</h3>
      <button class="btn-outline" onclick="toggleStickerDrawer()">Close</button>
    </div>
    <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:10px;">Tap a sticker to place it on this page. Tap any placed sticker to resize, rotate, lock, or delete it.</p>
       <button class="btn-outline" style="width:100%;margin-bottom:10px;font-size:0.8rem;" onclick="clearPageStickers()">🧹 Clear Stickers on This Page</button>
 <div class="sticker-grid">${svgThumbs}${imgThumbs}</div>
  `;
  document.body.appendChild(drawer);
}

function toggleStickerDrawer() {
  initStickerDrawer();
  if (typeof loadAllStickerSheets === 'function') loadAllStickerSheets();
  document.getElementById('stickerDrawer').classList.toggle('open');
}


function addSvgSticker(idx) {
  const pk = getPageStickerKey();
  if (!state.stickers[pk]) state.stickers[pk] = [];
  state.stickers[pk].push({ type: 'svg', idx, x: 90, y: 120, scale: 1, rot: 0, locked: false });
  saveStickers();
  renderPlacedStickers();
}

function addImgSticker(src) {
  const pk = getPageStickerKey();
  if (!state.stickers[pk]) state.stickers[pk] = [];
  state.stickers[pk].push({ type: 'img', src, x: 90, y: 120, scale: 1, rot: 0, locked: false });
  saveStickers();
  renderPlacedStickers();
}

function saveStickers() {
  localStorage.setItem('hadarah_stickers', JSON.stringify(state.stickers));
}

function renderPlacedStickers() {
  const canvas = document.getElementById('appContainer');
  if (!canvas) return;
  canvas.querySelectorAll('.placed-sticker').forEach(el => el.remove());

  const pk = getPageStickerKey();
  const list = state.stickers[pk] || [];

  list.forEach((st, i) => {
    const el = document.createElement('div');
    el.className = 'placed-sticker' + (st.locked ? ' locked' : '');
    el.style.left = st.x + 'px';
    el.style.top = st.y + 'px';
    el.style.width = Math.round(95 * st.scale) + 'px';
    el.style.transform = `rotate(${st.rot}deg)`;

    const art = st.type === 'svg' ? svgStickers[st.idx].svg : `<img src="${st.src}" />`;
    el.innerHTML = `
      <div class="sticker-tools">
        <button class="st-btn" onclick="toggleLockSticker(${i})">${st.locked ? '🔒' : '🔓'}</button>
        <button class="st-btn" onclick="delSticker(${i})">✕</button>
      </div>
      <div class="st-rotate-handle" title="Drag to rotate">↻</div>
      <div class="sticker-body">${art}</div>
      <div class="st-resize-handle" title="Drag corner to resize">⤡</div>
    `;

    const getCenter = () => {
      const r = el.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    };

    const rotBtn = el.querySelector('.st-rotate-handle');
    rotBtn.onpointerdown = (e) => {
      e.stopPropagation();
      const { cx, cy } = getCenter();
      const startAng = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
      const baseRot = st.rot;
      rotBtn.setPointerCapture(e.pointerId);
      rotBtn.onpointermove = (ev) => {
        const curAng = Math.atan2(ev.clientY - cy, ev.clientX - cx) * (180 / Math.PI);
        st.rot = Math.round(baseRot + (curAng - startAng));
        el.style.transform = `rotate(${st.rot}deg)`;
      };
      rotBtn.onpointerup = () => { rotBtn.onpointermove = null; saveStickers(); };
    };

    const resBtn = el.querySelector('.st-resize-handle');
    resBtn.onpointerdown = (e) => {
      e.stopPropagation();
      const { cx, cy } = getCenter();
      const startDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
      const baseScale = st.scale;
      resBtn.setPointerCapture(e.pointerId);
      resBtn.onpointermove = (ev) => {
        const curDist = Math.hypot(ev.clientX - cx, ev.clientY - cy);
        st.scale = Math.max(0.3, Math.min(5.0, baseScale * (curDist / startDist)));
        el.style.width = Math.round(95 * st.scale) + 'px';
      };
      resBtn.onpointerup = () => { resBtn.onpointermove = null; saveStickers(); };
    };

    el.onpointerdown = (e) => {
      if (e.target.closest('.st-btn, .st-rotate-handle, .st-resize-handle')) return;
      canvas.querySelectorAll('.placed-sticker').forEach(s => s.classList.remove('active'));
      el.classList.add('active');
      if (st.locked) return;
      const sx = e.clientX - st.x, sy = e.clientY - st.y;
      el.setPointerCapture(e.pointerId);
      el.onpointermove = (ev) => {
        st.x = Math.max(0, ev.clientX - sx);
        st.y = Math.max(0, ev.clientY - sy);
        el.style.left = st.x + 'px';
        el.style.top = st.y + 'px';
      };
      el.onpointerup = () => { el.onpointermove = null; saveStickers(); };
    };

    canvas.appendChild(el);
  });
}

function toggleLockSticker(i) {
  const pk = getPageStickerKey();
  state.stickers[pk][i].locked = !state.stickers[pk][i].locked;
  saveStickers();
  renderPlacedStickers();
}


function delSticker(i) {
  const pk = getPageStickerKey();
  state.stickers[pk].splice(i, 1);
  saveStickers();
  renderPlacedStickers();
}

const stickerBtn = document.getElementById('stickerDrawerBtn');
if (stickerBtn) stickerBtn.onclick = toggleStickerDrawer;

function clearPageStickers() {
  const pk = getPageStickerKey();
  delete state.stickers[pk];
  saveStickers();
  renderPlacedStickers();
}

