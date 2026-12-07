state.reflections = JSON.parse(localStorage.getItem('hadarah_reflections') || '{}');
state.habits = JSON.parse(localStorage.getItem('hadarah_habits') || '["💧 Drink 64oz Water","🙏 Prayer & Quiet Time","📖 Reading (15 mins)","✍️ Daily Journaling"]');
state.habitLogs = JSON.parse(localStorage.getItem('hadarah_habit_logs') || '{}');
state.shopping = JSON.parse(localStorage.getItem('hadarah_shopping') || '[]');
state.budget = JSON.parse(localStorage.getItem('hadarah_budget') || '[]');

const presetHabits = [
  '💧 Drink 64oz Water', '🙏 Prayer & Quiet Time', '📖 Reading (15 mins)',
  '✍️ Daily Journaling', '🌿 Mindful Movement / Walk', '😴 7+ Hours Restful Sleep',
  '🥗 Nourishing Meals', '💛 Daily Gratitude'
];

function getStreak(habit) {
  let streak = 0;
  const d = new Date(state.today);
  while (true) {
    const k = formatKey(d);
    if ((state.habitLogs[k] || []).includes(habit)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function renderReflectionsTab(target, year, month) {
  const key = formatKey(state.selectedDate);
  const entry = state.reflections[key] || { mood: '🌿 Peaceful', text: '' };
  const moods = ['🌿 Peaceful', '💛 Grateful', '✨ Energized', '😴 Tired', '🌧️ Overwhelmed', '🌸 Joyful'];
  const moodBtns = moods.map(m =>
    `<button class="mood-chip ${entry.mood === m ? 'selected' : ''}" onclick="setMood('${key}', '${m}')">${m}</button>`
  ).join('');

  target.innerHTML = `
    <div class="w-card">
      <h3>Daily Reflection — ${state.selectedDate.toDateString()}</h3>
      <div style="margin-bottom:10px;">
        <label style="font-size:0.85rem;color:var(--text-muted);">Jump to Date: </label>
        <input type="date" value="${key}" onchange="jumpRefDate(this.value)" style="padding:5px 10px;border-radius:10px;border:1px solid var(--gold-light);" />
      </div>
      <div class="mood-bar">${moodBtns}</div>
      <textarea class="lined-journal" placeholder="Pour your heart, prayers, and reflections onto today's page..." oninput="saveReflectionText('${key}', this.value)">${entry.text}</textarea>
    </div>
  `;
}

function renderHabitsTab(target) {
  const todayKey = formatKey(state.today);
  const doneToday = state.habitLogs[todayKey] || [];
  const totalGems = Object.values(state.habitLogs).reduce((sum, arr) => sum + arr.length, 0);
  const gems = ['🌸', '✨', '🌿', '💛', '🌼'].map((g, idx) => g);
  const jarHtml = Array.from({ length: Math.min(totalGems, 35) }, (_, i) =>
    `<span class="jar-gem">${gems[i % gems.length]}</span>`
  ).join('');

  const options = presetHabits.map(h => `<option value="${h}">${h}</option>`).join('');
  const listHtml = state.habits.map((h, i) => {
    const checked = doneToday.includes(h);
    const streak = getStreak(h);
    return `
      <div class="habit-row">
        <label style="cursor:pointer;flex:1;">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleHabit('${todayKey}', '${h.replace(/'/g, "\\'")}')" />
          <span>${h}</span>
        </label>
        <span class="streak-pill">🔥 ${streak}d</span>
        <button class="del-btn" onclick="removeHabit(${i})">✕</button>
      </div>`;
  }).join('');

  target.innerHTML = `
    <div class="wellness-grid">
      <div class="w-card">
        <h3>Daily Wellness Habits (${todayKey})</h3>
        <div class="todo-input-row">
          <select id="presetHabitSel" style="flex:1;padding:8px;border-radius:10px;border:1px solid var(--gold-light);">${options}</select>
          <button class="btn-teal" onclick="addPresetHabit()">+ Add</button>
        </div>
        <div class="todo-input-row">
          <input type="text" id="customHabitIn" placeholder="Or type your own habit..." />
          <button class="btn-gold" onclick="addCustomHabit()">Add</button>
        </div>
        <div>${listHtml}</div>
      </div>
      <div class="w-card jar-box">
        <h3>Wellness Reward Jar</h3>
        <p style="font-size:0.85rem;color:var(--text-muted);">Every completed habit adds a bloom to your jar!</p>
        <div class="jar-vessel">${jarHtml}</div>
        <strong style="color:var(--teal-deep);">${totalGems} Blooms Collected</strong>
      </div>
    </div>
  `;
}

function renderListsTab(target) {
  const shopHtml = state.shopping.map((item, i) => `
    <div class="todo-row ${item.done ? 'done' : ''}">
      <label style="cursor:pointer;">
        <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleShop(${i})" />
        <span>${item.text}</span>
      </label>
      <button class="del-btn" onclick="delShop(${i})">✕</button>
    </div>`).join('');

  let balance = 0;
  const budHtml = state.budget.map((b, i) => {
    const amt = parseFloat(b.amount) || 0;
    balance += b.type === 'income' ? amt : -amt;
    const sign = b.type === 'income' ? '+' : '-';
    return `
      <div class="todo-row">
        <span>${b.label}</span>
        <strong style="color:${b.type === 'income' ? 'var(--teal-deep)' : 'var(--orange-warm)'};">${sign}$${amt.toFixed(2)}
          <button class="del-btn" onclick="delBudget(${i})">✕</button>
        </strong>
      </div>`;
  }).join('');

  target.innerHTML = `
    <div class="wellness-grid">
      <div class="w-card">
        <h3>Shopping &amp; Errands List</h3>
        <div class="todo-input-row">
          <input type="text" id="shopIn" placeholder="Add item..." onkeydown="if(event.key==='Enter') addShop()" />
          <button class="btn-teal" onclick="addShop()">Add</button>
        </div>
        <div>${shopHtml}</div>
      </div>
      <div class="w-card">
        <h3>Monthly Budget (Balance: $${balance.toFixed(2)})</h3>
        <div class="todo-input-row">
          <select id="budType" style="padding:8px;border-radius:10px;border:1px solid var(--gold-light);">
            <option value="expense">Expense (-)</option>
            <option value="income">Income (+)</option>
          </select>
          <input type="text" id="budLabel" placeholder="Description" />
          <input type="number" id="budAmt" placeholder="$0" style="max-width:85px;" />
          <button class="btn-gold" onclick="addBudget()">+</button>
        </div>
        <div>${budHtml}</div>
      </div>
    </div>
  `;
}

function jumpRefDate(val) { if (val) { state.selectedDate = new Date(val + 'T12:00:00'); render(); } }
function setMood(k, m) { if (!state.reflections[k]) state.reflections[k] = { text: '' }; state.reflections[k].mood = m; localStorage.setItem('hadarah_reflections', JSON.stringify(state.reflections)); render(); }
function saveReflectionText(k, txt) { if (!state.reflections[k]) state.reflections[k] = { mood: '🌿 Peaceful' }; state.reflections[k].text = txt; localStorage.setItem('hadarah_reflections', JSON.stringify(state.reflections)); }
function addPresetHabit() { const v = document.getElementById('presetHabitSel').value; if (!state.habits.includes(v)) { state.habits.push(v); localStorage.setItem('hadarah_habits', JSON.stringify(state.habits)); render(); } }
function addCustomHabit() { const v = document.getElementById('customHabitIn').value.trim(); if (v && !state.habits.includes(v)) { state.habits.push(v); localStorage.setItem('hadarah_habits', JSON.stringify(state.habits)); render(); } }
function removeHabit(i) { state.habits.splice(i, 1); localStorage.setItem('hadarah_habits', JSON.stringify(state.habits)); render(); }
function toggleHabit(k, h) { if (!state.habitLogs[k]) state.habitLogs[k] = []; const idx = state.habitLogs[k].indexOf(h); if (idx > -1) state.habitLogs[k].splice(idx, 1); else state.habitLogs[k].push(h); localStorage.setItem('hadarah_habit_logs', JSON.stringify(state.habitLogs)); render(); }
function addShop() { const v = document.getElementById('shopIn').value.trim(); if (v) { state.shopping.push({ text: v, done: false }); localStorage.setItem('hadarah_shopping', JSON.stringify(state.shopping)); render(); } }
function toggleShop(i) { state.shopping[i].done = !state.shopping[i].done; localStorage.setItem('hadarah_shopping', JSON.stringify(state.shopping)); render(); }
function delShop(i) { state.shopping.splice(i, 1); localStorage.setItem('hadarah_shopping', JSON.stringify(state.shopping)); render(); }
function addBudget() { const label = document.getElementById('budLabel').value.trim(); const amount = document.getElementById('budAmt').value; const type = document.getElementById('budType').value; if (label && amount) { state.budget.push({ label, amount, type }); localStorage.setItem('hadarah_budget', JSON.stringify(state.budget)); render(); } }
function delBudget(i) { state.budget.splice(i, 1); localStorage.setItem('hadarah_budget', JSON.stringify(state.budget)); render(); }
render();

