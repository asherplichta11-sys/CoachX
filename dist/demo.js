'use strict';

const demoTeams = {
  home: { name: 'Harbor', roster: [[2, 'Alex Reed'], [4, 'Drew Wells'], [8, 'Jordan Lane'], [11, 'Casey Brooks'], [15, 'Riley Hart'], [21, 'Taylor Cole'], [33, 'Morgan Blake']] },
  away: { name: 'Summit', roster: [[1, 'Avery Grant'], [5, 'Hayden Shaw'], [10, 'Cameron Ross'], [13, 'Parker Quinn'], [24, 'Emery West'], [32, 'Skyler Ellis'], [42, 'Jules Stone']] }
};
const demoSides = Object.keys(demoTeams);
const demoActions = {
  make2: { label: '2PT Made', points: 2, stats: ['fgm', 'fga'], fieldGoal: true },
  miss2: { label: '2PT Missed', points: 0, stats: ['fga'], fieldGoal: true },
  make3: { label: '3PT Made', points: 3, stats: ['fgm', 'fga', 'tpm', 'tpa'], fieldGoal: true },
  miss3: { label: '3PT Missed', points: 0, stats: ['fga', 'tpa'], fieldGoal: true },
  makeFT: { label: 'FT Made', points: 1, stats: ['ftm', 'fta'] },
  missFT: { label: 'FT Missed', points: 0, stats: ['fta'] },
  oreb: { label: 'Offensive Rebound', points: 0, stats: ['oreb'] },
  dreb: { label: 'Defensive Rebound', points: 0, stats: ['dreb'] },
  assist: { label: 'Assist', points: 0, stats: ['ast'] },
  steal: { label: 'Steal', points: 0, stats: ['stl'] },
  block: { label: 'Block', points: 0, stats: ['blk'] },
  turnover: { label: 'Turnover', points: 0, stats: ['to'] },
  foul: { label: 'Personal Foul', points: 0, stats: ['pf'] }
};

function regulationPeriods(format) {
  return format === 'practice' ? 2 : 4;
}

function periodName(format, period) {
  const regulation = regulationPeriods(format);
  if (period > regulation) return 'OT' + (period - regulation);
  if (format === 'practice') return period === 1 ? '1st Half' : '2nd Half';
  return 'Q' + period;
}

function periodSeconds(format, period) {
  if (period > regulationPeriods(format)) return format === 'practice' ? 300 : 240;
  return format === 'practice' ? 1200 : 480;
}

function createDemo(format = 'game') {
  const lineups = Object.fromEntries(demoSides.map((side) => [side, demoTeams[side].roster.slice(0, 5).map(([number]) => number)]));
  return { format, period: 1, seconds: periodSeconds(format, 1), deadline: null, plays: [], redo: [], lineups, possession: null };
}

function remainingTime(game, now) {
  return game.deadline === null ? game.seconds : Math.max(0, (game.deadline - now) / 1000);
}

function setPeriod(game, period) {
  game.period = Math.max(1, period);
  game.seconds = periodSeconds(game.format, game.period);
  game.deadline = null;
}

function clockParts(seconds) {
  const tenths = Math.ceil(Math.max(0, seconds) * 10 - 1e-8) || 0;
  const minutes = Math.floor(tenths / 600);
  const whole = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
  return [minutes + ':' + whole, tenths % 10];
}

function updateLineup(game, side, number) {
  const lineup = game.lineups[side];
  if (!demoTeams[side].roster.some(([id]) => id === number)) return false;
  if (lineup.includes(number)) {
    game.lineups[side] = lineup.filter((id) => id !== number);
  } else {
    if (lineup.length >= 5) return false;
    lineup.push(number);
  }
  return true;
}

function substitute(game, side, outgoing, incoming) {
  const lineup = game.lineups[side];
  const count = outgoing.size;
  if (count === 0 || count !== incoming.size) return false;
  if ([...outgoing].some((id) => !lineup.includes(id))) return false;
  if ([...incoming].some((id) => lineup.includes(id) || !demoTeams[side].roster.some(([number]) => number === id))) return false;
  const replacements = [...incoming];
  game.lineups[side] = lineup.map((id) => outgoing.has(id) ? replacements.shift() : id);
  return true;
}

