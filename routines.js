state.dayRoutines = JSON.parse(localStorage.getItem('hadarah_day_routines') || '{}');
state.selfcareSlots = JSON.parse(localStorage.getItem('hadarah_selfcare_slots') || '[]');
state.bookshelf = JSON.parse(localStorage.getItem('hadarah_bookshelf') || '[]');

function openTodayRoutine() {
  state.today = new Date();
  state.selectedDate = new Date();
  state.viewDate = new Date();
  openTemplate('rhythm');
}

function openDateRoutine(y, m, d) {
  state.selectedDate = new Date(y, m, d);
  state.viewDate = new Date(y, m, 1);
  openTemplate('rhythm');
}

function formatHourLabel(h) {
  if (h === 0) return '12:00 AM';
  if (h < 12) return `${h}:00 AM`;
  if (h === 12) return '12:00 PM';
  return `${h - 12}:00 PM`;
}

function renderRhythmPage(container) {
  const key = formatKey(state.selectedDate);
  const savedSlots = state.dayRoutines[key] || {};
  const dayEvents = state.events[key] || [];
  const dateLabel = state.selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  let rowsHtml = '';
  for (let h = 0; h < 24; h++) {
    const hh = String(h).padStart(2, '0');
    const matchedEvs = dayEvents.filter(e => (e.time || '').startsWith(hh + ':'));
    const evBadges = matchedEvs.map(e => `<span class="mini-badge" style="margin-right:6px;">${e.icon || '•'} ${e.time} ${e.title}</span>`).join('');
    rowsHtml += `
      <div class="hour-slot-row">
        <span class="hour-label">${formatHourLabel(h)}</span>
        <div style="flex:1;display:flex;flex-direction:column;gap:4px;">
          ${evBadges ? `<div>${evBadges}</div>` : ''}
          <input type="text" class="hour-input" value="${(savedSlots[h] || '').replace(/"/g, '&quot;')}"
            placeholder="Routine anchor or plan..." oninput="saveHourSlot('${key}',${h},this.value)" />
        </div>
      </div>`;
  }

  rowsHtml += `
    <div class="hour-slot-row" style="border-bottom:none;">
      <span class="hour-label" style="color:var(--orange-warm);">11:59 PM</span>
      <input type="text" class="hour-input" value="${(savedSlots['2359'] || '').replace(/"/g, '&quot;')}"
        placeholder="End-of-day wind-down & lights out..." oninput="saveHourSlot('${key}','2359',this.value)" />
    </div>`;

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <div style="text-align:center;">
        <h2 class="month-title">24-Hour Daily Routine</h2>
        <p style="color:var(--orange-warm);font-style:italic;font-size:0.86rem;">${dateLabel}</p>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn-outline" onclick="changeDay(-1)">&larr;</button>
        <button class="btn-outline" onclick="changeDay(1)">&rarr;</button>
      </div>
    </div>
    <div class="w-card" style="max-height:66vh;overflow-y:auto;">${rowsHtml}</div>
  `);
}

function saveHourSlot(key, slot, val) {
  if (!state.dayRoutines[key]) state.dayRoutines[key] = {};
  state.dayRoutines[key][slot] = val;
  localStorage.setItem('hadarah_day_routines', JSON.stringify(state.dayRoutines));
}
