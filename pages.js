function renderIndexPage(container) {
  const year = state.viewDate.getFullYear();
  decoratePage(container, `
    <div style="text-align:center;margin-bottom:20px;">
      <h2 style="color:var(--teal-deep);font-size:1.85rem;font-weight:normal;letter-spacing:3px;">MASTER INDEX</h2>
      <p style="color:var(--orange-warm);font-style:italic;font-size:0.9rem;">Tap a section header for its cardstock divider, or jump straight to any page</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;">
      <div class="w-card">
        <h3 style="cursor:pointer;" onclick="openDivider('yearly')">I. Vision &amp; Goals &rarr;</h3>
        <div class="todo-row"><a href="#" onclick="openView('year','next');return false;" style="color:var(--teal-deep);text-decoration:none;">📅 ${year} Year at a Glance</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('goals');return false;" style="color:var(--teal-deep);text-decoration:none;">✨ Monthly Goals &amp; Intentions</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('vision');return false;" style="color:var(--teal-deep);text-decoration:none;">🌿 Vision &amp; Inspiration Board</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('gratitude');return false;" style="color:var(--teal-deep);text-decoration:none;">💛 Gratitude &amp; Daily Wins Log</a></div>
      </div>
      <div class="w-card">
        <h3 style="cursor:pointer;" onclick="openDivider('rhythms')">II. Routines &amp; Reflections &rarr;</h3>
        <div class="todo-row"><a href="#" onclick="openTodayRoutine();return false;" style="color:var(--teal-deep);text-decoration:none;">⏰ Today's 24-Hr Daily Routine</a></div>
        <div class="todo-row"><a href="#" onclick="jumpMonthSub('reflections');return false;" style="color:var(--teal-deep);text-decoration:none;">🌸 Daily Mood &amp; Reflections</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('notes');return false;" style="color:var(--teal-deep);text-decoration:none;">✍️ Freeform Notes &amp; Brain Dump</a></div>
      </div>
      <div class="w-card">
        <h3 style="cursor:pointer;" onclick="openDivider('home')">III. Home, Events &amp; Travel &rarr;</h3>
        <div class="todo-row"><a href="#" onclick="openTemplate('meals');return false;" style="color:var(--teal-deep);text-decoration:none;">🥗 Weekly Meal Planner</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('cleaning');return false;" style="color:var(--teal-deep);text-decoration:none;">🏡 Home &amp; Cleaning Rhythm</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('travel');return false;" style="color:var(--teal-deep);text-decoration:none;">✈️ Travel &amp; Getaway Planner</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('events_gifts');return false;" style="color:var(--teal-deep);text-decoration:none;">🎁 Birthdays, Gifts &amp; Event Prep</a></div>
      </div>
      <div class="w-card">
        <h3 style="cursor:pointer;" onclick="openDivider('wellness')">IV. Wellness &amp; Budget &rarr;</h3>
        <div class="todo-row"><a href="#" onclick="jumpMonthSub('habits');return false;" style="color:var(--teal-deep);text-decoration:none;">💧 Habit Tracker &amp; Reward Jar</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('selfcare');return false;" style="color:var(--teal-deep);text-decoration:none;">🛁 Sleep &amp; Self-Care Rituals</a></div>
        <div class="todo-row"><a href="#" onclick="openTemplate('books');return false;" style="color:var(--teal-deep);text-decoration:none;">📚 Digital Bookshelf &amp; Media</a></div>
        <div class="todo-row"><a href="#" onclick="jumpMonthSub('lists');return false;" style="color:var(--teal-deep);text-decoration:none;">💰 Budget &amp; Shopping Lists</a></div>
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

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="changeWeek(-7)">&larr; Prev Week</button>
      <h2 class="month-title">${months[start.getMonth()]} ${start.getDate()} – ${end.getDate()}</h2>
      <button class="btn-outline" onclick="changeWeek(7)">Next Week &rarr;</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;">${cards}</div>
  `);
}

state.monthNotes = JSON.parse(localStorage.getItem('hadarah_month_notes') || '{}');

function saveMonthNotes(mk, val) {
  state.monthNotes[mk] = val;
  localStorage.setItem('hadarah_month_notes', JSON.stringify(state.monthNotes));
}

function renderMonthShell(container) {
  const year = state.viewDate.getFullYear();
  const month = state.viewDate.getMonth();
  decoratePage(container, `
    <div class="gold-banner-frame">
      <button class="btn-outline" onclick="changeMonth(-1)">&larr; Prev</button>
      <h2 class="month-title">${months[month]} ${year}</h2>
      <button class="btn-outline" onclick="changeMonth(1)">Next &rarr;</button>
    </div>
    <div class="sub-tabs" style="justify-content:center;">
      <button class="tab-btn ${state.monthTab === 'calendar' ? 'active' : ''}" onclick="setMonthTab('calendar')">Calendar</button>
      <button class="tab-btn ${state.monthTab === 'reflections' ? 'active' : ''}" onclick="setMonthTab('reflections')">Daily Reflections</button>
      <button class="tab-btn ${state.monthTab === 'habits' ? 'active' : ''}" onclick="setMonthTab('habits')">Habit Tracker</button>
      <button class="tab-btn ${state.monthTab === 'lists' ? 'active' : ''}" onclick="setMonthTab('lists')">Lists &amp; Budget</button>
    </div>
    <div id="monthTabContent"></div>
  `);

  const content = document.getElementById('monthTabContent');
  if (state.monthTab === 'calendar') renderCalendarGrid(content, year, month);
  else if (state.monthTab === 'reflections') renderReflectionsTab(content, year, month);
  else if (state.monthTab === 'habits') renderHabitsTab(content);
  else if (state.monthTab === 'lists') renderListsTab(content);
}

function renderCalendarGrid(target, year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const mk = `${year}-${String(month + 1).padStart(2, '0')}`;
  const wkClasses = ['wk-teal', 'wk-orange', 'wk-cream', 'wk-orange', 'wk-teal', 'wk-cream', 'wk-cream'];
  const wkNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

  let grid = `<div class="calendar-grid">` + wkNames.map((w, idx) =>
    `<div class="weekday-pill ${wkClasses[idx]}">${w}</div>`).join('');
  for (let i = 0; i < firstDay; i++) grid += `<div class="day-cell empty"></div>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(year, month, day);
    const isToday = isSameDay(dateObj, state.today);
    const badges = (state.events[formatKey(dateObj)] || []).map(e => `<span class="mini-badge">${e.icon || '•'} ${e.title}</span>`).join('');
    grid += `<div class="day-cell ${isToday ? 'is-today' : ''}" onclick="openDay(${year},${month},${day})"><div class="day-num">${day}</div><div class="day-badges">${badges}</div></div>`;
  }
  grid += `</div>`;

  target.innerHTML = `
    <div class="month-spread-wrap">
      <div>${grid}</div>
      <aside class="month-notes-col">
        <h3 class="notes-script-head">Notes</h3>
        <textarea class="dotted-notes-pad" placeholder="Monthly focus, reminders, and notes..."
          oninput="saveMonthNotes('${mk}',this.value)">${state.monthNotes[mk] || ''}</textarea>
      </aside>
    </div>`;
}
