const STORAGE_KEY = 'rural_scout_state_v1';

const DEFAULT_PLAYERS = [
  'Davi dos Santos Silva',
  'Heron Carlos da Silva Santos',
  'João Guilherme Montenegro Marinho',
  'João Victor Lúcio de Carvalho Silva',
  'João Vítor de Souza Santos',
  'José Artur Rafael Bloise F. Rodrigues',
  'Josephy Garibalde Aquino Farias',
  'Juliano Pontes de Sena Sousa',
  'Leonardo Henrique Amâncio Pedrosa',
  'Luiz Fernando Lima de Andrade Alves',
  'Luiz Gabriel Santana Batista',
  'Marcos José Melo Aguiar',
  'Maryo Phelyp Cândido e Silva',
  'Mateus Henrique da Silva Correia',
  'Nelson Barros de Castro Junior',
  'Pablo José Mesnard Cavalcante',
  'Pedro Lucas de Oliveira Monteiro',
  'Rui Vitor Guedes Moreira da Silva'
].map((name, index) => ({ id: `player_${index + 1}`, name, jersey: '', active: true }));

const ZONES = {
  FE: 'Fundo esquerdo', FD: 'Fundo direito', LE: 'Lateral esquerda',
  LD: 'Lateral direita', C: 'Centro', LL: 'Lance livre', BC: 'Quadra defensiva', IN: 'Reposição'
};

const POSITION_LABELS = { PG:'Armador', SG:'Ala-armador', SF:'Ala', PF:'Ala-pivô', C:'Pivô' };
const PASS_TYPE_LABELS = { unknown:'Passe não identificado', direct:'Passe direto', bounce:'Passe quicado', overhead:'Passe por cima', skip:'Skip pass', lob:'Lob', handoff:'Handoff', entry:'Entrada no poste', outlet:'Saída rápida', inbound:'Reposição' };
const PLAY_TYPE_LABELS = { unknown:'Jogada não identificada', transition:'Transição', 'catch-shoot':'Recebe e arremessa', 'pick-handler':'Pick-and-roll do condutor', 'pick-roll':'Pick-and-roll do bloqueador', isolation:'Isolação', post:'Poste baixo', cut:'Corte', 'second-chance':'Segunda chance', 'off-screen':'Saída de bloqueio' };
const PRESSURE_LABELS = { unknown:'Pressão não identificada', open:'Livre', guarded:'Marcado', contested:'Contestado', double:'Dobra' };
const SHOT_TYPE_LABELS = { auto:'Finalização automática', jump:'Arremesso em suspensão', layup:'Bandeja', dunk:'Enterrada', floater:'Floater', hook:'Gancho', tipin:'Tip-in' };
const FT_REASON_LABELS = { unknown:'', 'shooting-foul':'Falta no ato do arremesso', bonus:'Bônus de faltas', unsportsmanlike:'Falta antidesportiva', technical:'Falta técnica' };

const ACTIONS = {
  assist: { code: 'AST', label: 'Assistência' },
  'rebound-off': { code: 'RO', label: 'Rebote ofensivo' },
  'rebound-def': { code: 'RD', label: 'Rebote defensivo' },
  steal: { code: 'STL', label: 'Roubo de bola' },
  block: { code: 'BLK', label: 'Toco' },
  contest: { code: 'CON', label: 'Arremesso contestado' },
  'forced-miss': { code: 'ERR', label: 'Erro forçado' },
  'conceded-2': { code: '-2', label: 'Cesta de 2 sofrida' },
  'conceded-3': { code: '-3', label: 'Cesta de 3 sofrida' },
  turnover: { code: 'TO', label: 'Perda de bola' },
  foul: { code: 'PF', label: 'Falta cometida' },
  'foul-drawn': { code: 'FD', label: 'Falta sofrida' }
};

const HAND_LABELS = { unknown: 'Mão não identificada', right: 'Mão direita', left: 'Mão esquerda', both: 'Duas mãos' };
const ZOOM_BOUNDS = {
  FE: { x:20, y:20, width:230, height:175, center:[112,90] },
  FD: { x:250, y:20, width:230, height:175, center:[388,90] },
  LE: { x:20, y:115, width:245, height:335, center:[76,300] },
  C:  { x:45, y:65, width:410, height:385, center:[250,320] },
  LD: { x:235, y:115, width:245, height:335, center:[424,300] },
  LL: { x:185, y:185, width:130, height:90, center:[250,225] }
};

const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
let state = loadState();
let selectedZone = null;
let selectedPlayerId = null;
let selectedPoint = null;
let selectedHand = 'unknown';
let timerInterval = null;
let toastTimeout = null;

function initialState() {
  return {
    players: DEFAULT_PLAYERS.map(player => ({ ...player, position: player.position || '' })),
    opponents: [],
    history: [],
    lastPlayerId: null,
    game: {
      id: `game_${Date.now()}`,
      source: 'rural-scout',
      schemaVersion: 1,
      sessionType: 'game',
      opponent: 'Adversário',
      location: '',
      homeScore: 0,
      awayScore: 0,
      phase: 'attack',
      period: '1Q',
      clockSeconds: 600,
      clockRunning: false,
      events: [],
      trainingPlan: null,
      createdAt: new Date().toISOString()
    }
  };
}

function loadState() {
  const fallback = initialState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || !saved.game || !Array.isArray(saved.players)) return fallback;
    saved.game.events = Array.isArray(saved.game.events) ? saved.game.events : [];
    saved.players = saved.players.map(player => ({ ...player, position: player.position || '' }));
    saved.opponents = Array.isArray(saved.opponents) ? saved.opponents.map(player => ({ ...player, position: player.position || '' })) : [];
    saved.history = Array.isArray(saved.history) ? saved.history : [];
    saved.game.clockRunning = false;
    return { ...fallback, ...saved, game: { ...fallback.game, ...saved.game, clockRunning: false } };
  } catch {
    return fallback;
  }
}

function saveState(notifyParent = true) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (notifyParent && window.parent !== window) {
    window.parent.postMessage({ type:'RURAL_SCOUT_STATE', payload:state }, window.location.origin);
  }
}

function syncFromRuralHoops(payload = {}) {
  if (payload.snapshot?.game && Array.isArray(payload.snapshot.players)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.snapshot));
    state = loadState();
  }

  const roster = Array.isArray(payload.roster) ? payload.roster : [];
  if (roster.length) {
    const existingByAthlete = new Map(state.players.filter(player => player.athleteId != null).map(player => [String(player.athleteId), player]));
    const existingByName = new Map(state.players.map(player => [String(player.name || '').trim().toLocaleLowerCase('pt-BR'), player]));
    state.players = roster.map(athlete => {
      const athleteId = String(athlete.id);
      const current = existingByAthlete.get(athleteId) || existingByName.get(String(athlete.name || '').trim().toLocaleLowerCase('pt-BR')) || {};
      return {
        ...current,
        id: current.id || `hoops_${athleteId}`,
        athleteId,
        name: athlete.name,
        jersey: current.jersey || '',
        position: current.position || '',
        active: athlete.active !== false
      };
    });
  }

  saveState(false);
  render();
}

window.addEventListener('message', event => {
  if (event.origin !== window.location.origin || event.data?.type !== 'RURAL_HOOPS_INIT') return;
  syncFromRuralHoops(event.data.payload || {});
});

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[char]);
}

function shortName(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] || 'Atleta';
  return `${parts[0]} ${parts.at(-1)}`;
}

function periodLabel(period, short = false) {
  if (state?.game?.sessionType === 'training') {
    if (String(period).startsWith('OT')) return short ? `E${String(period).slice(2)}` : `Bloco extra ${String(period).slice(2)}`;
    return short ? `B${String(period).charAt(0)}` : `Bloco ${String(period).charAt(0)}`;
  }
  if (String(period).startsWith('OT')) return short ? period : `Prorrogação ${String(period).slice(2)}`;
  return short ? `${String(period).charAt(0)}º` : `${String(period).charAt(0)}º período`;
}

function formatClock(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 1800);
}

