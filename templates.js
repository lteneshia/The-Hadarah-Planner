state.activeTemplate = 'notes';
state.templates = JSON.parse(localStorage.getItem('hadarah_templates') || '{}');

const templateConfigs = {
  goals: {
    title: 'Yearly Goals & Purposeful Intentions',
    sub: 'Anchor your year in grace, clarity, and steady steps.',
    sections: ['🙏 Faith & Spiritual Growth', '🌿 Wellness & Rest', '🏡 Home & Family', '✨ Creative & Personal Projects']
  },
  vision: {
    title: 'Vision & Prayer Board',
    sub: 'Write your prayers and scriptures below—and open Stickers to decorate this board!',
    sections: ['📖 Anchor Scriptures & Promises', '💛 Prayers & Heart Desires', '🌸 Gratitude & Answered Prayers']
  },
  meals: {
    title: 'Weekly Meal Planner',
    sub: 'Plan nourishing, stress-free meals for the week ahead.',
    sections: ['Sunday & Monday', 'Tuesday & Wednesday', 'Thursday & Friday', 'Saturday & Pantry Notes']
  },
  cleaning: {
    title: 'Home & Cleaning Rhythm',
    sub: 'Gentle, repeatable rhythms to keep your home peaceful.',
    sections: ['☀️ Daily 15-Minute Reset', '🧺 Weekly Laundry & Surfaces', '✨ Monthly Deep-Clean Focus']
  },
  books: {
    title: 'Reading & Media Tracker',
    sub: 'Books, devotionals, podcasts, and shows inspiring you.',
    sections: ['📖 Currently Reading', '📚 Up Next on the Shelf', '🎬 Favorite Takeaways & Quotes']
  },
  selfcare: {
    title: 'Sleep & Self-Care Rituals',
    sub: 'Simple daily habits that restore your mind and body.',
    sections: ['🌅 Grounded Morning Routine', '🌙 Unwind & Sleep Ritual', '🛁 Soul-Refreshing Treats']
  },
  notes: {
    title: 'Freeform Notebook & Scratchpad',
    sub: 'A quiet space for brain dumps, lists, and everyday thoughts.',
    sections: ['✍️ Quick Notes & Ideas', '📌 Things to Remember']
  }
};

function openTemplate(key) {
  state.activeTemplate = key;
  state.currentView = 'template';
  render();
}

function saveTemplateField(tplKey, secIdx, val) {
  if (!state.templates[tplKey]) state.templates[tplKey] = {};
  state.templates[tplKey][secIdx] = val;
  localStorage.setItem('hadarah_templates', JSON.stringify(state.templates));
}

function renderTemplatePage(container) {
  const key = state.activeTemplate || 'notes';
  const cfg = templateConfigs[key] || templateConfigs.notes;
  const saved = state.templates[key] || {};

  const cardsHtml = cfg.sections.map((secTitle, idx) => `
    <div class="w-card">
      <h3>${secTitle}</h3>
      <textarea class="lined-journal" style="min-height:150px;"
        placeholder="Write here..."
        oninput="saveTemplateField('${key}', ${idx}, this.value)">${saved[idx] || ''}</textarea>
    </div>
  `).join('');

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index')">&larr; Back to Index</button>
      <div style="text-align:center;">
        <h2 class="month-title">${cfg.title}</h2>
        <p style="color:var(--orange-warm);font-style:italic;font-size:0.85rem;">${cfg.sub}</p>
      </div>
      <button class="btn-teal" onclick="toggleStickerDrawer()">+ Stickers</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;">
      ${cardsHtml}
    </div>
  `);
}

render();
