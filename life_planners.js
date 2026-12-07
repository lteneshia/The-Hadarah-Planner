state.birthdays = JSON.parse(localStorage.getItem('hadarah_birthdays') || '[]');
state.travel = JSON.parse(localStorage.getItem('hadarah_travel') || '{"itinerary":[],"packing":[],"spots":[]}');

function routeDateToCal(dateStr, timeStr, title, icon, loc = '') {
  if (!dateStr) return;
  if (!state.events[dateStr]) state.events[dateStr] = [];
  const exists = state.events[dateStr].some(e => e.title === title && e.time === (timeStr || 'All Day'));
  if (!exists) {
    state.events[dateStr].push({ time: timeStr || 'All Day', title, location: loc, icon, color: 'banner-gold' });
    localStorage.setItem('hadarah_events', JSON.stringify(state.events));
  }
}

function goToCalendarDate(dateStr) {
  if (!dateStr) return;
  const d = new Date(dateStr + 'T12:00:00');
  openDay(d.getFullYear(), d.getMonth(), d.getDate());
}

function renderBirthdaysPage(container) {
  const saved = state.templates['events_gifts'] || {};
  const listHtml = state.birthdays.map((b, i) => `
    <div class="banner-item banner-gold">
      <div>
        <strong>🎂 ${b.name}</strong>
        <div class="banner-meta">${b.date} ${b.time ? '• ' + b.time : ''}
          <a href="#" class="map-link" onclick="goToCalendarDate('${b.date}');return false;">📅 View in Calendar</a>
        </div>
      </div>
      <button class="del-btn" onclick="delBirthday(${i})">✕</button>
    </div>`).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Birthdays, Gifts &amp; Event Prep</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div class="wellness-grid">
      <div class="w-card">
        <h3>🎂 Upcoming Birthdays &amp; Anniversaries</h3>
        <div class="event-form">
          <input type="text" id="bdayName" class="full-width" placeholder="Person or Anniversary (e.g., Mom's Birthday)" />
          <input type="date" id="bdayDate" />
          <input type="time" id="bdayTime" value="09:00" />
          <button class="btn-teal full-width" onclick="addBirthday()">+ Add &amp; Sync to Calendar</button>
        </div>
        <div>${listHtml || '<p class="mini-note">Entries automatically route to your Calendar!</p>'}</div>
      </div>
      <div class="w-card">
        <h3>🎁 Gift Ideas &amp; Event Prep</h3>
        <textarea class="lined-journal" placeholder="Track gift ideas, clothing sizes, and party notes..." oninput="saveTemplateField('events_gifts',1,this.value)">${saved[1] || ''}</textarea>
      </div>
    </div>`);
}

function addBirthday() {
  const name = document.getElementById('bdayName').value.trim();
  const date = document.getElementById('bdayDate').value;
  const time = document.getElementById('bdayTime').value;
  if (!name || !date) return;
  state.birthdays.push({ name, date, time });
  localStorage.setItem('hadarah_birthdays', JSON.stringify(state.birthdays));
  routeDateToCal(date, time, name, '🎂');
  render();
}
function delBirthday(i) { state.birthdays.splice(i, 1); localStorage.setItem('hadarah_birthdays', JSON.stringify(state.birthdays)); render(); }
state.birthdays = JSON.parse(localStorage.getItem('hadarah_birthdays') || '[]');
state.travel = JSON.parse(localStorage.getItem('hadarah_travel') || '{"itinerary":[],"packing":[],"spots":[]}');

function routeDateToCal(dateStr, timeStr, title, icon, loc = '') {
  if (!dateStr) return;
  if (!state.events[dateStr]) state.events[dateStr] = [];
  const exists = state.events[dateStr].some(e => e.title === title && e.time === (timeStr || 'All Day'));
  if (!exists) {
    state.events[dateStr].push({ time: timeStr || 'All Day', title, location: loc, icon, color: 'banner-gold' });
    localStorage.setItem('hadarah_events', JSON.stringify(state.events));
  }
}

function goToCalendarDate(dateStr) {
  if (!dateStr) return;
  const d = new Date(dateStr + 'T12:00:00');
  openDay(d.getFullYear(), d.getMonth(), d.getDate());
}

function renderBirthdaysPage(container) {
  const saved = state.templates['events_gifts'] || {};
  const listHtml = state.birthdays.map((b, i) => `
    <div class="banner-item banner-gold">
      <div>
        <strong>🎂 ${b.name}</strong>
        <div class="banner-meta">${b.date} ${b.time ? '• ' + b.time : ''}
          <a href="#" class="map-link" onclick="goToCalendarDate('${b.date}');return false;">📅 View in Calendar</a>
        </div>
      </div>
      <button class="del-btn" onclick="delBirthday(${i})">✕</button>
    </div>`).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Birthdays, Gifts &amp; Event Prep</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div class="wellness-grid">
      <div class="w-card">
        <h3>🎂 Upcoming Birthdays &amp; Anniversaries</h3>
        <div class="event-form">
          <input type="text" id="bdayName" class="full-width" placeholder="Person or Anniversary (e.g., Mom's Birthday)" />
          <input type="date" id="bdayDate" />
          <input type="time" id="bdayTime" value="09:00" />
          <button class="btn-teal full-width" onclick="addBirthday()">+ Add &amp; Sync to Calendar</button>
        </div>
        <div>${listHtml || '<p class="mini-note">Entries automatically route to your Calendar!</p>'}</div>
      </div>
      <div class="w-card">
        <h3>🎁 Gift Ideas &amp; Event Prep</h3>
        <textarea class="lined-journal" placeholder="Track gift ideas, clothing sizes, and party notes..." oninput="saveTemplateField('events_gifts',1,this.value)">${saved[1] || ''}</textarea>
      </div>
    </div>`);
}

