state.reflections = JSON.parse(localStorage.getItem('hadarah_reflections') || '{}');
state.habits = JSON.parse(localStorage.getItem('hadarah_habits') || '["💧 Water Tracker (8 Glasses)","🙏 Prayer & Quiet Time","📖 Reading Log","✍️ Daily Journaling"]');
state.habitLogs = JSON.parse(localStorage.getItem('hadarah_habit_logs') || '{}');
state.habitDetails = JSON.parse(localStorage.getItem('hadarah_habit_details') || '{}');
state.shopping = JSON.parse(localStorage.getItem('hadarah_shopping') || '[]');
state.budget = JSON.parse(localStorage.getItem('hadarah_budget') || '[]');

const presetHabits = [
  '💧 Water Tracker (8 Glasses)', '🙏 Prayer & Quiet Time', '📖 Reading Log',
  '✍️ Daily Journaling', '🌿 Mindful Movement', '😴 Restful Sleep', '💛 Daily Gratitude'
];

function saveHabitState() {
  localStorage.setItem('hadarah_habits', JSON.stringify(state.habits));
  localStorage.setItem('hadarah_habit_logs', JSON.stringify(state.habitLogs));
  localStorage.setItem('hadarah_habit_details', JSON.stringify(state.habitDetails));
}

function getStreak(habit) {
  let streak = 0;
  const d = new Date(state.today);
  while ((state.habitLogs[formatKey(d)] || []).includes(habit)) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function renderReflectionsTab(target) {
  const key = formatKey(state.selectedDate);
  const entry = state.reflections[key] || { mood: '🌿 Peaceful', text: '' };
  const moods = ['🌿 Peaceful', '💛 Grateful', '✨ Energized', '😴 Tired', '🌧️ Overwhelmed', '🌸 Joyful'];
  const moodBtns = moods.map(m =>
    `<button class="mood-chip ${entry.mood === m ? 'selected' : ''}" onclick="setMood('${key}','${m}')">${m}</button>`
  ).join('');

  target.innerHTML = `
    <div class="stationery-frame">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <h3 style="border:none;margin:0;padding:0;">Daily Reflection — ${state.selectedDate.toDateString()}</h3>
        <input type="date" value="${key}" onchange="jumpRefDate(this.value)" class="clean-input" />
      </div>
      <div class="mood-bar">${moodBtns}</div>
      <textarea class="lined-journal" placeholder="Pour your heart, thoughts, and reflections onto today's page..." oninput="saveReflectionText('${key}',this.value)">${entry.text}</textarea>
    </div>`;
}

function renderHabitWidget(h, todayKey) {
  const det = (state.habitDetails[todayKey] && state.habitDetails[todayKey][h]) || {};
  const safeH = h.replace(/'/g, "\\'");

  if (h.includes('Water')) {
    const count = det.glasses || 0;
    const drops = Array.from({ length: 8 }, (_, idx) =>
      `<button class="water-drop ${idx < count ? 'filled' : ''}" onclick="setWater('${todayKey}','${safeH}',${idx + 1})">${idx < count ? '💧' : '○'}</button>`
    ).join('');
    return `<div class="habit-widget-box"><div class="water-row">${drops}</div><span class="mini-note">${count}/8 glasses</span></div>`;
  }
  if (h.includes('Prayer') || h.includes('Quiet')) {
    return `<div class="habit-widget-box" style="display:flex;gap:6px;flex-wrap:wrap;">
      <input type="time" value="${det.time || '06:30'}" onchange="setHabitMeta('${todayKey}','${safeH}','time',this.value)" class="clean-input" />
      <input type="text" value="${(det.note || '').replace(/"/g, '&quot;')}" placeholder="Focus or notes..." onchange="setHabitMeta('${todayKey}','${safeH}','note',this.value)" class="clean-input" style="flex:1;" />
      <button class="btn-outline" style="padding:4px 10px;min-height:30px;font-size:0.78rem;" onclick="syncHabitToCal('${todayKey}','${safeH}')">+ Calendar</button>
    </div>`;
  }
  if (h.includes('Reading')) {
    return `<div class="habit-widget-box" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
      <input type="text" value="${(det.title || '').replace(/"/g, '&quot;')}" placeholder="Book title..." onchange="setHabitMeta('${todayKey}','${safeH}','title',this.value)" class="clean-input" />
      <input type="text" value="${(det.author || '').replace(/"/g, '&quot;')}" placeholder="Author..." onchange="setHabitMeta('${todayKey}','${safeH}','author',this.value)" class="clean-input" />
      <input type="text" value="${(det.pages || '').replace(/"/g, '&quot;')}" placeholder="Pages read..." onchange="setHabitMeta('${todayKey}','${safeH}','pages',this.value)" class="clean-input" />
      <input type="text" value="${(det.note || '').replace(/"/g, '&quot;')}" placeholder="Takeaway..." onchange="setHabitMeta('${todayKey}','${safeH}','note',this.value)" class="clean-input" />
    </div>`;
  }
  return `<div class="habit-widget-box">
    <input type="text" value="${(det.note || '').replace(/"/g, '&quot;')}" placeholder="Optional note or progress..." onchange="setHabitMeta('${todayKey}','${safeH}','note',this.value)" class="clean-input" style="width:100%;" />
  </div>`;
}
