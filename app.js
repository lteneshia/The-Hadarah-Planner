const state = {
  today: new Date(),
  viewDate: new Date(),
  selectedDate: new Date(),
  currentView: 'cover',
  monthTab: 'calendar',
  activeTemplate: 'notes',
  editingCover: false,
  events: JSON.parse(localStorage.getItem('hadarah_events') || '{}'),
  customCover: localStorage.getItem('hadarah_custom_cover') || ''
};

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const floralCornerSvg = `<img src="./assets/floral-tl.png" alt="" style="width:100%;height:auto;display:block;" />`;
 `
<svg viewBox="0 0 220 220" fill="none" xmlns="http://w3.org">
  <circle cx="52" cy="54" r="36" fill="#4e8b92" opacity="0.24"/>
  <circle cx="88" cy="36" r="28" fill="#1d5b63" opacity="0.18"/>
  <circle cx="38" cy="96" r="30" fill="#c96b3b" opacity="0.22"/>
  <circle cx="76" cy="78" r="24" fill="#c59b48" opacity="0.28"/>
  <path d="M18 145 Q75 95 148 24" stroke="#1d5b63" stroke-width="2" opacity="0.4"/>
  <ellipse cx="64" cy="106" rx="14" ry="6" transform="rotate(-35 64 106)" fill="#4e8b92" opacity="0.45"/>
  <ellipse cx="102" cy="68" rx="14" ry="6" transform="rotate(-35 102 68)" fill="#4e8b92" opacity="0.45"/>
  <ellipse cx="92" cy="96" rx="13" ry="5" transform="rotate(20 92 96)" fill="#c59b48" opacity="0.5"/>
  <circle cx="52" cy="54" r="7" fill="#c59b48" opacity="0.65"/>
</svg>`;

let turnDirection = 'next';
let shouldTurn = false;

let isFirstLoad = true;

function formatKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() &&
         a.getMonth() === b.getMonth() &&
         a.getDate() === b.getDate();
}

function wrapNotebookShell() {
  const main = document.getElementById('appContainer');
  if (!main || main.parentElement.classList.contains('notebook-shell')) return;
  const shell = document.createElement('div');
  shell.className = 'notebook-shell';
  main.parentNode.insertBefore(shell, main);
  shell.appendChild(main);

  const tabs = document.createElement('nav');
  tabs.id = 'binderTabs';
  tabs.className = 'binder-tabs';
  shell.appendChild(tabs);
}

function renderBinderTabs() {
  wrapNotebookShell();
  const shell = document.querySelector('.notebook-shell');
  const tabs = document.getElementById('binderTabs');
  const isCover = state.currentView === 'cover';
  if (shell) shell.classList.toggle('is-closed-cover', isCover);
  if (!tabs) return;
  tabs.style.display = isCover ? 'none' : 'flex';

  const shortMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  const activeMonth = state.viewDate.getMonth();

  let html = `
    <button class="binder-tab tab-gold ${state.currentView === 'index' ? 'active' : ''}" onclick="openView('index', 'prev')">INDEX</button>
    <button class="binder-tab tab-gold ${state.currentView === 'year' ? 'active' : ''}" onclick="openView('year', 'next')">YEAR</button>
    <button class="binder-tab tab-gold ${state.currentView === 'divider' ? 'active' : ''}" onclick="openDivider('yearly','next')">SECTIONS</button>
  `;
  shortMonths.forEach((m, idx) => {
    const isAct = (state.currentView === 'month' || state.currentView === 'week' || state.currentView === 'day') && activeMonth === idx;
    html += `<button class="binder-tab ${isAct ? 'active' : ''}" onclick="jumpToMonth(${idx})">${m}</button>`;
  });
  html += `<button class="binder-tab tab-gold ${state.currentView === 'journal' ? 'active' : ''}" onclick="openView('journal','next')">JOURNAL</button>`;
  html += `<button class="binder-tab tab-gold ${state.currentView === 'template' && state.activeTemplate === 'notes' ? 'active' : ''}" onclick="openTemplate('notes')">NOTES</button>`;
  tabs.innerHTML = html;

}

function decoratePage(container, innerHtml, showFlorals = true) {
  const florals = showFlorals
    ? `<div class="corner-floral-tl">${floralCornerSvg}</div><div class="corner-floral-br">${floralCornerSvg}</div>`
    : '';
  container.innerHTML = `${florals}<div class="page-content-layer">${innerHtml}</div>`;
}