function openActionSheet(zone) {
  selectedZone = zone;
  selectedPlayerId = null;
  selectedPoint = null;
  selectedHand = 'unknown';
  document.querySelectorAll('.zones [data-zone]').forEach(path => path.classList.toggle('selected', path.dataset.zone === zone));
  document.getElementById('selected-zone-code').textContent = zone;
  document.getElementById('selected-zone-name').textContent = ZONES[zone];
  document.getElementById('zoom-zone-code').textContent = zone;
  document.getElementById('zoom-zone-name').textContent = ZONES[zone];
  document.getElementById('sheet-eyebrow').textContent = `Zona ${zone} · ${ZONES[zone]}`;
  document.getElementById('sheet-title').textContent = 'Onde exatamente?';
  document.getElementById('zoom-step').hidden = false;
  document.getElementById('player-step').hidden = true;
  document.getElementById('action-step').hidden = true;
  document.getElementById('player-search').value = '';
  const bounds = ZOOM_BOUNDS[zone];
  document.getElementById('zoom-court').setAttribute('viewBox', `${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`);
  document.getElementById('exact-point-marker').hidden = true;
  document.getElementById('sheet-backdrop').hidden = false;
  document.getElementById('action-sheet').hidden = false;
}

function setExactPoint(point) {
  selectedPoint = { x: Math.round(point.x * 10) / 10, y: Math.round(point.y * 10) / 10 };
  const marker = document.getElementById('exact-point-marker');
  marker.setAttribute('cx', selectedPoint.x);
  marker.setAttribute('cy', selectedPoint.y);
  marker.hidden = false;
}

function continueToPlayers() {
  if (!selectedPoint) {
    const center = ZOOM_BOUNDS[selectedZone].center;
    setExactPoint({ x:center[0], y:center[1] });
  }
  document.getElementById('zoom-step').hidden = true;
  document.getElementById('player-step').hidden = false;
  document.getElementById('sheet-title').textContent = 'Quem participou?';
  renderPlayerGrid();
}

function closeActionSheet() {
  document.getElementById('sheet-backdrop').hidden = true;
  document.getElementById('action-sheet').hidden = true;
  document.querySelectorAll('.zones [data-zone]').forEach(path => path.classList.remove('selected'));
  selectedZone = null;
  selectedPlayerId = null;
  selectedPoint = null;
}

function activePlayers() {
  return [...state.players].filter(player => player.active).sort((a, b) => collator.compare(a.name, b.name));
}

function optionHTML(value, label, selected = false) {
  return `<option value="${escapeHTML(value)}" ${selected ? 'selected' : ''}>${escapeHTML(label)}</option>`;
}