function recordPlay(game, side, number, key, now, location) {
  const action = demoActions[key];
  if (!action || !demoSides.includes(side)) return false;
  if (number !== null && !game.lineups[side].includes(number)) return false;
  const [clock, tenth] = clockParts(remainingTime(game, now));
  game.plays.push({
    side, number, key, period: game.period, clock: clock + '.' + tenth,
    location: action.fieldGoal ? location : null
  });
  game.redo = [];
  return true;
}

function computeBox(game) {
  const stats = Object.fromEntries(demoSides.map((side) => [side, { points: 0, players: {}, periods: {}, team: {} }]));
  for (const play of game.plays) {
    const { side, number, period, key } = play;
    const action = demoActions[key];
    const team = stats[side];
    const line = team.periods[period] ??= { points: 0, pf: 0 };
    const player = number === null ? null : team.players[number] ??= {};
    team.points += action.points;
    line.points += action.points;
    line.pf += Number(key === 'foul');
    for (const stat of action.stats) {
      team.team[stat] = (team.team[stat] ?? 0) + 1;
      if (player) player[stat] = (player[stat] ?? 0) + 1;
    }
    if (player) player.points = (player.points ?? 0) + action.points;
  }
  return stats;
}

if (typeof document !== 'undefined' && document.querySelector('#demo')) initializeDemo();

