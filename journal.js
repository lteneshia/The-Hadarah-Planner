state.journalEntries = JSON.parse(localStorage.getItem('hadarah_journal_entries') || '{}');
state.journalPromptIdx = Number(localStorage.getItem('hadarah_journal_pidx') || 0);

const journalPrompts = [
  'What is bringing peace and clarity to my mind this week?',
  'What small win or moment of grace am I most thankful for today?',
  'If I could simplify one area of my routine right now, what would it be?',
  'What goals or intentions deserve my best energy this month?',
  'Write a letter of encouragement to your future self six months from now.'
];

function cycleJournalPrompt() {
  state.journalPromptIdx = (state.journalPromptIdx + 1) % journalPrompts.length;
  localStorage.setItem('hadarah_journal_pidx', String(state.journalPromptIdx));
  render();
}

function saveJournalEntry(key, field, val) {
  if (!state.journalEntries[key]) state.journalEntries[key] = { prompt: '', free: '' };
  state.journalEntries[key][field] = val;
  localStorage.setItem('hadarah_journal_entries', JSON.stringify(state.journalEntries));
}

function renderJournalPage(container) {
  const key = formatKey(state.selectedDate);
  const entry = state.journalEntries[key] || { prompt: '', free: '' };
  const promptText = journalPrompts[state.journalPromptIdx];
  const dateLabel = state.selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  decoratePage(container, `
    <div class="month-header">
      <button class="btn-outline" onclick="openView('index','prev')">&larr; Index</button>
      <div style="text-align:center;">
        <h2 class="month-title">Personal Journal</h2>
        <p style="color:var(--orange-warm);font-style:italic;font-size:0.85rem;">${dateLabel}</p>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn-outline" onclick="changeDay(-1)">&larr;</button>
        <button class="btn-outline" onclick="changeDay(1)">&rarr;</button>
      </div>
    </div>

    <div class="stationery-frame" style="max-width:780px;margin:0 auto 20px;">
      <div class="stationery-inner">
        <div style="text-align:center;max-width:520px;margin:0 auto 14px;">
          <span class="pill-badge-teal">✨ GUIDED PROMPT</span>
          <p style="color:var(--teal-deep);font-style:italic;margin:10px 0;font-size:1.02rem;line-height:1.45;">“${promptText}”</p>
          <button class="btn-outline" style="padding:4px 14px;min-height:30px;font-size:0.78rem;" onclick="cycleJournalPrompt()">↻ New Prompt</button>
        </div>
        <textarea class="lined-journal" style="min-height:224px;" placeholder="Write your response on the lines..."
          oninput="saveJournalEntry('${key}','prompt',this.value)">${entry.prompt}</textarea>
      </div>
    </div>

    <div class="stationery-frame" style="max-width:780px;margin:0 auto;">
      <div class="stationery-inner">
        <div style="text-align:center;margin-bottom:12px;">
          <span class="pill-badge-gold">✍️ FREE WRITE &amp; REFLECTION</span>
        </div>
        <textarea class="lined-journal" style="min-height:320px;" placeholder="Pour your thoughts freely onto today's page..."
          oninput="saveJournalEntry('${key}','free',this.value)">${entry.free}</textarea>
      </div>
    </div>
  `, false);
}
