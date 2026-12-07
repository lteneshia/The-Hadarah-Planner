state.todos = JSON.parse(localStorage.getItem('hadarah_todos') || '{}');
let locTimer = null;

function detectBannerStyle(title, category) {
  const t = title.toLowerCase();
  if (t.includes('birthday') || t.includes('party')) return { icon: '🎂', color: 'banner-gold' };
  if (t.includes('dentist') || t.includes('tooth') || t.includes('dental')) return { icon: '🦷', color: '' };
  if (t.includes('doctor') || t.includes('checkup') || t.includes('clinic')) return { icon: '🩺', color: '' };
  if (t.includes('eye') || t.includes('optom') || t.includes('glasses')) return { icon: '👓', color: '' };
  if (t.includes('car') || t.includes('oil') || t.includes('tire') || t.includes('service')) return { icon: '🚗', color: 'banner-orange' };
  if (t.includes('vacation') || t.includes('flight') || t.includes('trip')) return { icon: '✈️', color: 'banner-gold' };
  if (category === 'work') return { icon: '💼', color: '' };
  if (category === 'important') return { icon: '⭐', color: 'banner-orange' };
  if (category === 'note') return { icon: '📝', color: 'banner-gold' };
  return { icon: '🌿', color: '' };
}

function searchPlaces(query) {
  clearTimeout(locTimer);
  const box = document.getElementById('locDropdown');
  if (!box) return;
  if (query.trim().length < 3) {
    box.style.display = 'none';
    return;
  }
  locTimer = setTimeout(async () => {
    try {
    const host = 'https://' + 'photon.' + 'komoot.io';
const path = '/api/?limit=5&q=' + encodeURIComponent(query);

      const res = await fetch(host + path);
      const data = await res.json();
      if (!data.features || !data.features.length) {
        box.style.display = 'none';
        return;
      }
      box.innerHTML = data.features.map(f => {
        const p = f.properties;
        const label = [p.name, p.street, p.city, p.state].filter(Boolean).join(', ');
        const safe = label.replace(/'/g, "\\'");
        return `<div class="loc-item" onclick="pickPlace('${safe}')">📍 ${label}</div>`;
      }).join('');
      box.style.display = 'block';
    } catch (e) {
      box.style.display = 'none';
    }
  }, 350);
}

function pickPlace(val) {
  document.getElementById('evLoc').value = val;
  document.getElementById('locDropdown').style.display = 'none';
}

function renderDailyPage(container) {
  const key = formatKey(state.selectedDate);
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const dayEvents = (state.events[key] || []).sort((a, b) => a.time.localeCompare(b.time));
  const dayTodos = state.todos[key] || [];

  const eventsHtml = dayEvents.length
    ? dayEvents.map((ev, i) => {
const gHost = 'https://' + 'www.' + 'google.com';
const gPath = '/maps/search/?api=1&query=' + encodeURIComponent(ev.location || '');

        const mapLink = ev.location ? `<a class="map-link" href="${gHost + gPath}" target="_blank">📍 Map</a>` : '';
        const travel = ev.travel ? ` • ⏱️ ${ev.travel} travel` : '';
        return `
          <div class="banner-item ${ev.color || ''}">
            <div>
              <strong>${ev.time || 'All Day'} — ${ev.icon} ${ev.title}</strong>
              <div class="banner-meta">${ev.location || ''}${mapLink}${travel}</div>
            </div>
            <button class="del-btn" onclick="deleteEvent('${key}', ${i})">✕</button>
          </div>`;
      }).join('')
    : `<p style="color:var(--text-muted);font-size:0.9rem;">No scheduled blocks yet. Add an appointment or note above!</p>`;

  const todosHtml = dayTodos.map((td, i) => `
    <div class="todo-row ${td.done ? 'done' : ''}">
      <label style="cursor:pointer;">
        <input type="checkbox" ${td.done ? 'checked' : ''} onchange="toggleTodo('${key}', ${i})" />
        <span>${td.text}</span>
      </label>
      <button class="del-btn" onclick="deleteTodo('${key}', ${i})">✕</button>
    </div>
  `).join('');

  container.innerHTML = `
     <div class="month-header">
      <button class="btn-outline" onclick="changeDay(-1)">&larr; Prev Day</button>
      <div style="text-align:center;">
        <h2 class="month-title">${state.selectedDate.toLocaleDateString('en-US', options)}</h2>
        <button class="btn-outline" style="margin-top:6px;padding:4px 12px;min-height:30px;font-size:0.8rem;" onclick="openTemplate('rhythm')">⏰ Open 24-Hr Routine (12AM–11:59PM)</button>
      </div>
      <button class="btn-outline" onclick="changeDay(1)">Next Day &rarr;</button>
    </div>

    <div class="daily-layout">
      <div class="daily-card">
        <h3>Hourly Schedule &amp; Smart Banners</h3>
        <div class="event-form">
          <input type="time" id="evTime" value="09:00" />
          <select id="evCat">
            <option value="appt">Appointment / Event</option>
            <option value="work">Work / School Schedule</option>
            <option value="important">Important Matter</option>
            <option value="note">Quick Note</option>
          </select>
          <input type="text" id="evTitle" class="full-width" placeholder="Title (e.g., Dentist, Mom's Birthday, Oil Change...)" />
          <div class="loc-wrapper">
            <input type="text" id="evLoc" oninput="searchPlaces(this.value)" placeholder="Business name or address..." autocomplete="off" />
            <div id="locDropdown" class="loc-dropdown"></div>
          </div>
          <input type="text" id="evTravel" placeholder="Travel time (e.g., 20 mins)" />
          <button class="btn-teal full-width" onclick="addEvent('${key}')">+ Add to Day</button>
        </div>
        <div>${eventsHtml}</div>
      </div>
      <div class="daily-card">
        <h3>Daily To-Do List</h3>
        <div class="todo-input-row">
          <input type="text" id="todoInput" placeholder="Add a task for today..." onkeydown="if(event.key==='Enter') addTodo('${key}')" />
          <button class="btn-gold" onclick="addTodo('${key}')">Add</button>
        </div>
        <div>${todosHtml}</div>
      </div>
    </div>
  `;
}

function addEvent(key) {
  const title = document.getElementById('evTitle').value.trim();
  if (!title) return;
  const time = document.getElementById('evTime').value;
  const cat = document.getElementById('evCat').value;
  const location = document.getElementById('evLoc').value.trim();
  const travel = document.getElementById('evTravel').value.trim();
  const style = detectBannerStyle(title, cat);

  if (!state.events[key]) state.events[key] = [];
  state.events[key].push({ time, title, location, travel, icon: style.icon, color: style.color });
  localStorage.setItem('hadarah_events', JSON.stringify(state.events));
  render();
}

function deleteEvent(key, idx) {
  state.events[key].splice(idx, 1);
  localStorage.setItem('hadarah_events', JSON.stringify(state.events));
  render();
}

function addTodo(key) {
  const input = document.getElementById('todoInput');
  const text = input.value.trim();
  if (!text) return;
  if (!state.todos[key]) state.todos[key] = [];
  state.todos[key].push({ text, done: false });
  localStorage.setItem('hadarah_todos', JSON.stringify(state.todos));
  render();
}

function toggleTodo(key, idx) {
  state.todos[key][idx].done = !state.todos[key][idx].done;
  localStorage.setItem('hadarah_todos', JSON.stringify(state.todos));
  render();
}

function deleteTodo(key, idx) {
  state.todos[key].splice(idx, 1);
  localStorage.setItem('hadarah_todos', JSON.stringify(state.todos));
  render();
}
