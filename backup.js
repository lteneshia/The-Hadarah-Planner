function exportPlannerBackup() {
   const keys = [
    'hadarah_events', 'hadarah_todos', 'hadarah_reflections',
    'hadarah_habits', 'hadarah_habit_logs', 'hadarah_habit_details',
    'hadarah_shopping', 'hadarah_budget', 'hadarah_stickers',
    'hadarah_templates', 'hadarah_custom_cover', 'hadarah_birthdays',
    'hadarah_travel', 'hadarah_meals', 'hadarah_cleaning',
    'hadarah_day_routines', 'hadarah_selfcare_slots', 'hadarah_bookshelf',
    'hadarah_monthly_goals', 'hadarah_gratitude_log', 'hadarah_vision_items', 
      'hadarah_journal_entries'
  ];

  const data = {};
  keys.forEach((k) => { data[k] = localStorage.getItem(k); });

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hadarah-planner-backup-' + formatKey(new Date()) + '.json';
  a.click();
}

function importPlannerBackup(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      Object.keys(data).forEach((k) => {
        if (k.startsWith('hadarah_') && data[k] !== null) {
          localStorage.setItem(k, data[k]);
        }
      });
      location.reload();
    } catch (err) {
      alert('Invalid backup file.');
    }
  };
  reader.readAsText(file);
}

function initBackupFooter() {
  if (document.getElementById('backupFooter')) return;
  const footer = document.createElement('footer');
  footer.id = 'backupFooter';
  footer.style.cssText = 'max-width:1100px;margin:18px auto;text-align:center;font-size:0.85rem;display:flex;justify-content:center;gap:12px;flex-wrap:wrap;';
  footer.innerHTML = `
    <button class="btn-outline" onclick="exportPlannerBackup()">💾 Save Backup</button>
    <label class="btn-outline" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:7px 16px;min-height:36px;border:1px solid var(--gold-accent);background:var(--paper-card);color:var(--teal-deep);">
      📂 Restore Backup
      <input type="file" accept=".json" onchange="importPlannerBackup(event)" style="display:none;" />
    </label>
  `;
  document.body.appendChild(footer);
}


initBackupFooter();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
