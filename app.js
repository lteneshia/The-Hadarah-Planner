const state = {
  today: new Date(),
  viewDate: new Date(),
  selectedDate: new Date(),
  currentView: 'month',
  monthTab: 'calendar',
  events: JSON.parse(localStorage.getItem('hadarah_events') || '{}')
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
  document.getElementById('viewMonthBtn').classList.toggle('active', state.currentView === 'month');
  document.getElementById('viewDayBtn').classList.toggle('active', state.currentView === 'day');

  if (state.currentView === 'month') {
    renderMonthShell(container);
  } else {
   renderDailyPage(container);
  }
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

function renderCalendarGrid(target, year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  let html = `<div class="calendar-grid">`;
  weekdays.forEach(w => html += `<div class="weekday-label">${w}</div>`);

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="day-cell empty"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month, day);
    const key = formatKey(dateObj);
    const isToday = isSameDay(dateObj, state.today);
    const dayEvents = state.events[key] || [];
    const badges = dayEvents.map(e => `<span class="mini-badge">${e.icon || '•'} ${e.title}</span>`).join('');

    html += `
      <div class="day-cell ${isToday ? 'is-today' : ''}" onclick="openDay(${year}, ${month}, ${day})">
        <div class="day-num">${day}</div>
        <div class="day-badges">${badges}</div>
      </div>
    `;
  }
  html += `</div>`;
  target.innerHTML = html;
}

function renderDayPlaceholder(container) {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  container.innerHTML = `
    <div class="month-header">
      <button class="btn-outline" onclick="changeDay(-1)">&larr; Prev Day</button>
      <h2 class="month-title">${state.selectedDate.toLocaleDateString('en-US', options)}</h2>
      <button class="btn-outline" onclick="changeDay(1)">Next Day &rarr;</button>
    </div>
    <p style="color:var(--text-muted);margin-top:12px;">Daily hourly schedule, smart event banners, and lined reflections coming in Phase 2!</p>
  `;
}

function changeMonth(delta) {
  state.viewDate = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() + delta, 1);
  render();
}

function changeDay(delta) {
  state.selectedDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), state.selectedDate.getDate() + delta);
  state.viewDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), 1);
  render();
}

function setMonthTab(tab) {
  state.monthTab = tab;
  render();
}

function openDay(y, m, d) {
  state.selectedDate = new Date(y, m, d);
  state.currentView = 'day';
  render();
}

document.getElementById('todayBtn').onclick = () => {
  state.today = new Date();
  state.viewDate = new Date();
  state.selectedDate = new Date();
  render();
};

document.getElementById('viewMonthBtn').onclick = () => { state.currentView = 'month'; render(); };
document.getElementById('viewDayBtn').onclick = () => { state.currentView = 'day'; render(); };

render();
