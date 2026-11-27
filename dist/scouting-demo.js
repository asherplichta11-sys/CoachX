'use strict';

const reportTeams = [
  {
    id: 'summit', name: 'Summit',
    players: [
      { id: 'grant', number: 1, year: 'JR', name: 'Avery Grant' },
      { id: 'shaw', number: 5, year: 'SR', name: 'Hayden Shaw' },
      { id: 'ross', number: 10, year: 'SO', name: 'Cameron Ross' }
    ],
    games: [
      { id: 'opening', label: 'Demo Game A · Home', date: 'Demo Game A', location: 'Home', stats: { grant: [14, 4, 5, 2, 5], shaw: [8, 2, 2, 0, 2] } },
      { id: 'rematch', label: 'Demo Game B · Away', date: 'Demo Game B', location: 'Away', stats: { grant: [16, 2, 3, 4, 5], shaw: [12, 3, 4, 1, 4] } }
    ]
  },
  {
    id: 'ridgeview', name: 'Ridgeview',
    players: [
      { id: 'burke', number: 13, year: 'JR', name: 'Elliot Burke' },
      { id: 'sutton', number: 20, year: 'SR', name: 'Reese Sutton' },
      { id: 'ellis', number: 32, year: 'SO', name: 'Sydney Ellis' }
    ],
    games: [{ id: 'opening', label: 'Demo Game A · Away', date: 'Demo Game A', location: 'Away', stats: { burke: [12, 2, 3, 2, 4] } }]
  }
];

const reportHeaders = { number: '#', year: 'YR', average: 'AVG', ft: 'FT', three: '3FG', matchup: 'Matchup', name: 'Name', comments: 'Comments / Tendencies' };
const reportColumns = Object.keys(reportHeaders);

function blankReportRow(type = 'player') {
  return { type, playerId: '', number: '', year: '', average: '', ft: '', three: '', matchup: '', name: '', comments: '' };
}

function makeReport(team, game) {
  return {
    title: 'CoachX Basketball Scouting Report',
    labels: { opponent: 'Opponent', date: 'Date', location: 'Location' },
    metadata: { opponent: team.name, date: game?.date ?? '', location: game?.location ?? '' },
    headers: { ...reportHeaders },
    rows: Array.from({ length: 3 }, () => blankReportRow()),
    keysTitle: 'Keys To Victory',
    defenseTitle: 'Defense', offenseTitle: 'Offense', defenseText: '', offenseText: ''
  };
}

function rosterReportRow(team, player) {
  const lines = team.games.map((game) => game.stats?.[player.id]).filter(Boolean);
  const [points, ftm, fta, tpm, tpa] = lines.reduce((sum, line) => sum.map((value, index) => value + line[index]), [0, 0, 0, 0, 0]);
  const split = (made, attempts) => attempts ? made + '–' + attempts + '\n' + Math.round(100 * made / attempts) + '%' : '';
  return {
    ...blankReportRow(), playerId: player.id, number: String(player.number), year: player.year,
    average: lines.length ? (points / lines.length).toFixed(1) : '',
    ft: split(ftm, fta), three: split(tpm, tpa), name: player.name
  };
}

function addReportPlayers(report, team, ids) {
  const included = new Set(report.rows.map((row) => row.playerId));
  const additions = team.players.filter((player) => ids.has(player.id) && !included.has(player.id));
  for (const player of additions) report.rows.push(rosterReportRow(team, player));
  return additions.length;
}

function escapeReport(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
}

