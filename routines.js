state.dayRoutines = JSON.parse(localStorage.getItem('hadarah_day_routines') || '{}');
state.routineStep = Number(localStorage.getItem('hadarah_routine_step') || 60);
state.selfcareSlots = JSON.parse(localStorage.getItem('hadarah_selfcare_slots') || '[]');
state.bookshelf = JSON.parse(localStorage.getItem('hadarah_bookshelf') || '[]');

function openTodayRoutine() {
  state.today = new Date();
  state.selectedDate = new Date();
  state.viewDate = new Date();
  openTemplate('rhythm');
}

function setRoutineStep(mins) {
  state.routineStep = mins;
  localStorage.setItem('hadarah_routine_step', String(mins));
  render();
}

function formatMinsLabel(totalMins) {
  if (totalMins === 1439) return '11:59 PM';
  const h = Math.floor(totalMins / 60);
  const m = String(totalMins % 60).padStart(2, '0');
  if (h === 0) return `12:${m} AM`;
  if (h < 12) return `${h}:${m} AM`;
  if (h === 12) return `12:${m} PM`;
  return `${h - 12}:${m} PM`;
}

function getSlotEntry(saved, slotKey) {
  const raw = saved[slotKey];
  if (!raw) return { text: '', done: false };
  return typeof raw === 'string' ? { text: raw, done: false } : raw;
}

function renderRhythmPage(container) {
  const key = formatKey(state.selectedDate);
  const savedSlots = state.dayRoutines[key] || {};
  const dayEvents = state.events[key] || [];
  const step = state.routineStep === 30 ? 30 : 60;
  const dateLabel = state.selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  const slots = [];
  for (let mins = 0; mins < 1440; mins += step) slots.push(mins);
  slots.push(1439);

  const rowsHtml = slots.map(mins => {
    const slotKey = String(mins);
    const entry = getSlotEntry(savedSlots, slotKey);
    const hh = String(Math.floor(mins / 60)).padStart(2, '0');
    const isHalf = mins % 60 === 30;
    const matched = dayEvents.filter(e => {
      if (!e.time || !e.time.startsWith(hh + ':')) return false;
      const evMin = parseInt(e.time.split(':')[1] || '0', 10);
      return step === 60 ? true : (isHalf ? evMin >= 30 : evMin < 30);
    });
    const evBadges = matched.map(e => `<span class="mini-badge" style="margin-right:6px;">${e.icon || '•'} ${e.time} ${e.title}</span>`).join('');
    const doneStyle = entry.done ? 'text-decoration:line-through;color:var(--text-muted);' : '';

    return `
      <div class="hour-slot-row" style="${mins === 1439 ? 'border-bottom:none;' : ''}">
        <input type="checkbox" ${entry.done ? 'checked' : ''} onchange="toggleHourSlot('${key}','${slotKey}')" style="cursor:pointer;accent-color:var(--teal-deep);" />
        <span class="hour-label" style="${mins === 1439 ? 'color:var(--orange-warm);' : ''}">${formatMinsLabel(mins)}</span>
        <div style="flex:1;display:flex;flex-direction:column;gap:4px;">
          ${evBadges ? `<div>${evBadges}</div>` : ''}
          <input type="text" class="hour-input" style="${doneStyle}" value="${(entry.text || '').replace(/"/g, '&quot;')}"
            placeholder="${mins === 1439 ? 'End-of-day wind-down & lights out...' : 'Routine anchor or plan...'}"
            oninput="saveHourSlot('${key}','${slotKey}',this.value)" />
        </div>
      </div>`;
  }).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <div style="text-align:center;">
        <h2 class="month-title">24-Hour Daily Routine</h2>
        <p style="color:var(--orange-warm);font-style:italic;font-size:0.85rem;margin-bottom:6px;">${dateLabel}</p>
        <div style="display:inline-flex;gap:6px;">
          <button class="tab-btn ${step === 60 ? 'active' : ''}" onclick="setRoutineStep(60)">1-Hour</button>
          <button class="tab-btn ${step === 30 ? 'active' : ''}" onclick="setRoutineStep(30)">30-Min Intervals</button>
        </div>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn-outline" onclick="changeDay(-1)">&larr;</button>
        <button class="btn-outline" onclick="changeDay(1)">&rarr;</button>
      </div>
    </div>
    <div class="w-card" style="max-height:64vh;overflow-y:auto;">${rowsHtml}</div>
  `);
}

function saveHourSlot(key, slot, val) {
  if (!state.dayRoutines[key]) state.dayRoutines[key] = {};
  const cur = getSlotEntry(state.dayRoutines[key], slot);
  state.dayRoutines[key][slot] = { text: val, done: cur.done };
  localStorage.setItem('hadarah_day_routines', JSON.stringify(state.dayRoutines));
}

function toggleHourSlot(key, slot) {
  if (!state.dayRoutines[key]) state.dayRoutines[key] = {};
  const cur = getSlotEntry(state.dayRoutines[key], slot);
  state.dayRoutines[key][slot] = { text: cur.text, done: !cur.done };
  localStorage.setItem('hadarah_day_routines', JSON.stringify(state.dayRoutines));
  render();
}