function renderContextSelectors() {
  const playerOptions = activePlayers().filter(player => player.id !== selectedPlayerId)
    .map(player => optionHTML(player.id, `${player.jersey ? `#${player.jersey} · ` : ''}${shortName(player.name)}${player.position ? ` · ${POSITION_LABELS[player.position] || player.position}` : ''}`)).join('');
  const passer = document.getElementById('passer-select');
  const help = document.getElementById('help-defender-select');
  passer.innerHTML = '<option value="">Sem passe identificado</option>' + playerOptions;
  help.innerHTML = '<option value="">Sem ajuda identificada</option>' + playerOptions;

  const opponents = [...state.opponents].sort((a, b) => collator.compare(a.jersey || a.name, b.jersey || b.name));
  document.getElementById('opponent-player-select').innerHTML = '<option value="">Não identificado</option>' + opponents.map(player => optionHTML(player.id, `${player.jersey ? `#${player.jersey} · ` : ''}${player.name || 'Atleta sem nome'}${player.position ? ` · ${POSITION_LABELS[player.position] || player.position}` : ''}`)).join('');
  document.getElementById('assist-credit').checked = false;
  document.getElementById('pass-origin-select').value = '';
  document.getElementById('pass-type-select').value = 'unknown';
  document.getElementById('play-type-select').value = 'unknown';
  document.getElementById('shot-type-select').value = 'auto';
  document.getElementById('pressure-select').value = 'unknown';
  document.getElementById('dribble-select').value = '0';
  document.getElementById('free-throw-reason').value = 'unknown';
  document.getElementById('opponent-role-select').value = '';
  document.getElementById('opponent-shot-value').value = '2';
  document.getElementById('opponent-hand-select').value = 'unknown';
  document.getElementById('defense-play-type').value = 'unknown';
  document.getElementById('defense-scheme-select').value = 'man';
  document.getElementById('screen-coverage-select').value = 'none';
}

function selectedValue(id, fallback = '') {
  return document.getElementById(id)?.value || fallback;
}

function playerSnapshot(player) {
  return player ? { id: player.id, name: player.name, jersey: player.jersey || '', position: player.position || '' } : null;
}

function collectActionContext(shot, action) {
  const passer = state.players.find(player => player.id === selectedValue('passer-select'));
  const helpDefender = state.players.find(player => player.id === selectedValue('help-defender-select'));
  const opponent = state.opponents.find(player => player.id === selectedValue('opponent-player-select'));
  const freeThrowReason = selectedValue('free-throw-reason', 'unknown');
  const assistRequested = Boolean(document.getElementById('assist-credit')?.checked);
  const opponentShot = ['conceded-2', 'conceded-3', 'forced-miss', 'block'].includes(action) ? {
    value: action === 'conceded-2' ? 2 : action === 'conceded-3' ? 3 : Number(selectedValue('opponent-shot-value', '2')),
    made: action === 'conceded-2' || action === 'conceded-3'
  } : null;

  return {
    passer: playerSnapshot(passer),
    passOrigin: selectedValue('pass-origin-select'),
    passType: selectedValue('pass-type-select', 'unknown'),
    playType: state.game.phase === 'attack' ? selectedValue('play-type-select', 'unknown') : selectedValue('defense-play-type', 'unknown'),
    shotType: shot ? selectedValue('shot-type-select', 'auto') : null,
    pressure: selectedValue('pressure-select', 'unknown'),
    dribbles: selectedValue('dribble-select', '0'),
    freeThrowReason,
    potentialAssist: Boolean(shot && passer),
    assistCredited: Boolean(shot?.made && passer && assistRequested && (shot.value !== 1 || freeThrowReason === 'shooting-foul')),
    opponent: opponent ? playerSnapshot(opponent) : { id: '', name: '', jersey: '', position: selectedValue('opponent-role-select') },
    opponentShot,
    opponentHand: selectedValue('opponent-hand-select', 'unknown'),
    defenseScheme: selectedValue('defense-scheme-select', 'man'),
    screenCoverage: selectedValue('screen-coverage-select', 'none'),
    helpDefender: playerSnapshot(helpDefender)
  };
}

function renderPlayerGrid() {
  const query = document.getElementById('player-search').value.trim().toLocaleLowerCase('pt-BR');
  const players = activePlayers().filter(player => player.name.toLocaleLowerCase('pt-BR').includes(query));
  const grid = document.getElementById('player-grid');
  grid.innerHTML = players.length ? players.map(player => `
    <button class="player-button" type="button" data-player-id="${escapeHTML(player.id)}">
      <span class="jersey">${escapeHTML(player.jersey || '—')}</span>
      <span><b>${escapeHTML(shortName(player.name))}</b><small>${escapeHTML(player.name)}</small></span>
    </button>`).join('') : '<div class="empty-state">Nenhum atleta ativo encontrado.</div>';

  const repeatButton = document.getElementById('repeat-player');
  const lastPlayer = state.players.find(player => player.id === state.lastPlayerId && player.active);
  repeatButton.hidden = !lastPlayer;
  if (lastPlayer) {
    repeatButton.textContent = `⚡ Repetir último atleta: ${shortName(lastPlayer.name)}`;
    repeatButton.dataset.playerId = lastPlayer.id;
  }
}

function selectPlayer(playerId) {
  const player = state.players.find(item => item.id === playerId && item.active);
  if (!player) return;
  selectedPlayerId = player.id;
  document.getElementById('player-step').hidden = true;
  document.getElementById('action-step').hidden = false;
  document.getElementById('sheet-title').textContent = 'O que ele fez?';
  document.getElementById('selected-player-card').innerHTML = `
    <span class="player-avatar">${escapeHTML(player.jersey || player.name.charAt(0))}</span>
    <div><small>Atleta selecionado · Zona ${escapeHTML(selectedZone)}</small><b>${escapeHTML(player.name)}</b></div>`;
  const phase = state.game.phase === 'defense' ? 'defense' : 'attack';
  const context = document.getElementById('selected-context');
  context.className = `selected-context ${phase}`;
  context.textContent = phase === 'attack' ? '⚡ Rural no ataque' : '◆ Rural na defesa';
  document.getElementById('attack-actions').hidden = phase !== 'attack';
  document.getElementById('defense-actions').hidden = phase !== 'defense';
  document.querySelectorAll('[data-hand]').forEach(button => button.classList.toggle('active', button.dataset.hand === selectedHand));
  renderContextSelectors();
}

function parseShotAction(action) {
  const match = /^shot-(1|2|3)-(made|missed)$/.exec(action);
  if (!match) return null;
  return { value: Number(match[1]), made: match[2] === 'made' };
}

function recordAction(action) {
  const player = state.players.find(item => item.id === selectedPlayerId);
  if (!player || !selectedZone) return;
  const shot = parseShotAction(action);
  const context = collectActionContext(shot, action);
  const pointsAgainst = context.opponentShot?.made ? context.opponentShot.value : 0;
  const eventPoint = shot?.value === 1 ? { x:ZOOM_BOUNDS.LL.center[0], y:ZOOM_BOUNDS.LL.center[1] } : selectedPoint;
  const event = {
    id: `event_${Date.now()}_${state.game.events.length}`,
    createdAt: new Date().toISOString(),
    sessionType: state.game.sessionType || 'game',
    period: state.game.period,
    clock: state.game.clockSeconds,
    zone: shot?.value === 1 ? 'LL' : selectedZone,
    x: eventPoint?.x ?? null,
    y: eventPoint?.y ?? null,
    phase: state.game.phase === 'defense' ? 'defense' : 'attack',
    playerId: player.id,
    athleteId: player.athleteId || '',
    playerName: player.name,
    jersey: player.jersey,
    type: shot ? 'shot' : 'action',
    action,
    points: shot && shot.made ? shot.value : 0,
    pointsAgainst,
    shotValue: shot?.value || null,
    made: shot?.made ?? null,
    hand: shot ? selectedHand : null,
    playerPosition: player.position || '',
    passerId: context.passer?.id || '',
    passerAthleteId: context.passer?.athleteId || '',
    passerName: context.passer?.name || '',
    passerJersey: context.passer?.jersey || '',
    passerPosition: context.passer?.position || '',
    passOrigin: context.passOrigin,
    passType: context.passType,
    playType: context.playType,
    shotType: context.shotType,
    pressure: context.pressure,
    dribbles: context.dribbles,
    freeThrowReason: context.freeThrowReason,
    potentialAssist: context.potentialAssist,
    assistCredited: context.assistCredited,
    opponentPlayerId: context.opponent?.id || '',
    opponentPlayerName: context.opponent?.name || '',
    opponentJersey: context.opponent?.jersey || '',
    opponentPosition: context.opponent?.position || '',
    opponentShot: context.opponentShot,
    opponentHand: context.opponentHand,
    defenseScheme: context.defenseScheme,
    screenCoverage: context.screenCoverage,
    helpDefenderId: context.helpDefender?.id || '',
    helpDefenderAthleteId: context.helpDefender?.athleteId || '',
    helpDefenderName: context.helpDefender?.name || ''
  };

  if (shot?.value === 1 && event.passerId) {
    const sameFreeThrowSeries = [...state.game.events].reverse().slice(0, 4).filter(previous => previous.type === 'shot' && previous.shotValue === 1 && previous.playerId === event.playerId && previous.passerId === event.passerId && previous.period === event.period && Math.abs(Number(previous.clock) - Number(event.clock)) <= 24);
    if (sameFreeThrowSeries.length) {
      event.potentialAssist = false;
      if (sameFreeThrowSeries.some(previous => previous.assistCredited)) event.assistCredited = false;
    }
  }

  if (event.points) state.game.homeScore += event.points;
  if (event.pointsAgainst) state.game.awayScore += event.pointsAgainst;
  state.game.events.push(event);
  state.lastPlayerId = player.id;
  saveState();
  closeActionSheet();
  render();
  const description = describeEvent(event);
  showToast(`${shortName(player.name)} · ${description.sub}`);
}

function recordOpponentPoints(points) {
  const value = Number(points);
  state.game.awayScore += value;
  state.game.events.push({
    id: `event_${Date.now()}_${state.game.events.length}`,
    createdAt: new Date().toISOString(),
    sessionType: state.game.sessionType || 'game',
    period: state.game.period,
    clock: state.game.clockSeconds,
    phase: 'defense',
    type: 'opponent',
    points: value
  });
  saveState();
  render();
  showToast(`Adversário +${value}`);
}

function undoLastEvent() {
  const event = state.game.events.pop();
  if (!event) return;
  if (event.type === 'opponent') state.game.awayScore = Math.max(0, state.game.awayScore - event.points);
  if (event.type === 'shot' && event.made) state.game.homeScore = Math.max(0, state.game.homeScore - event.points);
  if (event.pointsAgainst) state.game.awayScore = Math.max(0, state.game.awayScore - event.pointsAgainst);
  saveState();
  render();
  showToast('Última ação desfeita.');
}

function describeEvent(event) {
  if (event.type === 'opponent') return { main: 'Equipe adversária', sub: `Cesta de ${event.points} ${event.points === 1 ? 'ponto' : 'pontos'}`, points: `+${event.points}` };
  if (event.type === 'shot') {
    const creation = event.passerName ? ` · passe de ${shortName(event.passerName)}${event.passOrigin ? ` (${ZONES[event.passOrigin] || event.passOrigin})` : ''}${event.assistCredited ? ' · AST' : ''}` : '';
    const context = [PLAY_TYPE_LABELS[event.playType], SHOT_TYPE_LABELS[event.shotType], PRESSURE_LABELS[event.pressure]].filter(label => label && !label.includes('não identificad') && !label.includes('automática')).join(' · ');
    return {
      main: event.playerName,
      sub: `${event.made ? 'Acerto' : 'Erro'} de ${event.shotValue} · ${ZONES[event.zone] || event.zone} · ${HAND_LABELS[event.hand] || HAND_LABELS.unknown}${creation}${context ? ` · ${context}` : ''}`,
      points: event.made ? `+${event.points}` : '×'
    };
  }
  const definition = ACTIONS[event.action] || { label: 'Ação registrada' };
  const phase = event.phase === 'defense' ? 'Defesa' : 'Ataque';
  const opponent = event.opponentPlayerName || event.opponentJersey ? ` · contra ${event.opponentJersey ? `#${event.opponentJersey}` : ''}${event.opponentPlayerName ? ` ${shortName(event.opponentPlayerName)}` : ''}` : '';
  const shot = event.opponentShot ? ` · ${event.opponentShot.made ? 'cesta' : 'erro'} de ${event.opponentShot.value}` : '';
  return { main: event.playerName, sub: `${definition.label} · ${ZONES[event.zone] || event.zone} · ${phase}${opponent}${shot}`, points: definition.code || '' };
}

function computeBoxScore(events = state.game.events) {
  const rows = new Map(state.players.map(player => [player.id, {
    id: player.id, name: player.name, jersey: player.jersey, position: player.position || '', pts:0, reb:0, orb:0, drb:0, ast:0, potentialAst:0, createdPts:0,
    stl:0, blk:0, def:0, to:0, pf:0, fd:0, fgm:0, fga:0, twoM:0, twoA:0, threeM:0, threeA:0, ftm:0, fta:0
  }]));
  events.forEach(event => {
    if (event.playerId && rows.has(event.playerId)) {
      const row = rows.get(event.playerId);
      if (event.type === 'shot') {
        if (event.shotValue === 1) { row.fta++; if (event.made) row.ftm++; }
        else {
          row.fga++;
          if (event.shotValue === 2) { row.twoA++; if (event.made) row.twoM++; }
          if (event.shotValue === 3) { row.threeA++; if (event.made) row.threeM++; }
          if (event.made) row.fgm++;
        }
        if (event.made) row.pts += event.points;
      }
      if (event.action === 'assist') row.ast++;
      if (event.action === 'rebound-off') { row.orb++; row.reb++; }
      if (event.action === 'rebound-def') { row.drb++; row.reb++; }
      if (event.action === 'steal') row.stl++;
      if (event.action === 'block') row.blk++;
      if (event.action === 'contest' || event.action === 'forced-miss') row.def++;
      if (event.action === 'turnover') row.to++;
      if (event.action === 'foul') row.pf++;
      if (event.action === 'foul-drawn') row.fd++;
    }
    if (event.passerId && rows.has(event.passerId)) {
      const passer = rows.get(event.passerId);
      if (event.potentialAssist) passer.potentialAst++;
      if (event.assistCredited) passer.ast++;
      if (event.made) passer.createdPts += event.points || 0;
    }
  });
  return [...rows.values()].map(row => ({
    ...row,
    efg: row.fga ? ((row.fgm + 0.5 * row.threeM) / row.fga) * 100 : 0,
    fgPct: row.fga ? (row.fgm / row.fga) * 100 : 0
  })).filter(row => row.pts || row.reb || row.ast || row.potentialAst || row.stl || row.blk || row.def || row.to || row.pf || row.fd || row.fga || row.fta)
    .sort((a, b) => b.pts - a.pts || b.createdPts - a.createdPts || collator.compare(a.name, b.name));
}

function markerPosition(event, index) {
  if (Number.isFinite(Number(event.x)) && Number.isFinite(Number(event.y))) {
    return { x:Number(event.x), y:Number(event.y) };
  }
  const centers = { FE:[112,90], FD:[388,90], LE:[76,300], LD:[424,300], C:[250,320], LL:[250,225] };
  const center = centers[event.zone] || centers.C;
  const hash = [...String(event.id)].reduce((total, char) => total + char.charCodeAt(0), index * 17);
  return { x: center[0] + ((hash % 47) - 23), y: center[1] + (((hash * 7) % 51) - 25) };
}

function renderShotMarkers() {
  const spatialEvents = state.game.events.filter(event => event.playerId && event.zone).slice(-70);
  document.getElementById('shot-markers').innerHTML = spatialEvents.map((event, index) => {
    const point = markerPosition(event, index);
    if (event.type === 'shot') return `<circle class="shot-marker ${event.made ? 'made' : 'missed'}" cx="${point.x}" cy="${point.y}" r="7"/>`;
    return `<rect class="event-marker ${event.phase === 'defense' ? 'defense' : 'attack'}" x="${point.x - 6}" y="${point.y - 6}" width="12" height="12" rx="2" transform="rotate(45 ${point.x} ${point.y})"/>`;
  }).join('');
}

function renderTimeline() {
  const events = [...state.game.events].reverse();
  const timeline = document.getElementById('timeline');
  timeline.innerHTML = events.length ? events.slice(0, 40).map(event => {
    const item = describeEvent(event);
    return `<article class="timeline-row">
      <span class="timeline-period">${escapeHTML(periodLabel(event.period, true))}<br>${escapeHTML(formatClock(event.clock))}</span>
      <span><span class="timeline-main">${escapeHTML(item.main)}</span><span class="timeline-sub">${escapeHTML(item.sub)}</span></span>
      <b class="timeline-points">${escapeHTML(item.points)}</b>
    </article>`;
  }).join('') : '<div class="empty-state">Toque em uma região da quadra para começar o scout.</div>';

  const lastAction = document.getElementById('last-action');
  if (!events.length) {
    lastAction.className = 'last-action empty';
    lastAction.textContent = 'A primeira jogada aparecerá aqui.';
  } else {
    const item = describeEvent(events[0]);
    lastAction.className = 'last-action';
    lastAction.innerHTML = `<small>Última ação · ${escapeHTML(periodLabel(events[0].period))} · ${escapeHTML(formatClock(events[0].clock))}</small><b>${escapeHTML(item.main)}</b><span>${escapeHTML(item.sub)}</span>`;
  }
}

function renderBoxScore() {
  const rows = computeBoxScore();
  document.getElementById('boxscore-body').innerHTML = rows.length ? rows.map(row => `
    <tr><td>${escapeHTML(row.jersey ? `#${row.jersey} ` : '')}${escapeHTML(shortName(row.name))}${row.position ? `<small>${escapeHTML(POSITION_LABELS[row.position] || row.position)}</small>` : ''}</td><td>${row.pts}</td><td>${row.fgm}/${row.fga}</td><td>${row.threeM}/${row.threeA}</td><td>${row.ftm}/${row.fta}</td><td>${row.efg.toFixed(0)}</td><td>${row.reb}</td><td>${row.ast}</td><td>${row.potentialAst}</td><td>${row.createdPts}</td><td>${row.stl}</td><td>${row.blk}</td><td>${row.def}</td><td>${row.to}</td><td>${row.pf}</td><td>${row.fd}</td></tr>`).join('') : '<tr><td colspan="16" class="empty-state">Sem estatísticas ainda.</td></tr>';
}

function filteredEvents() {
  const period = document.getElementById('analysis-period')?.value || 'all';
  return period === 'all' ? state.game.events : state.game.events.filter(event => event.period === period);
}

function computeZoneStats(events) {
  const rows = new Map(Object.keys(ZONES).filter(zone => !['BC', 'IN'].includes(zone)).map(zone => [zone, { zone, fgm:0, fga:0, pts:0, created:0 }]));
  events.filter(event => event.type === 'shot').forEach(event => {
    const row = rows.get(event.zone) || rows.get('C');
    row.fga++;
    if (event.made) { row.fgm++; row.pts += event.points; }
    if (event.passerId) row.created++;
  });
  return [...rows.values()].map(row => ({ ...row, pct: row.fga ? row.fgm / row.fga * 100 : 0 }));
}

function computeOpponentStats(events) {
  const rows = new Map();
  const ensure = event => {
    const key = event.opponentPlayerId || event.opponentJersey || event.opponentPlayerName || 'unknown';
    if (!rows.has(key)) rows.set(key, {
      key,
      name: event.opponentPlayerName || (key === 'unknown' ? 'Não identificado' : ''),
      jersey: event.opponentJersey || '',
      position: event.opponentPosition || '',
      pts:0, fgm:0, fga:0, threeM:0, threeA:0, turnovers:0,
      zones:new Map(), hands:new Map(), defenders:new Map(), plays:new Map()
    });
    return rows.get(key);
  };
  events.forEach(event => {
    if (event.opponentShot) {
      const row = ensure(event);
      row.fga++;
      if (event.opponentShot.made) { row.fgm++; row.pts += event.opponentShot.value; }
      if (event.opponentShot.value === 3) { row.threeA++; if (event.opponentShot.made) row.threeM++; }
      row.zones.set(event.zone, (row.zones.get(event.zone) || 0) + 1);
      row.hands.set(event.opponentHand || 'unknown', (row.hands.get(event.opponentHand || 'unknown') || 0) + 1);
      row.plays.set(event.playType || 'unknown', (row.plays.get(event.playType || 'unknown') || 0) + 1);
      if (event.playerName) {
        const matchup = row.defenders.get(event.playerId) || { name:event.playerName, attempts:0, allowed:0, stops:0 };
        matchup.attempts++;
        if (event.opponentShot.made) matchup.allowed += event.opponentShot.value; else matchup.stops++;
        row.defenders.set(event.playerId, matchup);
      }
    }
    if (event.action === 'steal' && (event.opponentPlayerId || event.opponentJersey || event.opponentPlayerName)) ensure(event).turnovers++;
  });
  return [...rows.values()].map(row => ({
    ...row,
    fgPct: row.fga ? row.fgm / row.fga * 100 : 0,
    favoriteZone: [...row.zones.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '',
    favoriteHand: [...row.hands.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 'unknown',
    favoritePlay: [...row.plays.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 'unknown',
    bestDefender: [...row.defenders.values()].sort((a, b) => b.stops - a.stops || a.allowed - b.allowed)[0] || null
  })).sort((a, b) => b.pts - a.pts || b.fga - a.fga);
}

function computePassingLinks(events) {
  const links = new Map();
  events.filter(event => event.type === 'shot' && event.passerId).forEach(event => {
    const key = `${event.passerId}>${event.playerId}`;
    const row = links.get(key) || { passer:event.passerName, receiver:event.playerName, attempts:0, makes:0, points:0, assists:0, origins:new Map() };
    row.attempts++;
    if (event.made) { row.makes++; row.points += event.points; }
    if (event.assistCredited) row.assists++;
    if (event.passOrigin) row.origins.set(event.passOrigin, (row.origins.get(event.passOrigin) || 0) + 1);
    links.set(key, row);
  });
  return [...links.values()].map(row => ({ ...row, origin:[...row.origins.entries()].sort((a,b) => b[1] - a[1])[0]?.[0] || '' }))
    .sort((a, b) => b.points - a.points || b.attempts - a.attempts);
}

function buildTrainingDrills(events) {
  const rows = computeBoxScore(events);
  const zones = computeZoneStats(events);
  const drills = [];
  const add = drill => {
    if (!drills.some(item => item.key === drill.key) && drills.length < 5) drills.push(drill);
  };

  const coldZone = zones.filter(zone => zone.fga >= 3 && zone.pct < 45).sort((a, b) => a.pct - b.pct || b.fga - a.fga)[0];
  if (coldZone) add({
    key:`zone-${coldZone.zone}`,
    title:`Conversão em ${ZONES[coldZone.zone]}`,
    target:'Equipe',
    reason:`Aproveitamento atual de ${coldZone.pct.toFixed(0)}% (${coldZone.fgm}/${coldZone.fga}).`,
    execution:'Receber passe, ajustar os pés e finalizar do mesmo setor registrado no scout. Alternar séries livres e contestadas.',
    volume:'5 séries de 6 arremessos',
    goal:'Meta inicial: 60% livre e 45% contestado'
  });

  const freeThrowPlayer = rows.filter(row => row.fta >= 4 && row.ftm / row.fta < .7).sort((a, b) => (a.ftm / a.fta) - (b.ftm / b.fta))[0];
  if (freeThrowPlayer) add({
    key:`ft-${freeThrowPlayer.id}`,
    title:`Rotina de lance livre · ${shortName(freeThrowPlayer.name)}`,
    athleteId:freeThrowPlayer.id,
    target:shortName(freeThrowPlayer.name),
    reason:`Aproveitamento de ${Math.round(freeThrowPlayer.ftm / freeThrowPlayer.fta * 100)}% (${freeThrowPlayer.ftm}/${freeThrowPlayer.fta}).`,
    execution:'Repetir a mesma respiração, número de dribles e ponto de foco. Registrar cada bloco separadamente.',
    volume:'5 blocos de 4 cobranças',
    goal:'Meta: pelo menos 15 acertos em 20'
  });

  const decisionPlayer = rows.filter(row => row.to >= 2 || (row.to && row.to > row.ast)).sort((a, b) => b.to - a.to)[0];
  if (decisionPlayer) add({
    key:`decision-${decisionPlayer.id}`,
    title:`Passe e tomada de decisão · ${shortName(decisionPlayer.name)}`,
    athleteId:decisionPlayer.id,
    target:shortName(decisionPlayer.name),
    reason:`Foram registradas ${decisionPlayer.to} perda(s) para ${decisionPlayer.ast} assistência(s).`,
    execution:'Situações de vantagem 3x2 e pick-and-roll com decisão obrigatória em até dois dribles: finalizar, servir o bloqueador ou inverter.',
    volume:'4 séries de 5 posses',
    goal:'Meta: no máximo 1 perda por série'
  });

  const creator = rows.filter(row => row.potentialAst >= 3 && row.ast / row.potentialAst < .45).sort((a, b) => (b.potentialAst - b.ast) - (a.potentialAst - a.ast))[0];
  if (creator) add({
    key:`creation-${creator.id}`,
    title:`Conexão passe–finalização · ${shortName(creator.name)}`,
    athleteId:creator.id,
    target:shortName(creator.name),
    reason:`${creator.potentialAst} passe(s) geraram chance, mas somente ${creator.ast} viraram assistência.`,
    execution:'Repetir as conexões mais usadas do scout, enfatizando tempo do passe, mãos prontas e finalização sem drible desnecessário.',
    volume:'4 séries de 6 conexões',
    goal:'Meta: converter pelo menos metade das chances'
  });

  const hands = new Map();
  events.filter(event => event.type === 'shot' && event.shotValue === 2 && ['left','right'].includes(event.hand)).forEach(event => {
    const row = hands.get(event.playerId) || { id:event.playerId, name:event.playerName, left:0, right:0 };
    row[event.hand]++;
    hands.set(event.playerId, row);
  });
  const oneSided = [...hands.values()].filter(row => row.left + row.right >= 4 && Math.min(row.left, row.right) / (row.left + row.right) < .25).sort((a, b) => (b.left + b.right) - (a.left + a.right))[0];
  if (oneSided) {
    const weakHand = oneSided.left < oneSided.right ? 'esquerda' : 'direita';
    add({
      key:`hand-${oneSided.id}`,
      title:`Finalização com a mão ${weakHand} · ${shortName(oneSided.name)}`,
      athleteId:oneSided.id,
      target:shortName(oneSided.name),
      reason:`Apenas ${Math.min(oneSided.left, oneSided.right)} de ${oneSided.left + oneSided.right} finalizações identificadas usaram a mão menos frequente.`,
      execution:'Bandejas partindo dos dois lados, protegendo a bola e usando exclusivamente a mão menos frequente no acabamento.',
      volume:'3 séries de 8 por lado',
      goal:'Meta: 6 acertos em cada série de 8'
    });
  }

  const opponentShots = events.filter(event => event.opponentShot);
  const opponentMakes = opponentShots.filter(event => event.opponentShot.made).length;
  if (opponentShots.length >= 4 && opponentMakes / opponentShots.length > .5) add({
    key:'defense-closeout',
    title:'Closeout, contenção e segunda ajuda',
    target:'Equipe',
    reason:`O adversário converteu ${opponentMakes} de ${opponentShots.length} finalizações acompanhadas.`,
    execution:'Começar em ajuda, fechar o arremesso sob controle, direcionar o atacante para o lado combinado e executar a rotação seguinte.',
    volume:'4 séries de 6 posses',
    goal:'Meta: forçar erro ou passe para fora em 60% das posses'
  });

  if (drills.length) {
    add({ key:'transfer-pressure', title:'Transferência para situação de jogo', target:'Equipe', reason:'A correção técnica precisa permanecer quando há leitura, tempo limitado e oposição.', execution:'Aplicar a habilidade-alvo em posses reduzidas, começando da mesma zona e adicionando um defensor ativo.', volume:'3 séries de 4 posses', goal:'Manter a meta técnica em pelo menos metade das posses' });
    add({ key:'retest', title:'Reavaliação pós-treino', target:'Equipe', reason:'Sem repetir a mesma medição não é possível saber se o exercício produziu evolução.', execution:'Repetir o protocolo que gerou a recomendação e registrar todos os eventos com o mesmo nível de detalhe.', volume:'10 a 20 tentativas da métrica-alvo', goal:'Superar a linha de base registrada antes do treino' });
  }

  if (!drills.length) {
    add({ key:'baseline-shooting', title:'Linha de base de arremessos', target:'Equipe', reason:'Ainda não existe amostra suficiente para apontar uma fragilidade confiável.', execution:'Registrar dez tentativas em cada uma das cinco zonas, mantendo passe, pressão e mão identificados.', volume:'50 arremessos por atleta', goal:'Criar amostra mínima para personalização' });
    add({ key:'baseline-hands', title:'Finalização bilateral', target:'Equipe', reason:'A coleta inicial precisa comparar as duas mãos.', execution:'Bandejas e finalizações curtas alternando rigorosamente direita e esquerda.', volume:'3 séries de 8 por mão', goal:'Diferença máxima de 2 acertos entre as mãos' });
    add({ key:'baseline-decisions', title:'Passe, vantagem e decisão', target:'Equipe', reason:'A coleta inicial precisa medir criação, assistência potencial e perda.', execution:'Jogar 3x2 em meia quadra, registrando passador, origem, resultado e número de dribles.', volume:'4 séries de 5 posses', goal:'Gerar ao menos 12 finalizações com passe identificado' });
  }
  return drills;
}

function generateTrainingPlan() {
  const events = filteredEvents();
  state.game.trainingPlan = {
    id:`plan_${Date.now()}`,
    generatedAt:new Date().toISOString(),
    basedOnEvents:events.length,
    confidence:events.length >= 20 ? 'alta' : events.length >= 8 ? 'moderada' : 'inicial',
    period:document.getElementById('analysis-period')?.value || 'all',
    sourceSessionId:state.game.id,
    drills:buildTrainingDrills(events)
  };
  saveState();
  renderTrainingPlan();
  showToast('Plano técnico gerado para revisão do Ricardo.');
}

function renderTrainingPlan() {
  const container = document.getElementById('training-plan');
  const plan = state.game.trainingPlan;
  if (!plan?.drills?.length) {
    container.innerHTML = '<div class="empty-state">Registre ações e clique em “Gerar treino”. Com poucos dados, o app criará primeiro uma coleta de linha de base.</div>';
    return;
  }
  const stale = plan.basedOnEvents !== filteredEvents().length;
  const generated = new Date(plan.generatedAt).toLocaleString('pt-BR', { dateStyle:'short', timeStyle:'short' });
  container.innerHTML = `<div class="training-plan-status">${plan.drills.length} atividade(s) · ${plan.basedOnEvents} evento(s) analisados · confiança ${escapeHTML(plan.confidence || 'inicial')} · ${escapeHTML(generated)}${stale ? ' · Há novos dados; gere novamente para atualizar.' : ''}</div>${plan.drills.map((drill, index) => `
    <article class="training-drill"><span class="training-drill-index">${index + 1}</span><div><h4>${escapeHTML(drill.title)}</h4><p><b>Por quê:</b> ${escapeHTML(drill.reason)}</p><small>${escapeHTML(drill.execution)}</small><div class="training-meta"><span>${escapeHTML(drill.target)}</span><span>${escapeHTML(drill.volume)}</span><span>${escapeHTML(drill.goal)}</span></div></div></article>`).join('')}`;
}

function renderAnalysis() {
  const events = filteredEvents();
  const rows = computeBoxScore(events);
  const zones = computeZoneStats(events);
  const opponents = computeOpponentStats(events);
  const links = computePassingLinks(events);
  const totals = rows.reduce((sum, row) => ({
    pts:sum.pts + row.pts, fgm:sum.fgm + row.fgm, fga:sum.fga + row.fga, threeM:sum.threeM + row.threeM,
    fta:sum.fta + row.fta, orb:sum.orb + row.orb, ast:sum.ast + row.ast, to:sum.to + row.to, stl:sum.stl + row.stl
  }), { pts:0, fgm:0, fga:0, threeM:0, fta:0, orb:0, ast:0, to:0, stl:0 });
  const possessions = Math.max(0, totals.fga - totals.orb + totals.to + 0.44 * totals.fta);
  const efg = totals.fga ? (totals.fgm + 0.5 * totals.threeM) / totals.fga * 100 : 0;
  const ppp = possessions ? totals.pts / possessions : 0;
  const astTo = totals.to ? totals.ast / totals.to : totals.ast;
  document.getElementById('analysis-summary').innerHTML = [
    ['eFG%', efg.toFixed(1)], ['PTS/posse', ppp.toFixed(2)], ['AST/TO', astTo.toFixed(2)], ['Posses est.', possessions.toFixed(0)]
  ].map(([label, value]) => `<article><small>${label}</small><b>${value}</b></article>`).join('');

  const leader = rows[0];
  const creator = [...rows].sort((a, b) => b.createdPts - a.createdPts || b.ast - a.ast)[0];
  const hotZone = [...zones].filter(zone => zone.fga).sort((a, b) => b.pct - a.pct || b.fga - a.fga)[0];
  const coldZone = [...zones].filter(zone => zone.fga >= 2).sort((a, b) => a.pct - b.pct || b.fga - a.fga)[0];
  const threat = opponents[0];
  const insights = [];
  if (leader) insights.push(`<b>Ataque:</b> ${escapeHTML(shortName(leader.name))} lidera com ${leader.pts} pts e ${leader.fgm}/${leader.fga} nos arremessos de quadra.`);
  if (creator?.createdPts) insights.push(`<b>Criação:</b> ${escapeHTML(shortName(creator.name))} gerou ${creator.createdPts} pts em passes e soma ${creator.ast} assistência(s).`);
  if (hotZone && hotZone.pct >= 50) insights.push(`<b>Zona forte:</b> ${escapeHTML(ZONES[hotZone.zone])} está em ${hotZone.pct.toFixed(0)}% (${hotZone.fgm}/${hotZone.fga}).`);
  if (coldZone && coldZone.pct < 40) insights.push(`<b>Ajuste:</b> ${escapeHTML(ZONES[coldZone.zone])} produz apenas ${coldZone.pct.toFixed(0)}%; buscar melhor seleção ou criar de outra região.`);
  if (totals.to > totals.ast) insights.push(`<b>Alerta:</b> perdas (${totals.to}) superam assistências (${totals.ast}); reduzir passes arriscados e melhorar espaçamento.`);
  if (threat) insights.push(`<b>Marcação:</b> prioridade em ${escapeHTML(threat.jersey ? `#${threat.jersey} ` : '')}${escapeHTML(threat.name || 'adversário não identificado')}, com ${threat.pts} pts e preferência por ${escapeHTML(ZONES[threat.favoriteZone] || 'zona ainda indefinida')}.`);
  document.getElementById('coach-insights').innerHTML = insights.length ? `<h3>Leitura para o banco</h3>${insights.map(text => `<p>${text}</p>`).join('')}` : '<div class="empty-state">Registre jogadas para gerar leituras táticas.</div>';

  document.getElementById('passing-network').innerHTML = links.length ? links.slice(0, 8).map(link => `
    <div class="analysis-row"><span><b>${escapeHTML(shortName(link.passer))} → ${escapeHTML(shortName(link.receiver))}</b><small>${link.origin ? `Origem: ${escapeHTML(ZONES[link.origin] || link.origin)} · ` : ''}${link.assists} AST</small></span><strong>${link.points} pts</strong></div>`).join('') : '<div class="empty-state">Nenhum último passe ligado a uma finalização.</div>';

  document.getElementById('zone-analysis').innerHTML = zones.filter(zone => zone.fga).sort((a,b) => b.fga - a.fga).map(zone => `
    <div class="analysis-row"><span><b>${escapeHTML(ZONES[zone.zone])}</b><small>${zone.fgm}/${zone.fga} · ${zone.created} com passe identificado</small></span><strong>${zone.pct.toFixed(0)}%</strong></div>`).join('') || '<div class="empty-state">Sem arremessos registrados.</div>';

  document.getElementById('opponent-analysis').innerHTML = opponents.length ? opponents.slice(0, 8).map((row, index) => `
    <div class="threat-row"><span class="threat-rank">${index + 1}</span><span><b>${escapeHTML(row.jersey ? `#${row.jersey} ` : '')}${escapeHTML(row.name || 'Não identificado')}${row.position ? ` · ${escapeHTML(POSITION_LABELS[row.position] || row.position)}` : ''}</b><small>${row.fgm}/${row.fga} (${row.fgPct.toFixed(0)}%) · ${escapeHTML(ZONES[row.favoriteZone] || 'zona indefinida')} · ${escapeHTML(HAND_LABELS[row.favoriteHand] || HAND_LABELS.unknown)}${row.bestDefender ? ` · melhor resposta: ${escapeHTML(shortName(row.bestDefender.name))}` : ''}</small></span><strong>${row.pts} pts</strong></div>`).join('') : '<div class="empty-state">Cadastre o adversário e registre as finalizações defendidas.</div>';
  renderTrainingPlan();
}

function render() {
  const phase = state.game.phase === 'defense' ? 'defense' : 'attack';
  const sessionType = state.game.sessionType === 'training' ? 'training' : 'game';
  const trainingShots = state.game.events.filter(event => event.type === 'shot');
  document.body.dataset.sessionMode = sessionType;
  document.querySelectorAll('[data-session-mode]').forEach(button => {
    const active = button.dataset.sessionMode === sessionType;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-phase]').forEach(button => {
    const active = button.dataset.phase === phase;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.getElementById('session-help').textContent = sessionType === 'training' ? 'Coleta técnica para medir evolução e prescrever atividades' : 'Scout de partida e análise do adversário';
  document.getElementById('phase-help').textContent = sessionType === 'training'
    ? (phase === 'attack' ? 'Registrando execução ofensiva do treino' : 'Registrando exercício defensivo do treino')
    : (phase === 'attack' ? 'Registrando ações ofensivas da Rural' : 'Registrando a defesa da Rural');
  document.getElementById('home-label').textContent = sessionType === 'training' ? 'Acertos' : 'Rural';
  document.getElementById('home-score').textContent = sessionType === 'training' ? trainingShots.filter(event => event.made).length : state.game.homeScore;
  document.getElementById('away-score').textContent = sessionType === 'training' ? trainingShots.length : state.game.awayScore;
  document.getElementById('opponent-name').textContent = sessionType === 'training' ? 'Tentativas' : (state.game.opponent || 'Adversário');
  document.getElementById('new-game-button').textContent = 'Nova sessão';
  document.querySelectorAll('#period-select option, #analysis-period option:not([value="all"])').forEach(option => {
    option.textContent = sessionType === 'training' ? (String(option.value).startsWith('OT') ? `Bloco extra ${String(option.value).slice(2)}` : `Bloco ${String(option.value).charAt(0)}`) : periodLabel(option.value);
  });
  document.getElementById('period-select').value = state.game.period;
  const clockButton = document.getElementById('clock-button');
  clockButton.textContent = formatClock(state.game.clockSeconds);
  clockButton.classList.toggle('running', state.game.clockRunning);
  const status = document.getElementById('game-status');
  status.classList.toggle('running', state.game.clockRunning);
  status.innerHTML = `<i></i>${state.game.clockRunning ? 'Cronômetro ativo' : state.game.events.length ? (sessionType === 'training' ? 'Treino ativo' : 'Em jogo') : 'Pronto'}`;
  document.getElementById('undo-button').disabled = !state.game.events.length;
  document.getElementById('tap-coach').classList.toggle('hidden', state.game.events.length > 0);
  renderTimeline();
  renderBoxScore();
  renderAnalysis();
  renderShotMarkers();
}

function startTimer() {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (!state.game.clockRunning) return;
    state.game.clockSeconds = Math.max(0, state.game.clockSeconds - 1);
    if (!state.game.clockSeconds) stopTimer();
    if (state.game.clockSeconds % 5 === 0) saveState();
    render();
  }, 1000);
}

function stopTimer() {
  state.game.clockRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;
  saveState();
  render();
}

function toggleTimer() {
  state.game.clockRunning = !state.game.clockRunning;
  if (state.game.clockRunning) startTimer(); else stopTimer();
  saveState();
  render();
}

function openNewGameDialog() {
  document.getElementById('new-session-type').value = state.game.sessionType === 'training' ? 'training' : 'game';
  document.getElementById('new-opponent').value = state.game.opponent === 'Adversário' ? '' : state.game.opponent;
  document.getElementById('new-location').value = state.game.location || '';
  updateNewSessionDialog();
  document.getElementById('new-game-dialog').showModal();
}

function updateNewSessionDialog() {
  const training = document.getElementById('new-session-type').value === 'training';
  document.getElementById('new-session-heading').textContent = training ? 'Novo treino' : 'Nova partida';
  document.getElementById('new-opponent-label').textContent = training ? 'Nome do treino' : 'Equipe adversária';
  document.getElementById('new-opponent').placeholder = training ? 'Ex.: Finalização e tomada de decisão' : 'Ex.: UFPE';
  document.getElementById('confirm-new-game').textContent = training ? 'Começar treino' : 'Começar partida';
}

function setSessionMode(mode) {
  state.game.sessionType = mode === 'training' ? 'training' : 'game';
  saveState();
  render();
  showToast(state.game.sessionType === 'training' ? 'Modo treino ativado.' : 'Modo jogo ativado.');
}

function createNewGame() {
  const sessionType = document.getElementById('new-session-type').value === 'training' ? 'training' : 'game';
  const typedName = document.getElementById('new-opponent').value.trim();
  const opponent = typedName || (sessionType === 'training' ? 'Treino técnico' : '');
  if (!opponent) { showToast('Informe a equipe adversária.'); return false; }
  if (state.game.events.length && !confirm('Começar outra sessão? A sessão atual será arquivada no backup local.')) return false;
  stopTimer();
  if (state.game.events.length) state.history = [{ ...state.game, archivedAt:new Date().toISOString(), opponents:[...state.opponents] }, ...state.history].slice(0, 20);
  state.opponents = [];
  state.game = {
    id: `game_${Date.now()}`,
    source: 'rural-scout',
    schemaVersion: 1,
    sessionType,
    opponent,
    location: document.getElementById('new-location').value.trim(),
    homeScore: 0,
    awayScore: 0,
    phase: 'attack',
    period: '1Q',
    clockSeconds: 600,
    clockRunning: false,
    events: [],
    trainingPlan: null,
    createdAt: new Date().toISOString()
  };
  saveState();
  render();
  showToast(sessionType === 'training' ? `${opponent} iniciado.` : `Rural x ${opponent} iniciado.`);
  return true;
}

function renderRoster() {
  const list = document.getElementById('roster-list');
  const players = [...state.players].sort((a, b) => collator.compare(a.name, b.name));
  list.innerHTML = players.map(player => `
    <div class="roster-row" data-roster-id="${escapeHTML(player.id)}">
      <input type="checkbox" data-field="active" ${player.active ? 'checked' : ''} aria-label="Ativar ${escapeHTML(player.name)}">
      <span class="player-name" title="${escapeHTML(player.name)}">${escapeHTML(player.name)}</span>
      <input class="jersey-input" data-field="jersey" value="${escapeHTML(player.jersey || '')}" inputmode="numeric" maxlength="3" placeholder="Nº" aria-label="Camisa de ${escapeHTML(player.name)}">
      <select class="position-input" data-field="position" aria-label="Posição de ${escapeHTML(player.name)}"><option value="">Pos.</option>${Object.entries(POSITION_LABELS).map(([value,label]) => optionHTML(value,label,player.position === value)).join('')}</select>
      <button class="remove-player" type="button" data-remove-player aria-label="Remover ${escapeHTML(player.name)}">×</button>
    </div>`).join('');
}

function addPlayer() {
  const input = document.getElementById('new-player-name');
  const name = input.value.trim();
  if (!name) return;
  state.players.push({ id: `player_${Date.now()}`, name, jersey: '', position: '', active: true });
  input.value = '';
  saveState();
  renderRoster();
  showToast('Atleta adicionado.');
}

function renderOpponentRoster() {
  const list = document.getElementById('opponent-roster-list');
  const players = [...state.opponents].sort((a, b) => collator.compare(a.jersey || a.name, b.jersey || b.name));
  list.innerHTML = players.length ? players.map(player => `
    <div class="opponent-roster-row" data-opponent-id="${escapeHTML(player.id)}">
      <input class="jersey-input" data-opponent-field="jersey" value="${escapeHTML(player.jersey || '')}" inputmode="numeric" maxlength="3" placeholder="Nº" aria-label="Camisa adversária">
      <input class="text-input compact-input" data-opponent-field="name" value="${escapeHTML(player.name || '')}" placeholder="Nome ou apelido" aria-label="Nome do adversário">
      <select class="position-input" data-opponent-field="position" aria-label="Posição do adversário"><option value="">Pos.</option>${Object.entries(POSITION_LABELS).map(([value,label]) => optionHTML(value,label,player.position === value)).join('')}</select>
      <button class="remove-player" type="button" data-remove-opponent aria-label="Remover adversário">×</button>
    </div>`).join('') : '<div class="empty-state">Nenhum adversário cadastrado.</div>';
}

function addOpponent() {
  const jerseyInput = document.getElementById('new-opponent-jersey');
  const nameInput = document.getElementById('new-opponent-name');
  const positionInput = document.getElementById('new-opponent-position');
  const jersey = jerseyInput.value.trim();
  const name = nameInput.value.trim();
  if (!jersey && !name) return showToast('Informe ao menos a camisa ou o nome.');
  state.opponents.push({ id:`opponent_${Date.now()}`, jersey, name:name || `Camisa ${jersey}`, position:positionInput.value || '' });
  jerseyInput.value = '';
  nameInput.value = '';
  positionInput.value = '';
  saveState();
  renderOpponentRoster();
  showToast('Adversário adicionado ao scout.');
}

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function exportJSON() {
  const payload = { contract:'rural-hoops.analytics.v1', exportedAt:new Date().toISOString(), version:4, players:state.players, opponents:state.opponents, game:state.game, history:state.history };
  downloadFile(`rural-scout-${state.game.opponent || 'jogo'}.json`, JSON.stringify(payload, null, 2), 'application/json');
  showToast('Backup completo exportado.');
}

function exportCSV() {
  const headers = ['tipo_sessao','periodo','relogio','fase','atleta','camisa','posicao','acao','pontos','zona','x','y','mao','passador','camisa_passador','posicao_passador','origem_passe','tipo_passe','assistencia','jogada','finalizacao','pressao','dribles','adversario','camisa_adversario','posicao_adversario','arremesso_adversario','resultado_adversario','mao_adversario','defesa','cobertura_bloqueio','ajuda'];
  const quote = value => `"${String(value ?? '').replaceAll('"','""')}"`;
  const lines = state.game.events.map(event => [
    event.sessionType || state.game.sessionType || 'game', event.period, formatClock(event.clock), event.phase, event.playerName, event.jersey, event.playerPosition, event.action || event.type, event.points || event.pointsAgainst || 0,
    event.zone, event.x, event.y, event.hand, event.passerName, event.passerJersey, event.passerPosition, event.passOrigin, event.passType, event.assistCredited ? 'sim' : 'não', event.playType,
    event.shotType, event.pressure, event.dribbles, event.opponentPlayerName, event.opponentJersey, event.opponentPosition, event.opponentShot?.value, event.opponentShot ? (event.opponentShot.made ? 'cesta' : 'erro') : '',
    event.opponentHand, event.defenseScheme, event.screenCoverage, event.helpDefenderName
  ].map(quote).join(','));
  downloadFile(`rural-scout-${state.game.opponent || 'jogo'}.csv`, [headers.join(','), ...lines].join('\n'), 'text/csv;charset=utf-8');
  showToast('CSV detalhado exportado.');
}

function setupEvents() {
  document.querySelectorAll('.zones [data-zone]').forEach(path => path.addEventListener('click', () => openActionSheet(path.dataset.zone)));
  document.querySelectorAll('[data-session-mode]').forEach(button => button.addEventListener('click', () => setSessionMode(button.dataset.sessionMode)));
  document.querySelectorAll('[data-phase]').forEach(button => button.addEventListener('click', () => {
    state.game.phase = button.dataset.phase === 'defense' ? 'defense' : 'attack';
    saveState();
    render();
    showToast(state.game.phase === 'attack' ? 'Modo ataque ativado.' : 'Modo defesa ativado.');
  }));
  document.getElementById('zoom-court').addEventListener('click', event => {
    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();
    const viewBox = svg.viewBox.baseVal;
    setExactPoint({
      x: viewBox.x + ((event.clientX - rect.left) / rect.width) * viewBox.width,
      y: viewBox.y + ((event.clientY - rect.top) / rect.height) * viewBox.height
    });
    setTimeout(continueToPlayers, 120);
  });
  document.getElementById('use-zone-center').addEventListener('click', continueToPlayers);
  document.querySelectorAll('[data-away-points]').forEach(button => button.addEventListener('click', () => recordOpponentPoints(button.dataset.awayPoints)));
  document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => recordAction(button.dataset.action)));
  document.querySelectorAll('[data-hand]').forEach(button => button.addEventListener('click', () => {
    selectedHand = button.dataset.hand;
    document.querySelectorAll('[data-hand]').forEach(item => item.classList.toggle('active', item === button));
  }));
  document.getElementById('passer-select').addEventListener('change', event => {
    document.getElementById('assist-credit').checked = Boolean(event.target.value);
  });
  document.getElementById('opponent-player-select').addEventListener('change', event => {
    const player = state.opponents.find(item => item.id === event.target.value);
    if (player?.position) document.getElementById('opponent-role-select').value = player.position;
  });
  document.getElementById('close-sheet').addEventListener('click', closeActionSheet);
  document.getElementById('sheet-backdrop').addEventListener('click', closeActionSheet);
  document.getElementById('back-to-players').addEventListener('click', () => {
    selectedPlayerId = null;
    document.getElementById('action-step').hidden = true;
    document.getElementById('player-step').hidden = false;
    document.getElementById('sheet-title').textContent = 'Quem participou?';
  });
  document.getElementById('player-search').addEventListener('input', renderPlayerGrid);
  document.getElementById('player-grid').addEventListener('click', event => {
    const button = event.target.closest('[data-player-id]');
    if (button) selectPlayer(button.dataset.playerId);
  });
  document.getElementById('repeat-player').addEventListener('click', event => selectPlayer(event.currentTarget.dataset.playerId));
  document.getElementById('undo-button').addEventListener('click', undoLastEvent);
  document.getElementById('clock-button').addEventListener('click', toggleTimer);
  document.getElementById('period-select').addEventListener('change', event => {
    state.game.period = event.target.value;
    state.game.clockSeconds = 600;
    stopTimer();
    saveState();
    render();
  });
  document.querySelectorAll('.panel-tab').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.panel-tab').forEach(tab => tab.classList.toggle('active', tab === button));
    document.querySelectorAll('.panel-content').forEach(panel => panel.classList.toggle('active', panel.id === `${button.dataset.panel}-panel`));
  }));
  document.getElementById('analysis-period').addEventListener('change', renderAnalysis);
  document.getElementById('generate-training-plan').addEventListener('click', generateTrainingPlan);
  document.getElementById('export-csv').addEventListener('click', exportCSV);
  document.getElementById('export-json').addEventListener('click', exportJSON);
  document.getElementById('new-game-button').addEventListener('click', openNewGameDialog);
  document.getElementById('new-session-type').addEventListener('change', updateNewSessionDialog);
  document.getElementById('new-game-form').addEventListener('submit', event => {
    if (!createNewGame()) event.preventDefault();
  });
  document.getElementById('roster-button').addEventListener('click', () => {
    renderRoster();
    document.getElementById('roster-dialog').showModal();
  });
  document.getElementById('opponent-roster-button').addEventListener('click', () => {
    renderOpponentRoster();
    document.getElementById('opponent-roster-dialog').showModal();
  });
  document.getElementById('add-player-button').addEventListener('click', addPlayer);
  document.getElementById('add-opponent-button').addEventListener('click', addOpponent);
  document.getElementById('new-player-name').addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); addPlayer(); }
  });
  document.getElementById('roster-list').addEventListener('change', event => {
    const row = event.target.closest('[data-roster-id]');
    if (!row) return;
    const player = state.players.find(item => item.id === row.dataset.rosterId);
    if (!player) return;
    if (event.target.dataset.field === 'active') player.active = event.target.checked;
    if (event.target.dataset.field === 'jersey') player.jersey = event.target.value.trim();
    if (event.target.dataset.field === 'position') player.position = event.target.value;
    saveState();
  });
  document.getElementById('roster-list').addEventListener('click', event => {
    const removeButton = event.target.closest('[data-remove-player]');
    if (!removeButton) return;
    const row = removeButton.closest('[data-roster-id]');
    const player = state.players.find(item => item.id === row.dataset.rosterId);
    if (!player || !confirm(`Remover ${player.name} deste elenco?`)) return;
    state.players = state.players.filter(item => item.id !== player.id);
    saveState();
    renderRoster();
  });
  document.getElementById('opponent-roster-list').addEventListener('change', event => {
    const row = event.target.closest('[data-opponent-id]');
    if (!row) return;
    const player = state.opponents.find(item => item.id === row.dataset.opponentId);
    if (!player) return;
    if (event.target.dataset.opponentField === 'jersey') player.jersey = event.target.value.trim();
    if (event.target.dataset.opponentField === 'name') player.name = event.target.value.trim();
    if (event.target.dataset.opponentField === 'position') player.position = event.target.value;
    saveState();
  });
  document.getElementById('opponent-roster-list').addEventListener('click', event => {
    const button = event.target.closest('[data-remove-opponent]');
    if (!button) return;
    const row = button.closest('[data-opponent-id]');
    const player = state.opponents.find(item => item.id === row.dataset.opponentId);
    if (!player || !confirm(`Remover ${player.name || `camisa ${player.jersey}`} do scout adversário?`)) return;
    state.opponents = state.opponents.filter(item => item.id !== player.id);
    saveState();
    renderOpponentRoster();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.getElementById('action-sheet').hidden) closeActionSheet();
  });
}

setupEvents();
if (new URLSearchParams(window.location.search).get('embedded') === '1') document.body.classList.add('embedded');
render();

if (window.parent !== window) {
  window.parent.postMessage({ type:'RURAL_SCOUT_READY' }, window.location.origin);
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
