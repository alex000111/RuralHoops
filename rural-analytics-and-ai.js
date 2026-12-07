/* =========================================================================
   RURAL HOOPS PRO · ANALYTICS SVG OFFLINE, BOLETIM PDF OFICIAL UFRPE,
   HISTÓRICO RURAL SCOUT, METAS DO ATLETA, MEDIAPIPE POSE REAL & GEMINI IA
   ========================================================================= */

(function (global) {
  'use strict';

  function esc(v) {
    if (typeof global.escapeHTML === 'function') return global.escapeHTML(v);
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(msg) {
    if (typeof global.showToast === 'function') global.showToast(msg);
  }

  /* =========================================================================
     1. GRÁFICOS SVG DE EVOLUÇÃO TEMPORAL (100% OFFLINE & LEVES)
     ========================================================================= */
  function renderEvolutionCharts(sessionsSubset, filteredAthletes) {
    const container = document.getElementById('relatorio-evolution-charts');
    if (!container || !global.state) return;

    const sessions = Array.isArray(sessionsSubset) ? sessionsSubset : (global.state.sessions || []);
    const athletes = Array.isArray(filteredAthletes) && filteredAthletes.length
      ? filteredAthletes
      : (global.state.athletes || []).filter(a => (a.status || 'Ativo') === 'Ativo');
    const attendance = global.state.attendance || {};

    // 1A. Curva de Frequência dos últimos 14 treinos
    const recentSessions = sessions.slice(-14);
    const freqPoints = recentSessions.map((s) => {
      let present = 0;
      let counted = 0;
      athletes.forEach((a) => {
        const st = attendance[`${s}__${a.id}`];
        if (st === 'Presente' || st === 'Atraso') { present++; counted++; }
        else if (st === 'Ausente' || !st) { counted++; }
      });
      const pct = counted > 0 ? Math.round((present / counted) * 100) : 0;
      const shortLbl = String(s).replace(/\/20\d\d/, '').slice(0, 5);
      return { session: s, label: shortLbl, pct, present, counted };
    });

    const W = 460, H = 148, padL = 32, padR = 12, padT = 16, padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    let freqSvg = '<p style="font-size:10.5px; color:var(--text3); text-align:center; padding:8px;">Registre treinos na Chamada para visualizar a curva de assiduidade.</p>';
    if (freqPoints.length > 0) {
      const stepX = freqPoints.length > 1 ? plotW / (freqPoints.length - 1) : 0;
      const coords = freqPoints.map((pt, i) => ({
        x: padL + (freqPoints.length === 1 ? plotW / 2 : i * stepX),
        y: padT + plotH - (pt.pct / 100) * plotH,
        ...pt
      }));
      const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
      const areaPath = coords.length > 1
        ? `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
        : '';
      const y75 = (padT + plotH - 0.75 * plotH).toFixed(1);
      const y50 = (padT + plotH - 0.50 * plotH).toFixed(1);
      const avgPct = Math.round(freqPoints.reduce((acc, p) => acc + p.pct, 0) / freqPoints.length);

      freqSvg = `
        <div style="background:var(--bg3); border:1px solid var(--border); border-radius:12px; padding:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <b style="font-size:10.5px; color:var(--gold);">📅 Assiduidade por Treino (últimos ${freqPoints.length})</b>
            <span style="font-size:10px; font-weight:800; color:var(--state-present);">Média: ${avgPct}%</span>
          </div>
          <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Gráfico de assiduidade por treino">
            <line x1="${padL}" y1="${y75}" x2="${W - padR}" y2="${y75}" stroke="rgba(75,213,138,0.45)" stroke-dasharray="4,3" stroke-width="1"/>
            <text x="4" y="${Number(y75) + 3}" fill="#4bd58a" font-size="8.5" font-weight="700">75%</text>
            <line x1="${padL}" y1="${y50}" x2="${W - padR}" y2="${y50}" stroke="rgba(255,208,82,0.28)" stroke-dasharray="3,3" stroke-width="1"/>
            <text x="4" y="${Number(y50) + 3}" fill="#ffd052" font-size="8.5">50%</text>
            <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
            ${areaPath ? `<path d="${areaPath}" fill="rgba(75,213,138,0.14)"/>` : ''}
            ${coords.length > 1 ? `<path d="${linePath}" fill="none" stroke="#4bd58a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
            ${coords.map((c, idx) => {
              const col = c.pct >= 75 ? '#4bd58a' : c.pct >= 50 ? '#ffd052' : '#ff6b70';
              const showLbl = freqPoints.length <= 8 || idx % 2 === 0 || idx === freqPoints.length - 1;
              return `
                <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.6" fill="${col}" stroke="#06162d" stroke-width="1.2">
                  <title>${esc(c.session)}: ${c.pct}% (${c.present}/${c.counted})</title>
                </circle>
                ${showLbl ? `<text x="${c.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#9fb0c4" font-size="8.2">${esc(c.label)}</text>` : ''}
                ${showLbl ? `<text x="${c.x.toFixed(1)}" y="${Math.max(10, c.y - 7).toFixed(1)}" text-anchor="middle" fill="${col}" font-size="8.2" font-weight="800">${c.pct}%</text>` : ''}
              `;
            }).join('')}
          </svg>
        </div>
      `;
    }

    // 1B. Aproveitamento Coletivo por Zona da Quadra
    const zones = [
      { key: 'FD', name: 'Fundo Dir.' },
      { key: 'LD', name: 'Lat. Dir.' },
      { key: 'C', name: 'Centro' },
      { key: 'LE', name: 'Lat. Esq.' },
      { key: 'FE', name: 'Fundo Esq.' },
      { key: 'LL', name: 'Lance Livre' }
    ];
    const zoneStats = zones.map((z) => {
      let hits = 0, misses = 0;
      sessions.forEach((s) => {
        athletes.forEach((a) => {
          const sh = global.state.shooting?.[`${s}__${a.id}`]?.[z.key];
          if (!sh) return;
          ['two', 'three', 'ft'].forEach((t) => {
            if (sh[t]) {
              hits += Number(sh[t].hits || 0);
              misses += Number(sh[t].misses || 0);
            }
          });
        });
      });
      const att = hits + misses;
      const pct = att > 0 ? Math.round((hits / att) * 100) : 0;
      return { ...z, hits, att, pct };
    });
    const totalZoneShots = zoneStats.reduce((a, b) => a + b.att, 0);

    const zoneSvg = totalZoneShots > 0 ? `
      <div style="background:var(--bg3); border:1px solid var(--border); border-radius:12px; padding:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <b style="font-size:10.5px; color:var(--gold);">🎯 Eficiência Coletiva por Zona (${totalZoneShots} arremessos)</b>
          <span style="font-size:9.5px; color:var(--text3);">Meta ≥50%</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:5px;">
          ${zoneStats.map((z) => {
            const barColor = z.pct >= 50 ? 'var(--state-present)' : z.pct >= 35 ? 'var(--gold)' : 'var(--state-absent)';
            return `
              <div style="display:grid; grid-template-columns:68px 1fr 78px; align-items:center; gap:6px; font-size:10px;">
                <span style="color:var(--text2); font-weight:700;">${esc(z.name)}</span>
                <div style="height:10px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden;">
                  <div style="height:100%; width:${z.pct}%; background:${barColor}; border-radius:99px; transition:width .3s;"></div>
                </div>
                <span style="text-align:right; font-weight:800; color:${z.att ? barColor : 'var(--text3)'};">${z.att ? `${z.pct}% (${z.hits}/${z.att})` : '—'}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '<p style="font-size:10px; color:var(--text3); text-align:center;">Lance arremessos na quadra abaixo para gerar o gráfico coletivo por zona.</p>';

    container.innerHTML = freqSvg + zoneSvg;
  }

  function renderACWRChart() {
    const el = document.getElementById('catapult-acwr-chart');
    if (!el || !global.state) return;
    const sessions = global.state.sessions || [];
    const meta = global.state.sessionMeta || {};
    if (sessions.length < 2) {
      el.innerHTML = '<p style="font-size:10.5px; color:var(--text3); text-align:center; padding:8px;">Registre pelo menos 2 treinos com PSE para gerar a curva ACWR.</p>';
      return;
    }

    const loads = sessions.map((s) => {
      const m = meta[s] || {};
      const pse = Number(m.pse) || 6;
      const dur = Number(m.duration) || 90;
      return { session: s, label: String(s).replace(/\/20\d\d/, '').slice(0, 5), load: pse * dur };
    });

    const points = loads.map((item, idx) => {
      const acuteSlice = loads.slice(Math.max(0, idx - 2), idx + 1);
      const chronicSlice = loads.slice(Math.max(0, idx - 11), idx + 1);
      const acute = acuteSlice.reduce((a, b) => a + b.load, 0) / acuteSlice.length;
      const chronic = chronicSlice.reduce((a, b) => a + b.load, 0) / chronicSlice.length;
      const acwr = chronic > 0 ? Math.round((acute / chronic) * 100) / 100 : 1.0;
      return { ...item, acute: Math.round(acute), chronic: Math.round(chronic), acwr };
    }).slice(-12);

    const W = 440, H = 142, padL = 32, padR = 12, padT = 14, padB = 24;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxV = 2.0;
    const mapY = (v) => padT + plotH - (Math.min(maxV, Math.max(0, v)) / maxV) * plotH;
    const stepX = points.length > 1 ? plotW / (points.length - 1) : 0;

    const coords = points.map((p, i) => ({
      x: padL + i * stepX,
      y: mapY(p.acwr),
      ...p
    }));
    const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const y15 = mapY(1.5).toFixed(1);
    const y13 = mapY(1.3).toFixed(1);
    const y08 = mapY(0.8).toFixed(1);

    el.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block; background:var(--bg3); border-radius:10px; border:1px solid var(--border);" role="img" aria-label="Curva ACWR">
        <rect x="${padL}" y="${y13}" width="${plotW}" height="${(Number(y08) - Number(y13)).toFixed(1)}" fill="rgba(75,213,138,0.12)"/>
        <line x1="${padL}" y1="${y15}" x2="${W - padR}" y2="${y15}" stroke="rgba(255,107,112,0.65)" stroke-dasharray="4,3" stroke-width="1.2"/>
        <text x="4" y="${Number(y15) + 3}" fill="#ff6b70" font-size="8.5" font-weight="800">1.5</text>
        <text x="4" y="${Number(y13) + 3}" fill="#4bd58a" font-size="8.5">1.3</text>
        <text x="4" y="${Number(y08) + 3}" fill="#38bdf8" font-size="8.5">0.8</text>
        <path d="${pathD}" fill="none" stroke="#ffd45a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        ${coords.map((c, i) => {
          const col = c.acwr > 1.5 ? '#ff6b70' : c.acwr > 1.3 ? '#ffd052' : c.acwr < 0.8 ? '#38bdf8' : '#4bd58a';
          const showLbl = points.length <= 7 || i % 2 === 0 || i === points.length - 1;
          return `
            <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.6" fill="${col}" stroke="#06162d" stroke-width="1.2">
              <title>${esc(c.session)} · ACWR ${c.acwr} (${c.load} UA)</title>
            </circle>
            ${showLbl ? `<text x="${c.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#9fb0c4" font-size="8">${esc(c.label)}</text>` : ''}
            ${showLbl ? `<text x="${c.x.toFixed(1)}" y="${Math.max(10, c.y - 6).toFixed(1)}" text-anchor="middle" fill="${col}" font-size="8" font-weight="800">${c.acwr}</text>` : ''}
          `;
        }).join('')}
      </svg>
    `;
  }

  /* =========================================================================
     2. HISTÓRICO DE MÚLTIPLAS PARTIDAS / CAMPEONATOS NO RURAL SCOUT
     ========================================================================= */
  function archiveCurrentScoutGame() {
    if (!global.state) return;
    const snap = global.state.scoutData;
    const evCount = snap?.game?.events?.length || 0;
    if (!snap || !snap.game || evCount === 0) {
      toast('ℹ️ Registre ao menos 1 lance no Rural Scout antes de arquivar a partida.');
      return;
    }
    const opponent = prompt('Nome do adversário ou título da partida (ex: UFPE · JUPs):', snap.game.opponent || 'Adversário UFRPE');
    if (!opponent) return;
    const competition = prompt('Campeonato / Contexto (ex: JUPs, JUBs, Liga Universitária, Amistoso, Treino):', 'Liga Universitária') || 'Amistoso';

    if (!Array.isArray(global.state.scoutHistory)) global.state.scoutHistory = [];
    const ourPts = (snap.game.events || []).reduce((acc, ev) => acc + (ev.type === 'shot' && ev.made ? Number(ev.shotValue || 0) : 0), 0);
    const entry = {
      id: `scout_${Date.now()}`,
      opponent: opponent.trim(),
      competition: competition.trim(),
      date: new Date().toLocaleDateString('pt-BR'),
      eventsCount: evCount,
      ourPoints: ourPts,
      opponentPoints: Number(snap.game.opponentScore || 0),
      snapshot: JSON.parse(JSON.stringify(snap)),
      _updatedAt: Date.now()
    };
    global.state.scoutHistory.unshift(entry);
    if (typeof global.saveState === 'function') global.saveState('scoutData', entry.id);
    renderScoutHistoryBar(true);
    toast(`📚 Partida "${entry.opponent}" arquivada no histórico do Rural Scout (${evCount} lances)!`);
  }

  function toggleScoutHistoryDrawer() {
    const bar = document.getElementById('scout-history-bar');
    if (!bar) return;
    const opening = bar.style.display === 'none' || !bar.style.display;
    bar.style.display = opening ? 'block' : 'none';
    if (opening) renderScoutHistoryBar(true);
  }

  function renderScoutHistoryBar(forceVisible) {
    const bar = document.getElementById('scout-history-bar');
    if (!bar || !global.state) return;
    if (!forceVisible && bar.style.display === 'none') return;
    const list = Array.isArray(global.state.scoutHistory) ? global.state.scoutHistory : [];
    bar.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <div class="sec-label" style="margin:0;">📚 Histórico de Partidas Arquivadas (${list.length})</div>
        <button type="button" class="session-chip" style="font-size:9px; padding:2px 7px;" onclick="document.getElementById('scout-history-bar').style.display='none'">Fechar</button>
      </div>
      ${list.length ? list.map((item) => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 8px; background:var(--bg3); border:1px solid var(--border); border-radius:9px; margin-bottom:5px; font-size:10.5px;">
          <div>
            <b>Rural Hoops x ${esc(item.opponent)}</b>
            <span class="status-badge Ativo" style="margin-left:4px; font-size:8.5px;">${esc(item.competition)}</span>
            <div style="font-size:9.5px; color:var(--text3); margin-top:2px;">📅 ${esc(item.date)} · 🏀 ${item.ourPoints} pts · ${item.eventsCount} lances</div>
          </div>
          <div style="display:flex; gap:4px;">
            <button type="button" class="session-chip active" style="font-size:9px; padding:3px 7px;" onclick="RuralAnalyticsAI.loadArchivedScoutGame('${esc(item.id)}')">Abrir</button>
            <button type="button" class="session-chip" style="font-size:9px; padding:3px 7px; color:var(--state-absent);" onclick="RuralAnalyticsAI.deleteArchivedScoutGame('${esc(item.id)}')">✕</button>
          </div>
        </div>
      `).join('') : '<p style="font-size:10.5px; color:var(--text3);">Nenhuma partida arquivada ainda. Ao encerrar um jogo no Rural Scout, clique em <b>💾 Arquivar Jogo</b> para manter o histórico da temporada.</p>'}
    `;
  }

  function loadArchivedScoutGame(id) {
    const item = (global.state?.scoutHistory || []).find(x => String(x.id) === String(id));
    if (!item || !item.snapshot) return;
    global.state.scoutData = JSON.parse(JSON.stringify(item.snapshot));
    if (typeof global.syncScoutBridge === 'function') global.syncScoutBridge();
    if (typeof global.saveState === 'function') global.saveState('scoutData', id);
    toast(`🏀 Partida "${item.opponent}" carregada no Rural Scout!`);
  }

  function deleteArchivedScoutGame(id) {
    if (!confirm('Remover esta partida do histórico do Rural Scout?')) return;
    global.state.scoutHistory = (global.state.scoutHistory || []).filter(x => String(x.id) !== String(id));
    if (typeof global.saveState === 'function') global.saveState('scoutData', id);
    renderScoutHistoryBar(true);
    toast('Partida removida do histórico.');
  }

  /* =========================================================================
     3. PORTAL DO ATLETA: CHECKLIST BASQUETE LAB + METAS INDIVIDUAIS + STREAK
     ========================================================================= */
  function toggleAthletePrescriptionDone(progId) {
    const aid = global.currentAthleteId;
    if (!aid || !progId) return;
    if (!global.state.prescriptionDone || typeof global.state.prescriptionDone !== 'object') {
      global.state.prescriptionDone = {};
    }
    const key = `${aid}__${progId}`;
    if (global.state.prescriptionDone[key]) {
      delete global.state.prescriptionDone[key];
      toast('Checklist desmarcado.');
    } else {
      global.state.prescriptionDone[key] = new Date().toLocaleDateString('pt-BR');
      toast('💪 Treino físico marcado como concluído! Comissão notificada no painel.');
    }
    if (typeof global.saveState === 'function') global.saveState('proLab', key);
    if (typeof global.renderAthleteProWidgets === 'function') global.renderAthleteProWidgets();
  }

  function saveAthleteGoals(aid) {
    const freqTarget = Math.max(30, Math.min(100, Number(document.getElementById('ath-goal-freq')?.value || 80)));
    const shotTarget = Math.max(20, Math.min(95, Number(document.getElementById('ath-goal-shot')?.value || 50)));
    if (!global.state.athleteGoals || typeof global.state.athleteGoals !== 'object') {
      global.state.athleteGoals = {};
    }
    global.state.athleteGoals[aid] = { freqTarget, shotTarget, updatedAt: Date.now() };
    if (typeof global.saveState === 'function') global.saveState('proLab', `goal_${aid}`);
    renderAthleteGoalsWidget(aid);
    toast(`🎯 Metas pessoais atualizadas (${freqTarget}% frequência · ${shotTarget}% arremesso)!`);
  }

  function renderAthleteGoalsWidget(aid) {
    const box = document.getElementById('athlete-personal-goals-box');
    if (!box || !aid || !global.state) return;
    const goal = global.state.athleteGoals?.[aid] || { freqTarget: 80, shotTarget: 50 };
    const freq = typeof global.calcFreq === 'function' ? global.calcFreq(aid) : { pct: 0 };
    const shotPct = typeof global.calcShootingPct === 'function' ? global.calcShootingPct(aid) : 0;

    const freqRatio = Math.min(100, Math.round((freq.pct / Math.max(1, goal.freqTarget)) * 100));
    const shotRatio = Math.min(100, Math.round((shotPct / Math.max(1, goal.shotTarget)) * 100));

    const last10 = (global.state.sessions || []).slice(-10).map((s) => {
      const st = global.state.attendance?.[`${s}__${aid}`] || 'Ausente';
      const col = st === 'Presente' ? '#4bd58a' : st === 'Atraso' ? '#ffd052' : st === 'Justificado' ? '#38bdf8' : st === 'Lesionado' ? '#c084fc' : '#ff6b70';
      const code = st === 'Presente' ? 'P' : st === 'Atraso' ? 'A' : st === 'Justificado' ? 'J' : st === 'Lesionado' ? 'DM' : 'F';
      return { s, st, col, code };
    });

    box.innerHTML = `
      <div class="panel-card">
        <div class="sec-label">🎯 Minhas Metas &amp; Sequência Recente</div>
        <div style="display:flex; flex-direction:column; gap:8px; margin-top:6px;">
          <div>
            <div style="display:flex; justify-content:space-between; font-size:10.5px; margin-bottom:3px;">
              <span>Frequência Atual: <b>${freq.pct}%</b></span>
              <span style="color:var(--gold);">Meta: ${goal.freqTarget}%</span>
            </div>
            <div style="height:8px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden;">
              <div style="height:100%; width:${freqRatio}%; background:${freq.pct >= goal.freqTarget ? 'var(--state-present)' : 'var(--gold)'}; border-radius:99px;"></div>
            </div>
          </div>
          <div>
            <div style="display:flex; justify-content:space-between; font-size:10.5px; margin-bottom:3px;">
              <span>Arremesso Atual: <b>${shotPct}%</b></span>
              <span style="color:var(--gold);">Meta: ${goal.shotTarget}%</span>
            </div>
            <div style="height:8px; background:rgba(255,255,255,0.08); border-radius:99px; overflow:hidden;">
              <div style="height:100%; width:${shotRatio}%; background:${shotPct >= goal.shotTarget ? 'var(--state-present)' : '#38bdf8'}; border-radius:99px;"></div>
            </div>
          </div>
          ${last10.length ? `
            <div style="margin-top:4px;">
              <div style="font-size:9.5px; color:var(--text3); margin-bottom:4px;">Últimos ${last10.length} treinos:</div>
              <div style="display:flex; gap:4px; flex-wrap:wrap;">
                ${last10.map(d => `<span title="${esc(d.s)}: ${esc(d.st)}" style="width:24px; height:24px; border-radius:7px; background:${d.col}22; border:1px solid ${d.col}; color:${d.col}; font-size:9px; font-weight:900; display:inline-flex; align-items:center; justify-content:center;">${d.code}</span>`).join('')}
              </div>
            </div>
          ` : ''}
          <div style="display:flex; gap:6px; align-items:center; margin-top:4px; padding-top:8px; border-top:1px dashed var(--border);">
            <label style="font-size:9.5px; color:var(--text3); flex:1;">Meta Freq.%<input id="ath-goal-freq" type="number" min="30" max="100" value="${goal.freqTarget}" class="form-input" style="margin:2px 0 0; padding:5px; font-size:11px;"></label>
            <label style="font-size:9.5px; color:var(--text3); flex:1;">Meta Arrem.%<input id="ath-goal-shot" type="number" min="20" max="95" value="${goal.shotTarget}" class="form-input" style="margin:2px 0 0; padding:5px; font-size:11px;"></label>
            <button type="button" class="session-chip active" style="margin-top:14px; padding:6px 10px;" onclick="RuralAnalyticsAI.saveAthleteGoals(${JSON.stringify(aid)})">Salvar</button>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     4. COACH AI COPILOT REAL (GOOGLE GEMINI VIA NETLIFY AI GATEWAY)
     ========================================================================= */
  let lastGeminiAnalysis = null;

  function buildAnonymizedTeamSnapshot() {
    const s = global.state || {};
    const active = (s.athletes || []).filter(a => (a.status || 'Ativo') === 'Ativo');
    const sessions = s.sessions || [];
    const recent5 = sessions.slice(-5);

    const athleteSummaries = active.map((a) => {
      const fAll = typeof global.calcFreq === 'function' ? global.calcFreq(a.id, sessions) : { pct: 0, consecutiveAbsences: 0 };
      const f5 = typeof global.calcFreq === 'function' ? global.calcFreq(a.id, recent5) : { pct: 0 };
      const shotPct = typeof global.calcShootingPct === 'function' ? global.calcShootingPct(a.id, sessions) : 0;
      const w = s.wellness?.[a.id];
      return {
        firstName: String(a.name || '').split(' ')[0],
        group: a.group || 'Principal',
        freqPct: fAll.pct,
        recent5FreqPct: f5.pct,
        consecutiveAbsences: fAll.consecutiveAbsences || 0,
        shotPct,
        readiness: w ? w.readiness : null,
        painZone: w?.painZone || ''
      };
    });

    const loads = sessions.map(sess => (Number(s.sessionMeta?.[sess]?.pse) || 6) * (Number(s.sessionMeta?.[sess]?.duration) || 90));
    const acute = loads.slice(-3).length ? Math.round(loads.slice(-3).reduce((a, b) => a + b, 0) / loads.slice(-3).length) : 0;
    const chronic = loads.length ? Math.round(loads.reduce((a, b) => a + b, 0) / loads.length) : 0;
    const acwr = chronic > 0 ? Math.round((acute / chronic) * 100) / 100 : 1.0;

    return {
      team: 'Rural Hoops UFRPE (Masc. Adulto)',
      totalActiveAthletes: active.length,
      totalSessions: sessions.length,
      recentSessions: recent5,
      registeredGames: (s.games || []).length,
      archivedScoutGames: (s.scoutHistory || []).length,
      activeScoutEvents: s.scoutData?.game?.events?.length || 0,
      load: { acuteSRPE: acute, chronicSRPE: chronic, acwr },
      athletes: athleteSummaries
    };
  }

  async function runGeminiCoachAnalysis() {
    const bodyEl = document.getElementById('coach-ai-report-body');
    const badgeEl = document.getElementById('coach-ai-engine-badge');
    const btnEl = document.getElementById('btn-run-gemini-coach');
    const qInput = document.getElementById('coach-ai-question-input');
    const focusQuestion = (qInput?.value || '').trim();

    if (!navigator.onLine) {
      toast('📴 Sem internet — mantendo o diagnóstico local offline.');
      return;
    }

    const staffToken = global.RuralAuth ? global.RuralAuth.getStaffToken() : '';
    if (!staffToken) {
      toast('🔒 Faça login na Comissão Técnica para usar a análise Gemini IA.');
      return;
    }

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = '⏳ Consultando Gemini...';
    }
    if (badgeEl) badgeEl.textContent = '✨ Gemini IA...';

    try {
      const resp = await fetch('/.netlify/functions/coach-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-rural-staff-token': staffToken
        },
        body: JSON.stringify({
          mode: 'report',
          focusQuestion,
          snapshot: buildAnonymizedTeamSnapshot()
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok || !data.analysis) {
        if (badgeEl) badgeEl.textContent = 'Diagnóstico Local';
        toast(data.reason ? `ℹ️ Gemini indisponível agora (${data.reason}). Usando diagnóstico local.` : 'ℹ️ Análise local mantida (Gemini disponível em produção no Netlify).');
        return;
      }

      lastGeminiAnalysis = data.analysis;
      if (badgeEl) badgeEl.textContent = `✨ ${data.model || 'Gemini IA'}`;

      const a = data.analysis;
      if (bodyEl) {
        bodyEl.innerHTML = `
          <div style="background:rgba(75,213,138,0.1); border:1px solid rgba(75,213,138,0.4); border-radius:12px; padding:10px;">
            <b style="color:var(--state-present); font-size:12.5px; display:block;">✨ ${esc(a.headline || 'Análise Técnica Gemini IA')}</b>
            <p style="margin-top:5px; color:var(--text);">${esc(a.diagnosis || '')}</p>
          </div>
          ${Array.isArray(a.tacticalAdjustments) && a.tacticalAdjustments.length ? `
            <div style="background:var(--bg3); border:1px solid var(--border); border-radius:10px; padding:9px;">
              <b style="color:var(--gold); display:block; margin-bottom:4px;">📋 Ajustes Táticos Prioritários</b>
              ${a.tacticalAdjustments.map(t => `<div style="margin-bottom:3px;">• ${esc(t)}</div>`).join('')}
            </div>
          ` : ''}
          ${Array.isArray(a.drills) && a.drills.length ? `
            <div style="background:var(--bg3); border:1px solid var(--border); border-radius:10px; padding:9px;">
              <b style="color:var(--state-justified); display:block; margin-bottom:4px;">🏀 Exercícios Recomendados p/ Próximo Treino</b>
              ${a.drills.map(d => `<div style="margin-bottom:5px;"><b>${esc(d.name)}</b> <span style="color:var(--gold);">(${esc(d.duration || '10 min')})</span><div style="font-size:10.5px; color:var(--text2);">${esc(d.goal || '')}</div></div>`).join('')}
            </div>
          ` : ''}
          ${Array.isArray(a.athleteFocus) && a.athleteFocus.length ? `
            <div style="background:var(--bg3); border:1px solid var(--border); border-radius:10px; padding:9px;">
              <b style="color:var(--gold); display:block; margin-bottom:4px;">👤 Pontos de Atenção no Elenco</b>
              ${a.athleteFocus.map(f => `<div style="margin-bottom:3px;">• ${esc(f)}</div>`).join('')}
            </div>
          ` : ''}
        `;
      }
      toast('✨ Análise real gerada pelo Google Gemini com os dados atuais da Rural!');
    } catch (err) {
      if (badgeEl) badgeEl.textContent = 'Diagnóstico Local';
      toast('ℹ️ Não foi possível conectar ao Gemini agora; diagnóstico local preservado.');
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = '✨ Analisar c/ Gemini';
      }
    }
  }

  /* =========================================================================
     5. BIOMECÂNICA REAL DE ARREMESSO (MEDIAPIPE POSE LANDMARKER NO NAVEGADOR)
     ========================================================================= */
  let realPoseActive = false;
  let poseLandmarker = null;
  let poseRafId = null;
  let lastPoseVideoTime = -1;

  const POSE_CONNECTIONS = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]
  ];

  function calcJointAngleDeg(a, b, c) {
    if (!a || !b || !c) return null;
    const abx = a.x - b.x, aby = a.y - b.y;
    const cbx = c.x - b.x, cby = c.y - b.y;
    const dot = abx * cbx + aby * cby;
    const mag = Math.hypot(abx, aby) * Math.hypot(cbx, cby);
    if (mag < 1e-6) return null;
    const cos = Math.max(-1, Math.min(1, dot / mag));
    return Math.round((Math.acos(cos) * 180) / Math.PI);
  }

  async function ensurePoseLandmarkerLoaded() {
    if (poseLandmarker) return poseLandmarker;
    const visionMod = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs');
    const fileset = await visionMod.FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );
    poseLandmarker = await visionMod.PoseLandmarker.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        delegate: 'GPU'
      },
      runningMode: 'VIDEO',
      numPoses: 2
    });
    return poseLandmarker;
  }

  function renderRealPoseFrame() {
    if (!realPoseActive) return;
    const video = document.getElementById('live-camera-video');
    const canvas = document.getElementById('live-ai-cv-overlay');
    if (!video || !canvas) {
      poseRafId = requestAnimationFrame(renderRealPoseFrame);
      return;
    }

    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    if (video.readyState >= 2 && poseLandmarker && video.currentTime !== lastPoseVideoTime) {
      lastPoseVideoTime = video.currentTime;
      ctx.clearRect(0, 0, W, H);
      try {
        const res = poseLandmarker.detectForVideo(video, performance.now());
        const poses = res?.landmarks || [];

        let elbowDeg = null, shoulderDeg = null, kneeDeg = null;
        let cue = 'Posicione o atleta de perfil no enquadramento para leitura biomecânica.';

        poses.forEach((lm, pIdx) => {
          // Desenha conexões anatômicas reais
          ctx.strokeStyle = pIdx === 0 ? '#4bd58a' : '#ffd45a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          POSE_CONNECTIONS.forEach(([i, j]) => {
            const p1 = lm[i], p2 = lm[j];
            if (!p1 || !p2 || (p1.visibility ?? 1) < 0.35 || (p2.visibility ?? 1) < 0.35) return;
            ctx.moveTo(p1.x * W, p1.y * H);
            ctx.lineTo(p2.x * W, p2.y * H);
          });
          ctx.stroke();

          // Pontos articulares principais (11..28)
          for (let k = 11; k <= 28; k++) {
            const pt = lm[k];
            if (!pt || (pt.visibility ?? 1) < 0.35) continue;
            ctx.fillStyle = (k === 14 || k === 16 || k === 12) ? '#ffd45a' : '#5ec2ff';
            ctx.beginPath();
            ctx.arc(pt.x * W, pt.y * H, 3.8, 0, Math.PI * 2);
            ctx.fill();
          }

          if (pIdx === 0) {
            // Braço direito (12 ombro, 14 cotovelo, 16 punho) ou esquerdo se mais visível
            const useRight = (lm[14]?.visibility ?? 0) >= (lm[13]?.visibility ?? 0);
            const sh = useRight ? lm[12] : lm[11];
            const el = useRight ? lm[14] : lm[13];
            const wr = useRight ? lm[16] : lm[15];
            const hip = useRight ? lm[24] : lm[23];
            const kn = useRight ? lm[26] : lm[25];
            const an = useRight ? lm[28] : lm[27];

            elbowDeg = calcJointAngleDeg(sh, el, wr);
            shoulderDeg = calcJointAngleDeg(hip, sh, el);
            kneeDeg = calcJointAngleDeg(hip, kn, an);

            if (elbowDeg !== null) {
              if (elbowDeg >= 80 && elbowDeg <= 105 && wr.y < sh.y) {
                cue = '✅ Set-Point ideal (~90°) com punho acima do ombro!';
              } else if (elbowDeg > 155 && wr.y < sh.y) {
                cue = '🚀 Extensão completa de cotovelo (follow-through ativo)!';
              } else if (kneeDeg !== null && kneeDeg > 165) {
                cue = '💡 Flexionar mais os joelhos na base para gerar arco estável.';
              } else {
                cue = `📐 Leitura real ativa · Cotovelo ${elbowDeg}° · Ombro ${shoulderDeg ?? '—'}°`;
              }
            }
          }
        });

        ctx.fillStyle = 'rgba(3, 10, 20, 0.88)';
        ctx.fillRect(10, 10, 315, 22);
        ctx.fillStyle = '#4bd58a';
        ctx.font = 'bold 9.5px sans-serif';
        ctx.fillText(`🧬 MEDIAPIPE POSE REAL · ${poses.length} ATLETA(S) DETECTADO(S)`, 16, 24);

        const statusBox = document.getElementById('live-cam-ball-hoop-status');
        if (statusBox) {
          statusBox.innerHTML = `
            <div style="background:rgba(4,16,31,0.88); border:1px solid rgba(75,213,138,0.45); border-radius:9px; padding:6px 8px;">
              <span style="color:var(--text3); font-size:8.5px; text-transform:uppercase; font-weight:800;">🧬 Biomecânica Real (MediaPipe)</span>
              <b style="color:var(--state-present); display:block; margin-top:2px;">${esc(cue)}</b>
            </div>
            <div style="background:rgba(4,16,31,0.88); border:1px solid var(--border); border-radius:9px; padding:6px 8px;">
              <span style="color:var(--text3); font-size:8.5px; text-transform:uppercase; font-weight:800;">📐 Ângulos Medidos Ao Vivo</span>
              <b style="color:var(--gold); display:block; margin-top:2px;">Cotovelo: ${elbowDeg ?? '—'}° · Ombro: ${shoulderDeg ?? '—'}° · Joelho: ${kneeDeg ?? '—'}°</b>
            </div>
          `;
        }
      } catch (e) {}
    } else if (video.readyState < 2) {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(3, 10, 20, 0.9)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd45a';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('🧬 MediaPipe Pose Real pronto — libere a câmera ou carregue um vídeo 📂', 24, H / 2);
    }

    poseRafId = requestAnimationFrame(renderRealPoseFrame);
  }

  async function toggleRealPoseMode() {
    const btn = document.getElementById('btn-real-mediapipe-pose');
    const badge = document.getElementById('live-cam-fps-badge');
    const caption = document.getElementById('live-cam-mode-caption');

    if (realPoseActive) {
      realPoseActive = false;
      if (poseRafId) cancelAnimationFrame(poseRafId);
      if (btn) {
        btn.classList.remove('active');
        btn.textContent = '🧬 Pose Real (MediaPipe)';
      }
      if (badge) badge.textContent = 'Modo Tático';
      if (caption) caption.innerHTML = 'Ative <b>🧬 Pose Real (MediaPipe)</b> para medir ângulos reais de ombro/cotovelo/joelho no vídeo';
      toast('Modo Biomecânica Real pausado.');
      return;
    }

    if (!navigator.onLine) {
      toast('📴 Conecte-se à internet na 1ª vez para baixar o modelo MediaPipe Pose (~6 MB).');
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ Carregando MediaPipe...';
    }
    try {
      await ensurePoseLandmarkerLoaded();
      realPoseActive = true;
      if (btn) {
        btn.classList.add('active');
        btn.textContent = '⏹️ Parar Pose Real';
      }
      if (badge) badge.textContent = '🧬 MediaPipe Real';
      if (caption) caption.innerHTML = '<b style="color:var(--state-present);">● Leitura biomecânica REAL ativa</b> (33 pontos anatômicos via MediaPipe Pose Landmarker)';
      lastPoseVideoTime = -1;
      poseRafId = requestAnimationFrame(renderRealPoseFrame);
      toast('🧬 MediaPipe Pose Real ativado! Posicione a câmera de perfil no atleta.');
    } catch (err) {
      toast('⚠️ Não foi possível iniciar o MediaPipe neste dispositivo/navegador.');
      if (btn) btn.textContent = '🧬 Pose Real (MediaPipe)';
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function isRealPoseActive() {
    return realPoseActive;
  }

  /* =========================================================================
     6. BOLETIM / SÚMULA OFICIAL UFRPE EM PDF (PRONTO PARA IMPRESSÃO / SALVAR PDF)
     ========================================================================= */
  function openOfficialPDFReport() {
    const s = global.state || {};
    const periodKey = document.getElementById('report-period-filter')?.value || 'all';
    const sessions = typeof global.getFilteredSessions === 'function'
      ? global.getFilteredSessions(periodKey)
      : (s.sessions || []);
    const active = (s.athletes || [])
      .filter(a => (a.status || 'Ativo') === 'Ativo' && !String(a.curso || '').toLowerCase().includes('comissão'))
      .sort((a, b) => String(a.name).localeCompare(String(b.name), 'pt-BR'));

    const rows = active.map((a) => {
      const f = typeof global.calcFreq === 'function' ? global.calcFreq(a.id, sessions) : { present: 0, late: 0, justified: 0, injury: 0, absent: 0, pct: 0 };
      const shotPct = typeof global.calcShootingPct === 'function' ? global.calcShootingPct(a.id, sessions) : 0;
      return { athlete: a, f, shotPct };
    });

    const avgFreq = rows.length ? Math.round(rows.reduce((acc, r) => acc + r.f.pct, 0) / rows.length) : 0;
    const loads = (s.sessions || []).map(sess => (Number(s.sessionMeta?.[sess]?.pse) || 6) * (Number(s.sessionMeta?.[sess]?.duration) || 90));
    const acute = loads.slice(-3).length ? Math.round(loads.slice(-3).reduce((a, b) => a + b, 0) / loads.slice(-3).length) : 0;
    const chronic = loads.length ? Math.round(loads.reduce((a, b) => a + b, 0) / loads.length) : 0;
    const acwr = chronic > 0 ? (acute / chronic).toFixed(2) : '1.00';

    const todayBr = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const staffName = (global.RuralAuth && global.RuralAuth.loadSession()?.staffName) || 'Professor Ricardo Lima';

    const reportHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Boletim Técnico Oficial · Rural Hoops UFRPE (${todayBr})</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 18px; background: #fff; font-size: 11px; }
  .head { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #0b4025; padding-bottom: 10px; margin-bottom: 14px; }
  .head h1 { margin: 0; font-size: 17px; color: #06162d; text-transform: uppercase; letter-spacing: .03em; }
  .head p { margin: 3px 0 0; color: #475569; font-size: 10.5px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; background: #f8fafc; }
  .kpi b { display: block; font-size: 16px; color: #06162d; }
  .kpi span { font-size: 9px; text-transform: uppercase; color: #64748b; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { background: #06162d; color: #ffd45a; text-align: left; padding: 6px 7px; font-size: 9.5px; text-transform: uppercase; }
  td { border-bottom: 1px solid #e2e8f0; padding: 5px 7px; font-size: 10.5px; }
  tr:nth-child(even) td { background: #f8fafc; }
  .num { text-align: center; font-weight: 700; }
  .ai-box { margin-top: 14px; border: 1px solid #1f8a4c; background: #f0fdf4; border-radius: 8px; padding: 10px; }
  .sigs { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; margin-top: 30px; text-align: center; }
  .sig-line { border-top: 1px solid #334155; padding-top: 5px; font-size: 10px; color: #334155; }
  .no-print { margin-bottom: 12px; display: flex; gap: 8px; }
  .no-print button { background: #06162d; color: #ffd45a; border: none; padding: 8px 14px; border-radius: 8px; font-weight: 700; cursor: pointer; }
  @media print { .no-print { display: none !important; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="no-print">
    <button onclick="window.print()">🖨️ Salvar PDF / Imprimir</button>
    <button onclick="window.close()" style="background:#e2e8f0; color:#0f172a;">Fechar</button>
  </div>
  <div class="head">
    <div>
      <h1>Universidade Federal Rural de Pernambuco · UFRPE</h1>
      <p><b>Rural Hoops · Basquetebol Masculino Adulto</b> — Boletim Técnico de Frequência, Arremessos &amp; Carga</p>
    </div>
    <div style="text-align:right; font-size:10px; color:#334155;">
      <b>Emissão:</b> ${todayBr}<br>
      <b>Recorte:</b> ${sessions.length} treino(s)<br>
      <b>Responsável:</b> ${esc(staffName)}
    </div>
  </div>
  <div class="kpis">
    <div class="kpi"><b>${active.length}</b><span>Atletas Ativos</span></div>
    <div class="kpi"><b>${sessions.length}</b><span>Treinos Analisados</span></div>
    <div class="kpi"><b>${avgFreq}%</b><span>Assiduidade Média</span></div>
    <div class="kpi"><b>${acwr}</b><span>Índice ACWR (sRPE)</span></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Atleta</th>
        <th>Grupo</th>
        <th class="num">P</th>
        <th class="num">A</th>
        <th class="num">J</th>
        <th class="num">DM</th>
        <th class="num">F</th>
        <th class="num">Freq.</th>
        <th class="num">Arrem.%</th>
      </tr>
    </thead>
    <tbody>
      ${rows.map(r => `
        <tr>
          <td><b>${esc(r.athlete.name)}</b></td>
          <td>${esc(r.athlete.group || 'Principal')}</td>
          <td class="num">${r.f.present}</td>
          <td class="num">${r.f.late}</td>
          <td class="num">${r.f.justified}</td>
          <td class="num">${r.f.injury}</td>
          <td class="num">${r.f.absent}</td>
          <td class="num" style="color:${r.f.pct >= 75 ? '#15803d' : r.f.pct >= 50 ? '#b45309' : '#b91c1c'};">${r.f.pct}%</td>
          <td class="num">${r.shotPct}%</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
  ${lastGeminiAnalysis ? `
    <div class="ai-box">
      <b>✨ Síntese Tática (Google Gemini IA): ${esc(lastGeminiAnalysis.headline || '')}</b>
      <p style="margin:5px 0;">${esc(lastGeminiAnalysis.diagnosis || '')}</p>
      ${Array.isArray(lastGeminiAnalysis.tacticalAdjustments) ? `<ul style="margin:4px 0 0 16px;">${lastGeminiAnalysis.tacticalAdjustments.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    </div>
  ` : ''}
  <p style="font-size:9px; color:#64748b; margin-top:10px;">Documento gerado pelo Rural Hoops Pro (UFRPE). Dados sensíveis (RG/CPF/Ficha Médica) omitidos em conformidade com a LGPD.</p>
  <div class="sigs">
    <div class="sig-line"><b>Prof. Ricardo Lima</b><br>Departamento de Educação Física · UFRPE</div>
    <div class="sig-line"><b>Comissão Técnica · Rural Hoops</b><br>Recife / PE · ${todayBr}</div>
  </div>
</body>
</html>`;

    const win = global.open('', '_blank', 'width=860,height=920');
    if (win) {
      win.document.open();
      win.document.write(reportHtml);
      win.document.close();
      setTimeout(() => { try { win.focus(); } catch (e) {} }, 180);
    } else {
      global.print();
    }
  }

  function refreshAll() {
    try {
      if (document.getElementById('relatorio-evolution-charts')) {
        const periodKey = document.getElementById('report-period-filter')?.value || 'all';
        const sessions = typeof global.getFilteredSessions === 'function'
          ? global.getFilteredSessions(periodKey)
          : (global.state?.sessions || []);
        renderEvolutionCharts(sessions);
      }
      renderACWRChart();
      renderScoutHistoryBar(false);
      if (global.currentAthleteId) renderAthleteGoalsWidget(global.currentAthleteId);
    } catch (e) {}
  }

  global.RuralAnalyticsAI = {
    renderEvolutionCharts,
    renderACWRChart,
    archiveCurrentScoutGame,
    toggleScoutHistoryDrawer,
    renderScoutHistoryBar,
    loadArchivedScoutGame,
    deleteArchivedScoutGame,
    toggleAthletePrescriptionDone,
    saveAthleteGoals,
    renderAthleteGoalsWidget,
    runGeminiCoachAnalysis,
    toggleRealPoseMode,
    isRealPoseActive,
    openOfficialPDFReport,
    refreshAll,
    getLastGeminiSummary: () => lastGeminiAnalysis?.whatsappSummary || ''
  };
})(typeof window !== 'undefined' ? window : globalThis);
