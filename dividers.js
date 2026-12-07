state.activeTemplate = state.activeTemplate || 'notes';
state.activeDivider = state.activeDivider || 'yearly';
state.templates = JSON.parse(localStorage.getItem('hadarah_templates') || '{}');

const templateConfigs = {
  goals: {
    title: 'Yearly Goals & Purposeful Intentions',
    sub: 'Anchor your year in clarity, focus, and steady progress.',
    sections: ['✨ Personal Growth & Mindset', '🌿 Health & Wellness', '🏡 Home & Family', '💼 Career & Creative Projects']
  },
  vision: {
    title: 'Vision & Inspiration Board',
    sub: 'Record your goals, milestones, and affirmations—and open Stickers to decorate!',
    sections: ['🌟 Big Picture Dreams', '💛 Core Values & Intentions', '🌸 Milestones & Achievements']
  },
  gratitude: {
    title: 'Gratitude & Daily Wins Log',
    sub: 'A keepsake record of milestones, small joys, and things you appreciate.',
    sections: ['💛 Grateful For Today', '✨ Recent Wins & Milestones', '🌸 Moments Worth Remembering']
  },
  rhythm: {
    title: 'Ideal Daily Routine & Anchors',
    sub: 'Design peaceful, repeatable anchors for your morning, afternoon, and evening.',
    sections: ['🌅 Morning Routine Anchor', '☀️ Midday Reset & Focus', '🌙 Evening Wind-Down & Prep']
  },
  meals: {
    title: 'Weekly Meal Planner',
    sub: 'Plan nourishing, stress-free meals for the week ahead.',
    sections: ['Sunday & Monday', 'Tuesday & Wednesday', 'Thursday & Friday', 'Saturday & Pantry Staples']
  },
  cleaning: {
    title: 'Home & Cleaning Rhythm',
    sub: 'Gentle, repeatable rhythms to keep your home peaceful.',
    sections: ['☀️ Daily 15-Minute Reset', '🧺 Weekly Laundry & Surfaces', '✨ Monthly Deep-Clean Focus']
  },
  travel: {
    title: 'Travel & Getaway Planner',
    sub: 'Keep trip dates, packing lists, and reservations organized in one place.',
    sections: ['🗓️ Dates, Stay & Itinerary', '🧳 Packing Checklist', '📍 Must-Do Spots & Reservations']
  },
  events_gifts: {
    title: 'Birthdays, Gifts & Event Prep',
    sub: 'Plan celebrations, track gift ideas, and stay ahead of special dates.',
    sections: ['🎂 Upcoming Birthdays & Anniversaries', '🎁 Gift Ideas & Sizes', '🎉 Event & Hosting Checklist']
  },
  selfcare: {
    title: 'Sleep & Self-Care Rituals',
    sub: 'Simple daily habits that restore your mind and body.',
    sections: ['🌅 Grounded Morning Routine', '🌙 Unwind & Sleep Ritual', '🛁 Soul-Refreshing Treats']
  },
  books: {
    title: 'Reading & Media Tracker',
    sub: 'Books, podcasts, audiobooks, and shows inspiring you.',
    sections: ['📖 Currently Reading', '📚 Up Next on the Shelf', '🎬 Favorite Takeaways & Quotes']
  },
  notes: {
    title: 'Freeform Notebook & Brain Dump',
    sub: 'A quiet space for brain dumps, lists, and everyday thoughts.',
    sections: ['✍️ Quick Notes & Ideas', '📌 Things to Remember']
  }
};

