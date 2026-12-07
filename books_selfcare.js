function renderSelfCarePage(container) {
  const slotsHtml = state.selfcareSlots.map((s, i) => `
    <div class="banner-item ${s.period === 'Evening' ? 'banner-gold' : ''}">
      <div>
        <strong>${s.time || 'Anytime'} — ${s.title}</strong>
        <div class="banner-meta">${s.period} Ritual ${s.notes ? '• ' + s.notes : ''}</div>
      </div>
      <button class="del-btn" onclick="delSelfCareSlot(${i})">✕</button>
    </div>`).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Sleep &amp; Self-Care Rituals</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div class="wellness-grid">
      <div class="w-card">
        <h3>⏰ Add Sleep or Self-Care Time Slot</h3>
        <div class="event-form">
          <input type="time" id="scTime" value="21:30" />
          <select id="scPeriod">
            <option value="Morning">🌅 Morning</option>
            <option value="Midday">☀️ Midday</option>
            <option value="Evening">🌙 Evening Wind-Down</option>
            <option value="Sleep">😴 Sleep Window</option>
          </select>
          <input type="text" id="scTitle" class="full-width" placeholder="Ritual (e.g., Herbal Tea, Skincare, Lights Out)" />
          <input type="text" id="scNotes" class="full-width" placeholder="Optional details or duration..." />
          <button class="btn-teal full-width" onclick="addSelfCareSlot()">+ Save Time Slot</button>
        </div>
      </div>
      <div class="w-card">
        <h3>🛁 My Daily Self-Care &amp; Sleep Schedule</h3>
        <div>${slotsHtml || '<p class="mini-note">Add your morning, evening, or sleep time slots on the left.</p>'}</div>
      </div>
    </div>`);
}

function addSelfCareSlot() {
  const time = document.getElementById('scTime').value;
  const period = document.getElementById('scPeriod').value;
  const title = document.getElementById('scTitle').value.trim();
  const notes = document.getElementById('scNotes').value.trim();
  if (!title) return;
  state.selfcareSlots.push({ time, period, title, notes });
  state.selfcareSlots.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  localStorage.setItem('hadarah_selfcare_slots', JSON.stringify(state.selfcareSlots)); render();
}
function delSelfCareSlot(i) { state.selfcareSlots.splice(i, 1); localStorage.setItem('hadarah_selfcare_slots', JSON.stringify(state.selfcareSlots)); render(); }

function renderBookshelfPage(container) {
  const colors = ['#265960', '#c97343', '#c59b48', '#4e8b92', '#7a5c43'];
  const shelfHtml = state.bookshelf.map((b, i) => `
    <div class="book-card" style="border-top: 8px solid ${colors[i % colors.length]};">
      <div style="display:flex;justify-content:space-between;align-items:start;gap:6px;">
        <span class="streak-pill">${b.status}</span>
        <button class="del-btn" onclick="delBook(${i})">✕</button>
      </div>
      <h4 style="color:var(--teal-deep);margin:8px 0 3px;font-size:1rem;">${b.title}</h4>
      <p class="mini-note" style="margin-bottom:6px;">by ${b.author || 'Unknown'} &bull; ${b.rating}</p>
      ${b.notes ? `<p style="font-size:0.82rem;color:var(--text-dark);font-style:italic;">“${b.notes}”</p>` : ''}
    </div>`).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Digital Bookshelf &amp; Media Tracker</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div class="w-card" style="margin-bottom:16px;">
      <h3>📚 Add to Your Bookshelf</h3>
      <div class="event-form">
        <input type="text" id="bkTitle" placeholder="Book, Podcast, or Show Title..." />
        <input type="text" id="bkAuthor" placeholder="Author or Creator..." />
        <select id="bkStatus"><option value="📖 Reading">📖 Currently Reading</option><option value="✅ Finished">✅ Finished</option><option value="🔖 Up Next">🔖 Up Next</option></select>
        <select id="bkRating"><option value="⭐⭐⭐⭐⭐">⭐⭐⭐⭐⭐ (5/5)</option><option value="⭐⭐⭐⭐">⭐⭐⭐⭐ (4/5)</option><option value="⭐⭐⭐">⭐⭐⭐ (3/5)</option><option value="In Progress">In Progress</option></select>
        <input type="text" id="bkNotes" class="full-width" placeholder="Favorite quote or key takeaway..." />
        <button class="btn-teal full-width" onclick="addBook()">+ Place on Shelf</button>
      </div>
    </div>
    <div class="bookshelf-grid">${shelfHtml || '<p class="mini-note">Your digital bookshelf is ready—add your first book above!</p>'}</div>
  `);
}

function addBook() {
  const title = document.getElementById('bkTitle').value.trim();
  if (!title) return;
  const author = document.getElementById('bkAuthor').value.trim();
  const status = document.getElementById('bkStatus').value;
  const rating = document.getElementById('bkRating').value;
  const notes = document.getElementById('bkNotes').value.trim();
  state.bookshelf.unshift({ title, author, status, rating, notes });
  localStorage.setItem('hadarah_bookshelf', JSON.stringify(state.bookshelf)); render();
}
function delBook(i) { state.bookshelf.splice(i, 1); localStorage.setItem('hadarah_bookshelf', JSON.stringify(state.bookshelf)); render(); }
