state.monthlyGoals = JSON.parse(localStorage.getItem('hadarah_monthly_goals') || '{}');
state.gratitudeLog = JSON.parse(localStorage.getItem('hadarah_gratitude_log') || '[]');
state.visionItems = JSON.parse(localStorage.getItem('hadarah_vision_items') || '[]');

function renderMonthlyGoalsPage(container) {
  const year = state.viewDate.getFullYear();
  const m = state.viewDate.getMonth();
  const mk = `${year}-${String(m + 1).padStart(2, '0')}`;
  const saved = state.monthlyGoals[mk] || {};
  const cats = ['✨ Personal Growth & Mindset', '🌿 Health & Wellness', '🏡 Home & Family', '💼 Career & Creative Projects'];

  const cards = cats.map((c, idx) => `
    <div class="w-card">
      <h3>${c}</h3>
      <textarea class="lined-journal" style="min-height:145px;" placeholder="Set your ${months[m]} intentions..."
        oninput="saveMonthlyGoal('${mk}',${idx},this.value)">${saved[idx] || ''}</textarea>
    </div>`).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <div style="display:flex;align-items:center;gap:10px;">
        <button class="btn-outline" onclick="changeMonth(-1)">&larr;</button>
        <h2 class="month-title">${months[m]} ${year} Goals</h2>
        <button class="btn-outline" onclick="changeMonth(1)">&rarr;</button>
      </div>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:16px;">${cards}</div>
  `);
}

function saveMonthlyGoal(mk, idx, val) {
  if (!state.monthlyGoals[mk]) state.monthlyGoals[mk] = {};
  state.monthlyGoals[mk][idx] = val;
  localStorage.setItem('hadarah_monthly_goals', JSON.stringify(state.monthlyGoals));
}

function renderGratitudePage(container) {
  const cards = state.gratitudeLog.map((g, i) => `
    <div class="gratitude-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span class="streak-pill">${g.tag} &bull; ${g.date}</span>
        <button class="del-btn" onclick="delGratitude(${i})">✕</button>
      </div>
      <p style="font-size:0.95rem;line-height:1.5;color:var(--text-dark);">${g.text}</p>
    </div>`).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Gratitude &amp; Daily Wins Keepsake</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div class="w-card" style="margin-bottom:18px;">
      <h3>💛 Record a Moment of Gratitude or Win</h3>
      <div class="event-form">
        <select id="gratTag"><option value="💛 Grateful">💛 Grateful For</option><option value="✨ Daily Win">✨ Daily Win</option><option value="🌸 Highlight">🌸 Sweet Memory</option></select>
        <input type="date" id="gratDate" value="${formatKey(state.today)}" />
        <input type="text" id="gratText" class="full-width" placeholder="Write something you're thankful for or proud of today..." onkeydown="if(event.key==='Enter') addGratitude()" />
        <button class="btn-gold full-width" onclick="addGratitude()">+ Save to Keepsake Log</button>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;">
      ${cards || '<p class="mini-note">Your gratitude entries and daily wins will appear here like keepsake cards.</p>'}
    </div>`);
}

function addGratitude() {
  const text = document.getElementById('gratText').value.trim();
  if (!text) return;
  const tag = document.getElementById('gratTag').value;
  const date = document.getElementById('gratDate').value || formatKey(state.today);
  state.gratitudeLog.unshift({ tag, date, text });
  localStorage.setItem('hadarah_gratitude_log', JSON.stringify(state.gratitudeLog)); render();
}
function delGratitude(i) { state.gratitudeLog.splice(i, 1); localStorage.setItem('hadarah_gratitude_log', JSON.stringify(state.gratitudeLog)); render(); }

function renderNotesPage(container) {
  const saved = state.templates['notes'] || {};
  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <h2 class="month-title">Freeform Notebook &amp; Brain Dump</h2>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:18px;">
      <div class="stationery-frame">
        <h3>✍️ Brain Dump &amp; Open Writing Sheet</h3>
        <textarea class="lined-journal" style="min-height:280px;" placeholder="Let your thoughts flow freely..." oninput="saveTemplateField('notes',0,this.value)">${saved[0] || ''}</textarea>
      </div>
     <div class="stationery-frame">
        <h3>📌 Ideas, Lists &amp; Things to Remember</h3>
        <textarea class="lined-journal" style="min-height:240px;" placeholder="Jot down reminders, lists, or creative sparks..." oninput="saveTemplateField('notes',1,this.value)">${saved[1] || ''}</textarea>
      </div>
    </div>`);
}
