function renderHabitsTab(target) {
  const todayKey = formatKey(state.today);
  const doneToday = state.habitLogs[todayKey] || [];
  const totalGems = Object.values(state.habitLogs).reduce((sum, arr) => sum + arr.length, 0);
  const gems = ['🌸', '✨', '🌿', '💛', '🌼'];
  const jarHtml = Array.from({ length: Math.min(totalGems, 32) }, (_, i) => `<span class="jar-gem">${gems[i % gems.length]}</span>`).join('');

  const options = presetHabits.map(h => `<option value="${h}">${h}</option>`).join('');
  const listHtml = state.habits.map((h, i) => {
    const checked = doneToday.includes(h);
    const safeH = h.replace(/'/g, "\\'");
    return `
      <div class="habit-card-item">
        <div class="habit-row" style="border:none;padding:0;">
          <label style="cursor:pointer;flex:1;font-weight:bold;color:var(--teal-deep);">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleHabit('${todayKey}','${safeH}')" />
            <span>${h}</span>
          </label>
          <span class="streak-pill">🔥 ${getStreak(h)}d</span>
          <button class="del-btn" onclick="removeHabit(${i})">✕</button>
        </div>
        ${renderHabitWidget(h, todayKey)}
      </div>`;
  }).join('');

  target.innerHTML = `
    <div class="wellness-grid">
      <div class="w-card">
        <h3>Daily Wellness &amp; Trackers (${todayKey})</h3>
        <div class="todo-input-row">
          <select id="presetHabitSel" class="clean-input" style="flex:1;">${options}</select>
          <button class="btn-teal" onclick="addPresetHabit()">+ Add</button>
        </div>
        <div class="todo-input-row">
          <input type="text" id="customHabitIn" class="clean-input" placeholder="Or create custom tracker..." />
          <button class="btn-gold" onclick="addCustomHabit()">Add</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">${listHtml}</div>
      </div>
      <div class="w-card jar-box" style="align-self:start;">
        <h3>Wellness Reward Jar</h3>
        <p class="mini-note">Every completed habit adds a bloom to your keepsake jar.</p>
        <div class="jar-vessel">${jarHtml}</div>
        <strong style="color:var(--teal-deep);">${totalGems} Blooms Collected</strong>
      </div>
    </div>`;
}

function renderListsTab(target) {
  const mk = `${state.viewDate.getFullYear()}-${String(state.viewDate.getMonth() + 1).padStart(2, '0')}`;
  const monthBudget = state.budget.filter(b => !b.month || b.month === mk);
  let balance = 0;
  const budHtml = monthBudget.map((b) => {
    const realIdx = state.budget.indexOf(b);
    const amt = parseFloat(b.amount) || 0;
    balance += b.type === 'income' ? amt : -amt;
    return `<div class="todo-row"><span>${b.label}</span><strong style="color:${b.type === 'income' ? 'var(--teal-deep)' : 'var(--orange-warm)'};">${b.type === 'income' ? '+' : '-'}$${amt.toFixed(2)} <button class="del-btn" onclick="delBudget(${realIdx})">✕</button></strong></div>`;
  }).join('');

  const shopHtml = state.shopping.map((item, i) => `
    <div class="todo-row ${item.done ? 'done' : ''}">
      <label style="cursor:pointer;"><input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleShop(${i})" /> <span>${item.text}</span></label>
      <button class="del-btn" onclick="delShop(${i})">✕</button>
    </div>`).join('');

  target.innerHTML = `
    <div class="wellness-grid">
      <div class="w-card">
        <h3>Shopping &amp; Errands List</h3>
        <div class="todo-input-row"><input type="text" id="shopIn" class="clean-input" placeholder="Add item..." onkeydown="if(event.key==='Enter') addShop()" /><button class="btn-teal" onclick="addShop()">Add</button></div>
        <div>${shopHtml}</div>
      </div>
      <div class="w-card">
        <h3>${months[state.viewDate.getMonth()]} Budget (Balance: $${balance.toFixed(2)})</h3>
        <div class="todo-input-row" style="flex-wrap:wrap;">
          <select id="budType" class="clean-input"><option value="expense">Expense (-)</option><option value="income">Income (+)</option></select>
          <input type="text" id="budLabel" class="clean-input" placeholder="Description" style="flex:1;" />
          <input type="number" id="budAmt" class="clean-input" placeholder="$0" style="max-width:85px;" />
          <button class="btn-gold" onclick="addBudget('${mk}')">+</button>
        </div>
        <div>${budHtml}</div>
      </div>
    </div>`;
}

function setWater(k, h, count) {
  if (!state.habitDetails[k]) state.habitDetails[k] = {};
  if (!state.habitDetails[k][h]) state.habitDetails[k][h] = {};
  state.habitDetails[k][h].glasses = count;
  if (!state.habitLogs[k]) state.habitLogs[k] = [];
  if (count >= 8 && !state.habitLogs[k].includes(h)) state.habitLogs[k].push(h);
  saveHabitState(); render();
}
function setHabitMeta(k, h, field, val) {
  if (!state.habitDetails[k]) state.habitDetails[k] = {};
  if (!state.habitDetails[k][h]) state.habitDetails[k][h] = {};
  state.habitDetails[k][h][field] = val;
  saveHabitState();
}
function syncHabitToCal(k, h) {
  const det = (state.habitDetails[k] && state.habitDetails[k][h]) || {};
  if (!state.events[k]) state.events[k] = [];
  state.events[k].push({ time: det.time || '06:30', title: h + (det.note ? ': ' + det.note : ''), icon: '🙏', color: 'banner-gold' });
  localStorage.setItem('hadarah_events', JSON.stringify(state.events));
  alert('Added to your Calendar & Daily Schedule!');
}
function jumpRefDate(val) { if (val) { state.selectedDate = new Date(val + 'T12:00:00'); state.viewDate = new Date(state.selectedDate.getFullYear(), state.selectedDate.getMonth(), 1); render(); } }
function setMood(k, m) { if (!state.reflections[k]) state.reflections[k] = { text: '' }; state.reflections[k].mood = m; localStorage.setItem('hadarah_reflections', JSON.stringify(state.reflections)); render(); }
function saveReflectionText(k, txt) { if (!state.reflections[k]) state.reflections[k] = { mood: '🌿 Peaceful' }; state.reflections[k].text = txt; localStorage.setItem('hadarah_reflections', JSON.stringify(state.reflections)); }
function addPresetHabit() { const v = document.getElementById('presetHabitSel').value; if (!state.habits.includes(v)) { state.habits.push(v); saveHabitState(); render(); } }
function addCustomHabit() { const v = document.getElementById('customHabitIn').value.trim(); if (v && !state.habits.includes(v)) { state.habits.push(v); saveHabitState(); render(); } }
function removeHabit(i) { state.habits.splice(i, 1); saveHabitState(); render(); }
function toggleHabit(k, h) { if (!state.habitLogs[k]) state.habitLogs[k] = []; const idx = state.habitLogs[k].indexOf(h); if (idx > -1) state.habitLogs[k].splice(idx, 1); else state.habitLogs[k].push(h); saveHabitState(); render(); }
function addShop() { const v = document.getElementById('shopIn').value.trim(); if (v) { state.shopping.push({ text: v, done: false }); localStorage.setItem('hadarah_shopping', JSON.stringify(state.shopping)); render(); } }
function toggleShop(i) { state.shopping[i].done = !state.shopping[i].done; localStorage.setItem('hadarah_shopping', JSON.stringify(state.shopping)); render(); }
function delShop(i) { state.shopping.splice(i, 1); localStorage.setItem('hadarah_shopping', JSON.stringify(state.shopping)); render(); }
function addBudget(mk) { const label = document.getElementById('budLabel').value.trim(); const amount = document.getElementById('budAmt').value; const type = document.getElementById('budType').value; if (label && amount) { state.budget.push({ label, amount, type, month: mk }); localStorage.setItem('hadarah_budget', JSON.stringify(state.budget)); render(); } }
function delBudget(i) { state.budget.splice(i, 1); localStorage.setItem('hadarah_budget', JSON.stringify(state.budget)); render(); }
