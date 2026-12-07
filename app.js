const state = {
  today: new Date(),
  viewDate: new Date(),
  selectedDate: new Date(),
  currentView: 'cover',
  monthTab: 'calendar',
  events: JSON.parse(localStorage.getItem('hadarah_events') || '{}'),
  customCover: localStorage.getItem('hadarah_custom_cover') || ''
};

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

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

function render() {
  const container = document.getElementById('appContainer');
  ['Index', 'Month', 'Week', 'Day'].forEach(v => {
    const btn = document.getElementById('view' + v + 'Btn');
    if (btn) btn.classList.toggle('active', state.currentView === v.toLowerCase());
  });
  if (typeof renderBinderTabs === 'function') renderBinderTabs();

  if (state.currentView === 'cover') renderCoverPage(container);
  else if (state.currentView === 'index') renderIndexPage(container);
  else if (state.currentView === 'year') renderYearPage(container);
  else if (state.currentView === 'template') renderTemplatePage(container);
  else if (state.currentView === 'week') renderWeekPage(container);
  else if (state.currentView === 'month') renderMonthShell(container);
  else renderDailyPage(container);
}

function renderCoverPage(container) {
  const custom = state.customCover.trim();
  const brandCorner = custom
    ? `<div style="position:absolute;top:16px;left:20px;font-size:0.78rem;letter-spacing:1.5px;color:var(--teal-deep);border-bottom:1px solid var(--gold-accent);padding-bottom:2px;">THE HADARAH PLANNER</div>`
    : '';
  const mainTitle = custom || 'The Hadarah Planner';

  container.innerHTML = `
    <div class="cover-spread">
      ${brandCorner}
      <div class="cover-plate">
        <p style="color:var(--orange-warm);letter-spacing:2px;font-size:0.78rem;margin-bottom:8px;">GROUNDED &bull; PURPOSEFUL</p>
        <h2 style="color:var(--teal-deep);font-size:1.95rem;font-weight:normal;margin-bottom:12px;">${mainTitle}</h2>
        <div style="width:70px;height:1.5px;background:var(--gold-accent);margin:0 auto 16px;"></div>
        <input type="text" value="${state.customCover.replace(/"/g, '&quot;')}"
          oninput="updateCustomCover(this.value)"
          placeholder="Personalize cover title or name..."
          style="width:100%;text-align:center;padding:8px 12px;border:1px solid var(--gold-light);border-radius:12px;background:var(--cream-bg);font-family:Georgia,serif;font-size:0.9rem;color:var(--text-dark);margin-bottom:16px;" />
        <button class="btn-teal" onclick="openView('month')" style="width:100%;">Open Planner &rarr;</button>
      </div>
    </div>
  `;
}

function updateCustomCover(val) {
  state.customCover = val;
  localStorage.setItem('hadarah_custom_cover', val);
  const brandCorner = document.querySelector('.cover-spread');
  if (brandCorner) renderCoverPage(document.getElementById('appContainer'));
}

function renderWeekPage(container) {
  const start = new Date(state.selectedDate);
  start.setDate(start.getDate() - start.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  let cards = '';
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = formatKey(d);
    const evs = (state.events[key] || []).map(e => `<div class="mini-badge">${e.icon || '•'} ${e.time || ''} ${e.title}</div>`).join('');
    const tds = (state.todos && state.todos[key] ? state.todos[key] : []).slice(0, 3).map(t => `<div style="font-size:0.8rem;color:var(--text-muted);">${t.done ? '☑' : '☐'} ${t.text}</div>`).join('');
    cards += `
      <div class="w-card" onclick="openDay(${d.getFullYear()},${d.getMonth()},${d.getDate()})" style="cursor:pointer;">
        <h3 style="display:flex;justify-content:space-between;">
          <span>${d.toLocaleDateString('en-US', { weekday: 'short' })}</span>
          <span style="color:var(--orange-warm);">${months[d.getMonth()].slice(0, 3)} ${d.getDate()}</span>
        </h3>
        <div style="display:flex;flex-direction:column;gap:4px;">${evs}${tds || (!evs ? '<span style="font-size:0.8rem;color:var(--text-muted);font-style:italic;">Tap to plan day...</span>' : '')}</div>
      </div>`;
  }

  container.innerHTML = `
    <div class="month-header">
      <button class="btn-outline" onclick="changeWeek(-7)">&larr; Prev Week</button>
      <h2 class="month-title">${months[start.getMonth()]} ${start.getDate()} – ${end.getDate()}</h2>
      <button class="btn-outline" onclick="changeWeek(7)">Next Week &rarr;</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;">${cards}</div>
  `;
}

function renderMonthShell(container) {
  const year = state.viewDate.getFullYear();
  const month = state.viewDate.getMonth();
  container.innerHTML = `
    <div class="month-header">
      <button class="btn-outline" onclick="changeMonth(-1)">&larr; Prev</button>
      <h2 class="month-title">${months[month]} ${year}</h2>
      <button class="btn-outline" onclick="changeMonth(1)">Next &rarr;</button>
    </div>
    <div class="sub-tabs">
      <button class="tab-btn ${state.monthTab === 'calendar' ? 'active' : ''}" onclick="setMonthTab('calendar')">Calendar</button>
      <button class="tab-btn ${state.monthTab === 'reflections' ? 'active' : ''}" onclick="setMonthTab('reflections')">Daily Reflections</button>
      <button class="tab-btn ${state.monthTab === 'habits' ? 'active' : ''}" onclick="setMonthTab('habits')">Habit Tracker</button>
      <button class="tab-btn ${state.monthTab === 'lists' ? 'active' : ''}" onclick="setMonthTab('lists')">Lists &amp; Budget</button>
    </div>
    <div id="monthTabContent"></div>
  `;
  const content = document.getElementById('monthTabContent');
  if (state.monthTab === 'calendar') renderCalendarGrid(content, year, month);
  else if (state.monthTab === 'reflections') renderReflectionsTab(content, year, month);
  else if (state.monthTab === 'habits') renderHabitsTab(content);
  else if (state.monthTab === 'lists') renderListsTab(content);
}

function renderCalendarGrid(target, year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let html = `<div class="calendar-grid">` + ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w => `<div class="weekday-label">${w}</div>`).join('');
  for (let i = 0; i < firstDay; i++) html += `<div class="day-cell empty"></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month, day);
    const isToday = isSameDay(dateObj, state.today);
    const badges = (state.events[formatKey(dateObj)] || []).map(e => `<span class="mini-badge">${e.icon || '•'} ${e.title}</span>`).join('');
    html += `<div class="day-cell ${isToday ? 'is-today' : ''}" onclick="openDay(${year},${month},${day})"><div class="day-num">${day}</div><div class="day-badges">${badges}</div></div>`;
  }
  target.innerHTML = html + `</div>`;
}

function changeWeek(delta) { state.selectedDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), state.selectedDate.getDate() + delta); render(); }
function changeMonth(delta) { state.viewDate = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() + delta, 1); render(); }
function changeDay(delta) { state.selectedDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), state.selectedDate.getDate() + delta); state.viewDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), 1); render(); }
function setMonthTab(tab) { state.monthTab = tab; render(); }
function openDay(y, m, d) { state.selectedDate = new Date(y, m, d); state.currentView = 'day'; render(); }

document.getElementById('todayBtn').onclick = () => { state.today = new Date(); state.viewDate = new Date(); state.selectedDate = new Date(); state.currentView = 'day'; render(); };
document.getElementById('viewMonthBtn').onclick = () => { state.currentView = 'month'; render(); };
document.getElementById('viewDayBtn').onclick = () => { state.currentView = 'day'; render(); };