function initializeDemo() {
  const el = (id) => document.getElementById(id);
  const desk = el('demo');
  const teamPanels = el('team-panels');
  const subDialog = el('sub-dialog');
  const clockDialog = el('clock-dialog');
  let game = createDemo();
  let selection = null;
  let subs = null;
  let shotLocation = null;

  function announce(message) {
    el('demo-status').textContent = message;
  }

  function playerName(side, number) {
    return demoTeams[side].roster.find(([id]) => id === number)[1];
  }

  function updateClock() {
    const seconds = remainingTime(game, performance.now());
    const running = seconds > 0 && game.deadline !== null;
    if (!running && game.deadline !== null) {
      game.seconds = 0;
      game.deadline = null;
      announce(periodName(game.format, game.period) + ' clock expired.');
    }
    const [clock, tenth] = clockParts(seconds);
    const clockMarkup = clock + '<span>.' + tenth + '</span>';
    if (el('demo-clock').innerHTML !== clockMarkup) el('demo-clock').innerHTML = clockMarkup;
    el('toggle-clock').textContent = running ? 'Pause Clock' : 'Start Clock';
    el('toggle-clock').disabled = !running && seconds === 0;
    el('demo-period').textContent = periodName(game.format, game.period);
    el('previous-period').disabled = game.period === 1;
  }

  function renderTeam(side) {
    const team = demoTeams[side];
    const lineup = game.lineups[side];
    const selected = selection?.side === side ? selection : null;
    const roster = team.roster.map(([number, name]) => {
      const active = lineup.includes(number);
      const operation = active ? 'Remove From Lineup' : 'Add To Lineup';
      return '<button type="button" data-roster="' + number + '"><span class="demo-jersey">#' + number + '</span>' + name +
        '<small>' + operation + '</small></button>';
    }).join('');
    const onCourt = lineup.map((number) => '<button type="button" data-player="' + number + '" aria-pressed="' +
      (selected?.number === number) + '"><span class="demo-jersey">#' + number + '</span>' + playerName(side, number) + '</button>').join('');
    const actionButtons = Object.entries(demoActions).map(([key, action]) =>
      '<button type="button" data-action="' + key + '">' + action.label + '</button>').join('');
    const controls = selected
      ? '<div class="demo-selection"><strong>' + (selected.number === null ? 'Team Play' : playerName(side, selected.number)) +
        '</strong><button type="button" data-deselect>Clear Selection</button></div><div class="demo-actions">' + actionButtons + '</div>'
      : '<p>Select an on-court player or choose a team play.</p>';
    return '<article class="demo-panel" data-side="' + side + '"><div class="demo-panel-head">' +
      '<strong class="demo-team-name">' + team.name + ' Lineup</strong><span>' + lineup.length + '/5 On Court</span></div>' +
      '<div class="demo-roster">' + (onCourt || '<p>Add players from the roster.</p>') + '</div><div class="demo-controls">' +
      '<button type="button" data-team-play aria-pressed="' + Boolean(selected && selected.number === null) + '">Team Play</button>' +
      '<button type="button" data-substitute ' + (lineup.length === 0 || lineup.length === team.roster.length ? 'disabled' : '') + '>Substitute</button></div>' +
      '<div class="demo-entry">' + controls + '</div><details class="demo-roster-details"><summary>All Players</summary>' +
      '<div class="demo-roster">' + roster + '</div></details></article>';
  }

  function renderTeams() {
    const open = [...teamPanels.querySelectorAll('details[open]')].map((details) => details.closest('[data-side]').dataset.side);
    teamPanels.innerHTML = demoSides.map(renderTeam).join('');
    for (const side of open) teamPanels.querySelector('[data-side="' + side + '"] details').open = true;
  }

  function fillScoreboard(stats) {
    const last = Math.max(regulationPeriods(game.format), game.period, ...game.plays.map(({period}) => period));
    const periods = Array.from({ length: last }, (_, index) => index + 1);
    el('line-head').innerHTML = '<tr><th scope="col">Team</th>' +
      periods.map((period) => '<th scope="col">' + periodName(game.format, period) + '</th>').join('') + '<th scope="col">Total</th></tr>';
    el('line-body').innerHTML = demoSides.map((side) => {
      const team = stats[side];
      el(side + '-score').textContent = team.points;
      el(side + '-fouls').textContent = (team.periods[game.period]?.pf ?? 0) + ' Team Fouls';
      desk.querySelector('[data-possession="' + side + '"]').setAttribute('aria-pressed', String(game.possession === side));
      const columns = periods.map((period) => '<td>' + (team.periods[period]?.points ?? 0) + '</td>').join('');
      return '<tr><th scope="row">' + demoTeams[side].name + '</th>' + columns + '<td><strong>' + team.points + '</strong></td></tr>';
    }).join('');
  }

  function boxCells(stats) {
    const field = (key) => stats?.[key] ?? 0;
    const columns = [field('points'), field('fgm') + '/' + field('fga'), field('tpm') + '/' + field('tpa'),
      field('ftm') + '/' + field('fta'), field('oreb') + field('dreb'), field('ast'), field('stl'), field('blk'), field('to'), field('pf')];
    return columns.map((value) => '<td>' + value + '</td>').join('');
  }

  function renderBox(stats) {
    el('demo-box-scores').innerHTML = demoSides.map((side) => {
      const { name, roster } = demoTeams[side];
      const values = stats[side];
      const headers = ['Player', 'PTS', 'FG', '3PT', 'FT', 'REB', 'AST', 'STL', 'BLK', 'TO', 'PF'];
      const rows = roster.map(([number, name]) => '<tr><th scope="row">#' + number + ' ' + name + '</th>' + boxCells(values.players[number]) + '</tr>');
      return '<div class="demo-panel demo-scroll" tabindex="0" role="region" aria-label="' + name + ' box score">' +
        '<table class="demo-table"><caption>' + name + ' Box Score</caption><thead><tr>' +
        headers.map((header) => '<th scope="col">' + header + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') +
        '</tbody><tfoot><tr><th scope="row">Team Total</th>' + boxCells({ ...values.team, points: values.points }) + '</tr></tfoot></table></div>';
    }).join('');
  }

  function renderPlays() {
    el('demo-plays').innerHTML = game.plays.slice().reverse().map((play) => {
      const team = demoTeams[play.side].name;
      const actor = play.number === null ? 'Team Play' : '#' + play.number + ' ' + playerName(play.side, play.number);
      const action = demoActions[play.key];
      return '<li><small>' + periodName(game.format, play.period) + ' · ' + play.clock + '</small>' +
        '<span><strong>' + actor + '</strong><br><small>' + team + '</small></span><strong>' + action.label + '</strong></li>';
    }).join('');
    el('demo-empty-plays').hidden = game.plays.length > 0;
    el('undo-play').disabled = game.plays.length === 0;
    el('redo-play').disabled = game.redo.length === 0;
  }

  function renderCourt() {
    const visibleSide = el('shot-filter').value;
    const markers = game.plays.filter((play) => play.location && (visibleSide === 'all' || play.side === visibleSide)).map((play) => {
      const result = demoActions[play.key].points ? 'made' : 'missed';
      return '<span class="demo-shot-marker ' + result + ' ' + play.side + '" style="left:' + play.location.x + '%;top:' + play.location.y + '%"></span>';
    });
    if (shotLocation) markers.push('<span class="demo-shot-marker pending" style="left:' + shotLocation.x + '%;top:' + shotLocation.y + '%"></span>');
    el('shot-markers').innerHTML = markers.join('');
    el('clear-shot').disabled = !shotLocation;
    el('shot-status').textContent = shotLocation ? 'Location selected. Record a 2PT or 3PT attempt.' : 'Select the court to add a location, or record a shot without one.';
  }

  function refreshStats() {
    const stats = computeBox(game);
    fillScoreboard(stats);
    renderPlays();
    renderBox(stats);
    renderCourt();
  }

  function renderSubstitutions() {
    const { side, outgoing, incoming } = subs;
    const lineup = game.lineups[side];
    const buttons = (players, outgoingGroup) => players.map(([number, name]) => {
      const group = outgoingGroup ? outgoing : incoming;
      const lock = !outgoingGroup && !group.has(number) && incoming.size >= outgoing.size;
      return '<button type="button" data-sub-' + (outgoingGroup ? 'out' : 'in') + '="' + number + '" aria-pressed="' +
        group.has(number) + '" ' + (lock ? 'disabled' : '') + '>#' + number + ' ' + name + '</button>';
    }).join('');
    const roster = demoTeams[side].roster;
    el('sub-controls').innerHTML = '<p class="demo-sub-title">Choose the same number of players coming off and coming in.</p>' +
      '<p class="demo-sub-title" id="sub-selection-count" aria-live="polite">' + outgoing.size + ' Out · ' + incoming.size + ' In</p>' +
      '<strong>On Court</strong><div class="demo-roster">' + buttons(roster.filter(([id]) => lineup.includes(id)), true) + '</div>' +
      '<strong>Available Players</strong><div class="demo-roster">' + buttons(roster.filter(([id]) => !lineup.includes(id)), false) + '</div>' +
      '<div class="demo-controls"><button type="button" data-close="sub-dialog">Cancel</button>' +
      '<button type="button" class="demo-primary" data-apply-subs ' + (outgoing.size && outgoing.size === incoming.size ? '' : 'disabled') +
      '>Apply Substitutions</button></div>';
  }

  function reset(format) {
    game = createDemo(format);
    selection = null;
    shotLocation = null;
    el('demo-format').value = format;
    renderTeams();
    refreshStats();
    updateClock();
  }

  desk.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const side = button.closest('[data-side]')?.dataset.side;
    if (button.matches('[data-possession]')) {
      const chosen = button.dataset.possession;
      game.possession = game.possession === chosen ? null : chosen;
      fillScoreboard(computeBox(game));
      announce(game.possession ? demoTeams[chosen].name + ' has possession.' : 'Possession cleared.');
    } else if (button.matches('[data-player], [data-team-play], [data-deselect]')) {
      const number = button.matches('[data-player]') ? Number(button.dataset.player) : null;
      const alreadySelected = selection?.side === side && selection.number === number;
      selection = alreadySelected || button.matches('[data-deselect]') ? null : { side, number };
      const selector = button.matches('[data-player]') ? '[data-player="' + number + '"]' : '[data-team-play]';
      renderTeams();
      const panel = teamPanels.querySelector('[data-side="' + side + '"]');
      panel.querySelector(selection ? '[data-action]' : selector)?.focus();
    } else if (button.matches('[data-roster]')) {
      const number = Number(button.dataset.roster);
      const onCourt = game.lineups[side].includes(number);
      if (!updateLineup(game, side, number)) {
        announce('Five players are already on court. Substitute or remove a player first.');
        return;
      }
      if (onCourt && selection?.side === side && selection.number === number) selection = null;
      renderTeams();
      teamPanels.querySelector('[data-side="' + side + '"] [data-roster="' + number + '"]').focus();
      announce(playerName(side, number) + (onCourt ? ' removed from the lineup.' : ' added to the lineup.'));
    } else if (button.matches('[data-substitute]')) {
      subs = { side, outgoing: new Set(), incoming: new Set() };
      renderSubstitutions();
      subDialog.showModal();
    } else if (button.matches('[data-action]') && selection?.side === side) {
      const key = button.dataset.action;
      const number = selection.number;
      if (!recordPlay(game, side, number, key, performance.now(), shotLocation)) return;
      if (demoActions[key].fieldGoal) shotLocation = null;
      selection = null;
      renderTeams();
      const selector = number === null ? '[data-team-play]' : '[data-player="' + number + '"]';
      teamPanels.querySelector('[data-side="' + side + '"] ' + selector)?.focus();
      refreshStats();
      announce((number === null ? demoTeams[side].name : playerName(side, number)) + ' · ' + demoActions[key].label + ' recorded.');
    }
  });

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-close]');
    if (button) el(button.dataset.close).close();
  });

  subDialog.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !subs) return;
    if (button.matches('[data-apply-subs]')) {
      const { side, outgoing, incoming } = subs;
      if (!substitute(game, side, outgoing, incoming)) return;
      if (selection?.side === side && outgoing.has(selection.number)) selection = null;
      subDialog.close();
      renderTeams();
      teamPanels.querySelector('[data-side="' + side + '"] [data-substitute]').focus();
      announce(outgoing.size + (outgoing.size === 1 ? ' substitution' : ' substitutions') + ' applied for ' + demoTeams[side].name + '.');
    } else if (button.matches('[data-sub-out], [data-sub-in]')) {
      const kind = button.matches('[data-sub-out]') ? 'out' : 'in';
      const group = kind === 'out' ? subs.outgoing : subs.incoming;
      const number = Number(kind === 'out' ? button.dataset.subOut : button.dataset.subIn);
      if (group.has(number)) group.delete(number);
      else group.add(number);
      while (subs.incoming.size > subs.outgoing.size) subs.incoming.delete([...subs.incoming].at(-1));
      renderSubstitutions();
      subDialog.querySelector('[data-sub-' + kind + '="' + number + '"]').focus();
    }
  });
  subDialog.addEventListener('close', () => { subs = null; });

  el('toggle-clock').addEventListener('click', () => {
    const now = performance.now();
    const seconds = remainingTime(game, now);
    if (game.deadline !== null) {
      game.seconds = seconds;
      game.deadline = null;
      announce('Clock paused.');
    } else if (seconds > 0) {
      game.deadline = now + seconds * 1000;
      announce('Clock started.');
    }
    updateClock();
  });
  el('edit-clock').addEventListener('click', () => {
    const seconds = remainingTime(game, performance.now());
    const [clock, tenth] = clockParts(seconds);
    const [minutes, whole] = clock.split(':');
    el('clock-minutes').value = minutes;
    el('clock-seconds').value = Number(whole) + tenth / 10;
    clockDialog.showModal();
    el('clock-minutes').focus();
  });
  el('clock-form').addEventListener('submit', (event) => {
    event.preventDefault();
    game.seconds = Number(el('clock-minutes').value) * 60 + Number(el('clock-seconds').value);
    game.deadline = null;
    clockDialog.close();
    updateClock();
    announce('Clock updated and paused.');
  });
  el('reset-clock').addEventListener('click', () => {
    setPeriod(game, game.period);
    updateClock();
    announce('Current period clock reset.');
  });
  for (const [id, offset] of [['next-period', 1], ['previous-period', -1]]) {
    el(id).addEventListener('click', () => {
      setPeriod(game, game.period + offset);
      updateClock();
      fillScoreboard(computeBox(game));
      announce(periodName(game.format, game.period) + ' selected.');
    });
  }

  el('demo-format').addEventListener('change', (event) => {
    const format = event.target.value;
    if (game.plays.length || game.redo.length || game.period > 1 || game.deadline !== null) {
      if (!window.confirm('Change the format and start a fresh demo game?')) {
        event.target.value = game.format;
        return;
      }
    }
    reset(format);
    announce('Game format changed. A fresh demo is ready.');
  });
  el('reset-game').addEventListener('click', () => {
    if (!window.confirm('Reset this demo game, including recorded plays and lineup changes?')) return;
    reset(game.format);
    announce('Demo reset.');
  });
  el('undo-play').addEventListener('click', () => {
    if (!game.plays.length) return;
    game.redo.push(game.plays.pop());
    refreshStats();
    if (el('undo-play').disabled) el('redo-play').focus();
    announce('Last play undone.');
  });
  el('redo-play').addEventListener('click', () => {
    if (!game.redo.length) return;
    game.plays.push(game.redo.pop());
    refreshStats();
    if (el('redo-play').disabled) el('undo-play').focus();
    announce('Play restored.');
  });
  el('court').addEventListener('click', (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const percent = (value, start, size) => Math.max(0, Math.min(100, (value - start) / size * 100));
    shotLocation = event.detail === 0 ? { x: 50, y: 50 } : {
      x: percent(event.clientX, bounds.left, bounds.width), y: percent(event.clientY, bounds.top, bounds.height)
    };
    renderCourt();
  });
  el('clear-shot').addEventListener('click', () => {
    shotLocation = null;
    renderCourt();
    el('court').focus();
  });
  el('shot-filter').addEventListener('change', renderCourt);

  renderTeams();
  refreshStats();
  updateClock();
  window.setInterval(updateClock, 100);
}
