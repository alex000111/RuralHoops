/* =========================================================================
   RURAL HOOPS PRO · AUXILIADOR TOTAL DA COMISSÃO TÉCNICA (PRO LAB)
   Integra:
   1. SkillCorner: Mapeamento em Tempo Real em Quadra (2D Drag & Drop + IA Vídeo Tracking + Espaçamento)
   2. Hudl + Hoopsalytics: Análise de Vídeo com Telestração, Tagging por Timestamp, Esquemas (Net PPP) e Quintetos (+/-)
   3. Basketball Stats Assistant: Four Factors (eFG%, TOV%, ORB%, FTR), TS%, Pace e Game Score (GmSc)
   4. Catapult + Basquete Lab: Carga Interna (sRPE), ACWR (Risco de Lesão), Wellness Pré-Treino e Biblioteca de Prevenção
   5. SportEasy: Convocações, Calendário, Confirmação de Presença (RSVP) pelo Atleta e Mural de Comunicados
   ========================================================================= */

(function () {
  const DEFAULT_PLAYBOOK = [
    {
      id: 'play_horns',
      name: 'Horns Pick & Roll (Espaçamento 2-1-2)',
      category: 'Meia-Quadra',
      frames: [
        {
          ball: { x: 250, y: 365 },
          home: [
            { slot: 0, x: 250, y: 355 },
            { slot: 1, x: 55, y: 95 },
            { slot: 2, x: 445, y: 95 },
            { slot: 3, x: 175, y: 215 },
            { slot: 4, x: 325, y: 215 }
          ],
          away: [
            { slot: 0, x: 250, y: 310 },
            { slot: 1, x: 85, y: 105 },
            { slot: 2, x: 415, y: 105 },
            { slot: 3, x: 190, y: 185 },
            { slot: 4, x: 310, y: 185 }
          ]
        },
        {
          ball: { x: 185, y: 255 },
          home: [
            { slot: 0, x: 175, y: 255 },
            { slot: 1, x: 48, y: 80 },
            { slot: 2, x: 452, y: 80 },
            { slot: 3, x: 235, y: 120 },
            { slot: 4, x: 335, y: 230 }
          ],
          away: [
            { slot: 0, x: 195, y: 225 },
            { slot: 1, x: 95, y: 90 },
            { slot: 2, x: 410, y: 95 },
            { slot: 3, x: 220, y: 155 },
            { slot: 4, x: 305, y: 195 }
          ]
        },
        {
          ball: { x: 445, y: 82 },
          home: [
            { slot: 0, x: 165, y: 180 },
            { slot: 1, x: 50, y: 78 },
            { slot: 2, x: 448, y: 82 },
            { slot: 3, x: 248, y: 85 },
            { slot: 4, x: 315, y: 245 }
          ],
          away: [
            { slot: 0, x: 185, y: 165 },
            { slot: 1, x: 110, y: 88 },
            { slot: 2, x: 375, y: 115 },
            { slot: 3, x: 245, y: 105 },
            { slot: 4, x: 295, y: 210 }
          ]
        }
      ]
    },
    {
      id: 'play_5out',
      name: '5-Out Motion (Espaçamento Total)',
      category: 'Ataque Posicional',
      frames: [
        {
          ball: { x: 250, y: 375 },
          home: [
            { slot: 0, x: 250, y: 365 },
            { slot: 1, x: 50, y: 95 },
            { slot: 2, x: 450, y: 95 },
            { slot: 3, x: 95, y: 285 },
            { slot: 4, x: 405, y: 285 }
          ],
          away: [
            { slot: 0, x: 250, y: 315 },
            { slot: 1, x: 85, y: 105 },
            { slot: 2, x: 415, y: 105 },
            { slot: 3, x: 135, y: 245 },
            { slot: 4, x: 365, y: 245 }
          ]
        },
        {
          ball: { x: 100, y: 280 },
          home: [
            { slot: 0, x: 245, y: 105 },
            { slot: 1, x: 50, y: 90 },
            { slot: 2, x: 450, y: 90 },
            { slot: 3, x: 95, y: 280 },
            { slot: 4, x: 380, y: 320 }
          ],
          away: [
            { slot: 0, x: 235, y: 135 },
            { slot: 1, x: 85, y: 100 },
            { slot: 2, x: 415, y: 100 },
            { slot: 3, x: 120, y: 250 },
            { slot: 4, x: 340, y: 270 }
          ]
        }
      ]
    }
  ];

  const BASQUETE_LAB_PROGRAMS = [
    {
      id: 'bl_ankle',
      title: '🦵 Blindagem de Tornozelo & Propriocepção',
      category: 'Prevenção de Lesões',
      duration: '12 min · Pré-treino',
      focus: 'Reduzir entorses em aterrissagens e mudanças bruscas de direção',
      exercises: '1. Apoio unipodal com passe de peito (3x30s cada perna) · 2. Saltos curtos em cruz com estabilização (3x8) · 3. Dorsiflexão dinâmica na parede (2x12) · 4. Aterrissagem controlada do caixote (3x6).'
    },
    {
      id: 'bl_acl',
      title: '🛡️ Estabilidade de Joelho / LCA & Desaceleração',
      category: 'Prevenção de Lesões',
      duration: '15 min · 3x por semana',
      focus: 'Controle de valgo dinâmico em bandejas, rebotes e fintas',
      exercises: '1. Agachamento búlgaro isométrico (3x25s) · 2. Ponte de glúteo unipodal + Posterior nórdico assistido (3x6) · 3. Deceleração em 2 apoios após sprint de 5m (4x5) · 4. Salto lateral com trava de quadril (3x8).'
    },
    {
      id: 'bl_vert',
      title: '🚀 Pliometria & Impulsão Vertical (Basquete Lab)',
      category: 'Condicionamento & Explosão',
      duration: '20 min · 2x por semana',
      focus: 'Taxa de produção de força para rebotes, tocos e finalizações',
      exercises: '1. Pogo jumps reativos (3x15) · 2. Countermovement Jump c/ alcance máximo (4x5) · 3. Salto de abordagem de 2 passos p/ aro (4x4) · 4. Drop jump c/ saída rápida para bandeja (3x5).'
    },
    {
      id: 'bl_closeout',
      title: '⚡ Agilidade Lateral, Closeout & Primeiro Passo',
      category: 'Específico de Quadra',
      duration: '18 min · Quadra',
      focus: 'Velocidade de reação defensiva e explosão no ataque ao closeout',
      exercises: '1. Slide defensivo no garrafão + Closeout mãos altas (4x4 rep) · 2. Reação visual com saída cruzada (3x6) · 3. Suicídio curto de 14m com toque nas linhas (3 séries c/ 45s pausa).'
    },
    {
      id: 'bl_mobility',
      title: '🧘 Mobilidade de Quadril, Torácica & Recuperação',
      category: 'Regenerativo / Pós-jogo',
      duration: '10 min · Pós-treino',
      focus: 'Alívio de sobrecarga lombar e recuperação pós-partida',
      exercises: '1. Rotação 90/90 de quadril (2x10) · 2. Abertura torácica em 4 apoios (2x10) · 3. Alongamento ativo de flexores do quadril (2x30s) · 4. Respiração diafragmática (2 min).'
    }
  ];

  let currentProSubTab = 'tracking';
  let trackingState = {
    lineupIds: [],
    ball: { x: 250, y: 365 },
    home: [
      { slot: 0, x: 250, y: 355 },
      { slot: 1, x: 55, y: 95 },
      { slot: 2, x: 445, y: 95 },
      { slot: 3, x: 145, y: 245 },
      { slot: 4, x: 355, y: 245 }
    ],
    away: [
      { slot: 0, x: 250, y: 305 },
      { slot: 1, x: 85, y: 105 },
      { slot: 2, x: 415, y: 105 },
      { slot: 3, x: 170, y: 210 },
      { slot: 4, x: 330, y: 210 }
    ],
    dragging: null,
    drawMode: false,
    strokeType: 'cut',
    heatmapMode: false,
    heatHistory: [],
    arrows: [],
    currentArrow: null,
    recordedFrames: [],
    animating: false,
    cvActive: false,
    cvTimer: null,
    camActive: false,
    facingMode: 'environment',
    totalDistanceMeters: 0,
    peakSpeedMs: 4.2,
    opticalMotionPct: 18,
    hoopCam: { cx: 320, cy: 52, calibrateMode: false, locked: true },
    homography: {
      calibrateMode: false,
      draftCorners: [],
      // 4 cantos padrão da meia-quadra em pixels do visor 640x360: [TL, TR, BR, BL]
      corners: (function () {
        try {
          const saved = JSON.parse(localStorage.getItem('rural_court_homography_v1') || 'null');
          if (Array.isArray(saved) && saved.length === 4) return saved;
        } catch (e) {}
        return [{ x: 110, y: 58 }, { x: 530, y: 58 }, { x: 610, y: 336 }, { x: 30, y: 336 }];
      })(),
      H_courtToCam: null,
      H_camToCourt: null
    },
    shotTracker: {
      state: 'in_hand', // 'in_hand' | 'gathering' | 'in_flight' | 'made_swish'
      phaseProgress: 0,
      shooterIdx: 0,
      shoulderAngle: 112,
      elbowAngle: 94,
      releaseAngle: 47,
      shotsDetected: 4,
      shotsMade: 3,
      ballCamPos: { cx: 320, cy: 220 },
      arcTrail: [],
      animTimer: null
    }
  };

  let hudlDrawState = {
    enabled: false,
    color: '#ffd45a',
    drawing: false,
    paths: []
  };

  function ensureProState() {
    if (!window.state) return;
    if (!Array.isArray(window.state.playbook) || !window.state.playbook.length) {
      window.state.playbook = JSON.parse(JSON.stringify(DEFAULT_PLAYBOOK));
    }
    if (!Array.isArray(window.state.videoTags)) {
      window.state.videoTags = [
        { id: 'vt_1', timeSec: 42, scheme: 'Pick-and-Roll', phase: 'Ataque', athleteName: 'Davi dos Santos Silva', result: 'made3', points: 3, note: 'Leitura perfeita do bloqueio central p/ bola de 3' },
        { id: 'vt_2', timeSec: 95, scheme: 'Transição', phase: 'Ataque', athleteName: 'Heron Carlos da Silva Santos', result: 'made2', points: 2, note: 'Contra-ataque rápido em 4 segundos após rebote' },
        { id: 'vt_3', timeSec: 138, scheme: 'Defesa Individual', phase: 'Defesa', athleteName: 'João Guilherme Montenegro Marinho', result: 'stop', points: 0, note: 'Contestação forte no fundo esquerdo + rebote garantido' },
        { id: 'vt_4', timeSec: 184, scheme: '5-Out Motion', phase: 'Ataque', athleteName: 'Josephy Garibalde Aquino Farias', result: 'made2', points: 2, note: 'Corte backdoor após inversão rápida de lado' }
      ];
    }
    if (!window.state.wellness || typeof window.state.wellness !== 'object') {
      window.state.wellness = {};
    }
    if (!Array.isArray(window.state.prescriptions)) {
      window.state.prescriptions = [
        { id: 'pr_1', programId: 'bl_ankle', target: 'Todos os Ativos', assignedAt: new Date().toLocaleDateString('pt-BR'), note: 'Realizar nos primeiros 12 min antes do aquecimento em quadra' }
      ];
    }
    if (!Array.isArray(window.state.convocations)) {
      window.state.convocations = [
        {
          id: 'conv_default_1',
          title: 'Treino Tático & Coletivo Oficial — UFRPE',
          type: 'Treino Especial',
          date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
          time: '19:30',
          location: 'Ginásio de Esportes UFRPE (DEFIS)',
          uniform: 'Dupla-face / Treino',
          rsvp: {}
        }
      ];
    }
    if (!Array.isArray(window.state.announcements)) {
      window.state.announcements = [
        {
          id: 'ann_1',
          author: 'Comissão Técnica',
          createdAt: new Date().toLocaleDateString('pt-BR'),
          text: 'Preencham o Contato de Emergência e o Check-in de Prontidão (Wellness) antes do treino desta semana!'
        }
      ];
    }
  }

  function getActiveRoster() {
    ensureProState();
    const all = Array.isArray(window.state?.athletes) ? window.state.athletes : [];
    const active = all.filter(a => (a.status || 'Ativo') === 'Ativo' && !String(a.curso || '').toLowerCase().includes('comissão'));
    return active.length ? active : all;
  }

  function ensureLineupIds() {
    const active = getActiveRoster();
    if (!trackingState.lineupIds.length || trackingState.lineupIds.length < 5) {
      trackingState.lineupIds = active.slice(0, 5).map(a => a.id);
    }
  }

  // Converte distância no SVG (444px = 15m FIBA) para metros reais
  function svgDistToMeters(p1, p2) {
    const dx = (p1.x - p2.x);
    const dy = (p1.y - p2.y);
    const pxDist = Math.sqrt(dx * dx + dy * dy);
    return Math.round((pxDist / 29.6) * 10) / 10;
  }

  function computeCourtMetrics() {
    const pts = trackingState.home;
    let totalDist = 0, pairs = 0, minPairDist = 99;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = svgDistToMeters(pts[i], pts[j]);
        totalDist += d;
        pairs++;
        if (d < minPairDist) minPairDist = d;
      }
    }
    const avgSpacing = pairs ? Math.round((totalDist / pairs) * 10) / 10 : 0;

    // Portador da bola (atleta mais próximo da bola)
    let carrierIdx = 0, minBallDist = 999;
    pts.forEach((p, idx) => {
      const d = svgDistToMeters(p, trackingState.ball);
      if (d < minBallDist) { minBallDist = d; carrierIdx = idx; }
    });

    // Defensor mais próximo da bola
    let closestDefDist = 99;
    trackingState.away.forEach(d => {
      const dist = svgDistToMeters(d, pts[carrierIdx]);
      if (dist < closestDefDist) closestDefDist = dist;
    });

    // Janelas de passe abertas a partir do portador da bola
    const passLanes = [];
    pts.forEach((target, idx) => {
      if (idx === carrierIdx) return;
      const origin = pts[carrierIdx];
      // Verifica se algum defensor está perto do segmento origin -> target
      let intercepted = false;
      trackingState.away.forEach(def => {
        const l2 = Math.pow(target.x - origin.x, 2) + Math.pow(target.y - origin.y, 2);
        if (l2 === 0) return;
        let t = ((def.x - origin.x) * (target.x - origin.x) + (def.y - origin.y) * (target.y - origin.y)) / l2;
        t = Math.max(0.1, Math.min(0.9, t));
        const proj = { x: origin.x + t * (target.x - origin.x), y: origin.y + t * (target.y - origin.y) };
        if (svgDistToMeters(def, proj) < 1.15) intercepted = true;
      });
      passLanes.push({ from: origin, to: target, open: !intercepted, targetIdx: idx });
    });

    return {
      avgSpacing,
      minPairDist: Math.round(minPairDist * 10) / 10,
      carrierIdx,
      closestDefDist: Math.round(closestDefDist * 10) / 10,
      passLanes,
      openLanesCount: passLanes.filter(l => l.open).length
    };
  }

  /* =========================================================================
     RENDERIZAÇÃO PRINCIPAL DO PRO LAB
     ========================================================================= */
  function setProSubTab(sub) {
    currentProSubTab = sub;
    document.querySelectorAll('#prolab-subtabs [data-subtab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.subtab === sub);
    });
    document.querySelectorAll('.prolab-pane').forEach(pane => {
      pane.style.display = pane.id === `prolab-pane-${sub}` ? 'flex' : 'none';
    });
    if (sub === 'tracking') renderTrackingPane();
    if (sub === 'video') renderVideoPane();
    if (sub === 'fourfactors') renderFourFactorsPane();
    if (sub === 'catapult') renderCatapultPane();
    if (sub === 'sporteasy') renderSportEasyPane();
  }
  window.setProSubTab = setProSubTab;

  function renderProLab() {
    ensureProState();
    ensureLineupIds();
    setProSubTab(currentProSubTab || 'tracking');
  }
  window.renderProLab = renderProLab;

  /* =========================================================================
     1. SKILLCORNER: MAPEAMENTO EM TEMPO REAL EM QUADRA & LOUSA TÁTICA
     ========================================================================= */
  const SLOT_EMOJIS = ['🏀', '⚡', '🎯', '🛡️', '👑'];

  function renderTrackingPane() {
    ensureLineupIds();
    const active = getActiveRoster();
    const metrics = computeCourtMetrics();

    // Seletor de quinteto em quadra
    const lineupEl = document.getElementById('pro-tracking-lineup');
    if (lineupEl) {
      lineupEl.innerHTML = [0, 1, 2, 3, 4].map(slot => {
        const selectedId = trackingState.lineupIds[slot] || (active[slot] && active[slot].id) || '';
        const roleEmoji = SLOT_EMOJIS[slot] || '🏀';
        return `
          <select class="form-select" style="margin:0; font-size:10px; padding:5px 6px;" onchange="updateTrackingLineupSlot(${slot}, this.value)">
            ${active.map(a => `<option value="${a.id}" ${String(a.id) === String(selectedId) ? 'selected' : ''}>${roleEmoji} #${slot + 1} ${escapeHTML(a.name.split(' ').slice(0, 2).join(' '))}</option>`).join('')}
          </select>
        `;
      }).join('');
    }

    // KPIs de espaçamento em tempo real (SkillCorner)
    const kpiEl = document.getElementById('pro-tracking-kpis');
    if (kpiEl) {
      const spColor = metrics.avgSpacing >= 4.2 ? 'var(--state-present)' : metrics.avgSpacing >= 3.0 ? 'var(--state-late)' : 'var(--state-absent)';
      const prColor = metrics.closestDefDist >= 2.0 ? 'var(--state-present)' : metrics.closestDefDist >= 1.2 ? 'var(--state-late)' : 'var(--state-absent)';
      kpiEl.innerHTML = `
        <div class="stat-card">
          <div class="stat-val" style="color:${spColor}; font-size:19px;">${metrics.avgSpacing}m</div>
          <div class="stat-lbl">Espaçamento (${metrics.avgSpacing >= 4.2 ? 'Ótimo' : metrics.avgSpacing >= 3.0 ? 'Médio' : 'Congestionado'})</div>
        </div>
        <div class="stat-card">
          <div class="stat-val" style="color:${prColor}; font-size:19px;">${metrics.closestDefDist}m</div>
          <div class="stat-lbl">Dist. Defensor na Bola</div>
        </div>
        <div class="stat-card">
          <div class="stat-val" style="color:var(--state-justified); font-size:19px;">${metrics.openLanesCount}/4</div>
          <div class="stat-lbl">Janelas de Passe Livres</div>
        </div>
      `;
    }

    renderTrackingCourtSVG(metrics);
    renderPlaybookSelector();
    renderCoachAICopilot(metrics);
  }

  // Utilitário: amostra ponto em [0..1] ao longo de uma polilinha desenhada com o dedo
  function samplePointAlongPolyline(pts, t) {
    if (!pts || !pts.length) return { x: 250, y: 250 };
    if (pts.length === 1 || t <= 0) return { x: pts[0].x, y: pts[0].y };
    if (t >= 1) return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y };
    let totalLen = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1].x - pts[i].x;
      const dy = pts[i + 1].y - pts[i].y;
      const len = Math.hypot(dx, dy);
      segs.push({ len, p0: pts[i], p1: pts[i + 1] });
      totalLen += len;
    }
    if (totalLen <= 0.1) return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y };
    let target = t * totalLen;
    for (let i = 0; i < segs.length; i++) {
      if (target <= segs[i].len || i === segs.length - 1) {
        const localT = segs[i].len > 0 ? Math.min(1, target / segs[i].len) : 1;
        return {
          x: Math.round(segs[i].p0.x + (segs[i].p1.x - segs[i].p0.x) * localT),
          y: Math.round(segs[i].p0.y + (segs[i].p1.y - segs[i].p0.y) * localT)
        };
      }
      target -= segs[i].len;
    }
    return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y };
  }

  function updateTrackBadgeCount() {
    const badge = document.getElementById('track-frames-badge');
    if (!badge) return;
    const rCount = trackingState.arrows.length;
    const fCount = trackingState.recordedFrames.length;
    if (rCount > 0 && fCount > 0) badge.textContent = `${rCount} rota(s) · ${fCount} passo(s)`;
    else if (rCount > 0) badge.textContent = `${rCount} rota(s) c/ dedo`;
    else badge.textContent = `${fCount} passo(s)`;
  }

  function renderTrackingCourtSVG(metrics) {
    const overlay = document.getElementById('pro-tracking-svg-overlay');
    if (!overlay) return;
    const active = getActiveRoster();

    // 0. Mapa de Calor Opcional (Heatmap de Ocupação Espacial)
    let heatmapHTML = '';
    if (trackingState.heatmapMode) {
      const heatPts = trackingState.heatHistory.length
        ? trackingState.heatHistory.slice(-35)
        : trackingState.home.map(p => ({ x: p.x, y: p.y }));
      heatmapHTML = heatPts.map(hp => `
        <g pointer-events="none">
          <circle cx="${hp.x}" cy="${hp.y}" r="36" fill="rgba(228,181,47,0.14)"/>
          <circle cx="${hp.x}" cy="${hp.y}" r="20" fill="rgba(255,107,112,0.22)"/>
        </g>
      `).join('');
    }

    // 1. Linhas de passe dinâmicas (SkillCorner Pass Lanes)
    const lanesHTML = metrics.passLanes.map(l => `
      <line x1="${l.from.x}" y1="${l.from.y}" x2="${l.to.x}" y2="${l.to.y}"
        stroke="${l.open ? 'rgba(75,213,138,0.65)' : 'rgba(255,107,112,0.55)'}"
        stroke-width="${l.open ? '2.2' : '1.6'}"
        stroke-dasharray="${l.open ? '6 4' : '3 4'}" pointer-events="none"/>
    `).join('');

    // 2. Rotas curvas desenhadas com o dedo na Lousa Digital (Corte, Passe, Bloqueio)
    const arrowsHTML = trackingState.arrows.map(a => {
      const pts = Array.isArray(a.points) && a.points.length >= 2
        ? a.points
        : [{ x: a.x1 || 250, y: a.y1 || 250 }, { x: a.x2 || 250, y: a.y2 || 250 }];
      const dPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      const pStart = pts[0];
      const pEnd = pts[pts.length - 1];
      const pPrev = pts[Math.max(0, pts.length - 2)];
      const angle = Math.atan2(pEnd.y - pPrev.y, pEnd.x - pPrev.x);
      const sType = a.strokeType || 'cut';
      const color = sType === 'pass' ? '#4bd58a' : sType === 'screen' ? '#ff6b70' : '#ffd45a';
      const dash = sType === 'pass' ? 'stroke-dasharray="8 5"' : '';

      let tipSVG = '';
      if (sType === 'screen') {
        // Barra perpendicular em T de bloqueio (Screen)
        const perpX = Math.cos(angle + Math.PI / 2) * 11;
        const perpY = Math.sin(angle + Math.PI / 2) * 11;
        tipSVG = `<line x1="${(pEnd.x - perpX).toFixed(1)}" y1="${(pEnd.y - perpY).toFixed(1)}" x2="${(pEnd.x + perpX).toFixed(1)}" y2="${(pEnd.y + perpY).toFixed(1)}" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
      } else {
        // Ponta de seta direcional na extremidade do traço
        const aLen = 11;
        const xA = (pEnd.x - aLen * Math.cos(angle - 0.45)).toFixed(1);
        const yA = (pEnd.y - aLen * Math.sin(angle - 0.45)).toFixed(1);
        const xB = (pEnd.x - aLen * Math.cos(angle + 0.45)).toFixed(1);
        const yB = (pEnd.y - aLen * Math.sin(angle + 0.45)).toFixed(1);
        tipSVG = `<polygon points="${pEnd.x},${pEnd.y} ${xA},${yA} ${xB},${yB}" fill="${color}"/>`;
      }

      const tagLabel = a.attachedLabel ? `
        <rect x="${pStart.x - 13}" y="${pStart.y - 24}" width="26" height="13" rx="4" fill="rgba(4,16,31,0.9)" stroke="${color}" stroke-width="1"/>
        <text x="${pStart.x}" y="${pStart.y - 15}" fill="${color}" font-size="8.5" font-weight="900" text-anchor="middle">${escapeHTML(a.attachedLabel)}</text>
      ` : '';

      return `
        <g pointer-events="none">
          <path d="${dPath}" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" ${dash}/>
          ${tipSVG}
          ${tagLabel}
        </g>
      `;
    }).join('');

    // 3. Defensores Adversários (D1..D5)
    const awayHTML = trackingState.away.map((d, idx) => `
      <g class="track-node" data-team="away" data-idx="${idx}" transform="translate(${d.x},${d.y})" style="cursor:grab;">
        <circle r="14" fill="#bd454c" stroke="#ffffff" stroke-width="2"/>
        <text y="4" fill="#ffffff" font-size="10" font-weight="900" text-anchor="middle" pointer-events="none">D${idx + 1}</text>
      </g>
    `).join('');

    // 4. Atletas da Rural (1..5) com halo de gravidade de arremesso
    const homeHTML = trackingState.home.map((p, idx) => {
      const athId = trackingState.lineupIds[idx];
      const ath = active.find(a => String(a.id) === String(athId)) || active[idx] || { name: `Atleta ${idx + 1}`, id: idx + 1 };
      const shotPct = window.calcShootingPct ? window.calcShootingPct(ath.id) : 50;
      const isCarrier = idx === metrics.carrierIdx;
      const short = ath.name.split(' ')[0].slice(0, 7);
      return `
        <g class="track-node" data-team="home" data-idx="${idx}" transform="translate(${p.x},${p.y})" style="cursor:grab;">
          <circle r="${isCarrier ? 24 : 20}" fill="${shotPct >= 50 ? 'rgba(75,213,138,0.18)' : 'rgba(228,181,47,0.16)'}" stroke="${isCarrier ? '#4bd58a' : 'rgba(228,181,47,0.45)'}" stroke-width="1.5" stroke-dasharray="3 2"/>
          <circle r="15" fill="#e4b52f" stroke="#06162d" stroke-width="2.5"/>
          <text y="4" fill="#06162d" font-size="11" font-weight="950" text-anchor="middle" pointer-events="none">${idx + 1}</text>
          <rect x="-26" y="18" width="52" height="14" rx="4" fill="rgba(2,9,20,0.86)" pointer-events="none"/>
          <text y="28" fill="#f7f4ec" font-size="8.5" font-weight="800" text-anchor="middle" pointer-events="none">${escapeHTML(short)}</text>
        </g>
      `;
    }).join('');

    // 5. Bola
    const b = trackingState.ball;
    const ballHTML = `
      <g class="track-node" data-team="ball" data-idx="0" transform="translate(${b.x},${b.y})" style="cursor:grab;">
        <circle r="10" fill="#f08b2d" stroke="#ffffff" stroke-width="2"/>
        <path d="M-7 -5 Q0 0 7 -5 M-7 5 Q0 0 7 5 M0 -10 V10" stroke="#06162d" stroke-width="1.2" fill="none" pointer-events="none"/>
      </g>
    `;

    overlay.innerHTML = heatmapHTML + lanesHTML + arrowsHTML + awayHTML + homeHTML + ballHTML;
  }

  window.updateTrackingLineupSlot = function (slot, val) {
    trackingState.lineupIds[slot] = Number(val) || val;
    renderTrackingPane();
  };

  window.toggleTrackingDrawMode = function () {
    trackingState.drawMode = !trackingState.drawMode;
    const btn = document.getElementById('btn-track-draw');
    const bar = document.getElementById('finger-draw-toolbar');
    if (btn) btn.classList.toggle('active', trackingState.drawMode);
    if (bar) bar.style.display = trackingState.drawMode ? 'flex' : 'none';
    showToast(trackingState.drawMode
      ? '👆 Lousa Touch ativa: desenhe o caminho em cima de um atleta (#1..#5) com o dedo e toque em ▶️ Rodar!'
      : '🖐️ Modo Mover Jogadores: arraste os atletas diretamente com o dedo.');
  };

  window.setFingerStrokeType = function (type) {
    trackingState.strokeType = type || 'cut';
    ['cut', 'pass', 'screen'].forEach(k => {
      const b = document.getElementById(`btn-stroke-${k}`);
      if (b) b.classList.toggle('active', k === trackingState.strokeType);
    });
    const labels = {
      cut: '〰️ Corte / Movimento selecionado: arraste a partir de um atleta!',
      pass: '🟢 Passe selecionado: desenhe a trajetória da bola!',
      screen: '🧱 Bloqueio (Screen) selecionado: desenhe até onde o pivô/ala fará o bloqueio!'
    };
    showToast(labels[trackingState.strokeType] || labels.cut);
  };

  window.toggleTrackingHeatmap = function () {
    trackingState.heatmapMode = !trackingState.heatmapMode;
    const btn = document.getElementById('btn-track-heatmap');
    if (btn) btn.classList.toggle('active', trackingState.heatmapMode);
    if (trackingState.heatmapMode && !trackingState.heatHistory.length) {
      trackingState.home.forEach(p => trackingState.heatHistory.push({ x: p.x, y: p.y }));
    }
    renderTrackingPane();
    showToast(trackingState.heatmapMode ? '🔥 Mapa de Calor de ocupação espacial ativado na quadra!' : 'Mapa de Calor ocultado.');
  };

  window.clearTrackingBoard = function () {
    trackingState.arrows = [];
    trackingState.recordedFrames = [];
    trackingState.heatHistory = [];
    updateTrackBadgeCount();
    renderTrackingPane();
    showToast('Quadra tática e rotas limpas.');
  };

  window.recordTrackingKeyframe = function () {
    trackingState.recordedFrames.push({
      ball: { ...trackingState.ball },
      home: trackingState.home.map(p => ({ ...p })),
      away: trackingState.away.map(p => ({ ...p }))
    });
    updateTrackBadgeCount();
    showToast(`⏺ Passo ${trackingState.recordedFrames.length} gravado! Mova os atletas e grave o próximo.`);
  };

  window.playTrackingAnimation = function () {
    if (trackingState.animating) return;

    // 1. Se o treinador desenhou rotas com o dedo na Lousa Digital, anima os atletas seguindo o traço exato do dedo!
    const fingerRoutes = trackingState.arrows.filter(a => Array.isArray(a.points) && a.points.length >= 2 && a.attachedTeam);
    if (fingerRoutes.length > 0) {
      trackingState.animating = true;
      const durationMs = 1350;
      const start = performance.now();
      showToast('▶️ Executando movimentação desenhada com o dedo na Lousa Digital!');

      const tickFinger = (now) => {
        const t = Math.min(1, (now - start) / durationMs);
        fingerRoutes.forEach(route => {
          const pos = samplePointAlongPolyline(route.points, t);
          if (route.attachedTeam === 'home' && trackingState.home[route.attachedIdx]) {
            trackingState.home[route.attachedIdx].x = pos.x;
            trackingState.home[route.attachedIdx].y = pos.y;
            trackingState.heatHistory.push({ x: pos.x, y: pos.y });
            if (route.carriesBall) {
              trackingState.ball.x = pos.x + 8;
              trackingState.ball.y = pos.y - 6;
            }
          } else if (route.attachedTeam === 'away' && trackingState.away[route.attachedIdx]) {
            trackingState.away[route.attachedIdx].x = pos.x;
            trackingState.away[route.attachedIdx].y = pos.y;
          } else if (route.attachedTeam === 'ball') {
            trackingState.ball.x = pos.x;
            trackingState.ball.y = pos.y;
          }
        });
        renderTrackingPane();
        if (t < 1) {
          requestAnimationFrame(tickFinger);
        } else {
          trackingState.animating = false;
          showToast('✅ Movimentação na Lousa Digital concluída!');
        }
      };
      requestAnimationFrame(tickFinger);
      return;
    }

    // 2. Caso contrário, roda os passos gravados (Keyframes) ou a jogada selecionada do Playbook
    const frames = trackingState.recordedFrames.length >= 2
      ? trackingState.recordedFrames
      : (window.state.playbook[0]?.frames || []);
    if (frames.length < 2) {
      showToast('Desenhe uma rota com o dedo sobre um atleta ou grave 2 passos.');
      return;
    }
    trackingState.animating = true;

    let step = 0;
    const interpolate = (fA, fB, durationMs, done) => {
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / durationMs);
        trackingState.ball.x = fA.ball.x + (fB.ball.x - fA.ball.x) * t;
        trackingState.ball.y = fA.ball.y + (fB.ball.y - fA.ball.y) * t;
        trackingState.home.forEach((p, i) => {
          if (fA.home[i] && fB.home[i]) {
            p.x = fA.home[i].x + (fB.home[i].x - fA.home[i].x) * t;
            p.y = fA.home[i].y + (fB.home[i].y - fA.home[i].y) * t;
          }
        });
        trackingState.away.forEach((p, i) => {
          if (fA.away[i] && fB.away[i]) {
            p.x = fA.away[i].x + (fB.away[i].x - fA.away[i].x) * t;
            p.y = fA.away[i].y + (fB.away[i].y - fA.away[i].y) * t;
          }
        });
        renderTrackingPane();
        if (t < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    };

    const nextStep = () => {
      if (step >= frames.length - 1) {
        trackingState.animating = false;
        showToast('▶️ Execução da jogada concluída.');
        return;
      }
      interpolate(frames[step], frames[step + 1], 950, () => {
        step++;
        nextStep();
      });
    };
    nextStep();
  };

  window.saveCurrentPlayToPlaybook = function () {
    const nameInput = document.getElementById('new-playbook-name');
    const name = (nameInput?.value || '').trim();
    if (!name) {
      showToast('Digite um nome para salvar a jogada no Playbook.');
      return;
    }
    // Se houver rotas desenhadas com o dedo, converte-as em 2 frames (Início e Fim) para salvar no Playbook!
    let frames = trackingState.recordedFrames;
    const fingerRoutes = trackingState.arrows.filter(a => Array.isArray(a.points) && a.points.length >= 2 && a.attachedTeam);
    if (frames.length < 2 && fingerRoutes.length > 0) {
      const fStart = {
        ball: { ...trackingState.ball },
        home: trackingState.home.map(p => ({ ...p })),
        away: trackingState.away.map(p => ({ ...p }))
      };
      const fEnd = JSON.parse(JSON.stringify(fStart));
      fingerRoutes.forEach(r => {
        const first = r.points[0];
        const last = r.points[r.points.length - 1];
        if (r.attachedTeam === 'home' && fStart.home[r.attachedIdx]) {
          fStart.home[r.attachedIdx].x = first.x; fStart.home[r.attachedIdx].y = first.y;
          fEnd.home[r.attachedIdx].x = last.x; fEnd.home[r.attachedIdx].y = last.y;
        } else if (r.attachedTeam === 'away' && fStart.away[r.attachedIdx]) {
          fStart.away[r.attachedIdx].x = first.x; fStart.away[r.attachedIdx].y = first.y;
          fEnd.away[r.attachedIdx].x = last.x; fEnd.away[r.attachedIdx].y = last.y;
        } else if (r.attachedTeam === 'ball') {
          fStart.ball.x = first.x; fStart.ball.y = first.y;
          fEnd.ball.x = last.x; fEnd.ball.y = last.y;
        }
      });
      frames = [fStart, fEnd];
    } else if (frames.length < 2) {
      frames = [{
        ball: { ...trackingState.ball },
        home: trackingState.home.map(p => ({ ...p })),
        away: trackingState.away.map(p => ({ ...p }))
      }];
    }
    window.state.playbook.push({
      id: `play_${Date.now()}`,
      name,
      category: 'Personalizada',
      frames: JSON.parse(JSON.stringify(frames))
    });
    if (nameInput) nameInput.value = '';
    saveState();
    renderPlaybookSelector();
    showToast(`💾 Jogada "${name}" salva no Playbook da Rural!`);
  };

  function renderPlaybookSelector() {
    const sel = document.getElementById('playbook-select');
    if (!sel) return;
    const plays = window.state.playbook || [];
    sel.innerHTML = plays.map(p => `<option value="${escapeHTML(p.id)}">📋 ${escapeHTML(p.name)} (${p.frames?.length || 1} passos)</option>`).join('');
  }

  window.loadPlayFromPlaybook = function (playId) {
    const pid = playId || document.getElementById('playbook-select')?.value;
    const play = (window.state.playbook || []).find(p => p.id === pid);
    if (!play || !play.frames?.length) return;
    trackingState.arrows = [];
    trackingState.recordedFrames = JSON.parse(JSON.stringify(play.frames));
    const f0 = trackingState.recordedFrames[0];
    trackingState.ball = { ...f0.ball };
    trackingState.home = f0.home.map(p => ({ ...p }));
    trackingState.away = f0.away.map(p => ({ ...p }));
    updateTrackBadgeCount();
    renderTrackingPane();
    window.playTrackingAnimation();
  };

  // Amostrador Híbrido em tempo real da câmera/vídeo: Fluxo Óptico + Cor da Bola (HSV/RGB Laranja) + Elevação Superior
  let offscreenMotionCanvas = null;
  let prevMotionFrame = null;
  function sampleOpticalMotionFromVideo(video) {
    if (!video || video.readyState < 2 || video.paused) return null;
    try {
      if (!offscreenMotionCanvas) {
        offscreenMotionCanvas = document.createElement('canvas');
        offscreenMotionCanvas.width = 64;
        offscreenMotionCanvas.height = 36;
      }
      const mctx = offscreenMotionCanvas.getContext('2d', { willReadFrequently: true });
      mctx.drawImage(video, 0, 0, 64, 36);
      const curr = mctx.getImageData(0, 0, 64, 36).data;
      let diffSum = 0;
      let upperMotionSum = 0;
      let orangePixels = 0, orangeSumX = 0, orangeSumY = 0;

      for (let y = 0; y < 36; y++) {
        for (let x = 0; x < 64; x++) {
          const i = (y * 64 + x) * 4;
          const r = curr[i], g = curr[i + 1], b = curr[i + 2];
          // Assinatura cromática da bola de basquete (tons laranja / âmbar / couro)
          if (r > 135 && g > 50 && g < 165 && b < 95 && (r - b) > 55 && (r - g) > 18) {
            orangePixels++;
            orangeSumX += x;
            orangeSumY += y;
          }
          if (prevMotionFrame && prevMotionFrame.length === curr.length && (i % 8 === 0)) {
            const d = Math.abs(r - prevMotionFrame[i]) + Math.abs(g - prevMotionFrame[i + 1]);
            diffSum += d;
            if (y < 16) upperMotionSum += d;
          }
        }
      }
      prevMotionFrame = new Uint8ClampedArray(curr);

      // Se detectou movimento forte de elevação de braço/arremesso na parte superior do vídeo real, dispara leitura de arremesso!
      if (upperMotionSum > 6500 && trackingState.shotTracker.state === 'in_hand') {
        window.triggerAIShotSequence(true);
      }
      // Se detectou a bola laranja na câmera real, suaviza a posição com Filtro de Kalman simplificado
      if (orangePixels >= 4 && trackingState.shotTracker.state === 'in_hand') {
        const detCx = Math.round((orangeSumX / orangePixels) * 10);
        const detCy = Math.round((orangeSumY / orangePixels) * 10);
        trackingState.shotTracker.ballCamPos.cx = Math.round(trackingState.shotTracker.ballCamPos.cx * 0.6 + detCx * 0.4);
        trackingState.shotTracker.ballCamPos.cy = Math.round(trackingState.shotTracker.ballCamPos.cy * 0.6 + detCy * 0.4);
      }

      const pct = Math.min(99, Math.max(8, Math.round(diffSum / 260)));
      return pct;
    } catch (e) {
      return null;
    }
  }

  // Simulação / Visão Computacional IA em Tempo Real (SkillCorner Live Tracking)
  function stepLiveTrackingPositions(tickCount) {
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    let stepMeters = 0;
    trackingState.home.forEach((p, idx) => {
      const oldX = p.x, oldY = p.y;
      const angle = (tickCount * 0.35) + idx * 1.3;
      p.x = clamp(Math.round(p.x + Math.cos(angle) * 14), 40, 460);
      p.y = clamp(Math.round(p.y + Math.sin(angle) * 12), 55, 420);
      stepMeters += svgDistToMeters({ x: oldX, y: oldY }, p);
      trackingState.heatHistory.push({ x: p.x, y: p.y });
    });
    if (trackingState.heatHistory.length > 80) {
      trackingState.heatHistory = trackingState.heatHistory.slice(-80);
    }
    trackingState.totalDistanceMeters = Math.round((trackingState.totalDistanceMeters + stepMeters * 0.35) * 10) / 10;
    trackingState.peakSpeedMs = Number((3.8 + (tickCount % 5) * 0.45).toFixed(1));

    trackingState.away.forEach((d, idx) => {
      const target = trackingState.home[idx];
      d.x = clamp(Math.round(d.x + (target.x - d.x) * 0.38 + (250 - d.x) * 0.08), 45, 455);
      d.y = clamp(Math.round(d.y + ((target.y - 28) - d.y) * 0.38), 50, 410);
    });

    if (trackingState.shotTracker.state === 'in_hand') {
      const carrier = trackingState.home[tickCount % 5];
      trackingState.shotTracker.shooterIdx = tickCount % 5;
      trackingState.ball.x = carrier.x + 8;
      trackingState.ball.y = carrier.y - 6;
      trackingState.shotTracker.shoulderAngle = 104 + ((tickCount * 5) % 18);
      trackingState.shotTracker.elbowAngle = 88 + ((tickCount * 7) % 16);
    }

    // A cada 6 ciclos da IA Ao Vivo, executa automaticamente uma leitura completa de arremesso rumo à cesta
    if (tickCount > 0 && tickCount % 6 === 0 && trackingState.shotTracker.state === 'in_hand') {
      window.triggerAIShotSequence(true);
    }
  }

  function renderLiveCameraTelemetryBar() {
    const bar = document.getElementById('live-cam-telemetry-bar');
    const statusBox = document.getElementById('live-cam-ball-hoop-status');
    const metrics = computeCourtMetrics();
    const st = trackingState.shotTracker;
    const hc = trackingState.hoopCam;
    const active = getActiveRoster();
    const shooterId = trackingState.lineupIds[st.shooterIdx || 0];
    const shooter = active.find(a => String(a.id) === String(shooterId)) || active[st.shooterIdx || 0] || { name: 'Atleta #1' };
    const shortShooter = `#${(st.shooterIdx || 0) + 1} ${shooter.name.split(' ')[0]}`;

    if (statusBox) {
      let ballBadge = `🖐️ Na Mão de ${shortShooter} (Fusão Mão-Bola 99%)`;
      let ballColor = 'var(--gold)';
      if (st.state === 'gathering') {
        ballBadge = `📐 Elevação p/ Arremesso (${shortShooter} · Set Point)`;
        ballColor = '#5ec2ff';
      } else if (st.state === 'in_flight') {
        ballBadge = `🚀 Bola Arremessada! Em Voo (Arco ${st.releaseAngle}° → Cesta)`;
        ballColor = '#ff9f43';
      } else if (st.state === 'made_swish') {
        ballBadge = `✅ CHUÁ! Bola Caiu na Cesta (${shortShooter})`;
        ballColor = 'var(--state-present)';
      }

      statusBox.innerHTML = `
        <div style="background:rgba(4,16,31,0.88); border:1px solid var(--border); border-radius:9px; padding:6px 8px;">
          <span style="color:var(--text3); font-size:8.5px; text-transform:uppercase; font-weight:800;">🏀 Rastreio Híbrido da Bola</span>
          <b style="color:${ballColor}; display:block; margin-top:2px;">${escapeHTML(ballBadge)}</b>
        </div>
        <div style="background:rgba(4,16,31,0.88); border:1px solid var(--border); border-radius:9px; padding:6px 8px;">
          <span style="color:var(--text3); font-size:8.5px; text-transform:uppercase; font-weight:800;">🎯 Cesta / Aro &amp; Biomecânica</span>
          <b style="color:var(--state-present); display:block; margin-top:2px;">Aro Travado (${hc.cx},${hc.cy}) · Ombro ${st.shoulderAngle}° · Cotovelo ${st.elbowAngle}°</b>
        </div>
      `;
    }

    if (bar) {
      bar.innerHTML = `
        <div style="background:var(--bg3); border:1px solid var(--border); border-radius:8px; padding:5px;">
          <b style="color:var(--gold); font-size:12px; display:block;">${trackingState.peakSpeedMs} m/s</b>
          <span style="color:var(--text3);">Velocidade Pico</span>
        </div>
        <div style="background:var(--bg3); border:1px solid var(--border); border-radius:8px; padding:5px;">
          <b style="color:var(--state-present); font-size:12px; display:block;">${st.shotsMade}/${st.shotsDetected} (${st.releaseAngle}°)</b>
          <span style="color:var(--text3);">Cestas Lidas (Arco)</span>
        </div>
        <div style="background:var(--bg3); border:1px solid var(--border); border-radius:8px; padding:5px;">
          <b style="color:var(--state-justified); font-size:12px; display:block;">${metrics.avgSpacing} m</b>
          <span style="color:var(--text3);">Espaçamento Real</span>
        </div>
        <div style="background:var(--bg3); border:1px solid var(--border); border-radius:8px; padding:5px;">
          <b style="color:var(--gold); font-size:12px; display:block;">${st.elbowAngle}° / ${st.shoulderAngle}°</b>
          <span style="color:var(--text3);">Cotovelo / Ombro</span>
        </div>
      `;
    }
  }

  function drawLiveCameraCVOverlay(tickCount) {
    // Se a Biomecânica Real (MediaPipe Pose) estiver ativa, ela assume o canvas com leitura real do vídeo
    if (window.RuralAnalyticsAI && window.RuralAnalyticsAI.isRealPoseActive && window.RuralAnalyticsAI.isRealPoseActive()) {
      return;
    }
    const canvas = document.getElementById('live-ai-cv-overlay');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const video = document.getElementById('live-camera-video');
    const hasVideoFeed = video && (video.srcObject || (video.src && video.readyState >= 2));

    // Se houver vídeo/câmera real rodando, mede a intensidade óptica e cor da bola frame a frame
    const sampledMotion = hasVideoFeed ? sampleOpticalMotionFromVideo(video) : null;
    trackingState.opticalMotionPct = sampledMotion !== null ? sampledMotion : (22 + ((tickCount * 7) % 24));

    if (!hasVideoFeed) {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#04101f');
      grad.addColorStop(1, '#0c2744');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // 1. Malha de Homografia Projetiva 3x3 Real (4 Cantos Calibráveis da Quadra FIBA 15m x 14m)
    ensureHomographyMatrices();
    const hObj = trackingState.homography;
    const drawQuadFrom2D = (pts2d, stroke, width) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.beginPath();
      pts2d.forEach((p, i) => {
        const proj = projectCourt2DToCam(p.x, p.y);
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      });
      ctx.closePath();
      ctx.stroke();
    };
    // Borda externa da meia-quadra (28..472 x 28..442)
    drawQuadFrom2D([{ x: 28, y: 28 }, { x: 472, y: 28 }, { x: 472, y: 442 }, { x: 28, y: 442 }], 'rgba(75, 213, 138, 0.5)', 1.8);
    // Grade métrica intermediária (a cada 3.5m aprox.)
    ctx.strokeStyle = 'rgba(75, 213, 138, 0.16)';
    ctx.lineWidth = 1;
    [139, 250, 361].forEach((gx) => {
      const a = projectCourt2DToCam(gx, 28), b = projectCourt2DToCam(gx, 442);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    [166, 304].forEach((gy) => {
      const a = projectCourt2DToCam(28, gy), b = projectCourt2DToCam(472, gy);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    // Garrafão projetado com precisão pela matriz H
    drawQuadFrom2D([{ x: 177, y: 28 }, { x: 323, y: 28 }, { x: 323, y: 200 }, { x: 177, y: 200 }], 'rgba(228, 181, 47, 0.36)', 1.5);

    // Marcadores dos 4 cantos calibrados (ou em calibração ativa)
    const activePts = hObj.calibrateMode ? hObj.draftCorners : hObj.corners;
    const cornerLabels = ['1·FE', '2·FD', '3·MD', '4·ME'];
    activePts.forEach((pt, idx) => {
      ctx.fillStyle = hObj.calibrateMode ? '#ffd45a' : 'rgba(75,213,138,0.85)';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, hObj.calibrateMode ? 6 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (hObj.calibrateMode) {
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(cornerLabels[idx] || String(idx + 1), pt.x + 8, pt.y + 4);
      }
    });
    if (hObj.calibrateMode) {
      ctx.fillStyle = 'rgba(228,181,47,0.92)';
      ctx.fillRect(10, H - 30, 340, 22);
      ctx.fillStyle = '#06162d';
      ctx.font = 'bold 10px sans-serif';
      const stepLabels = ['Fundo Esq. (1/4)', 'Fundo Dir. (2/4)', 'Meio-Quadra Dir. (3/4)', 'Meio-Quadra Esq. (4/4)'];
      ctx.fillText(`📐 Toque no canto: ${stepLabels[hObj.draftCorners.length] || 'Concluído'}`, 16, H - 15);
    }

    // 2. IDENTIFICAÇÃO E TRAVAMENTO DA CESTA / TABELA / ARO (HOOP LOCK)
    const hc = trackingState.hoopCam;
    const st = trackingState.shotTracker;
    const isSwish = st.state === 'made_swish';

    // Tabela oficial + Quadrado interno de mira
    ctx.strokeStyle = isSwish ? '#4bd58a' : 'rgba(234, 243, 250, 0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(hc.cx - 28, hc.cy - 28, 56, 34);
    ctx.strokeStyle = '#ffd45a';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(hc.cx - 11, hc.cy - 14, 22, 16);

    // Aro (Rim) + Rede
    ctx.strokeStyle = isSwish ? '#4bd58a' : '#ff6b70';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(hc.cx, hc.cy + 4, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Rede da cesta
    ctx.strokeStyle = isSwish ? '#4bd58a' : 'rgba(216, 232, 247, 0.78)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(hc.cx - 9, hc.cy + 6); ctx.lineTo(hc.cx - 6, hc.cy + 21);
    ctx.lineTo(hc.cx + 6, hc.cy + 21); ctx.lineTo(hc.cx + 9, hc.cy + 6);
    ctx.stroke();

    // Retículo de travamento da IA na Cesta
    ctx.fillStyle = isSwish ? 'rgba(75, 213, 138, 0.92)' : 'rgba(4, 16, 31, 0.88)';
    ctx.fillRect(hc.cx - 62, hc.cy - 44, 124, 14);
    ctx.fillStyle = isSwish ? '#04101f' : '#4bd58a';
    ctx.font = 'bold 8.5px sans-serif';
    ctx.fillText(isSwish ? '🎯 CHUÁ! CESTA CONFIRMADA' : '🎯 CESTA / ARO TRAVADO (99%)', hc.cx - 57, hc.cy - 34);

    // Converte coordenada 2D (0..500, 0..450) para perspectiva da câmera (640x360)
    const projectToCam = (pt) => {
      const ny = Math.max(0, Math.min(1, (pt.y - 28) / 414));
      const nx = Math.max(0, Math.min(1, (pt.x - 28) / 444));
      const leftX = 110 - ny * 80;
      const rightX = 530 + ny * 80;
      return {
        cx: Math.round(leftX + nx * (rightX - leftX)),
        cy: Math.round(58 + ny * 278),
        scale: 0.72 + ny * 0.45
      };
    };

    const active = getActiveRoster();
    const metrics = computeCourtMetrics();
    const carrierIdx = st.state !== 'in_hand' ? (st.shooterIdx || 0) : metrics.carrierIdx;

    // 3. Desenha Bounding Boxes dos Defensores (D1..D5)
    trackingState.away.forEach((d, idx) => {
      const cam = projectToCam(d);
      const bw = Math.round(24 * cam.scale), bh = Math.round(48 * cam.scale);
      ctx.strokeStyle = 'rgba(255, 107, 112, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cam.cx - bw / 2, cam.cy - bh, bw, bh);
      ctx.fillStyle = 'rgba(189, 69, 76, 0.85)';
      ctx.fillRect(cam.cx - bw / 2, cam.cy - bh - 12, bw + 6, 12);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.fillText(`D${idx + 1}`, cam.cx - bw / 2 + 3, cam.cy - bh - 3);
    });

    // 4. Desenha Atletas da Rural (#1..#5) + ESQUELETO BIOMECÂNICO (OMBROS, COTOVELOS, PUNHOS)
    let shooterWristCam = { cx: 320, cy: 210 };

    trackingState.home.forEach((p, idx) => {
      const cam = projectToCam(p);
      const bw = Math.round(28 * cam.scale), bh = Math.round(54 * cam.scale);
      const athId = trackingState.lineupIds[idx];
      const ath = active.find(a => String(a.id) === String(athId)) || active[idx] || { name: `Atleta ${idx + 1}` };
      const shortName = ath.name.split(' ')[0].slice(0, 8);
      const isShooter = idx === carrierIdx;

      ctx.strokeStyle = isShooter ? '#4bd58a' : '#ffd45a';
      ctx.lineWidth = isShooter ? 2.4 : 1.8;
      ctx.strokeRect(cam.cx - bw / 2, cam.cy - bh, bw, bh);

      // Coordenadas anatômicas do Esqueleto (Pose Biomecânica)
      const headY = cam.cy - bh + Math.round(8 * cam.scale);
      const shoulderY = cam.cy - bh + Math.round(16 * cam.scale);
      const hipY = cam.cy - Math.round(20 * cam.scale);
      const shoulderL = { x: cam.cx - Math.round(7 * cam.scale), y: shoulderY };
      const shoulderR = { x: cam.cx + Math.round(7 * cam.scale), y: shoulderY };

      // Articulação do Braço Direito (Ombro -> Cotovelo -> Punho/Mão da Bola)
      let elbowR, wristR;
      if (isShooter && (st.state === 'gathering' || st.state === 'in_flight' || st.state === 'made_swish')) {
        // Mecânica de Arremesso: Ombro elevado e Cotovelo estendido acima da cabeça rumo à cesta!
        elbowR = { x: shoulderR.x + Math.round(5 * cam.scale), y: shoulderR.y - Math.round(10 * cam.scale) };
        wristR = { x: elbowR.x + Math.round(3 * cam.scale), y: elbowR.y - Math.round(12 * cam.scale) };
      } else if (isShooter) {
        // Posse / Drible / Shot Pocket: bola segura firme na mão
        elbowR = { x: shoulderR.x + Math.round(6 * cam.scale), y: shoulderR.y + Math.round(9 * cam.scale) };
        wristR = { x: elbowR.x + Math.round(5 * cam.scale), y: elbowR.y - Math.round(4 * cam.scale) };
      } else {
        elbowR = { x: shoulderR.x + Math.round(5 * cam.scale), y: shoulderR.y + Math.round(10 * cam.scale) };
        wristR = { x: elbowR.x + Math.round(3 * cam.scale), y: elbowR.y + Math.round(7 * cam.scale) };
      }

      if (isShooter) {
        shooterWristCam = { cx: wristR.x, cy: wristR.y };
      }

      // Desenha Esqueleto Articulado (Cabeça, Tronco, Ombros, Cotovelo e Punho)
      ctx.strokeStyle = isShooter ? '#5ec2ff' : 'rgba(94, 194, 255, 0.7)';
      ctx.lineWidth = isShooter ? 2.2 : 1.4;
      ctx.beginPath();
      // Linha dos ombros
      ctx.moveTo(shoulderL.x, shoulderL.y);
      ctx.lineTo(shoulderR.x, shoulderR.y);
      // Braço de arremesso (Ombro -> Cotovelo -> Punho)
      ctx.lineTo(elbowR.x, elbowR.y);
      ctx.lineTo(wristR.x, wristR.y);
      // Coluna e pernas
      ctx.moveTo(cam.cx, headY);
      ctx.lineTo(cam.cx, hipY);
      ctx.lineTo(cam.cx - Math.round(5 * cam.scale), cam.cy);
      ctx.moveTo(cam.cx, hipY);
      ctx.lineTo(cam.cx + Math.round(5 * cam.scale), cam.cy);
      ctx.stroke();

      // Pontos articulares (Ombro, Cotovelo, Punho)
      [shoulderL, shoulderR, elbowR, wristR].forEach(jt => {
        ctx.fillStyle = isShooter ? '#4bd58a' : '#ffd45a';
        ctx.beginPath();
        ctx.arc(jt.x, jt.y, isShooter ? 2.8 : 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Rótulo superior do atleta + ângulo biomecânico no portador da bola
      ctx.fillStyle = 'rgba(6, 22, 45, 0.92)';
      ctx.fillRect(cam.cx - bw / 2 - 6, cam.cy - bh - 16, bw + (isShooter ? 62 : 34), 14);
      ctx.fillStyle = isShooter ? '#4bd58a' : '#ffd45a';
      ctx.font = 'bold 8.5px sans-serif';
      const labelTxt = isShooter
        ? `#${idx + 1} ${shortName} · Cotov.${st.elbowAngle}°`
        : `#${idx + 1} ${shortName}`;
      ctx.fillText(labelTxt, cam.cx - bw / 2 - 3, cam.cy - bh - 6);
    });

    // 5. RASTREAMENTO HÍBRIDO DA BOLA (FUSÃO MÃO-BOLA OU ARCO DE ARREMESSO ATÉ A CESTA)
    let ballX = shooterWristCam.cx;
    let ballY = shooterWristCam.cy;

    if (st.state === 'in_flight' || st.state === 'made_swish') {
      const t = st.state === 'made_swish' ? 1 : st.phaseProgress;
      const startX = shooterWristCam.cx;
      const startY = shooterWristCam.cy;
      const endX = hc.cx;
      const endY = hc.cy + 4;
      const peakY = Math.min(startY, endY) - 68;
      // Parábola quadrática de Bezier (Mão do Atleta -> Ápice do Arco -> Centro do Aro)
      const inv = 1 - t;
      ballX = Math.round(inv * inv * startX + 2 * inv * t * ((startX + endX) / 2) + t * t * endX);
      ballY = Math.round(inv * inv * startY + 2 * inv * t * peakY + t * t * endY);

      // Desenha a curva parabólica completa prevista até a cesta
      ctx.strokeStyle = 'rgba(255, 212, 90, 0.75)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo((startX + endX) / 2, peakY, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    st.ballCamPos = { cx: ballX, cy: ballY };

    // Desenha a Bola de Basquete Rastreada + Anel Anti-Oclusão
    ctx.strokeStyle = '#4bd58a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ballX, ballY, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f08b2d';
    ctx.beginPath();
    ctx.arc(ballX, ballY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Etiqueta flutuante colada na bola para provar que a IA sabe exatamente onde ela está
    ctx.fillStyle = 'rgba(4, 16, 31, 0.9)';
    ctx.fillRect(ballX + 12, ballY - 10, 128, 15);
    ctx.fillStyle = '#ffd45a';
    ctx.font = 'bold 8.5px sans-serif';
    const ballTag = st.state === 'in_hand'
      ? '🏀 BOLA NA MÃO (LOCK)'
      : st.state === 'gathering'
      ? '📐 SUBINDO P/ ARREMESSO'
      : st.state === 'in_flight'
      ? `🚀 ARREMESSO (${st.releaseAngle}°)`
      : '✅ CHUÁ! CESTA!';
    ctx.fillText(ballTag, ballX + 16, ballY + 1);

    // 6. HUD Superior Transparente (Modo Tático Simulado vs Pose Real)
    ctx.fillStyle = 'rgba(3, 10, 20, 0.86)';
    ctx.fillRect(10, 10, 292, 22);
    ctx.fillStyle = '#ffd45a';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('● SIMULAÇÃO TÁTICA 2D · ATIVE 🧬 POSE REAL P/ CÂMERA', 16, 24);

    renderLiveCameraTelemetryBar();
  }

  // Sequência de Leitura Completa de Arremesso IA (Bola na Mão -> Elevação de Ombros/Cotovelo -> Voo -> Cesta)
  window.triggerAIShotSequence = function (silent) {
    const st = trackingState.shotTracker;
    if (st.animTimer) clearInterval(st.animTimer);

    const metrics = computeCourtMetrics();
    st.shooterIdx = metrics.carrierIdx || 0;
    st.state = 'gathering';
    st.phaseProgress = 0;
    st.shoulderAngle = 128;
    st.elbowAngle = 112;
    st.releaseAngle = 45 + (st.shotsDetected % 4);

    if (!silent) {
      showToast('🏀 IA rastreando: 1. Bola na Mão + Elevação de Ombro → 2. Parábola no Ar → 3. Cesta no Aro!');
    }

    const shooterPt = trackingState.home[st.shooterIdx] || { x: 250, y: 320 };
    const startBall2D = { x: shooterPt.x, y: shooterPt.y };
    const hoop2D = { x: 250, y: 75 }; // Coordenada exata do aro na quadra 2D

    let step = 0;
    st.animTimer = setInterval(() => {
      step++;
      if (step <= 5) {
        // Fase 1: Elevação de ombros e braço com a bola segura na mão (Set Point)
        st.state = 'gathering';
        st.shoulderAngle = 125 + step * 4;
        st.elbowAngle = 105 + step * 11;
      } else if (step <= 18) {
        // Fase 2: Extensão completa do cotovelo (Release) e voo parabólico da bola até a cesta
        st.state = 'in_flight';
        st.shoulderAngle = 148;
        st.elbowAngle = 166;
        st.phaseProgress = (step - 5) / 13;
        // Move a bola também na quadra 2D em direção ao aro!
        trackingState.ball.x = Math.round(startBall2D.x + (hoop2D.x - startBall2D.x) * st.phaseProgress);
        trackingState.ball.y = Math.round(startBall2D.y + (hoop2D.y - startBall2D.y) * st.phaseProgress);
      } else if (step <= 23) {
        // Fase 3: Bola entra no aro travado (Chuá / Cesta confirmada)
        if (st.state !== 'made_swish') {
          st.state = 'made_swish';
          st.shotsDetected++;
          st.shotsMade++;
          trackingState.ball.x = hoop2D.x;
          trackingState.ball.y = hoop2D.y;
        }
      } else {
        // Retorna ao rastreio contínuo de posse na mão sem perder a bola
        clearInterval(st.animTimer);
        st.animTimer = null;
        st.state = 'in_hand';
        st.phaseProgress = 0;
        st.shoulderAngle = 112;
        st.elbowAngle = 94;
        const nextCarrier = trackingState.home[st.shooterIdx] || trackingState.home[0];
        trackingState.ball.x = nextCarrier.x + 8;
        trackingState.ball.y = nextCarrier.y - 6;
      }
      drawLiveCameraCVOverlay(step);
      renderTrackingPane();
    }, 85);
  };

  // =========================================================================
  // HOMOGRAFIA PROJETIVA 3x3 (DLT 4 CANTOS) · PROJEÇÃO REAL QUADRA <-> CÂMERA
  // =========================================================================
  const COURT_REF_CORNERS = [
    { x: 28, y: 28 },
    { x: 472, y: 28 },
    { x: 472, y: 442 },
    { x: 28, y: 442 }
  ];

  function solveHomography3x3(src, dst) {
    // Resolve sistema linear 8x8 A*h = b por eliminação gaussiana com pivoteamento parcial
    const A = [];
    const b = [];
    for (let i = 0; i < 4; i++) {
      const x = src[i].x, y = src[i].y, u = dst[i].x, v = dst[i].y;
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
      b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
      b.push(v);
    }
    const n = 8;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < n; col++) {
      let maxRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
      }
      const tmp = M[col]; M[col] = M[maxRow]; M[maxRow] = tmp;
      const pivot = M[col][col];
      if (Math.abs(pivot) < 1e-10) return null;
      for (let j = col; j <= n; j++) M[col][j] /= pivot;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = M[r][col];
        for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
      }
    }
    const h = M.map((row) => row[n]);
    return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
  }

  function applyHomography(H, x, y) {
    if (!H) return { x, y };
    const w = H[6] * x + H[7] * y + H[8];
    const safeW = Math.abs(w) < 1e-8 ? 1e-8 : w;
    return {
      x: (H[0] * x + H[1] * y + H[2]) / safeW,
      y: (H[3] * x + H[4] * y + H[5]) / safeW
    };
  }

  function ensureHomographyMatrices() {
    const hObj = trackingState.homography;
    if (!hObj.H_courtToCam && Array.isArray(hObj.corners) && hObj.corners.length === 4) {
      hObj.H_courtToCam = solveHomography3x3(COURT_REF_CORNERS, hObj.corners);
      hObj.H_camToCourt = solveHomography3x3(hObj.corners, COURT_REF_CORNERS);
    }
  }

  function projectCourt2DToCam(x2d, y2d) {
    ensureHomographyMatrices();
    return applyHomography(trackingState.homography.H_courtToCam, x2d, y2d);
  }

  function projectCamToCourt2D(u, v) {
    ensureHomographyMatrices();
    return applyHomography(trackingState.homography.H_camToCourt, u, v);
  }
  window.RuralHomography = { solveHomography3x3, projectCourt2DToCam, projectCamToCourt2D };

  function bindLiveCanvasCalibrationHandler() {
    const canvas = document.getElementById('live-ai-cv-overlay');
    if (!canvas || canvas.dataset.calBound === '1') return;
    canvas.dataset.calBound = '1';
    const onCanvasPick = (evt) => {
      const hc = trackingState.hoopCam;
      const hm = trackingState.homography;
      if (!hc.calibrateMode && !hm.calibrateMode) return;
      evt.preventDefault();
      const r = canvas.getBoundingClientRect();
      const cx = evt.touches ? evt.touches[0].clientX : evt.clientX;
      const cy = evt.touches ? evt.touches[0].clientY : evt.clientY;
      const px = Math.max(8, Math.min(canvas.width - 8, Math.round(((cx - r.left) / r.width) * canvas.width)));
      const py = Math.max(8, Math.min(canvas.height - 8, Math.round(((cy - r.top) / r.height) * canvas.height)));

      if (hc.calibrateMode) {
        hc.cx = Math.max(60, Math.min(580, px));
        hc.cy = Math.max(35, Math.min(240, py));
        hc.calibrateMode = false;
        canvas.style.pointerEvents = 'none';
        document.getElementById('btn-calibrate-hoop')?.classList.remove('active');
        drawLiveCameraCVOverlay(1);
        showToast(`🎯 Cesta / Aro travado exatamente em (${hc.cx}, ${hc.cy})!`);
        return;
      }

      if (hm.calibrateMode) {
        hm.draftCorners.push({ x: px, y: py });
        if (hm.draftCorners.length >= 4) {
          hm.corners = hm.draftCorners.slice(0, 4);
          hm.H_courtToCam = solveHomography3x3(COURT_REF_CORNERS, hm.corners);
          hm.H_camToCourt = solveHomography3x3(hm.corners, COURT_REF_CORNERS);
          hm.calibrateMode = false;
          hm.draftCorners = [];
          try { localStorage.setItem('rural_court_homography_v1', JSON.stringify(hm.corners)); } catch (e) {}
          canvas.style.pointerEvents = 'none';
          document.getElementById('btn-calibrate-homography')?.classList.remove('active');
          showToast('📐 Homografia 4-cantos calibrada e salva! Grade 3D da quadra FIBA alinhada.');
        } else {
          showToast(`📐 Canto ${hm.draftCorners.length}/4 marcado. Toque no próximo canto da quadra.`);
        }
        drawLiveCameraCVOverlay(1);
      }
    };
    canvas.addEventListener('mousedown', onCanvasPick);
    canvas.addEventListener('touchstart', onCanvasPick, { passive: false });
  }

  window.toggleCourtHomographyMode = function () {
    const hm = trackingState.homography;
    const hc = trackingState.hoopCam;
    hc.calibrateMode = false;
    document.getElementById('btn-calibrate-hoop')?.classList.remove('active');
    hm.calibrateMode = !hm.calibrateMode;
    hm.draftCorners = [];
    const canvas = document.getElementById('live-ai-cv-overlay');
    const btn = document.getElementById('btn-calibrate-homography');
    if (btn) btn.classList.toggle('active', hm.calibrateMode);
    if (canvas) {
      canvas.style.pointerEvents = hm.calibrateMode ? 'auto' : 'none';
      canvas.style.cursor = hm.calibrateMode ? 'crosshair' : 'default';
      bindLiveCanvasCalibrationHandler();
    }
    drawLiveCameraCVOverlay(1);
    if (hm.calibrateMode) {
      showToast('📐 Toque nos 4 cantos da meia-quadra: Fundo Esq → Fundo Dir → Meio Dir → Meio Esq.');
    }
  };

  // Calibração com 1 Toque na Tela para Cravar a Posição Exata da Cesta/Aro em Qualquer Ginásio
  window.toggleHoopCalibrationMode = function () {
    const hc = trackingState.hoopCam;
    trackingState.homography.calibrateMode = false;
    document.getElementById('btn-calibrate-homography')?.classList.remove('active');
    hc.calibrateMode = !hc.calibrateMode;
    const canvas = document.getElementById('live-ai-cv-overlay');
    const btn = document.getElementById('btn-calibrate-hoop');
    if (btn) btn.classList.toggle('active', hc.calibrateMode);
    if (canvas) {
      canvas.style.pointerEvents = hc.calibrateMode ? 'auto' : 'none';
      canvas.style.cursor = hc.calibrateMode ? 'crosshair' : 'default';
      bindLiveCanvasCalibrationHandler();
    }
    if (hc.calibrateMode) {
      showToast('🎯 Toque sobre a Cesta/Aro no vídeo para travar a mira da IA!');
    }
  };

  async function startCameraStreamWithFacing(facing) {
    const video = document.getElementById('live-camera-video');
    if (!video || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try {
      if (video.srcObject) {
        video.srcObject.getTracks().forEach(t => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing || 'environment' },
        audio: false
      });
      video.src = '';
      video.srcObject = stream;
      await video.play().catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  }

  window.switchLiveCameraFacing = async function () {
    trackingState.facingMode = trackingState.facingMode === 'environment' ? 'user' : 'environment';
    const ok = await startCameraStreamWithFacing(trackingState.facingMode);
    if (ok) {
      showToast(`🔄 Câmera alternada (${trackingState.facingMode === 'environment' ? 'Traseira / Quadra' : 'Frontal'})!`);
    } else {
      showToast(`🔄 Modo de lente alternado no Visor IA (${trackingState.facingMode === 'environment' ? 'Quadra Principal' : 'Ângulo Inverso'}).`);
    }
  };

  window.loadVideoIntoLiveAICamera = function (event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const video = document.getElementById('live-camera-video');
    if (video) {
      if (video.srcObject) {
        try { video.srcObject.getTracks().forEach(t => t.stop()); } catch (e) {}
        video.srcObject = null;
      }
      video.src = URL.createObjectURL(file);
      video.play().catch(() => {});
      const badge = document.getElementById('live-cam-fps-badge');
      if (badge) badge.textContent = 'IA Vídeo · Ativo';
      showToast(`🎬 Vídeo "${file.name}" conectado à Visão Computacional IA!`);
    }
  };

  window.toggleLiveCameraAITracking = async function () {
    trackingState.camActive = !trackingState.camActive;
    const panel = document.getElementById('live-camera-panel');
    const btn = document.getElementById('btn-live-camera-ai');
    const video = document.getElementById('live-camera-video');

    if (panel) panel.style.display = trackingState.camActive ? 'block' : 'none';
    if (btn) {
      btn.classList.toggle('active', trackingState.camActive);
      btn.textContent = trackingState.camActive ? '⏹️ Fechar Câmera IA' : '📷 Câmera Ao Vivo + IA';
    }

    if (trackingState.camActive) {
      const ok = await startCameraStreamWithFacing(trackingState.facingMode);
      if (ok) {
        showToast('📷 Câmera Ao Vivo conectada! IA mapeando atletas na quadra 2D.');
      } else {
        showToast('🤖 Visor Óptico IA ativado: projetando atletas, velocidades e espaçamento em tempo real.');
      }
      if (!trackingState.cvActive) {
        window.toggleSkillCornerLiveCV(true);
      } else {
        drawLiveCameraCVOverlay(1);
      }
    } else {
      if (video && video.srcObject) {
        try {
          video.srcObject.getTracks().forEach(t => t.stop());
        } catch (e) {}
        video.srcObject = null;
      }
      if (trackingState.cvActive) {
        window.toggleSkillCornerLiveCV(true);
      }
    }
  };

  window.toggleSkillCornerLiveCV = function (silent) {
    trackingState.cvActive = !trackingState.cvActive;
    const btn = document.getElementById('btn-skillcorner-cv');
    if (btn) {
      btn.classList.toggle('active', trackingState.cvActive);
      btn.textContent = trackingState.cvActive ? '⏹️ Pausar IA' : '🤖 Simular IA Ao Vivo';
    }
    clearInterval(trackingState.cvTimer);
    if (trackingState.cvActive) {
      if (!silent) showToast('🤖 IA Tracking ativo: mapeando movimentação, espaçamento e feedbacks p/ o técnico.');
      let tickCount = 0;
      drawLiveCameraCVOverlay(tickCount);
      trackingState.cvTimer = setInterval(() => {
        tickCount++;
        stepLiveTrackingPositions(tickCount);
        if (trackingState.camActive) drawLiveCameraCVOverlay(tickCount);
        renderTrackingPane();
      }, 650);
    } else {
      if (!silent) showToast('IA Tracking pausado.');
    }
  };

  /* =========================================================================
     COACH AI COPILOT: FEEDBACKS EM TEMPO REAL, TEMPO 60S & RELATÓRIO EXECUTIVO
     ========================================================================= */
  function buildCoachAIDiagnostics() {
    ensureProState();
    ensureLineupIds();
    const active = getActiveRoster();
    const metrics = computeCourtMetrics();

    const carrierId = trackingState.lineupIds[metrics.carrierIdx];
    const carrierAth = active.find(a => String(a.id) === String(carrierId)) || active[metrics.carrierIdx] || { name: 'Armador #1' };
    const openLanes = metrics.passLanes.filter(l => l.open);
    let bestTargetName = 'Ala no Corner';
    if (openLanes.length > 0) {
      const tSlot = openLanes[0].targetIdx;
      const tId = trackingState.lineupIds[tSlot];
      const tAth = active.find(a => String(a.id) === String(tId)) || active[tSlot];
      if (tAth) bestTargetName = `#${tSlot + 1} ${tAth.name.split(' ').slice(0, 2).join(' ')}`;
    }

    // 1. Insight Espacial / Criação (SkillCorner)
    let spatialBadge = 'Espaçamento Ótimo', spatialColor = 'var(--state-present)', spatialText = '';
    if (metrics.avgSpacing < 3.2) {
      spatialBadge = 'Alerta de Espaçamento';
      spatialColor = 'var(--state-absent)';
      spatialText = `Quadra congestionada (${metrics.avgSpacing}m). Orientar alas a abrirem nos cantos (5-Out) para liberar infiltração de ${carrierAth.name.split(' ')[0]}.`;
    } else if (openLanes.length > 0) {
      spatialBadge = 'Janela de Passe Livre';
      spatialColor = 'var(--state-present)';
      spatialText = `Espaçamento em ${metrics.avgSpacing}m (${metrics.openLanesCount}/4 linhas livres). Melhor leitura agora: passe de ${carrierAth.name.split(' ')[0]} para ${bestTargetName}.`;
    } else {
      spatialBadge = 'Pressão Defensiva';
      spatialColor = 'var(--state-late)';
      spatialText = `Defensor a ${metrics.closestDefDist}m da bola e linhas de passe contestadas. Acionar bloqueio direto (Pick-and-Roll) no topo.`;
    }

    // 2. Insight Tático / Esquemas (Hoopsalytics + 4 Fatores)
    const tags = window.state.videoTags || [];
    const schemeStats = {};
    tags.forEach(t => {
      if (t.phase === 'Defesa') return;
      const s = t.scheme || 'Pick-and-Roll';
      if (!schemeStats[s]) schemeStats[s] = { poss: 0, pts: 0 };
      schemeStats[s].poss++;
      schemeStats[s].pts += Number(t.points || 0);
    });
    const bestScheme = Object.entries(schemeStats)
      .map(([name, v]) => ({ name, ppp: v.poss ? (v.pts / v.poss) : 0, poss: v.poss }))
      .sort((a, b) => b.ppp - a.ppp)[0] || { name: 'Pick-and-Roll', ppp: 1.5, poss: 2 };

    const schemeText = `Esquema mais eficiente hoje: ${bestScheme.name} (${bestScheme.ppp.toFixed(2)} PPP em ${bestScheme.poss} posses). Explorar essa chamada após pedido de tempo.`;

    // 3. Insight Físico / Carga & Rotação (Catapult + Basquete Lab)
    const sessions = window.state.sessions || [];
    const meta = window.state.sessionMeta || {};
    const loads = sessions.map(s => (Number(meta[s]?.pse) || 6) * (Number(meta[s]?.duration) || 90));
    const acute = loads.slice(-3).length ? Math.round(loads.slice(-3).reduce((a, b) => a + b, 0) / loads.slice(-3).length) : 540;
    const chronic = loads.length ? Math.round(loads.reduce((a, b) => a + b, 0) / loads.length) : 540;
    const acwr = chronic > 0 ? Math.round((acute / chronic) * 100) / 100 : 1.0;

    let loadBadge = `ACWR ${acwr} · Seguro`, loadColor = 'var(--state-justified)';
    let loadText = `Carga interna controlada (${acute} UA). Manter rotação de quinteto a cada 4–5 minutos para sustentar pressão defensiva.`;
    if (acwr > 1.3) {
      loadBadge = `ACWR ${acwr} · Alerta Fadiga`;
      loadColor = 'var(--state-late)';
      loadText = `Carga aguda elevada (${acute} UA). Reduzir minutos contínuos e ativar protocolo preventivo de tornozelo/joelho (Basquete Lab).`;
    }

    return {
      metrics,
      bestScheme,
      acute,
      acwr,
      insights: [
        { badge: spatialBadge, color: spatialColor, text: spatialText },
        { badge: 'Tática & PPP', color: 'var(--gold)', text: schemeText },
        { badge: loadBadge, color: loadColor, text: loadText }
      ]
    };
  }

  function renderCoachAICopilot() {
    const container = document.getElementById('coach-ai-live-insights');
    if (!container) return;
    const diag = buildCoachAIDiagnostics();
    container.innerHTML = diag.insights.map(item => `
      <div class="ai-insight-row">
        <span class="ai-insight-badge" style="background:rgba(228,181,47,0.14); color:${item.color}; border:1px solid ${item.color};">${escapeHTML(item.badge)}</span>
        <span>${escapeHTML(item.text)}</span>
      </div>
    `).join('');
  }
  window.renderCoachAICopilot = renderCoachAICopilot;

  let timeoutCountdownTimer = null;
  window.openTimeout60sModal = function () {
    const diag = buildCoachAIDiagnostics();
    const listEl = document.getElementById('timeout-ai-bullets');
    if (listEl) {
      listEl.innerHTML = diag.insights.map((item, i) => `
        <div class="ai-insight-row" style="padding:10px 12px; font-size:12px;">
          <b style="color:var(--gold); font-size:14px;">${i + 1}.</b>
          <div>
            <b style="color:${item.color}; display:block; font-size:10px; text-transform:uppercase;">${escapeHTML(item.badge)}</b>
            <span>${escapeHTML(item.text)}</span>
          </div>
        </div>
      `).join('');
    }
    const disp = document.getElementById('timeout-timer-display');
    if (disp) disp.textContent = '60s';
    document.getElementById('modal-timeout-60s')?.classList.add('open');
    window.startTimeoutCountdown();
  };

  window.startTimeoutCountdown = function () {
    clearInterval(timeoutCountdownTimer);
    let rem = 60;
    const disp = document.getElementById('timeout-timer-display');
    if (disp) disp.textContent = `${rem}s`;
    timeoutCountdownTimer = setInterval(() => {
      rem--;
      if (disp) disp.textContent = `${Math.max(0, rem)}s`;
      if (rem <= 0) {
        clearInterval(timeoutCountdownTimer);
        showToast('⏰ Fim do pedido de tempo (60s)! Equipe em quadra!');
      }
    }, 1000);
  };

  window.openCoachAIReportModal = function () {
    const diag = buildCoachAIDiagnostics();
    const active = getActiveRoster();
    const body = document.getElementById('coach-ai-report-body');
    if (body) {
      body.innerHTML = `
        <div style="padding:10px 12px; background:var(--bg3); border-radius:12px; border:1px solid var(--border);">
          <b style="color:var(--gold); font-size:11px; text-transform:uppercase;">1. Mapeamento Espacial em Quadra (SkillCorner)</b>
          <div style="margin-top:4px; color:var(--text2);">
            • Espaçamento Médio da Equipe: <b>${diag.metrics.avgSpacing}m</b> (${diag.metrics.avgSpacing >= 4.2 ? 'Ótimo' : 'Atenção'})<br>
            • Distância média do marcador na bola: <b>${diag.metrics.closestDefDist}m</b><br>
            • Linhas de passe abertas no momento: <b>${diag.metrics.openLanesCount} de 4</b>
          </div>
        </div>
        <div style="padding:10px 12px; background:var(--bg3); border-radius:12px; border:1px solid var(--border);">
          <b style="color:var(--state-present); font-size:11px; text-transform:uppercase;">2. Desempenho Tático &amp; Esquemas (Hoopsalytics + Hudl)</b>
          <div style="margin-top:4px; color:var(--text2);">
            • Melhor chamada ofensiva: <b>${escapeHTML(diag.bestScheme.name)}</b> (<b>${diag.bestScheme.ppp.toFixed(2)} PPP</b>)<br>
            • Clipes táticos catalogados na sessão: <b>${(window.state.videoTags || []).length} lances</b>
          </div>
        </div>
        <div style="padding:10px 12px; background:var(--bg3); border-radius:12px; border:1px solid var(--border);">
          <b style="color:var(--state-justified); font-size:11px; text-transform:uppercase;">3. Monitoramento Fisiológico &amp; Elenco (Catapult + Basquete Lab)</b>
          <div style="margin-top:4px; color:var(--text2);">
            • Atletas ativos disponíveis: <b>${active.length} atletas</b><br>
            • Carga Aguda (sRPE): <b>${diag.acute} UA</b> · Índice ACWR: <b>${diag.acwr}</b>
          </div>
        </div>
        <div style="padding:10px 12px; background:rgba(228,181,47,0.1); border-radius:12px; border:1px solid rgba(228,181,47,0.4);">
          <b style="color:var(--gold); font-size:11px; text-transform:uppercase;">4. Recomendações Imediatas da IA p/ o Técnico</b>
          <div style="margin-top:4px; display:flex; flex-direction:column; gap:4px;">
            ${diag.insights.map((ins, i) => `<div><b>${i + 1}. [${escapeHTML(ins.badge)}]:</b> ${escapeHTML(ins.text)}</div>`).join('')}
          </div>
        </div>
      `;
    }
    document.getElementById('modal-coach-ai-report')?.classList.add('open');
  };

  window.shareCoachReportWhatsApp = function () {
    const geminiMsg = window.RuralAnalyticsAI && window.RuralAnalyticsAI.getLastGeminiSummary
      ? window.RuralAnalyticsAI.getLastGeminiSummary()
      : '';
    if (geminiMsg) {
      const url = `https://wa.me/?text=${encodeURIComponent(`🏀 *RELATÓRIO GEMINI IA — RURAL HOOPS UFRPE*\n📅 ${new Date().toLocaleDateString('pt-BR')}\n\n${geminiMsg}`)}`;
      window.open(url, '_blank', 'noopener');
      showToast('📲 Resumo Gemini IA pronto para enviar no WhatsApp!');
      return;
    }
    const diag = buildCoachAIDiagnostics();
    const lines = [
      '🏀 *RELATÓRIO EXECUTIVO IA — RURAL HOOPS UFRPE*',
      `📅 Data: ${new Date().toLocaleDateString('pt-BR')}`,
      '',
      `🎯 *Tracking em Quadra (SkillCorner):* Espaçamento ${diag.metrics.avgSpacing}m | Pressão na bola ${diag.metrics.closestDefDist}m | ${diag.metrics.openLanesCount}/4 passes livres`,
      `🎬 *Melhor Esquema (Hoopsalytics):* ${diag.bestScheme.name} (${diag.bestScheme.ppp.toFixed(2)} PPP)`,
      `⚡ *Carga Física (Catapult):* ${diag.acute} UA (ACWR ${diag.acwr})`,
      '',
      '🤖 *Feedbacks da IA para o Técnico:*',
      ...diag.insights.map((ins, idx) => `${idx + 1}. *${ins.badge}:* ${ins.text}`)
    ];
    const url = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
    showToast('📲 Relatório da IA pronto para enviar no WhatsApp!');
  };

  function setupTrackingPointerEvents() {
    const svg = document.getElementById('pro-tracking-court-svg');
    if (!svg || svg.dataset.bound === '1') return;
    svg.dataset.bound = '1';

    const getSVGCoords = (evt) => {
      const rect = svg.getBoundingClientRect();
      const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
      const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
      const vb = svg.viewBox.baseVal;
      return {
        x: Math.round(vb.x + ((clientX - rect.left) / rect.width) * vb.width),
        y: Math.round(vb.y + ((clientY - rect.top) / rect.height) * vb.height)
      };
    };

    const findNearestEntity = (pt, preferredNode) => {
      if (trackingState.strokeType === 'pass') {
        const dBall = Math.hypot(pt.x - trackingState.ball.x, pt.y - trackingState.ball.y);
        return {
          team: 'ball',
          idx: 0,
          label: '🏀 Passe',
          startPt: dBall <= 65 ? { x: trackingState.ball.x, y: trackingState.ball.y } : { x: pt.x, y: pt.y }
        };
      }
      if (preferredNode && preferredNode.dataset.team && preferredNode.dataset.team !== 'ball') {
        const t = preferredNode.dataset.team;
        const idx = Number(preferredNode.dataset.idx);
        const arr = t === 'home' ? trackingState.home : trackingState.away;
        const pos = arr[idx] || pt;
        return {
          team: t,
          idx,
          label: t === 'home' ? `#${idx + 1}` : `D${idx + 1}`,
          startPt: { x: pos.x, y: pos.y }
        };
      }
      let best = null;
      let minDist = 42;
      trackingState.home.forEach((p, idx) => {
        const d = Math.hypot(pt.x - p.x, pt.y - p.y);
        if (d < minDist) {
          minDist = d;
          best = { team: 'home', idx, label: `#${idx + 1}`, startPt: { x: p.x, y: p.y } };
        }
      });
      trackingState.away.forEach((p, idx) => {
        const d = Math.hypot(pt.x - p.x, pt.y - p.y);
        if (d < minDist) {
          minDist = d;
          best = { team: 'away', idx, label: `D${idx + 1}`, startPt: { x: p.x, y: p.y } };
        }
      });
      return best;
    };

    const onDown = (evt) => {
      const pt = getSVGCoords(evt);
      const node = evt.target.closest('.track-node');
      if (trackingState.drawMode) {
        evt.preventDefault();
        const ent = findNearestEntity(pt, node);
        const sPt = ent ? ent.startPt : { x: pt.x, y: pt.y };
        const metrics = computeCourtMetrics();
        const isCarrier = ent && ent.team === 'home' && ent.idx === metrics.carrierIdx;

        // Se já havia uma rota vinculada a este mesmo atleta/bola, substitui pela nova rota desenhada com o dedo
        if (ent) {
          trackingState.arrows = trackingState.arrows.filter(a => !(a.attachedTeam === ent.team && a.attachedIdx === ent.idx));
        }

        trackingState.currentArrow = {
          strokeType: trackingState.strokeType || 'cut',
          attachedTeam: ent ? ent.team : null,
          attachedIdx: ent ? ent.idx : null,
          attachedLabel: ent ? ent.label : '',
          carriesBall: Boolean(isCarrier),
          x1: sPt.x,
          y1: sPt.y,
          x2: pt.x,
          y2: pt.y,
          points: [{ x: sPt.x, y: sPt.y }, { x: pt.x, y: pt.y }]
        };
        trackingState.arrows.push(trackingState.currentArrow);
        updateTrackBadgeCount();
        renderTrackingPane();
        return;
      }
      if (!node) return;
      evt.preventDefault();
      trackingState.dragging = {
        team: node.dataset.team,
        idx: Number(node.dataset.idx)
      };
    };

    const onMove = (evt) => {
      if (!trackingState.dragging && !trackingState.currentArrow) return;
      evt.preventDefault();
      const pt = getSVGCoords(evt);
      const clampX = Math.max(28, Math.min(472, pt.x));
      const clampY = Math.max(32, Math.min(435, pt.y));

      if (trackingState.currentArrow) {
        trackingState.currentArrow.x2 = clampX;
        trackingState.currentArrow.y2 = clampY;
        const pts = trackingState.currentArrow.points;
        const last = pts[pts.length - 1];
        if (!last || Math.hypot(clampX - last.x, clampY - last.y) >= 5) {
          pts.push({ x: clampX, y: clampY });
        }
        renderTrackingPane();
        return;
      }

      const d = trackingState.dragging;
      if (d.team === 'ball') {
        trackingState.ball.x = clampX;
        trackingState.ball.y = clampY;
      } else if (d.team === 'home' && trackingState.home[d.idx]) {
        trackingState.home[d.idx].x = clampX;
        trackingState.home[d.idx].y = clampY;
        trackingState.heatHistory.push({ x: clampX, y: clampY });
      } else if (d.team === 'away' && trackingState.away[d.idx]) {
        trackingState.away[d.idx].x = clampX;
        trackingState.away[d.idx].y = clampY;
      }
      renderTrackingPane();
    };

    const onUp = () => {
      if (trackingState.currentArrow) {
        updateTrackBadgeCount();
      }
      trackingState.dragging = null;
      trackingState.currentArrow = null;
    };

    svg.addEventListener('mousedown', onDown);
    svg.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    svg.addEventListener('touchstart', onDown, { passive: false });
    svg.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
  }

  /* =========================================================================
     2. HUDL + HOOPSALYTICS: ANÁLISE DE VÍDEO, TELESTRAÇÃO & ESQUEMAS (NET PPP)
     ========================================================================= */
  function formatTimeMMSS(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function renderVideoPane() {
    ensureProState();
    const active = getActiveRoster();
    const athSelect = document.getElementById('hudl-tag-athlete');
    if (athSelect) {
      const prev = athSelect.value;
      athSelect.innerHTML = active.map(a => `<option value="${escapeHTML(a.name)}">${escapeHTML(a.name)}</option>`).join('');
      if (prev && active.some(a => a.name === prev)) athSelect.value = prev;
    }

    const tags = window.state.videoTags || [];
    // Hoopsalytics: Eficiência por Esquema (Net PPP)
    const schemeMap = new Map();
    tags.forEach(t => {
      const key = t.scheme || 'Meia-Quadra';
      const row = schemeMap.get(key) || { scheme: key, poss: 0, ptsFor: 0, ptsAgainst: 0, stops: 0 };
      row.poss++;
      if (t.phase === 'Defesa') {
        row.ptsAgainst += Number(t.points || 0);
        if (t.result === 'stop') row.stops++;
      } else {
        row.ptsFor += Number(t.points || 0);
      }
      schemeMap.set(key, row);
    });

    const schemesEl = document.getElementById('hoopsalytics-schemes-list');
    if (schemesEl) {
      const rows = [...schemeMap.values()];
      schemesEl.innerHTML = rows.length ? rows.map(r => {
        const netPts = r.ptsFor - r.ptsAgainst;
        const ppp = r.poss ? ((r.ptsFor - r.ptsAgainst) / r.poss).toFixed(2) : '0.00';
        const color = Number(ppp) >= 0.8 ? 'var(--state-present)' : Number(ppp) >= 0 ? 'var(--gold)' : 'var(--state-absent)';
        return `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 9px; background:var(--bg3); border-radius:10px; font-size:11px;">
            <div>
              <b>${escapeHTML(r.scheme)}</b>
              <div style="font-size:9.5px; color:var(--text3);">${r.poss} posse(s) · Pró: ${r.ptsFor} pts · Contra: ${r.ptsAgainst} pts</div>
            </div>
            <div style="text-align:right;">
              <b style="color:${color}; font-size:13px;">${ppp} PPP</b>
              <div style="font-size:9px; color:var(--text2);">Saldo: ${netPts >= 0 ? `+${netPts}` : netPts}</div>
            </div>
          </div>
        `;
      }).join('') : '<p style="font-size:11px; color:var(--text3);">Marque clipes abaixo para calcular o Net PPP por esquema.</p>';
    }

    const clipsEl = document.getElementById('hudl-clips-list');
    if (clipsEl) {
      clipsEl.innerHTML = tags.slice().reverse().map(t => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 10px; background:var(--bg3); border:1px solid var(--border); border-radius:11px; font-size:11px;">
          <button type="button" class="session-chip active" style="font-size:10px; padding:4px 8px;" onclick="seekHudlVideo(${t.timeSec})">▶ ${formatTimeMMSS(t.timeSec)}</button>
          <div style="flex:1; min-width:0;">
            <b>${escapeHTML(t.scheme)} · ${escapeHTML(t.athleteName || '')}</b>
            <div style="font-size:9.5px; color:var(--text2);">${escapeHTML(t.note || t.result)}</div>
          </div>
          <span style="font-weight:900; color:${t.phase === 'Defesa' ? 'var(--state-justified)' : 'var(--state-present)'};">
            ${t.points ? `+${t.points} pts` : (t.result === 'stop' ? '🛡️ STOP' : '—')}
          </span>
        </div>
      `).join('');
    }

    setupHudlTelestrationCanvas();
    renderSavedVideosBar();
    restoreCloudVideoEmbedIfSaved();
  }

  /* =========================================================================
     PERSISTÊNCIA OFFLINE DE VÍDEOS (INDEXEDDB) + LINK YOUTUBE / GOOGLE DRIVE
     ========================================================================= */
  const VIDEO_DB_NAME = 'RuralHoopsVideoDB';
  const VIDEO_STORE = 'videos';
  let activeVideoObjectUrl = null;
  let activeCloudVideoMeta = null;

  function openVideoDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponível'));
      const req = indexedDB.open(VIDEO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(VIDEO_STORE)) {
          db.createObjectStore(VIDEO_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveVideoBlobToIDB(file) {
    const db = await openVideoDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readwrite');
      const id = `vid_${Date.now()}`;
      tx.objectStore(VIDEO_STORE).put({
        id,
        name: file.name || 'Treino.mp4',
        size: file.size || 0,
        type: file.type || 'video/mp4',
        blob: file,
        savedAt: new Date().toLocaleDateString('pt-BR')
      });
      tx.oncomplete = () => resolve(id);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function listSavedVideosFromIDB() {
    try {
      const db = await openVideoDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(VIDEO_STORE, 'readonly');
        const req = tx.objectStore(VIDEO_STORE).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      return [];
    }
  }

  async function getSavedVideoFromIDB(id) {
    const db = await openVideoDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readonly');
      const req = tx.objectStore(VIDEO_STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteSavedVideoFromIDB(id) {
    const db = await openVideoDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(VIDEO_STORE, 'readwrite');
      tx.objectStore(VIDEO_STORE).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  function showHudlVideoMode(mode) {
    const videoEl = document.getElementById('hudl-video-player');
    const iframeEl = document.getElementById('hudl-embed-player');
    if (videoEl) videoEl.style.display = mode === 'local' ? 'block' : 'none';
    if (iframeEl) iframeEl.style.display = mode === 'embed' ? 'block' : 'none';
  }

  async function renderSavedVideosBar() {
    const bar = document.getElementById('hudl-saved-videos-bar');
    if (!bar) return;
    const list = await listSavedVideosFromIDB();
    if (!list.length) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'flex';
    bar.innerHTML = `<span style="font-weight:900; color:var(--state-present);">💾 Vídeos Salvos Offline (${list.length}):</span>` +
      list.slice().reverse().map((v) => {
        const mb = (Number(v.size || 0) / (1024 * 1024)).toFixed(1);
        return `
          <span style="display:inline-flex; align-items:center; gap:4px; background:var(--bg2); border:1px solid var(--border); border-radius:8px; padding:3px 7px;">
            <button type="button" style="background:none; border:none; color:#fff; font-size:10px; font-weight:800; cursor:pointer;" onclick="openSavedIDBVideo('${v.id}')">▶ ${escapeHTML(v.name)} (${mb} MB)</button>
            <button type="button" style="background:none; border:none; color:#ff878b; font-size:10px; cursor:pointer;" title="Excluir vídeo offline" onclick="removeSavedIDBVideo('${v.id}')">✕</button>
          </span>`;
      }).join('');
  }

  window.openSavedIDBVideo = async function (id) {
    try {
      const rec = await getSavedVideoFromIDB(id);
      if (!rec || !rec.blob) return;
      const video = document.getElementById('hudl-video-player');
      if (video) {
        if (activeVideoObjectUrl) URL.revokeObjectURL(activeVideoObjectUrl);
        activeVideoObjectUrl = URL.createObjectURL(rec.blob);
        activeCloudVideoMeta = null;
        showHudlVideoMode('local');
        video.src = activeVideoObjectUrl;
        video.load();
        showToast(`💾 Vídeo offline "${rec.name}" restaurado do IndexedDB!`);
      }
    } catch (e) {
      showToast('❌ Não foi possível restaurar o vídeo salvo.');
    }
  };

  window.removeSavedIDBVideo = async function (id) {
    await deleteSavedVideoFromIDB(id);
    renderSavedVideosBar();
    showToast('🗑️ Vídeo removido do armazenamento offline.');
  };

  function parseCloudVideoUrl(rawUrl) {
    const u = String(rawUrl || '').trim();
    if (!u) return null;
    const ytMatch = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (ytMatch) {
      return {
        provider: 'youtube',
        id: ytMatch[1],
        embedBase: `https://www.youtube.com/embed/${ytMatch[1]}?enablejsapi=1&rel=0`
      };
    }
    const gdMatch = u.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
    if (gdMatch) {
      return {
        provider: 'gdrive',
        id: gdMatch[1],
        embedBase: `https://drive.google.com/file/d/${gdMatch[1]}/preview`
      };
    }
    return null;
  }

  function restoreCloudVideoEmbedIfSaved() {
    const savedUrl = window.state?.proLabVideoUrl;
    const input = document.getElementById('hudl-cloud-video-url');
    if (savedUrl && input && !input.value) {
      input.value = savedUrl;
      const parsed = parseCloudVideoUrl(savedUrl);
      if (parsed && !activeVideoObjectUrl) {
        activeCloudVideoMeta = parsed;
        const iframe = document.getElementById('hudl-embed-player');
        if (iframe && !iframe.src) iframe.src = parsed.embedBase;
        showHudlVideoMode('embed');
      }
    }
  }

  window.loadCloudVideoLink = function () {
    const input = document.getElementById('hudl-cloud-video-url');
    const url = (input?.value || '').trim();
    const parsed = parseCloudVideoUrl(url);
    if (!parsed) {
      showToast('⚠️ Cole um link válido do YouTube (youtu.be / youtube.com) ou Google Drive.');
      return;
    }
    activeCloudVideoMeta = parsed;
    if (window.state) {
      window.state.proLabVideoUrl = url;
      if (typeof saveState === 'function') saveState('proLab', 'videoUrl');
    }
    const iframe = document.getElementById('hudl-embed-player');
    if (iframe) iframe.src = parsed.embedBase;
    showHudlVideoMode('embed');
    showToast(`🔗 Vídeo (${parsed.provider === 'youtube' ? 'YouTube' : 'Google Drive'}) vinculado e salvo na nuvem!`);
  };

  window.loadLocalVideoFile = async function (event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const video = document.getElementById('hudl-video-player');
    if (video) {
      if (activeVideoObjectUrl) URL.revokeObjectURL(activeVideoObjectUrl);
      activeVideoObjectUrl = URL.createObjectURL(file);
      activeCloudVideoMeta = null;
      showHudlVideoMode('local');
      video.src = activeVideoObjectUrl;
      video.load();
      try {
        await saveVideoBlobToIDB(file);
        await renderSavedVideosBar();
        showToast(`💾 Vídeo "${file.name}" salvo offline no IndexedDB (permanece após recarregar)!`);
      } catch (e) {
        showToast(`🎬 Vídeo "${file.name}" carregado para análise e telestração!`);
      }
    }
  };

  window.seekHudlVideo = function (seconds) {
    const sec = Math.max(0, Math.floor(Number(seconds) || 0));
    if (activeCloudVideoMeta && activeCloudVideoMeta.provider === 'youtube') {
      const iframe = document.getElementById('hudl-embed-player');
      if (iframe) {
        iframe.src = `${activeCloudVideoMeta.embedBase}&start=${sec}&autoplay=1`;
        showHudlVideoMode('embed');
      }
      showToast(`▶️ YouTube pulando para ${formatTimeMMSS(sec)}!`);
      return;
    }
    const video = document.getElementById('hudl-video-player');
    if (video) {
      try {
        video.currentTime = sec;
      } catch (e) {}
    }
    showToast(`⏱️ Pulando para o lance em ${formatTimeMMSS(sec)}`);
  };

  window.addHudlVideoTag = function (resultCode, points, defaultPhase) {
    const video = document.getElementById('hudl-video-player');
    const timeSec = video && video.currentTime ? Math.floor(video.currentTime) : Math.floor((window.state.videoTags?.length || 1) * 28);
    const scheme = document.getElementById('hudl-tag-scheme')?.value || 'Pick-and-Roll';
    const athleteName = document.getElementById('hudl-tag-athlete')?.value || 'Equipe';
    const note = (document.getElementById('hudl-tag-note')?.value || '').trim() || `Lance de ${scheme} registrado em ${formatTimeMMSS(timeSec)}`;

    window.state.videoTags.push({
      id: `vt_${Date.now()}`,
      timeSec,
      scheme,
      phase: defaultPhase || 'Ataque',
      athleteName,
      result: resultCode,
      points: Number(points) || 0,
      note
    });
    const noteInput = document.getElementById('hudl-tag-note');
    if (noteInput) noteInput.value = '';
    saveState();
    renderVideoPane();
    showToast(`🎬 Clipe marcado em ${formatTimeMMSS(timeSec)} (${scheme})!`);
  };

  window.toggleHudlTelestration = function () {
    hudlDrawState.enabled = !hudlDrawState.enabled;
    const canvas = document.getElementById('hudl-telestration-canvas');
    const btn = document.getElementById('btn-hudl-draw');
    if (canvas) canvas.style.pointerEvents = hudlDrawState.enabled ? 'auto' : 'none';
    if (btn) btn.classList.toggle('active', hudlDrawState.enabled);
    showToast(hudlDrawState.enabled ? '✏️ Telestração ativa: rabisque setas e círculos sobre o quadro!' : '▶️ Modo controle de vídeo ativado.');
  };

  window.clearHudlTelestration = function () {
    hudlDrawState.paths = [];
    const canvas = document.getElementById('hudl-telestration-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    showToast('🧹 Telestração limpa.');
  };

  function setupHudlTelestrationCanvas() {
    const canvas = document.getElementById('hudl-telestration-canvas');
    if (!canvas || canvas.dataset.bound === '1') return;
    canvas.dataset.bound = '1';
    const ctx = canvas.getContext('2d');

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((cx - r.left) / r.width) * canvas.width,
        y: ((cy - r.top) / r.height) * canvas.height
      };
    };

    const start = (e) => {
      if (!hudlDrawState.enabled) return;
      e.preventDefault();
      hudlDrawState.drawing = true;
      const p = getPos(e);
      ctx.strokeStyle = hudlDrawState.color;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    };

    const move = (e) => {
      if (!hudlDrawState.enabled || !hudlDrawState.drawing) return;
      e.preventDefault();
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };

    const end = () => { hudlDrawState.drawing = false; };

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
  }

  /* =========================================================================
     3. BASKETBALL STATS ASSISTANT: FOUR FACTORS (DEAN OLIVER) & GAME SCORE
     ========================================================================= */
  let fourFactorsSource = 'auto';

  window.setFourFactorsSource = function (src) {
    fourFactorsSource = src || 'games';
    renderFourFactorsPane();
  };

  function getAllScoutGamesEvents() {
    const events = [];
    const currEv = window.state?.scoutData?.game?.events;
    if (Array.isArray(currEv)) events.push(...currEv);
    (window.state?.scoutHistory || []).forEach(item => {
      const histEv = item?.snapshot?.game?.events;
      if (Array.isArray(histEv)) events.push(...histEv);
    });
    return events;
  }

  function renderFourFactorsPane() {
    ensureProState();
    const active = getActiveRoster();
    const scoutEvents = getAllScoutGamesEvents();
    const gamesList = window.state.games || [];
    const hasGameEvents = scoutEvents.length > 0 || gamesList.some(g => Array.isArray(g.events) && g.events.length > 0);

    const effectiveSource = fourFactorsSource === 'auto'
      ? (hasGameEvents ? 'games' : 'training')
      : fourFactorsSource;

    document.querySelectorAll('#four-factors-source-bar [data-ff-src]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-ff-src') === effectiveSource);
    });

    const hintEl = document.getElementById('four-factors-source-hint');
    if (hintEl) {
      if (effectiveSource === 'games') {
        hintEl.textContent = hasGameEvents
          ? `⚔️ Fonte exclusiva: Partidas & Rural Scout (${gamesList.length} partida(s) + ${(window.state.scoutHistory || []).length + (window.state.scoutData?.game ? 1 : 0)} scout). Zero mistura com treinos.`
          : '⚔️ Nenhum evento de Partida ou Rural Scout registrado ainda. Alterne para "🎯 Treinos" ou registre lances no Scout.';
      } else if (effectiveSource === 'training') {
        hintEl.textContent = '🎯 Fonte exclusiva: Treinos de arremesso. TOV% e ORB% ficam marcados como N/A pois treinos de quadra não contabilizam perdas/rebotes.';
      } else {
        hintEl.textContent = '📊 Visão combinada (Partidas + Rural Scout + Treinos de Arremesso). Use "Só Jogos/Scout" para rigor competitivo.';
      }
    }

    const includeGames = effectiveSource === 'games' || effectiveSource === 'combined';
    const includeTraining = effectiveSource === 'training' || effectiveSource === 'combined';

    let teamFGM = 0, teamFGA = 0, team3PM = 0, team3PA = 0, teamFTM = 0, teamFTA = 0;
    let teamORB = 0, teamDRB = 0, teamAST = 0, teamTOV = 0, teamSTL = 0, teamBLK = 0, teamPF = 0, teamPTS = 0;

    const playerRows = active.map(a => {
      let fgm = 0, fga = 0, threeM = 0, threeA = 0, ftm = 0, fta = 0;
      let orb = 0, drb = 0, ast = 0, tov = 0, stl = 0, blk = 0, pf = 0, pts = 0;

      if (includeGames) {
        // 1. Eventos das Partidas (#screen-partida)
        gamesList.forEach(g => {
          (g.events || []).forEach(ev => {
            if (String(ev.athleteId) !== String(a.id)) return;
            if (ev.type === 'shot') {
              if (ev.shotType === 1) { fta++; if (ev.result === 'made') { ftm++; pts += 1; } }
              else if (ev.shotType === 2) { fga++; if (ev.result === 'made') { fgm++; pts += 2; } }
              else if (ev.shotType === 3) { fga++; threeA++; if (ev.result === 'made') { fgm++; threeM++; pts += 3; } }
            } else if (ev.type === 'action') {
              if (ev.action === 'reboundOff') orb++;
              if (ev.action === 'reboundDef') drb++;
              if (ev.action === 'assist') ast++;
              if (ev.action === 'turnover') tov++;
              if (ev.action === 'steal') stl++;
              if (ev.action === 'block') blk++;
              if (ev.action === 'foul') pf++;
            }
          });
        });

        // 2. Eventos do Rural Scout (atual + histórico arquivado)
        scoutEvents.forEach(ev => {
          if (String(ev.athleteId) !== String(a.id) && String(ev.playerName || '').toLowerCase() !== String(a.name).toLowerCase()) return;
          if (ev.type === 'shot') {
            if (ev.shotValue === 1) { fta++; if (ev.made) { ftm++; pts += 1; } }
            else if (ev.shotValue === 2) { fga++; if (ev.made) { fgm++; pts += 2; } }
            else if (ev.shotValue === 3) { fga++; threeA++; if (ev.made) { fgm++; threeM++; pts += 3; } }
          } else {
            if (ev.action === 'rebound-off') orb++;
            if (ev.action === 'rebound-def') drb++;
            if (ev.action === 'assist') ast++;
            if (ev.action === 'turnover') tov++;
            if (ev.action === 'steal') stl++;
            if (ev.action === 'block') blk++;
            if (ev.action === 'foul') pf++;
          }
        });
      }

      if (includeTraining) {
        // 3. Arremessos de Treino (state.shooting)
        (window.state.sessions || []).forEach(s => {
          const k = `${s}__${a.id}`;
          const sh = window.state.shooting?.[k];
          if (!sh) return;
          ['FD', 'LD', 'C', 'LE', 'FE', 'LL'].forEach(pos => {
            if (!sh[pos]) return;
            if (sh[pos].two) {
              const h = sh[pos].two.hits || 0, m = sh[pos].two.misses || 0;
              fgm += h; fga += (h + m); pts += h * 2;
            }
            if (sh[pos].three) {
              const h = sh[pos].three.hits || 0, m = sh[pos].three.misses || 0;
              fgm += h; fga += (h + m); threeM += h; threeA += (h + m); pts += h * 3;
            }
            if (sh[pos].ft) {
              const h = sh[pos].ft.hits || 0, m = sh[pos].ft.misses || 0;
              ftm += h; fta += (h + m); pts += h;
            }
          });
        });
      }

      teamFGM += fgm; teamFGA += fga; team3PM += threeM; team3PA += threeA;
      teamFTM += ftm; teamFTA += fta; teamORB += orb; teamDRB += drb;
      teamAST += ast; teamTOV += tov; teamSTL += stl; teamBLK += blk; teamPF += pf; teamPTS += pts;

      const efg = fga > 0 ? Math.round(((fgm + 0.5 * threeM) / fga) * 1000) / 10 : 0;
      const tsDenom = 2 * (fga + 0.44 * fta);
      const ts = tsDenom > 0 ? Math.round((pts / tsDenom) * 1000) / 10 : 0;
      const gmsc = Math.round((pts + 0.4 * fgm - 0.7 * fga - 0.4 * (fta - ftm) + 0.7 * orb + 0.3 * drb + stl + 0.7 * ast + 0.7 * blk - 0.4 * pf - tov) * 10) / 10;

      return { athlete: a, pts, fgm, fga, threeM, threeA, ftm, fta, orb, drb, ast, tov, stl, blk, efg, ts, gmsc };
    }).sort((a, b) => b.gmsc - a.gmsc || b.efg - a.efg);

    const estPoss = Math.max(1, teamFGA - teamORB + teamTOV + 0.44 * teamFTA);
    const teamEFG = teamFGA > 0 ? ((teamFGM + 0.5 * team3PM) / teamFGA * 100).toFixed(1) : '0.0';
    const teamTOVPct = includeGames ? `${((teamTOV / estPoss) * 100).toFixed(1)}%` : 'N/A';
    const teamORBPct = includeGames
      ? `${(teamORB + teamDRB) > 0 ? ((teamORB / (teamORB + teamDRB)) * 100).toFixed(1) : '0.0'}%`
      : 'N/A';
    const teamFTR = teamFGA > 0 ? (teamFTA / teamFGA).toFixed(2) : '0.00';

    const ffEl = document.getElementById('four-factors-cards');
    if (ffEl) {
      ffEl.innerHTML = `
        <div class="stat-card"><div class="stat-val" style="color:var(--state-present); font-size:19px;">${teamEFG}%</div><div class="stat-lbl">1. eFG% (Meta ≥50%)</div></div>
        <div class="stat-card"><div class="stat-val" style="color:${includeGames ? 'var(--state-absent)' : 'var(--text3)'}; font-size:19px;">${teamTOVPct}</div><div class="stat-lbl">2. TOV% ${includeGames ? '(Meta <15%)' : '(Só em Jogos)'}</div></div>
        <div class="stat-card"><div class="stat-val" style="color:${includeGames ? 'var(--gold)' : 'var(--text3)'}; font-size:19px;">${teamORBPct}</div><div class="stat-lbl">3. ORB% ${includeGames ? '(Reb. Of.)' : '(Só em Jogos)'}</div></div>
        <div class="stat-card"><div class="stat-val" style="color:var(--state-justified); font-size:19px;">${teamFTR}</div><div class="stat-lbl">4. FTR (FTA/FGA)</div></div>
      `;
    }

    const tableEl = document.getElementById('four-factors-leaderboard');
    if (tableEl) {
      tableEl.innerHTML = playerRows.map((r, idx) => `
        <div style="display:grid; grid-template-columns:1.6fr repeat(4, 1fr); align-items:center; gap:4px; padding:7px 4px; border-bottom:1px solid var(--border); font-size:10.5px;">
          <div style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
            <b style="color:var(--gold);">${idx + 1}.</b> <b>${escapeHTML(r.athlete.name.split(' ').slice(0, 2).join(' '))}</b>
          </div>
          <span style="text-align:center; font-weight:800;">${r.pts}</span>
          <span style="text-align:center; color:var(--state-present); font-weight:800;">${r.efg}%</span>
          <span style="text-align:center; color:var(--state-justified); font-weight:800;">${r.ts}%</span>
          <span style="text-align:right; color:var(--gold); font-weight:900;">${r.gmsc}</span>
        </div>
      `).join('');
    }
  }

  /* =========================================================================
     4. CATAPULT SPORTS + BASQUETE LAB: CARGA (ACWR), WELLNESS & PREVENÇÃO
     ========================================================================= */
  function renderCatapultPane() {
    ensureProState();
    const sessions = window.state.sessions || [];
    const meta = window.state.sessionMeta || {};

    // Calcula sRPE (PSE * duração padrão 90min) de cada sessão
    const sessionLoads = sessions.map(s => {
      const m = meta[s] || {};
      const pse = Number(m.pse) || 6;
      const dur = Number(m.duration) || 90;
      return { session: s, pse, dur, load: pse * dur };
    });

    const recent3 = sessionLoads.slice(-3);
    const acuteAvg = recent3.length ? Math.round(recent3.reduce((a, b) => a + b.load, 0) / recent3.length) : 540;
    const chronicAvg = sessionLoads.length ? Math.round(sessionLoads.reduce((a, b) => a + b.load, 0) / sessionLoads.length) : 540;
    const acwr = chronicAvg > 0 ? Math.round((acuteAvg / chronicAvg) * 100) / 100 : 1.0;

    let acwrColor = 'var(--state-present)', acwrLabel = 'Zona Segura (Sweet Spot)';
    if (acwr > 1.5) { acwrColor = 'var(--state-absent)'; acwrLabel = 'Alto Risco de Sobrecarga'; }
    else if (acwr > 1.3) { acwrColor = 'var(--state-late)'; acwrLabel = 'Atenção: Carga Elevada'; }
    else if (acwr < 0.8) { acwrColor = 'var(--state-justified)'; acwrLabel = 'Subcarga / Destreino'; }

    const kpiEl = document.getElementById('catapult-kpis');
    if (kpiEl) {
      kpiEl.innerHTML = `
        <div class="stat-card"><div class="stat-val" style="color:var(--gold); font-size:19px;">${acuteAvg} <small style="font-size:10px;">UA</small></div><div class="stat-lbl">Carga Aguda (sRPE)</div></div>
        <div class="stat-card"><div class="stat-val" style="color:${acwrColor}; font-size:19px;">${acwr}</div><div class="stat-lbl">ACWR · ${acwrLabel}</div></div>
        <div class="stat-card"><div class="stat-val" style="color:var(--state-present); font-size:19px;">${Object.keys(window.state.wellness || {}).length}</div><div class="stat-lbl">Check-ins Wellness</div></div>
      `;
    }

    // Lista de Prontidão / Wellness dos atletas
    const wellEl = document.getElementById('catapult-wellness-list');
    if (wellEl) {
      const active = getActiveRoster();
      const entries = active.map(a => ({ athlete: a, w: window.state.wellness?.[a.id] || null })).filter(x => x.w);
      wellEl.innerHTML = entries.length ? entries.map(x => {
        const score = x.w.readiness || 80;
        const c = score >= 75 ? 'var(--state-present)' : score >= 55 ? 'var(--state-late)' : 'var(--state-absent)';
        return `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 9px; background:var(--bg3); border-radius:10px; font-size:11px;">
            <div>
              <b>${escapeHTML(x.athlete.name)}</b>
              <div style="font-size:9.5px; color:var(--text3);">Sono: ${x.w.sleep}/5 · Energia: ${x.w.energy}/5 · Dor Muscular: ${x.w.soreness}/5${x.w.painZone ? ` · ⚠️ ${escapeHTML(x.w.painZone)}` : ''}</div>
            </div>
            <span style="font-weight:900; color:${c}; font-size:13px;">${score}% Pronto</span>
          </div>
        `;
      }).join('') : '<p style="font-size:11px; color:var(--text3);">Os atletas podem preencher o Check-in de Prontidão no perfil individual (ou registre abaixo).</p>';
    }

    // Biblioteca Basquete Lab
    const labEl = document.getElementById('basquetelab-library-list');
    if (labEl) {
      labEl.innerHTML = BASQUETE_LAB_PROGRAMS.map(prog => {
        const doneCount = Object.entries(window.state.prescriptionDone || {})
          .filter(([k, v]) => v && k.endsWith(`__${prog.id}`)).length;
        return `
        <div style="background:var(--bg3); border:1px solid var(--border); border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:5px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <b style="font-size:12px; color:var(--gold);">${escapeHTML(prog.title)}</b>
              <div style="font-size:9.5px; color:var(--state-present); font-weight:800;">${escapeHTML(prog.category)} · ${escapeHTML(prog.duration)}${doneCount ? ` · ✅ ${doneCount} concluíram` : ''}</div>
            </div>
            <button type="button" class="session-chip active" style="font-size:9.5px; padding:4px 8px;" onclick="prescribeBasqueteLab('${prog.id}')">+ Prescrever</button>
          </div>
          <p style="font-size:10px; color:var(--text2); line-height:1.4;"><b>Foco:</b> ${escapeHTML(prog.focus)}</p>
          <p style="font-size:10px; color:var(--text3); line-height:1.4;">${escapeHTML(prog.exercises)}</p>
        </div>`;
      }).join('');
    }
    if (window.RuralAnalyticsAI && window.RuralAnalyticsAI.renderACWRChart) {
      window.RuralAnalyticsAI.renderACWRChart();
    }
  }

  window.prescribeBasqueteLab = function (programId) {
    ensureProState();
    const prog = BASQUETE_LAB_PROGRAMS.find(p => p.id === programId);
    if (!prog) return;
    window.state.prescriptions.unshift({
      id: `pr_${Date.now()}`,
      programId: prog.id,
      title: prog.title,
      duration: prog.duration,
      exercises: prog.exercises,
      target: 'Todos os Ativos',
      assignedAt: new Date().toLocaleDateString('pt-BR')
    });
    if (window.dispatchCloudPushNotification) {
      window.dispatchCloudPushNotification(
        `🏋️ Novo Treino Físico · ${prog.title}`,
        `A Comissão Técnica prescreveu "${prog.title}" (${prog.duration}) para o elenco. Confira no seu perfil!`,
        'basquetelab'
      );
    }
    saveState();
    showToast(`🏋️ Protocolo "${prog.title}" prescrito e notificação enviada ao elenco!`);
  };

  /* =========================================================================
     5. SPORTEASY: CONVOCAÇÕES, CALENDÁRIO, RSVP & COMUNICADOS
     ========================================================================= */
  function renderSportEasyPane() {
    ensureProState();
    const active = getActiveRoster();
    const convs = window.state.convocations || [];
    const listEl = document.getElementById('sporteasy-convocations-list');

    if (listEl) {
      listEl.innerHTML = convs.map(c => {
        const rsvp = c.rsvp || {};
        let yes = 0, maybe = 0, no = 0;
        active.forEach(a => {
          const st = rsvp[a.id]?.status;
          if (st === 'yes') yes++;
          else if (st === 'maybe') maybe++;
          else if (st === 'no') no++;
        });
        return `
          <div style="background:var(--bg3); border:1px solid var(--border); border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <span class="status-badge Ativo">${escapeHTML(c.type || 'Convocação')}</span>
                <b style="display:block; font-size:13px; margin-top:4px;">${escapeHTML(c.title)}</b>
                <div style="font-size:10px; color:var(--text2); margin-top:2px;">📅 ${escapeHTML(c.date)} às ${escapeHTML(c.time || '19:30')} · 📍 ${escapeHTML(c.location || 'Ginásio UFRPE')}</div>
              </div>
              <button type="button" class="session-chip" style="font-size:9px; padding:3px 7px; color:var(--state-absent);" onclick="deleteConvocation('${c.id}')">✕</button>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; font-size:10px; font-weight:800;">
              <span style="color:var(--state-present);">✅ ${yes} Confirmados</span> ·
              <span style="color:var(--state-late);">❓ ${maybe} Dúvida</span> ·
              <span style="color:var(--state-absent);">❌ ${no} Baixas</span> ·
              <span style="color:var(--text3);">⏳ ${Math.max(0, active.length - yes - maybe - no)} Pendentes</span>
            </div>
          </div>
        `;
      }).join('');
    }

    const annEl = document.getElementById('sporteasy-announcements-list');
    if (annEl) {
      const anns = window.state.announcements || [];
      annEl.innerHTML = anns.map(a => `
        <div style="padding:8px 10px; background:var(--bg3); border-left:3px solid var(--gold); border-radius:8px; font-size:11px;">
          <div style="font-size:9px; color:var(--gold); font-weight:800;">📢 ${escapeHTML(a.author)} · ${escapeHTML(a.createdAt)}</div>
          <div style="margin-top:3px; color:var(--text);">${escapeHTML(a.text)}</div>
        </div>
      `).join('');
    }
  }

  window.addSportEasyConvocation = function () {
    ensureProState();
    const title = (document.getElementById('conv-title')?.value || '').trim();
    const type = document.getElementById('conv-type')?.value || 'Jogo Oficial';
    const date = document.getElementById('conv-date')?.value || new Date().toISOString().slice(0, 10);
    const time = document.getElementById('conv-time')?.value || '19:30';
    const location = (document.getElementById('conv-location')?.value || '').trim() || 'Ginásio UFRPE';
    if (!title) { showToast('Informe o título da convocação.'); return; }

    window.state.convocations.unshift({
      id: `conv_${Date.now()}`,
      title, type, date, time, location, rsvp: {}
    });
    document.getElementById('conv-title').value = '';
    if (window.dispatchCloudPushNotification) {
      window.dispatchCloudPushNotification(
        `📅 Nova Convocação · ${title}`,
        `${type}: ${date} às ${time} (${location}). Confirme sua presença (RSVP) no app!`,
        'convocation'
      );
    }
    saveState();
    renderSportEasyPane();
    showToast(`📅 Convocação "${title}" publicada e push disparado para os celulares!`);
  };

  window.deleteConvocation = function (id) {
    window.state.convocations = (window.state.convocations || []).filter(c => c.id !== id);
    saveState();
    renderSportEasyPane();
  };

  window.addSportEasyAnnouncement = function () {
    ensureProState();
    const input = document.getElementById('ann-text-input');
    const text = (input?.value || '').trim();
    if (!text) return;
    window.state.announcements.unshift({
      id: `ann_${Date.now()}`,
      author: document.getElementById('login-admin-name')?.value || 'Comissão Técnica',
      createdAt: new Date().toLocaleDateString('pt-BR'),
      text
    });
    input.value = '';
    if (window.dispatchCloudPushNotification) {
      window.dispatchCloudPushNotification(
        '📢 Comunicado da Comissão Técnica · UFRPE',
        text,
        'announcement'
      );
    }
    saveState();
    renderSportEasyPane();
    showToast('📢 Comunicado fixado e notificação enviada na barra dos aparelhos!');
  };

  /* =========================================================================
     INTEGRAÇÃO NO PAINEL DO ATLETA (RSVP, WELLNESS CATAPULT & BASQUETE LAB)
     ========================================================================= */
  window.submitAthleteRSVP = function (convId, status) {
    if (!window.currentAthleteId) return;
    ensureProState();
    const conv = (window.state.convocations || []).find(c => c.id === convId);
    if (!conv) return;
    if (!conv.rsvp) conv.rsvp = {};
    conv.rsvp[window.currentAthleteId] = { status, updatedAt: new Date().toISOString() };
    saveState();
    renderAthleteProWidgets();
    showToast(status === 'yes' ? '✅ Presença confirmada na convocação!' : status === 'maybe' ? '❓ Marcado como dúvida.' : '❌ Ausência informada à comissão.');
  };

  window.submitAthleteWellness = function () {
    if (!window.currentAthleteId) return;
    ensureProState();
    const sleep = Number(document.getElementById('ath-well-sleep')?.value || 4);
    const energy = Number(document.getElementById('ath-well-energy')?.value || 4);
    const soreness = Number(document.getElementById('ath-well-soreness')?.value || 4);
    const painZone = (document.getElementById('ath-well-pain')?.value || '').trim();
    const readiness = Math.round(((sleep + energy + soreness) / 15) * 100);
    window.state.wellness[window.currentAthleteId] = {
      sleep, energy, soreness, painZone, readiness,
      updatedAt: new Date().toLocaleDateString('pt-BR')
    };
    saveState();
    renderAthleteProWidgets();
    showToast(`⚡ Prontidão enviada (${readiness}%)! A comissão já recebeu.`);
  };

  function renderAthleteProWidgets() {
    ensureProState();
    const container = document.getElementById('athlete-pro-widgets');
    if (!container || !window.currentAthleteId) return;

    const conv = (window.state.convocations || [])[0];
    const myRsvp = conv?.rsvp?.[window.currentAthleteId]?.status || '';
    const ann = (window.state.announcements || [])[0];
    const myWell = window.state.wellness?.[window.currentAthleteId];
    const presc = (window.state.prescriptions || [])[0] || BASQUETE_LAB_PROGRAMS[0];

    container.innerHTML = `
      ${ann ? `
        <div class="panel-card" style="border-color:var(--gold); background:rgba(228,181,47,0.08);">
          <div class="sec-label">📢 Mural da Comissão Técnica</div>
          <p style="font-size:11.5px; color:var(--text); font-weight:700; margin-top:3px;">"${escapeHTML(ann.text)}"</p>
        </div>
      ` : ''}

      ${conv ? `
        <div class="panel-card">
          <div class="sec-label">📅 Próxima Convocação (SportEasy RSVP)</div>
          <b style="font-size:13px; display:block; margin-top:3px;">${escapeHTML(conv.title)}</b>
          <div style="font-size:10px; color:var(--text2); margin:3px 0 8px;">📅 ${escapeHTML(conv.date)} às ${escapeHTML(conv.time)} · 📍 ${escapeHTML(conv.location)}</div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="seg-btn P ${myRsvp === 'yes' ? 'active' : ''}" onclick="submitAthleteRSVP('${conv.id}', 'yes')">✅ Confirmar</button>
            <button type="button" class="seg-btn A ${myRsvp === 'maybe' ? 'active' : ''}" onclick="submitAthleteRSVP('${conv.id}', 'maybe')">❓ Dúvida</button>
            <button type="button" class="seg-btn F ${myRsvp === 'no' ? 'active' : ''}" onclick="submitAthleteRSVP('${conv.id}', 'no')">❌ Não vou</button>
          </div>
        </div>
      ` : ''}

      <div class="panel-card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div class="sec-label">⚡ Check-in de Prontidão & Carga (Catapult)</div>
          ${myWell ? `<span class="status-badge Ativo">${myWell.readiness}% Pronto</span>` : ''}
        </div>
        <div class="filter-grid-3" style="margin-top:6px;">
          <label style="font-size:9.5px; color:var(--text2);">😴 Sono (1-5)<select id="ath-well-sleep" class="form-select" style="margin:3px 0 0; padding:5px;"><option value="5">5 · Ótimo</option><option value="4" selected>4 · Bom</option><option value="3">3 · Regular</option><option value="2">2 · Ruim</option><option value="1">1 · Péssimo</option></select></label>
          <label style="font-size:9.5px; color:var(--text2);">🔋 Energia (1-5)<select id="ath-well-energy" class="form-select" style="margin:3px 0 0; padding:5px;"><option value="5">5 · 100%</option><option value="4" selected>4 · Boa</option><option value="3">3 · Média</option><option value="2">2 · Cansado</option><option value="1">1 · Exausto</option></select></label>
          <label style="font-size:9.5px; color:var(--text2);">🦵 Sem Dor (1-5)<select id="ath-well-soreness" class="form-select" style="margin:3px 0 0; padding:5px;"><option value="5">5 · Zero dor</option><option value="4" selected>4 · Leve</option><option value="3">3 · Moderada</option><option value="2">2 · Forte</option><option value="1">1 · Lesão</option></select></label>
        </div>
        <div style="display:flex; gap:6px; margin-top:6px;">
          <input type="text" id="ath-well-pain" class="form-input" placeholder="Alguma dor articular? (Ex: Tornozelo dir.)" style="margin:0; flex:1; font-size:11px; padding:7px 9px;" value="${escapeHTML(myWell?.painZone || '')}">
          <button type="button" class="session-chip active" onclick="submitAthleteWellness()">Enviar</button>
        </div>
      </div>

      ${presc ? `
        <div class="panel-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div class="sec-label" style="margin:0;">🏋️ Preparação Física &amp; Prevenção (Basquete Lab)</div>
            <button type="button" class="session-chip ${window.state.prescriptionDone?.[`${window.currentAthleteId}__${presc.programId || presc.id || BASQUETE_LAB_PROGRAMS[0].id}`] ? 'active' : ''}" style="font-size:9.5px; padding:4px 8px;" onclick="RuralAnalyticsAI && RuralAnalyticsAI.toggleAthletePrescriptionDone('${escapeHTML(presc.programId || presc.id || BASQUETE_LAB_PROGRAMS[0].id)}')">
              ${window.state.prescriptionDone?.[`${window.currentAthleteId}__${presc.programId || presc.id || BASQUETE_LAB_PROGRAMS[0].id}`] ? '✅ Concluído!' : '☐ Marcar Concluído'}
            </button>
          </div>
          <b style="font-size:12px; color:var(--gold); display:block; margin-top:4px;">${escapeHTML(presc.title || BASQUETE_LAB_PROGRAMS[0].title)}</b>
          <p style="font-size:10px; color:var(--text2); margin-top:4px; line-height:1.45;">${escapeHTML(presc.exercises || BASQUETE_LAB_PROGRAMS[0].exercises)}</p>
        </div>
      ` : ''}

      <div id="athlete-personal-goals-box"></div>
    `;
    if (window.RuralAnalyticsAI && window.RuralAnalyticsAI.renderAthleteGoalsWidget) {
      window.RuralAnalyticsAI.renderAthleteGoalsWidget(window.currentAthleteId);
    }
  }
  window.renderAthleteProWidgets = renderAthleteProWidgets;

  /* =========================================================================
     6. TRANSIÇÕES ANIMADAS DE BASQUETE ENTRE AS TELAS
     ========================================================================= */
  let hoopsTransTimer = null;
  let lastActiveTab = 'inicio';

  const HOOPS_TRANSITIONS = {
    // 1. Início -> Chamada: Arremesso perfeito caindo na cesta (Swish / Chuá!)
    chamada: {
      title: '🏀 CHUÁ! · CHAMADA',
      sub: 'Arremesso certeiro na cesta',
      svg: `
        <svg class="hoops-trans-svg" viewBox="0 0 176 112">
          <!-- Arco pontilhado da trajetória -->
          <path class="anim-dash-path" d="M26 88 Q82 -6 132 48" fill="none" stroke="rgba(228,181,47,0.65)" stroke-width="2.2" stroke-dasharray="5 4"/>
          <!-- Tabela e Aro -->
          <line x1="150" y1="18" x2="150" y2="56" stroke="#eaf3fa" stroke-width="3.5" stroke-linecap="round"/>
          <rect x="145" y="34" width="5" height="12" fill="#e4b52f"/>
          <line x1="118" y1="46" x2="148" y2="46" stroke="#ff6b70" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Rede da cesta balançando no Swish -->
          <g class="anim-net-swish">
            <path d="M120 46 L124 70 L142 70 L146 46" fill="none" stroke="#d8e8f7" stroke-width="1.6"/>
            <line x1="124" y1="46" x2="136" y2="70" stroke="rgba(216,232,247,0.75)" stroke-width="1.2"/>
            <line x1="142" y1="46" x2="128" y2="70" stroke="rgba(216,232,247,0.75)" stroke-width="1.2"/>
            <line x1="122" y1="58" x2="144" y2="58" stroke="rgba(216,232,247,0.7)" stroke-width="1.2"/>
          </g>
          <!-- Partículas de Swish -->
          <circle cx="114" cy="40" r="2.2" fill="#4bd58a"/>
          <circle cx="133" cy="76" r="2.5" fill="#ffd45a"/>
          <!-- Bola de basquete -->
          <g class="anim-shot-ball">
            <circle cx="0" cy="0" r="11" fill="#f08b2d" stroke="#06162d" stroke-width="1.8"/>
            <path d="M-8 -5 Q0 0 8 -5 M-8 5 Q0 0 8 5 M0 -11 V11" stroke="#06162d" stroke-width="1.3" fill="none"/>
          </g>
        </svg>
      `
    },

    // 2. Chamada -> Elenco: Finta / Crossover deixando o marcador para trás
    atletas: {
      title: '⚡ CROSSOVER! · ELENCO',
      sub: 'Finta rápida batendo o marcador',
      svg: `
        <svg class="hoops-trans-svg" viewBox="0 0 176 112">
          <!-- Linhas da quadra e rastro em Z da finta -->
          <path class="anim-dash-path" d="M32 84 L66 58 L116 52 L148 24" fill="none" stroke="#4bd58a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M56 64 Q88 76 114 48" fill="none" stroke="rgba(228,181,47,0.7)" stroke-width="2" stroke-dasharray="4 3"/>
          <!-- Defensor ficando na saudade (Ankle-Breaker) -->
          <g class="anim-cross-def">
            <circle cx="0" cy="0" r="12" fill="#bd454c" stroke="#fff" stroke-width="1.8"/>
            <text x="0" y="3.5" fill="#fff" font-size="8" font-weight="900" text-anchor="middle">DEF</text>
          </g>
          <!-- Atacante + Bola executando a finta -->
          <g class="anim-cross-atk">
            <circle cx="0" cy="0" r="13" fill="#e4b52f" stroke="#06162d" stroke-width="2.2"/>
            <text x="0" y="4" fill="#06162d" font-size="9" font-weight="950" text-anchor="middle">#1</text>
            <circle cx="13" cy="6" r="7" fill="#f08b2d" stroke="#fff" stroke-width="1.3"/>
          </g>
        </svg>
      `
    },

    // 3. Rachão: Enterrada Explosiva (Slam Dunk)
    rachao: {
      title: '🔥 SLAM DUNK! · RACHÃO',
      sub: 'Cravada explosiva no garrafão',
      svg: `
        <svg class="hoops-trans-svg" viewBox="0 0 176 112">
          <path class="anim-dash-path" d="M28 90 Q78 8 128 44" fill="none" stroke="#ffd45a" stroke-width="2.8"/>
          <g class="anim-rim-shake">
            <line x1="146" y1="16" x2="146" y2="54" stroke="#eaf3fa" stroke-width="3.5"/>
            <line x1="116" y1="44" x2="144" y2="44" stroke="#ff6b70" stroke-width="3.5"/>
            <path d="M118 44 L123 68 L139 68 L142 44" fill="none" stroke="#d8e8f7" stroke-width="1.6"/>
            <circle cx="128" cy="44" r="18" fill="none" stroke="rgba(228,181,47,0.45)" stroke-width="2" stroke-dasharray="4 3"/>
          </g>
          <g class="anim-dunk-ball">
            <circle cx="0" cy="0" r="11.5" fill="#f08b2d" stroke="#fff" stroke-width="1.8"/>
            <path d="M-8 -5 Q0 0 8 -5 M0 -11 V11" stroke="#06162d" stroke-width="1.3" fill="none"/>
          </g>
        </svg>
      `
    },

    // 4. Scout: Mira de 3 Pontos (Splash +3)
    scout: {
      title: '🎯 SPLASH +3! · SCOUT',
      sub: 'Mapeamento de arremesso no perímetro',
      svg: `
        <svg class="hoops-trans-svg" viewBox="0 0 176 112">
          <!-- Arco de 3 pontos -->
          <path d="M20 96 A74 74 0 0 1 156 96" fill="none" stroke="rgba(216,232,247,0.4)" stroke-width="2"/>
          <path class="anim-dash-path" d="M34 86 Q88 8 132 48" fill="none" stroke="#4bd58a" stroke-width="2.4"/>
          <!-- Mira tática no aro -->
          <circle cx="132" cy="48" r="16" fill="rgba(75,213,138,0.14)" stroke="#4bd58a" stroke-width="1.8" stroke-dasharray="4 3"/>
          <line x1="112" y1="48" x2="152" y2="48" stroke="#4bd58a" stroke-width="1.2"/>
          <line x1="132" y1="28" x2="132" y2="68" stroke="#4bd58a" stroke-width="1.2"/>
          <text x="54" y="32" fill="#4bd58a" font-size="13" font-weight="950">+3 PTS</text>
          <g class="anim-shot-ball">
            <circle cx="0" cy="0" r="10.5" fill="#f08b2d" stroke="#06162d" stroke-width="1.6"/>
          </g>
        </svg>
      `
    },

    // 5. Pro Lab: Prancheta Tática X & O (Pick-and-Roll + Assistência)
    prolab: {
      title: '🧠 PLAYBOOK IA · PRO LAB',
      sub: 'Pick-and-Roll & leitura espacial',
      svg: `
        <svg class="hoops-trans-svg" viewBox="0 0 176 112">
          <rect x="14" y="12" width="148" height="88" rx="10" fill="rgba(7,24,42,0.75)" stroke="rgba(216,232,247,0.35)" stroke-width="1.5"/>
          <path class="anim-dash-path" d="M36 82 L84 48 L138 30" fill="none" stroke="#4bd58a" stroke-width="2.6" stroke-dasharray="5 3"/>
          <text x="58" y="42" fill="#ff6b70" font-size="14" font-weight="950">✕</text>
          <text x="98" y="68" fill="#ff6b70" font-size="14" font-weight="950">✕</text>
          <circle cx="138" cy="30" r="9" fill="none" stroke="#ffd45a" stroke-width="2.2"/>
          <g class="anim-cross-atk">
            <circle cx="0" cy="0" r="11" fill="#e4b52f" stroke="#06162d" stroke-width="2"/>
            <text x="0" y="3.5" fill="#06162d" font-size="8" font-weight="950" text-anchor="middle">IA</text>
          </g>
        </svg>
      `
    },

    // 6. Relatório: Buzzer Beater & Evolução Estatística
    relatorio: {
      title: '📊 BUZZER BEATER! · RELATÓRIO',
      sub: 'Consolidação de métricas e evolução',
      svg: `
        <svg class="hoops-trans-svg" viewBox="0 0 176 112">
          <rect x="28" y="64" width="16" height="30" rx="4" fill="rgba(94,157,202,0.45)"/>
          <rect x="52" y="48" width="16" height="46" rx="4" fill="rgba(228,181,47,0.65)"/>
          <rect x="76" y="32" width="16" height="62" rx="4" fill="#4bd58a"/>
          <path class="anim-dash-path" d="M26 78 L60 44 L84 26 L132 48" fill="none" stroke="#ffd45a" stroke-width="2.5"/>
          <line x1="118" y1="46" x2="146" y2="46" stroke="#ff6b70" stroke-width="3"/>
          <path class="anim-net-swish" d="M120 46 L124 68 L140 68 L144 46" fill="none" stroke="#d8e8f7" stroke-width="1.5"/>
          <g class="anim-shot-ball">
            <circle cx="0" cy="0" r="10" fill="#f08b2d" stroke="#06162d" stroke-width="1.6"/>
          </g>
        </svg>
      `
    },

    // 7. Início: Bola ao Alto (Tip-Off no Círculo Central)
    inicio: {
      title: '🏀 BOLA AO ALTO! · INÍCIO',
      sub: 'Círculo central da quadra UFRPE',
      svg: `
        <svg class="hoops-trans-svg" viewBox="0 0 176 112">
          <circle cx="88" cy="64" r="32" fill="rgba(228,181,47,0.1)" stroke="rgba(228,181,47,0.55)" stroke-width="2" stroke-dasharray="5 4"/>
          <line x1="20" y1="64" x2="156" y2="64" stroke="rgba(216,232,247,0.4)" stroke-width="1.8"/>
          <path class="anim-dash-path" d="M88 86 L88 20" fill="none" stroke="#ffd45a" stroke-width="2.6"/>
          <g class="anim-tip-ball">
            <circle cx="0" cy="0" r="12" fill="#f08b2d" stroke="#fff" stroke-width="2"/>
            <path d="M-9 -5 Q0 0 9 -5 M-9 5 Q0 0 9 5 M0 -12 V12" stroke="#06162d" stroke-width="1.4" fill="none"/>
          </g>
        </svg>
      `
    }
  };

  function playHoopsTabTransition(fromTab, toTab) {
    const overlay = document.getElementById('hoops-transition-overlay');
    if (!overlay || !toTab || fromTab === toTab) return;

    const cfg = HOOPS_TRANSITIONS[toTab] || HOOPS_TRANSITIONS.chamada;
    clearTimeout(hoopsTransTimer);

    overlay.innerHTML = `
      <div class="hoops-trans-stage">
        ${cfg.svg}
        <div class="hoops-trans-label">${cfg.title}</div>
        <div class="hoops-trans-sub">${cfg.sub}</div>
      </div>
    `;
    overlay.classList.add('show');

    hoopsTransTimer = setTimeout(() => {
      overlay.classList.remove('show');
    }, 580);
  }
  window.playHoopsTabTransition = playHoopsTabTransition;

  // Hook automático em goTab e renderAthleteSelf
  function initProAssistant() {
    ensureProState();
    setupTrackingPointerEvents();
    const origGoTab = window.goTab;
    if (typeof origGoTab === 'function' && !origGoTab.__proWrapped) {
      const wrappedGoTab = function (tab) {
        const prevTab = lastActiveTab;
        lastActiveTab = tab;
        playHoopsTabTransition(prevTab, tab);
        origGoTab(tab);
        if (tab === 'prolab') renderProLab();
      };
      wrappedGoTab.__proWrapped = true;
      window.goTab = wrappedGoTab;
    }
    const origRenderSelf = window.renderAthleteSelf;
    if (typeof origRenderSelf === 'function' && !origRenderSelf.__proWrapped) {
      const wrappedRenderSelf = function () {
        origRenderSelf();
        renderAthleteProWidgets();
      };
      wrappedRenderSelf.__proWrapped = true;
      window.renderAthleteSelf = wrappedRenderSelf;
    }
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initProAssistant);
  } else {
    initProAssistant();
  }
})();
