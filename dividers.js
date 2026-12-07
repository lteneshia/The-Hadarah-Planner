const sectionDividers = {
  yearly: {
    badge: 'SECTION I',
    title: 'Yearly Vision & Goals',
    quote: '“Small, intentional steps every day build a life you love.”',
    links: [
      { label: '📅 Year at a Glance', action: "openView('year','next')" },
      { label: '✨ Yearly Goals & Intentions', action: "openTemplate('goals')" },
      { label: '🌿 Vision & Inspiration Board', action: "openTemplate('vision')" },
      { label: '💛 Gratitude & Daily Wins Log', action: "openTemplate('gratitude')" }
    ]
  },
  rhythms: {
    badge: 'SECTION II',
    title: 'Routines & Reflections',
    quote: '“Structure creates space for peace, clarity, and creativity.”',
    links: [
      { label: '⏰ Ideal Daily Routine & Anchors', action: "openTemplate('rhythm')" },
      { label: '🌸 Daily Mood & Reflections', action: "jumpMonthSub('reflections')" },
      { label: '✍️ Freeform Notes & Brain Dump', action: "openTemplate('notes')" }
    ]
  },
  home: {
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

function renderDividerPage(container) {
  const key = state.activeDivider || 'yearly';
  const div = sectionDividers[key] || sectionDividers.yearly;
  const btns = div.links.map(l =>
    `<button class="divider-link-btn" onclick="${l.action}">${l.label} &rarr;</button>`
  ).join('');

  decoratePage(container, `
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

if (typeof templateConfigs !== 'undefined') {
  templateConfigs.rhythm = {
    title: 'Ideal Daily Routine & Anchors',
    sub: 'Design peaceful, repeatable anchors for your morning, afternoon, and evening.',
    sections: ['🌅 Morning Routine Anchor', '☀️ Midday Reset & Focus', '🌙 Evening Wind-Down & Prep']
  };
  templateConfigs.gratitude = {
    title: 'Gratitude & Daily Wins Log',
    sub: 'A keepsake record of milestones, small joys, and things you appreciate.',
    sections: ['💛 Grateful For Today', '✨ Recent Wins & Milestones', '🌸 Moments Worth Remembering']
  };
  templateConfigs.travel = {
    title: 'Travel & Getaway Planner',
    sub: 'Keep trip dates, packing lists, and reservations organized in one place.',
    sections: ['🗓️ Dates, Stay & Itinerary', '🧳 Packing Checklist', '📍 Must-Do Spots & Reservations']
  };
  templateConfigs.events_gifts = {
    title: 'Birthdays, Gifts & Event Prep',
    sub: 'Plan celebrations, track gift ideas, and stay ahead of special dates.',
    sections: ['🎂 Upcoming Birthdays & Anniversaries', '🎁 Gift Ideas & Sizes', '🎉 Event & Hosting Checklist']
  };
}
