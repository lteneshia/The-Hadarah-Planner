const floralCornerSvg = `
<svg viewBox="0 0 220 220" fill="none" xmlns="http://w3.org">
  <circle cx="52" cy="54" r="36" fill="#4e8b92" opacity="0.28"/>
  <circle cx="88" cy="36" r="28" fill="#1d5b63" opacity="0.22"/>
  <circle cx="38" cy="96" r="30" fill="#c96b3b" opacity="0.26"/>
  <circle cx="76" cy="78" r="24" fill="#c59b48" opacity="0.32"/>
  <path d="M18 145 Q75 95 148 24" stroke="#1d5b63" stroke-width="2" opacity="0.45"/>
  <ellipse cx="64" cy="106" rx="14" ry="6" transform="rotate(-35 64 106)" fill="#4e8b92" opacity="0.5"/>
  <ellipse cx="102" cy="68" rx="14" ry="6" transform="rotate(-35 102 68)" fill="#4e8b92" opacity="0.5"/>
  <ellipse cx="92" cy="96" rx="13" ry="5" transform="rotate(20 92 96)" fill="#c59b48" opacity="0.55"/>
  <ellipse cx="128" cy="58" rx="13" ry="5" transform="rotate(20 128 58)" fill="#c96b3b" opacity="0.45"/>
  <circle cx="52" cy="54" r="8" fill="#c59b48" opacity="0.7"/>
  <circle cx="38" cy="96" r="6" fill="#fffdf9" opacity="0.8"/>
</svg>`;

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
  const tabs = document.getElementById('binderTabs');
  const shortMonths = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  const activeMonth = state.viewDate.getMonth();

  let html = `
    <button class="binder-tab tab-gold ${state.currentView === 'index' ? 'active' : ''}" onclick="openView('index')">INDEX</button>
    <button class="binder-tab tab-gold ${state.currentView === 'year' ? 'active' : ''}" onclick="openView('year')">YEAR</button>
  `;
  shortMonths.forEach((m, idx) => {
    const isAct = (state.currentView === 'month' || state.currentView === 'day') && activeMonth === idx;
    html += `<button class="binder-tab ${isAct ? 'active' : ''}" onclick="jumpToMonth(${idx})">${m}</button>`;
  });
  html += `<button class="binder-tab tab-gold ${state.currentView === 'template' && state.activeTemplate === 'notes' ? 'active' : ''}" onclick="openTemplate('notes')">NOTES</button>`;
  tabs.innerHTML = html;
}

function decoratePage(container, innerHtml) {
  container.innerHTML = `
    <div class="corner-floral-tl">${floralCornerSvg}</div>
    <div class="corner-floral-br">${floralCornerSvg}</div>
    <div class="page-content-layer">${innerHtml}</div>
  `;
}

function renderIndexPage(container) {
  const year = state.viewDate.getFullYear();
  decoratePage(container, `
    <div style="text-align:center;margin-bottom:20px;">
      <h2 style="color:var(--teal-deep);font-size:1.85rem;font-weight:normal;letter-spacing:3px;">MASTER INDEX</h2>
      <p style="color:var(--orange-warm);font-style:italic;font-size:0.9rem;">Select any section or month tab to step into your pages</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px;">
      <div class="w-card">
        <h3>Yearly &amp; Vision</h3>
        <div class="todo-row"><a href="#" onclick="openView('year');return false;" style="color:var(--teal-deep);text-decoration:none;">📅 ${year} Year at a Glance</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('goals');return false;" style="color:var(--teal-deep);text-decoration:none;">✨ Yearly Goals &amp; Intentions</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('vision');return false;" style="color:var(--teal-deep);text-decoration:none;">🌿 Vision &amp; Prayer Board</a></div>
      </div>
      <div class="w-card">
        <h3>Home &amp; Organization</h3>
        <div class="todo-row"><a href="#" onclick="openTemplate('meals');return false;" style="color:var(--teal-deep);text-decoration:none;">🥗 Weekly Meal Planner</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('cleaning');return false;" style="color:var(--teal-deep);text-decoration:none;">🏡 Home &amp; Cleaning Rhythm</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('books');return false;" style="color:var(--teal-deep);text-decoration:none;">📚 Reading &amp; Media Tracker</a></div>
      </div>
      <div class="w-card">
        <h3>Wellness &amp; Purpose</h3>
        <div class="todo-row"><a href="#" onclick="jumpMonthSub('habits');return false;" style="color:var(--teal-deep);text-decoration:none;">💧 Habit Tracker &amp; Reward Jar</a></div>
        <div class="todo-row"><a href="#" onclick="jumpMonthSub('reflections');return false;" style="color:var(--teal-deep);text-decoration:none;">🌸 Daily Mood &amp; Reflections</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('selfcare');return false;" style="color:var(--teal-deep);text-decoration:none;">🛁 Sleep &amp; Self-Care Rituals</a></div>
        <div class="todo-row"><a href="#" onclick="jumpMonthSub('lists');return false;" style="color:var(--teal-deep);text-decoration:none;">💛 Budget &amp; Shopping Lists</a></div>
      </div>
    </div>
  `);
}