function addBirthday() {
  const name = document.getElementById('bdayName').value.trim();
  const date = document.getElementById('bdayDate').value;
  const time = document.getElementById('bdayTime').value;
  if (!name || !date) return;
  state.birthdays.push({ name, date, time });
  localStorage.setItem('hadarah_birthdays', JSON.stringify(state.birthdays));
  routeDateToCal(date, time, name, '🎂');
  render();
}
function delBirthday(i) { state.birthdays.splice(i, 1); localStorage.setItem('hadarah_birthdays', JSON.stringify(state.birthdays)); render(); }

function renderTravelPage(container) {
const itinHtml = state.travel.itinerary.map((it, i) => {
  const gMap = it.loc ? ` <a class="map-link" href="https://google.com{encodeURIComponent(it.loc)}" target="_blank">📍 Map</a>` : '';
  return `<div class="banner-item banner-gold">
    <div><strong>✈️ ${it.title}</strong>
      <div class="banner-meta">${it.date} ${it.time ? '• ' + it.time : ''} ${it.loc || ''}${gMap}
        <a href="#" class="map-link" onclick="goToCalendarDate('${it.date}');return false;">📅 Calendar</a>
      </div>
    </div><button class="del-btn" onclick="delTravelItem('itinerary',${i})">✕</button>
  </div>`;
}).join('');


  const packHtml = state.travel.packing.map((pk, i) => `
    <div class="todo-row ${pk.done ? 'done' : ''}">
      <label style="cursor:pointer;"><input type="checkbox" ${pk.done ? 'checked' : ''} onchange="togglePack(${i})" /> <span>${pk.text}</span></label>
      <button class="del-btn" onclick="delTravelItem('packing',${i})">✕</button>
    </div>`).join('');

  const spotsHtml = state.travel.spots.map((sp, i) => {
    const gMap = 'https://google.com' + encodeURIComponent(sp.addr || sp.name);
    return `<div class="banner-item"><div><strong>📍 ${sp.name}</strong><div class="banner-meta">${sp.addr || ''} <a class="map-link" href="${gMap}" target="_blank">Map &rarr;</a></div></div><button class="del-btn" onclick="delTravelItem('spots',${i})">✕</button></div>`;
  }).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Travel &amp; Getaway Planner</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:16px;">
      <div class="w-card"><h3>🗓️ Dates, Flights &amp; Itinerary</h3>
        <div class="event-form"><input type="text" id="trTitle" class="full-width" placeholder="Flight, Hotel Check-in, Excursion..." /><input type="date" id="trDate" /><input type="time" id="trTime" value="10:00" /><button class="btn-teal full-width" onclick="addTravelItin()">+ Add &amp; Sync</button></div>
        <div>${itinHtml}</div>
      </div>
      <div class="w-card"><h3>🧳 Packing Checklist</h3>
        <div class="todo-input-row"><input type="text" id="packIn" class="clean-input" placeholder="Add packing item..." onkeydown="if(event.key==='Enter') addPackItem()" /><button class="btn-gold" onclick="addPackItem()">+</button></div>
        <div>${packHtml}</div>
      </div>
      <div class="w-card"><h3>📍 Must-Do Spots &amp; Reservations</h3>
        <div class="event-form"><input type="text" id="spName" class="full-width" placeholder="Restaurant, Landmark, Activity..." /><div class="loc-wrapper full-width"><input type="text" id="evLoc" oninput="searchPlaces(this.value)" placeholder="Business name or address..." autocomplete="off" /><div id="locDropdown" class="loc-dropdown"></div></div><button class="btn-teal full-width" onclick="addTravelSpot()">+ Save Spot</button></div>
        <div>${spotsHtml}</div>
      </div>
    </div>`);
}