if (typeof document !== 'undefined') {
  const get = (id) => document.getElementById(id);
  const opponentSelect = get('report-opponent');
  const gameSelect = get('report-game');
  const options = get('report-player-options');
  const preview = get('report-preview');
  const status = get('report-status');
  const addPlayers = get('report-add-players');
  const drafts = new Map();
  const storagePrefix = 'coachx-scouting-demo-v1:';
  let team, game, report, key;

  function editor(value, path, label, className = '') {
    return '<span class="report-edit ' + className + '" contenteditable="plaintext-only" role="textbox" aria-label="' +
      escapeReport(label) + '" data-edit="' + path + '" spellcheck="false">' + escapeReport(value) + '</span>';
  }

  function rowControls(index) {
    return '<div class="report-row-controls"><button type="button" data-action="spacer" data-row="' + index +
      '">+ Spacer</button><button type="button" data-action="player" data-row="' + index +
      '">+ Player</button><button type="button" data-action="delete" aria-label="Delete row ' + (index + 1) +
      '" data-row="' + index + '">Delete</button></div>';
  }

  function render() {
    const included = new Set(report.rows.map((row) => row.playerId));
    options.innerHTML = team.players.map((player) => '<label><input type="checkbox" value="' + player.id + '"' +
      (included.has(player.id) ? ' checked disabled' : '') + '> #' + player.number + ' ' +
      escapeReport(player.name) + (included.has(player.id) ? ' · In Report' : '') + '</label>').join('');
    addPlayers.disabled = true;
    const metadata = Object.keys(report.metadata).map((field) => '<div><strong>' +
      editor(report.labels[field], 'labels.' + field, field + ' label') + '</strong>' +
      editor(report.metadata[field], 'metadata.' + field, field) + '</div>').join('');
    const headers = reportColumns.map((column) => '<th scope="col">' +
      editor(report.headers[column], 'headers.' + column, reportHeaders[column] + ' heading') + '</th>').join('');
    const rows = report.rows.map((row, index) => {
      if (row.type === 'spacer') return '<tr><td colspan="8">&nbsp;' + rowControls(index) + '</td></tr>';
      return '<tr>' + reportColumns.map((column) => '<td>' +
        editor(row[column], 'rows.' + index + '.' + column, reportHeaders[column] + ', row ' + (index + 1)) +
        (column === 'comments' ? rowControls(index) : '') + '</td>').join('') + '</tr>';
    }).join('');
    const keys = ['defense', 'offense'].map((side) => '<div><strong>' +
      editor(report[side + 'Title'], side + 'Title', side + ' heading') + '</strong>' +
      editor(report[side + 'Text'], side + 'Text', side + ' notes', 'report-key-notes') + '</div>').join('');
    preview.innerHTML = '<article class="report-paper" aria-label="Printable Scouting Report">' +
      '<div class="report-paper-head"><img src="coachx-wordmark.jpg" alt="CoachX"><strong>' +
      editor(report.title, 'title', 'Report title') + '</strong></div><div class="report-banner">' + metadata +
      '</div><table aria-label="Opponent Player Matchups"><thead><tr>' + headers + '</tr></thead><tbody>' + rows +
      '</tbody></table><div class="report-add-row"><button type="button" data-action="player">Add Player Row</button>' +
      '<button type="button" data-action="spacer">Add Spacer</button></div><div class="report-keys"><strong>' +
      editor(report.keysTitle, 'keysTitle', 'Game plan heading') + '</strong><div class="report-keys-columns">' +
      keys + '</div></div></article>';
  }

  function loadDraft() {
    game = team.games.find((item) => item.id === gameSelect.value);
    key = team.id + ':' + (game?.id ?? 'manual');
    report = drafts.get(key);
    if (!report) {
      try {
        const value = JSON.parse(localStorage.getItem(storagePrefix + key));
        if (value && Array.isArray(value.rows) && value.metadata && value.headers && value.labels) report = value;
      } catch { /* Browser storage can be unavailable. */ }
      report ??= makeReport(team, game);
      drafts.set(key, report);
    }
    status.textContent = '';
    render();
  }

  function selectOpponent() {
    team = reportTeams.find((item) => item.id === opponentSelect.value) ?? reportTeams[0];
    gameSelect.innerHTML = '<option value="manual">General Report</option>' + team.games.map((item) =>
      '<option value="' + item.id + '">' + escapeReport(item.label) + '</option>').join('');
    if (team.games.length) gameSelect.value = team.games[0].id;
    loadDraft();
  }

  opponentSelect.innerHTML = reportTeams.map((item) =>
    '<option value="' + item.id + '">' + escapeReport(item.name) + '</option>').join('');
  opponentSelect.addEventListener('change', selectOpponent);
  gameSelect.addEventListener('change', loadDraft);

  options.addEventListener('change', () => {
    addPlayers.disabled = !options.querySelector('input:checked:not(:disabled)');
  });
  addPlayers.addEventListener('click', () => {
    const ids = new Set(Array.from(options.querySelectorAll('input:checked:not(:disabled)'), (option) => option.value));
    const count = addReportPlayers(report, team, ids);
    render();
    status.textContent = count === 1 ? 'One player added.' : count + ' players added.';
  });

  preview.addEventListener('input', (event) => {
    const field = event.target.closest('[data-edit]');
    if (!field) return;
    const parts = field.dataset.edit.split('.');
    const parent = parts.slice(0, -1).reduce((object, part) => object[part], report);
    parent[parts.at(-1)] = field.innerText.replace(/\r/g, '');
  });
  preview.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const index = button.dataset.row === undefined ? report.rows.length : Number(button.dataset.row);
    if (button.dataset.action === 'delete') report.rows.splice(index, 1);
    else report.rows.splice(index, 0, blankReportRow(button.dataset.action));
    render();
    const focusRow = Math.min(index, report.rows.length - 1);
    const next = focusRow >= 0 ? preview.querySelector('[data-row="' + focusRow + '"]') : null;
    (next ?? preview.querySelector('.report-add-row button'))?.focus();
  });
  get('report-reset').addEventListener('click', () => {
    if (!window.confirm('Reset this draft to the blank template? Your saved report will stay available until you save again.')) return;
    report = makeReport(team, game);
    drafts.set(key, report);
    render();
    status.textContent = 'Draft reset.';
  });
  get('report-save').addEventListener('click', () => {
    try {
      localStorage.setItem(storagePrefix + key, JSON.stringify(report));
      status.textContent = 'Report saved in this browser.';
    } catch {
      status.textContent = 'Browser storage is unavailable. You can still print or save a PDF.';
    }
  });
  get('report-print').addEventListener('click', () => window.print());

  selectOpponent();
}