function render() {
  const container = document.getElementById('appContainer');
  if (!container) return;
  const oldSnapshot = (!isFirstLoad && container.innerHTML) ? container.innerHTML : '';

  ['Index', 'Month', 'Week', 'Day'].forEach(v => {
    const btn = document.getElementById('view' + v + 'Btn');
    if (btn) btn.classList.toggle('active', state.currentView === v.toLowerCase());
  });

  renderBinderTabs();

  if (state.currentView === 'cover') renderCoverPage(container);
  else if (state.currentView === 'index') renderIndexPage(container);
  else if (state.currentView === 'year') renderYearPage(container);
  else if (state.currentView === 'divider' && typeof renderDividerPage === 'function') renderDividerPage(container);  
  else if (state.currentView === 'journal' && typeof renderJournalPage === 'function') renderJournalPage(container);
  else if (state.currentView === 'template') renderTemplatePage(container);
  else if (state.currentView === 'week') renderWeekPage(container);
  else if (state.currentView === 'month') renderMonthShell(container);
  else renderDailyPage(container);

  if (typeof renderPlacedStickers === 'function') renderPlacedStickers();

 if (oldSnapshot && shouldTurn) {
  const leaf = document.createElement('div');
  leaf.className = 'turning-leaf ' + (turnDirection === 'prev' ? 'leaf-flip-prev' : 'leaf-flip-next');
  leaf.innerHTML = oldSnapshot;
  container.appendChild(leaf);
  setTimeout(() => leaf.remove(), 820);
}
isFirstLoad = false;
shouldTurn = false;
turnDirection = 'next';

}

function renderCoverPage(container) {
  const custom = state.customCover.trim();
  const cornerEmblem = custom
    ? `<div class="cover-corner-brand">THE HADARAH PLANNER</div>`
    : '';
  const mainTitle = custom || 'The Hadarah Planner';

  const editArea = state.editingCover
    ? `<div class="cover-edit-box">
        <input type="text" id="coverNameInput" value="${state.customCover.replace(/"/g, '&quot;')}" placeholder="Enter custom title (leave blank for default)" />
        <div style="display:flex;gap:8px;justify-content:center;margin-top:8px;">
          <button class="btn-gold" onclick="saveCoverName()">Save</button>
          <button class="btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.4);" onclick="toggleCoverEdit(false)">Cancel</button>
        </div>
      </div>`
    : `<button class="cover-rename-btn" onclick="toggleCoverEdit(true)">✏️ Customize Title</button>`;

  decoratePage(container, `
    <div class="physical-cover">
      <div class="book-spine"></div>
      ${cornerEmblem}
      <div class="cover-foil-frame">
        <p class="cover-kicker">GROUNDED &bull; PURPOSEFUL</p>
        <h2 class="cover-main-title">${mainTitle}</h2>
        <div class="cover-foil-line"></div>
        <button class="btn-gold cover-open-btn" onclick="openView('index', 'next')">Open Planner &rarr;</button>
        <div style="margin-top:16px;">${editArea}</div>
      </div>
    </div>
  `, false);

  if (state.editingCover) {
    const inp = document.getElementById('coverNameInput');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
}

function toggleCoverEdit(show) {
  state.editingCover = show;
  const container = document.getElementById('appContainer');
  renderCoverPage(container);
  if (typeof renderPlacedStickers === 'function') renderPlacedStickers();
}

function saveCoverName() {
  const inp = document.getElementById('coverNameInput');
  state.customCover = inp ? inp.value.trim() : '';
  localStorage.setItem('hadarah_custom_cover', state.customCover);
  state.editingCover = false;
  const container = document.getElementById('appContainer');
  renderCoverPage(container);
  if (typeof renderPlacedStickers === 'function') renderPlacedStickers();
}

function openView(v, dir = 'next') { shouldTurn = true; turnDirection = dir; state.currentView = v; render(); }
function changeYear(d) { shouldTurn = true; turnDirection = d < 0 ? 'prev' : 'next'; state.viewDate = new Date(state.viewDate.getFullYear() + d, 0, 1); render(); }
function changeMonth(d) { shouldTurn = true; turnDirection = d < 0 ? 'prev' : 'next'; state.viewDate = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() + d, 1); render(); }
function changeWeek(d) { shouldTurn = true; turnDirection = d < 0 ? 'prev' : 'next'; state.selectedDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), state.selectedDate.getDate() + d); state.viewDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), 1); render(); }
function changeDay(d) { shouldTurn = true; turnDirection = d < 0 ? 'prev' : 'next'; state.selectedDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), state.selectedDate.getDate() + d); state.viewDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), 1); render(); }
function jumpToMonth(m) { shouldTurn = true; turnDirection = m < state.viewDate.getMonth() ? 'prev' : 'next'; state.viewDate = new Date(state.viewDate.getFullYear(), m, 1); state.currentView = 'month'; state.monthTab = 'calendar'; render(); }
function jumpMonthSub(tab) { shouldTurn = true; turnDirection = 'next'; state.currentView = 'month'; state.monthTab = tab; render(); }
function setMonthTab(tab) { state.monthTab = tab; render(); }
function openDay(y, m, d) { shouldTurn = true; turnDirection = 'next'; state.selectedDate = new Date(y, m, d); state.viewDate = new Date(y, m, 1); state.currentView = 'day'; render(); }

document.getElementById('todayBtn').onclick = () => { shouldTurn = true; turnDirection = 'next'; state.today = new Date(); state.viewDate = new Date(); state.selectedDate = new Date(); state.currentView = 'day'; render(); };
document.getElementById('viewMonthBtn').onclick = () => openView('month', 'next');
document.getElementById('viewDayBtn').onclick = () => openView('day', 'next');
