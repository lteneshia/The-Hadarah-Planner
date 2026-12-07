state.meals = JSON.parse(localStorage.getItem('hadarah_meals') || '{}');
state.cleaning = JSON.parse(localStorage.getItem('hadarah_cleaning') || '{"daily":[],"weekly":[],"monthly":[]}');

function saveTravel() { localStorage.setItem('hadarah_travel', JSON.stringify(state.travel)); }
function addTravelItin() {
  const title = document.getElementById('trTitle').value.trim();
  const date = document.getElementById('trDate').value;
  const time = document.getElementById('trTime').value;
  const loc = document.getElementById('trLoc').value.trim();
  if (!title || !date) return;
  state.travel.itinerary.push({ title, date, time, loc });
  saveTravel(); routeDateToCal(date, time, title, '✈️', loc); render();
}

function addPackItem() {
  const text = document.getElementById('packIn').value.trim();
  if (!text) return;
  state.travel.packing.push({ text, done: false });
  saveTravel(); render();
}
function togglePack(i) { state.travel.packing[i].done = !state.travel.packing[i].done; saveTravel(); render(); }
function addTravelSpot() {
  const name = document.getElementById('spName').value.trim();
  const addr = document.getElementById('evLoc').value.trim();
  if (!name) return;
  state.travel.spots.push({ name, addr });
  saveTravel(); render();
}
function delTravelItem(sec, i) { state.travel[sec].splice(i, 1); saveTravel(); render(); }

function renderMealsPage(container) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const cards = days.map(day => {
    const data = state.meals[day] || { meal: '', items: [] };
    const checks = data.items.map((it, idx) => `
      <div class="todo-row ${it.done ? 'done' : ''}" style="padding:3px 0;">
        <label style="cursor:pointer;font-size:0.84rem;">
          <input type="checkbox" ${it.done ? 'checked' : ''} onchange="toggleMealIng('${day}',${idx})" /> <span>${it.text}</span>
        </label>
        <button class="del-btn" onclick="delMealIng('${day}',${idx})">✕</button>
      </div>`).join('');

    return `
      <div class="w-card">
        <h3>🥗 ${day}</h3>
        <input type="text" class="clean-input" style="width:100%;margin-bottom:8px;" value="${(data.meal || '').replace(/"/g, '&quot;')}"
          placeholder="Planned meal(s)..." oninput="saveMealTitle('${day}',this.value)" />
        <div class="todo-input-row" style="margin-bottom:6px;">
          <input type="text" id="ing_${day}" class="clean-input" placeholder="+ Ingredient..." onkeydown="if(event.key==='Enter') addMealIng('${day}')" />
          <button class="btn-gold" style="padding:4px 10px;min-height:32px;" onclick="addMealIng('${day}')">+</button>
        </div>
        <div>${checks}</div>
      </div>`;
  }).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Weekly Meal &amp; Ingredient Planner</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:14px;">${cards}</div>
  `);
}

function saveMealTitle(day, val) {
  if (!state.meals[day]) state.meals[day] = { meal: '', items: [] };
  state.meals[day].meal = val;
  localStorage.setItem('hadarah_meals', JSON.stringify(state.meals));
}
function addMealIng(day) {
  const inp = document.getElementById('ing_' + day);
  const text = inp ? inp.value.trim() : '';
  if (!text) return;
  if (!state.meals[day]) state.meals[day] = { meal: '', items: [] };
  state.meals[day].items.push({ text, done: false });
  localStorage.setItem('hadarah_meals', JSON.stringify(state.meals)); render();
}
function toggleMealIng(day, i) { state.meals[day].items[i].done = !state.meals[day].items[i].done; localStorage.setItem('hadarah_meals', JSON.stringify(state.meals)); render(); }
function delMealIng(day, i) { state.meals[day].items.splice(i, 1); localStorage.setItem('hadarah_meals', JSON.stringify(state.meals)); render(); }

const presetChores = {
  daily: ['Make the bed', 'Wipe kitchen counters & sink', 'Load/unload dishwasher', '15-minute living room tidy', 'Sweep high-traffic floors', 'Take out kitchen trash'],
  weekly: ['Wash & fold laundry', 'Change bed linens & towels', 'Vacuum & mop all floors', 'Clean bathrooms & mirrors', 'Wipe down appliances & fridge', 'Dust furniture & surfaces'],
  monthly: ['Deep clean oven & microwave', 'Wash windows & baseboards', 'Declutter pantry & fridge', 'Sanitize trash cans', 'Rotate mattress & wash pillows', 'Organize closets & drawers']
};

function renderCleaningPage(container) {
  const zones = [
    { key: 'daily', title: '☀️ Daily Reset Rhythm' },
    { key: 'weekly', title: '🧺 Weekly Home & Laundry' },
    { key: 'monthly', title: '✨ Monthly Deep-Clean Focus' }
  ];
  const cols = zones.map(z => {
    const opts = presetChores[z.key].map(c => `<option value="${c}">${c}</option>`).join('');
    const rows = (state.cleaning[z.key] || []).map((t, i) => `
      <div class="todo-row ${t.done ? 'done' : ''}">
        <label style="cursor:pointer;font-size:0.86rem;">
          <input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleClean('${z.key}',${i})" style="accent-color:var(--teal-deep);" />
          <span>${t.time ? `<span class="pill-badge-orange" style="padding:2px 8px;font-size:0.72rem;">${t.time}</span> ` : ''}${t.text}</span>
        </label>
        <button class="del-btn" onclick="delClean('${z.key}',${i})">✕</button>
      </div>`).join('');

    return `
      <div class="w-card">
        <h3>${z.title}</h3>
        <div class="todo-input-row" style="flex-wrap:wrap;">
          <select id="clSel_${z.key}" style="flex:1;min-width:150px;">${opts}</select>
          <button class="btn-gold" onclick="addPresetClean('${z.key}')">+ Add</button>
        </div>
        <div class="todo-input-row" style="flex-wrap:wrap;">
          <input type="time" id="clTime_${z.key}" title="Optional time block" />
          <input type="text" id="clTxt_${z.key}" style="flex:1;min-width:130px;" placeholder="Or type custom chore..." onkeydown="if(event.key==='Enter') addClean('${z.key}')" />
          <button class="btn-teal" onclick="addClean('${z.key}')">+</button>
        </div>
        <div>${rows}</div>
      </div>`;
  }).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Home &amp; Cleaning Rhythm</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:16px;">${cols}</div>
  `);
}

function addPresetClean(k) {
  const text = document.getElementById('clSel_' + k).value;
  const time = document.getElementById('clTime_' + k).value;
  if (!state.cleaning[k]) state.cleaning[k] = [];
  state.cleaning[k].push({ text, time, done: false });
  localStorage.setItem('hadarah_cleaning', JSON.stringify(state.cleaning)); render();
}

function addClean(k) {
  const text = document.getElementById('clTxt_' + k).value.trim();
  const time = document.getElementById('clTime_' + k).value;
  if (!text) return;
  if (!state.cleaning[k]) state.cleaning[k] = [];
  state.cleaning[k].push({ text, time, done: false });
  localStorage.setItem('hadarah_cleaning', JSON.stringify(state.cleaning)); render();
}
function toggleClean(k, i) { state.cleaning[k][i].done = !state.cleaning[k][i].done; localStorage.setItem('hadarah_cleaning', JSON.stringify(state.cleaning)); render(); }
function delClean(k, i) { state.cleaning[k].splice(i, 1); localStorage.setItem('hadarah_cleaning', JSON.stringify(state.cleaning)); render(); }