function renderYearPage(container) {
  const year = state.viewDate.getFullYear();
  let gridHtml = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">`;
  for (let m = 0; m < 12; m++) {
    const first = new Date(year, m, 1).getDay();
    const total = new Date(year, m + 1, 0).getDate();
    let daysHtml = `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center;font-size:0.75rem;margin-top:6px;">`;
    ['S','M','T','W','T','F','S'].forEach(d => daysHtml += `<span style="color:var(--orange-warm);font-weight:bold;">${d}</span>`);
    for (let i = 0; i < first; i++) daysHtml += `<span></span>`;
    for (let d = 1; d <= total; d++) {
      const isT = isSameDay(new Date(year, m, d), state.today);
      const st = isT ? 'background:var(--gold-accent);color:#fff;border-radius:50%;font-weight:bold;' : 'cursor:pointer;';
      daysHtml += `<span style="${st}" onclick="openDay(${year},${m},${d})">${d}</span>`;
    }
    daysHtml += `</div>`;
    gridHtml += `
      <div class="w-card" style="padding:12px;">
        <h4 onclick="jumpToMonth(${m})" style="cursor:pointer;color:var(--teal-deep);text-align:center;font-weight:normal;border-bottom:1px solid var(--gold-light);padding-bottom:4px;">${months[m]}</h4>
        ${daysHtml}
      </div>`;
  }
  gridHtml += `</div>`;

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="changeYear(-1)">&larr; ${year - 1}</button>
      <h2 class="month-title">${year} Year at a Glance</h2>
      <button class="btn-outline" onclick="changeYear(1)">${year + 1} &rarr;</button>
    </div>
    ${gridHtml}
  `);
}

function openView(v) { state.currentView = v; render(); }
function changeYear(delta) { state.viewDate = new Date(state.viewDate.getFullYear() + delta, 0, 1); render(); }
function jumpToMonth(m) { state.viewDate = new Date(state.viewDate.getFullYear(), m, 1); state.currentView = 'month'; state.monthTab = 'calendar'; render(); }
function jumpMonthSub(tab) { state.currentView = 'month'; state.monthTab = tab; render(); }

let turnDirection = 'next';
let isFirstLoad = true;

const origChangeMonth = changeMonth;
changeMonth = function (d) { turnDirection = d < 0 ? 'prev' : 'next'; origChangeMonth(d); };

const origChangeDay = changeDay;
changeDay = function (d) { turnDirection = d < 0 ? 'prev' : 'next'; origChangeDay(d); };

const origChangeYear = changeYear;
changeYear = function (d) { turnDirection = d < 0 ? 'prev' : 'next'; origChangeYear(d); };

const baseRenderWithTurn = render;
render = function () {
  const canvas = document.getElementById('appContainer');
  const oldSnapshot = (!isFirstLoad && canvas) ? canvas.innerHTML : '';

  baseRenderWithTurn();

  if (canvas && !canvas.querySelector('.corner-floral-tl')) {
    canvas.insertAdjacentHTML('afterbegin', `<div class="corner-floral-tl">${floralCornerSvg}</div><div class="corner-floral-br">${floralCornerSvg}</div>`);
  }

  if (oldSnapshot && canvas) {
    const leaf = document.createElement('div');
    leaf.className = 'turning-leaf ' + (turnDirection === 'prev' ? 'leaf-flip-prev' : 'leaf-flip-next');
    leaf.innerHTML = oldSnapshot;
    canvas.appendChild(leaf);
    setTimeout(() => leaf.remove(), 860);
  }

  isFirstLoad = false;
  turnDirection = 'next';
};