const sectionDividers = {
  yearly: {
    tab: 'I. Vision',
    badge: 'SECTION I',
    title: 'Yearly Vision & Goals',
    quote: '“Small, intentional steps every day build a life you love.”',
    links: [
      { label: '📅 Year at a Glance', action: "openView('year','next')" },
      { label:'✨ Monthly Goals & Intentions', action: "openTemplate('goals')" },
      { label: '🌿 Vision & Inspiration Board', action: "openTemplate('vision')" },
      { label: '💛 Gratitude & Daily Wins Log', action: "openTemplate('gratitude')" }
    ]
  },
  rhythms: {
    tab: 'II. Routines',
    badge: 'SECTION II',
    title: 'Routines & Reflections',
    quote: '“Structure creates space for peace, clarity, and creativity.”',
    links: [
      { label: '⏰ Ideal Daily Routine & Anchors', action: openTodayRoutine() },
      { label: '🌸 Daily Mood & Reflections', action: "jumpMonthSub('reflections')" },
      { label: '✍️ Freeform Notes & Brain Dump', action: "openTemplate('notes')" }
    ]
  },
  home: {
    tab: 'III. Home & Travel',
    badge: 'SECTION III',
    title: 'Home, Events & Travel',
    quote: '“A well-planned week brings calm to your home and schedule.”',
    links: [
      { label: '🥗 Weekly Meal Planner', action: "openTemplate('meals')" },
      { label: '🏡 Home & Cleaning Rhythm', action: "openTemplate('cleaning')" },
      { label: '✈️ Travel & Getaway Planner', action: "openTemplate('travel')" },
      { label: '🎁 Birthdays, Gifts & Event Prep', action: "openTemplate('events_gifts')" }
    ]
  },
  wellness: {
    tab: 'IV. Wellness',
    badge: 'SECTION IV',
    title: 'Wellness, Reading & Budget',
    quote: '“Take care of your mind, body, and resources with intention.”',
    links: [
      { label: '💧 Habit Tracker & Reward Jar', action: "jumpMonthSub('habits')" },
      { label: '🛁 Sleep & Self-Care Rituals', action: "openTemplate('selfcare')" },
      { label: '📚 Reading & Media Tracker', action: "openTemplate('books')" },
      { label: '💰 Budget & Shopping Lists', action: "jumpMonthSub('lists')" }
    ]
  }
};

function openDivider(key, dir = 'next') {
  state.activeDivider = key;
  openView('divider', dir);
}

function openTemplate(key) {
  state.activeTemplate = key;
  openView('template', 'next');
}

function saveTemplateField(tplKey, secIdx, val) {
  if (!state.templates[tplKey]) state.templates[tplKey] = {};
  state.templates[tplKey][secIdx] = val;
  localStorage.setItem('hadarah_templates', JSON.stringify(state.templates));
}

function renderDividerPage(container) {
  const keys = Object.keys(sectionDividers);
  const key = state.activeDivider || 'yearly';
  const div = sectionDividers[key] || sectionDividers.yearly;

  const switcher = keys.map(k => {
    const dir = keys.indexOf(k) < keys.indexOf(key) ? 'prev' : 'next';
    return `<button class="tab-btn ${k === key ? 'active' : ''}" onclick="openDivider('${k}','${dir}')">${sectionDividers[k].tab}</button>`;
  }).join('');

  const btns = div.links.map(l =>
    `<button class="divider-link-btn" onclick="${l.action}">${l.label} &rarr;</button>`
  ).join('');

  decoratePage(container, `
    <div class="sub-tabs" style="justify-content:center;">${switcher}</div>
    <div class="divider-cardstock">
      <span class="divider-badge">${div.badge}</span>
      <h2 class="divider-title">${div.title}</h2>
      <div class="cover-foil-line" style="margin:14px auto;"></div>
      <p class="divider-quote">${div.quote}</p>
      <div class="divider-links">${btns}</div>
      <button class="btn-outline" style="margin-top:22px;" onclick="openView('index','prev')">&larr; Back to Master Index</button>
    </div>
  `);
}

function renderTemplatePage(container) {
  const key = state.activeTemplate || 'notes';
  if (key === 'goals' && typeof renderMonthlyGoalsPage === 'function') return renderMonthlyGoalsPage(container);
  if (key === 'vision' && typeof renderVisionBoardPage === 'function') return renderVisionBoardPage(container);
  if (key === 'gratitude' && typeof renderGratitudePage === 'function') return renderGratitudePage(container);
  if (key === 'rhythm' && typeof renderRhythmPage === 'function') return renderRhythmPage(container);
  if (key === 'meals' && typeof renderMealsPage === 'function') return renderMealsPage(container);
  if (key === 'cleaning' && typeof renderCleaningPage === 'function') return renderCleaningPage(container);
  if (key === 'travel' && typeof renderTravelPage === 'function') return renderTravelPage(container);
  if (key === 'events_gifts' && typeof renderBirthdaysPage === 'function') return renderBirthdaysPage(container);
  if (key === 'selfcare' && typeof renderSelfCarePage === 'function') return renderSelfCarePage(container);
  if (key === 'books' && typeof renderBookshelfPage === 'function') return renderBookshelfPage(container);
  if (key === 'notes' && typeof renderNotesPage === 'function') return renderNotesPage(container);
}
