/* =========================================================================
   RURAL HOOPS PRO · MOTOR DE SEGURANÇA (LGPD/SHA-256), MERGE OFFLINE-ONLINE,
   IMPORTADOR EXCEL (.XLSX/.CSV), QR CODE CHECK-IN & BACKGROUND WEB PUSH
   100% Autocontido (Zero Dependências Externas · Funciona Offline)
   ========================================================================= */

(function (global) {
  'use strict';

  /* -----------------------------------------------------------------------
     1. SEGURANÇA, HASH SHA-256 (FIPS 180-4) & MASCARAMENTO LGPD
     ----------------------------------------------------------------------- */
  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function sha256Hex(str) {
    const bytes = new TextEncoder().encode(String(str));
    const bitLen = bytes.length * 8;
    const withOne = bytes.length + 1;
    const padLen = ((56 - (withOne % 64)) + 64) % 64;
    const totalLen = withOne + padLen + 8;
    const buf = new Uint8Array(totalLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(totalLen - 4, bitLen >>> 0, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let off = 0; off < totalLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ ((~e) & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => v.toString(16).padStart(8, '0')).join('');
  }

  const PASS_SALT = 'rural_ufrpe_v2';
  function hashPassword(raw) {
    const clean = String(raw || '').trim();
    if (!clean) return '';
    if (clean.startsWith('sha256:')) return clean;
    return 'sha256:' + sha256Hex(`${PASS_SALT}:${clean}`);
  }

  // Hashes SHA-256 pré-computados (zero senha em texto puro no código-fonte)
  const ADMIN_PASS_HASH = 'sha256:021e615dd2b40d80f77fd061d0e82e79c800c99014bad427a062c8da406daa4e';
  const DEFAULT_ATHLETE_HASH = 'sha256:47c978b9f137c649a472059ce31697ba4d85476fbdd1adb060314146ffc22a04';

  function verifyPassword(input, stored) {
    const candidate = String(input || '').trim();
    if (!candidate) return false;
    if (!stored) return hashPassword(candidate) === DEFAULT_ATHLETE_HASH;
    if (String(stored).startsWith('sha256:')) {
      return hashPassword(candidate) === stored;
    }
    return candidate === String(stored).trim();
  }

  function verifyAdminPassword(input) {
    return hashPassword(String(input || '').trim()) === ADMIN_PASS_HASH;
  }

  function deriveStaffApiToken(rawPass) {
    const clean = String(rawPass || '').trim();
    if (!clean) return '';
    return sha256Hex(`rural_api_v1:${clean}`);
  }

  function maskCPF(cpf) {
    const raw = String(cpf || '').trim();
    if (!raw) return '—';
    const d = raw.replace(/\D+/g, '');
    if (d.length === 11) return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
    if (raw.length > 5) return `***${raw.slice(-4)}`;
    return '***';
  }

  function maskRG(rg) {
    const raw = String(rg || '').trim();
    if (!raw) return '—';
    if (raw.length <= 4) return '****';
    return `${'*'.repeat(Math.min(5, raw.length - 3))}${raw.slice(-3)}`;
  }

  function maskPhone(phone) {
    const raw = String(phone || '').trim();
    if (!raw) return 'Não cadastrado';
    const d = raw.replace(/\D+/g, '');
    if (d.length >= 10) return `(${d.slice(0, 2)}) *****-${d.slice(-4)}`;
    return raw;
  }

  function isFakePlaceholderPhone(phone) {
    const raw = String(phone || '').trim();
    if (!raw) return false;
    const m = raw.match(/^\(81\)\s*998(\d{2})-(\d{4})$/);
    if (!m) return false;
    const idx = Number(m[1]) - 10;
    if (idx < 0 || idx > 40) return false;
    return Number(m[2]) === 4100 + idx * 17;
  }

  function stripSensitiveAthleteFields(a) {
    if (!a || typeof a !== 'object') return a;
    const copy = Object.assign({}, a);
    delete copy.rg;
    delete copy.cpf;
    delete copy.emergencyName;
    delete copy.emergencyRelation;
    delete copy.emergencyPhone;
    delete copy.bloodType;
    delete copy.medicalNotes;
    return copy;
  }

  function extractPrivateVault(stateObj) {
    const athletes = Array.isArray(stateObj?.athletes) ? stateObj.athletes : [];
    const vault = {};
    athletes.forEach((a) => {
      if (!a || a.id == null) return;
      vault[String(a.id)] = {
        id: a.id,
        rg: a.rg || '',
        cpf: a.cpf || '',
        phone: a.phone || '',
        emergencyName: a.emergencyName || '',
        emergencyRelation: a.emergencyRelation || '',
        emergencyPhone: a.emergencyPhone || '',
        bloodType: a.bloodType || '',
        medicalNotes: a.medicalNotes || '',
        _updatedAt: a._updatedAt || 0
      };
    });
    return {
      updatedAt: Date.now(),
      records: vault
    };
  }

  function applyPrivateVault(stateObj, vaultDoc) {
    if (!stateObj || !Array.isArray(stateObj.athletes) || !vaultDoc?.records) return stateObj;
    stateObj.athletes.forEach((a) => {
      const rec = vaultDoc.records[String(a.id)];
      if (!rec) return;
      if ((rec._updatedAt || 0) >= (a._updatedAt || 0)) {
        ['rg', 'cpf', 'phone', 'emergencyName', 'emergencyRelation', 'emergencyPhone', 'bloodType', 'medicalNotes'].forEach((k) => {
          if (rec[k] && !isFakePlaceholderPhone(rec[k])) a[k] = rec[k];
        });
      }
    });
    return stateObj;
  }

  global.RuralSecurity = {
    sha256Hex,
    hashPassword,
    verifyPassword,
    verifyAdminPassword,
    deriveStaffApiToken,
    DEFAULT_ATHLETE_HASH,
    maskCPF,
    maskRG,
    maskPhone,
    isFakePlaceholderPhone,
    stripSensitiveAthleteFields,
    extractPrivateVault,
    applyPrivateVault
  };

  /* -----------------------------------------------------------------------
     1B. SESSÃO PERSISTENTE ("MANTER CONECTADO") + QR CHECK-IN ANTI-FRAUDE
     ----------------------------------------------------------------------- */
  const AUTH_SESSION_KEY = 'rural_auth_session_v1';
  const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

  function saveAuthSession(payload) {
    const record = Object.assign({}, payload, {
      savedAt: Date.now(),
      expiresAt: Date.now() + SESSION_TTL_MS
    });
    try {
      sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(record));
      if (payload && payload.remember) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(record));
      } else {
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch (e) {}
    return record;
  }

  function loadAuthSession() {
    try {
      const raw = sessionStorage.getItem(AUTH_SESSION_KEY) || localStorage.getItem(AUTH_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.role) return null;
      if (parsed.expiresAt && Date.now() > Number(parsed.expiresAt)) {
        clearAuthSession();
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function clearAuthSession() {
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
      localStorage.removeItem(AUTH_SESSION_KEY);
    } catch (e) {}
  }

  function getStaffApiToken() {
    const sess = loadAuthSession();
    return (sess && sess.role === 'admin' && sess.staffToken) ? String(sess.staffToken) : '';
  }

  global.RuralAuth = {
    saveSession: saveAuthSession,
    loadSession: loadAuthSession,
    clearSession: clearAuthSession,
    getStaffToken: getStaffApiToken
  };

  function signCheckinToken(session, expMs, geoStr) {
    const raw = `rural_qr_v2|${String(session || '')}|${String(expMs || 0)}|${String(geoStr || '')}`;
    return sha256Hex(raw).slice(0, 12);
  }

  function buildSignedCheckinUrl(baseUrl, session, minutesValid, geoCoords) {
    const mins = Math.max(2, Math.min(180, Number(minutesValid) || 15));
    const expMs = Date.now() + mins * 60 * 1000;
    const geoStr = (geoCoords && Number.isFinite(geoCoords.lat) && Number.isFinite(geoCoords.lng))
      ? `${geoCoords.lat.toFixed(4)},${geoCoords.lng.toFixed(4)}`
      : '';
    const sig = signCheckinToken(session, expMs, geoStr);
    const params = new URLSearchParams();
    params.set('checkin', session);
    params.set('exp', String(expMs));
    params.set('sig', sig);
    if (geoStr) params.set('g', geoStr);
    return {
      url: `${baseUrl}?${params.toString()}`,
      expMs,
      sig,
      hasGeo: Boolean(geoStr)
    };
  }

  function verifySignedCheckinParams(searchParams) {
    const session = searchParams.get('checkin');
    if (!session) return { valid: false, reason: 'missing' };
    const expRaw = searchParams.get('exp');
    const sig = searchParams.get('sig');
    const geoStr = searchParams.get('g') || '';

    // Compatibilidade com links antigos só se não tiverem assinatura? Por segurança anti-fraude, exigir assinatura válida!
    if (!expRaw || !sig) {
      return {
        valid: false,
        expired: true,
        session,
        reason: 'Link de check-in antigo/sem token de segurança. Peça um novo QR Code na quadra.'
      };
    }
    const expMs = Number(expRaw);
    const expectedSig = signCheckinToken(session, expMs, geoStr);
    if (sig !== expectedSig) {
      return {
        valid: false,
        expired: false,
        session,
        reason: 'Token do QR Code inválido ou adulterado.'
      };
    }
    if (!Number.isFinite(expMs) || Date.now() > expMs) {
      return {
        valid: false,
        expired: true,
        session,
        expMs,
        reason: 'Este QR Code expirou! Peça à comissão técnica para gerar um novo na quadra.'
      };
    }
    let geo = null;
    if (geoStr && geoStr.includes(',')) {
      const [latS, lngS] = geoStr.split(',');
      const lat = Number(latS), lng = Number(lngS);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        geo = { lat, lng, maxMeters: 400 };
      }
    }
    return { valid: true, expired: false, session, expMs, geo };
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  global.RuralQRAuth = {
    buildSignedCheckinUrl,
    verifySignedCheckinParams,
    haversineMeters
  };

  /* -----------------------------------------------------------------------
     2. MOTOR DE MERGE OFFLINE ↔ ONLINE + FILA DE SINCRONIZAÇÃO SEM PERDA
     ----------------------------------------------------------------------- */
  const PENDING_SYNC_KEY = 'rural_pending_sync_v1';
  const DEVICE_ID_KEY = 'rural_device_id_v1';

  function getDeviceId() {
    try {
      let id = localStorage.getItem(DEVICE_ID_KEY);
      if (!id) {
        id = 'dev_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
        localStorage.setItem(DEVICE_ID_KEY, id);
      }
      return id;
    } catch (e) {
      return 'dev_mem';
    }
  }

  function ensureSyncMeta(stateObj) {
    if (!stateObj || typeof stateObj !== 'object') return;
    if (!stateObj._syncMeta || typeof stateObj._syncMeta !== 'object') {
      stateObj._syncMeta = {
        updatedAt: Date.now(),
        deviceId: getDeviceId(),
        attendanceTs: {},
        shootingTs: {},
        sessionMetaTs: {},
        passwordsTs: {},
        deletedSessions: [],
        deletedAthleteIds: []
      };
    }
    const m = stateObj._syncMeta;
    if (!m.attendanceTs) m.attendanceTs = {};
    if (!m.shootingTs) m.shootingTs = {};
    if (!m.sessionMetaTs) m.sessionMetaTs = {};
    if (!m.passwordsTs) m.passwordsTs = {};
    if (!Array.isArray(m.deletedSessions)) m.deletedSessions = [];
    if (!Array.isArray(m.deletedAthleteIds)) m.deletedAthleteIds = [];
  }

  function getPendingSyncInfo() {
    try {
      const raw = localStorage.getItem(PENDING_SYNC_KEY);
      return raw ? JSON.parse(raw) : { dirty: false, count: 0, updatedAt: 0 };
    } catch (e) {
      return { dirty: false, count: 0, updatedAt: 0 };
    }
  }

  function markLocalMutation(stateObj, domain, key) {
    ensureSyncMeta(stateObj);
    const now = Date.now();
    stateObj._syncMeta.updatedAt = now;
    stateObj._syncMeta.deviceId = getDeviceId();
    if (domain === 'attendance' && key) stateObj._syncMeta.attendanceTs[key] = now;
    if (domain === 'shooting' && key) stateObj._syncMeta.shootingTs[key] = now;
    if (domain === 'sessionMeta' && key) stateObj._syncMeta.sessionMetaTs[key] = now;
    if (domain === 'passwords' && key) stateObj._syncMeta.passwordsTs[key] = now;
    if (domain === 'proLab') stateObj._syncMeta.proLabUpdatedAt = now;
    if (domain === 'scoutData') stateObj._syncMeta.scoutUpdatedAt = now;

    try {
      const prev = getPendingSyncInfo();
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify({
        dirty: true,
        count: (prev.count || 0) + 1,
        updatedAt: now
      }));
    } catch (e) {}
  }

  function clearPendingSync() {
    try {
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify({
        dirty: false,
        count: 0,
        updatedAt: Date.now()
      }));
    } catch (e) {}
  }

  function mergeKeyedMap(localMap, remoteMap, localTsMap, remoteTsMap, localFallbackTs, remoteFallbackTs) {
    const out = {};
    const outTs = {};
    let localWon = false;
    const keys = new Set([
      ...Object.keys(remoteMap || {}),
      ...Object.keys(localMap || {})
    ]);
    keys.forEach((k) => {
      const hasL = localMap && Object.prototype.hasOwnProperty.call(localMap, k);
      const hasR = remoteMap && Object.prototype.hasOwnProperty.call(remoteMap, k);
      if (hasL && !hasR) {
        out[k] = localMap[k];
        outTs[k] = (localTsMap && localTsMap[k]) || localFallbackTs || Date.now();
        localWon = true;
      } else if (!hasL && hasR) {
        out[k] = remoteMap[k];
        outTs[k] = (remoteTsMap && remoteTsMap[k]) || remoteFallbackTs || 0;
      } else {
        const lTs = (localTsMap && localTsMap[k]) || localFallbackTs || 0;
        const rTs = (remoteTsMap && remoteTsMap[k]) || remoteFallbackTs || 0;
        if (lTs > rTs) {
          out[k] = localMap[k];
          outTs[k] = lTs;
          if (JSON.stringify(localMap[k]) !== JSON.stringify(remoteMap[k])) localWon = true;
        } else {
          out[k] = remoteMap[k];
          outTs[k] = rTs;
        }
      }
    });
    return { map: out, ts: outTs, localWon };
  }

  function mergeByIdArray(localArr, remoteArr, deletedIds) {
    const deleted = new Set((deletedIds || []).map(String));
    const byId = new Map();
    let localWon = false;

    (Array.isArray(remoteArr) ? remoteArr : []).forEach((item) => {
      if (!item || item.id == null || deleted.has(String(item.id))) return;
      byId.set(String(item.id), Object.assign({}, item));
    });

    (Array.isArray(localArr) ? localArr : []).forEach((item) => {
      if (!item || item.id == null || deleted.has(String(item.id))) return;
      const key = String(item.id);
      const existing = byId.get(key);
      if (!existing) {
        byId.set(key, Object.assign({}, item));
        localWon = true;
      } else {
        const lTs = Number(item._updatedAt || 0);
        const rTs = Number(existing._updatedAt || 0);
        if (lTs > rTs) {
          byId.set(key, Object.assign({}, existing, item));
          localWon = true;
        } else if (lTs === rTs) {
          // Mescla campos preenchidos localmente que ainda estejam vazios na nuvem
          const merged = Object.assign({}, existing);
          let enriched = false;
          ['rg', 'cpf', 'matricula', 'birthDate', 'phone', 'emergencyName', 'emergencyRelation', 'emergencyPhone', 'bloodType', 'medicalNotes'].forEach((f) => {
            if (!merged[f] && item[f] && !isFakePlaceholderPhone(item[f])) {
              merged[f] = item[f];
              enriched = true;
            }
          });
          byId.set(key, merged);
          if (enriched) localWon = true;
        }
      }
    });

    return { list: Array.from(byId.values()), localWon };
  }

  function mergeRemoteAndLocalState(localState, remoteState) {
    if (!remoteState || typeof remoteState !== 'object') {
      return { mergedState: localState, localHadNewerChanges: false };
    }
    if (!localState || typeof localState !== 'object') {
      return { mergedState: Object.assign({}, remoteState), localHadNewerChanges: false };
    }

    const pending = getPendingSyncInfo();
    // BLINDAGEM ZERO-PERDA-DE-DADOS:
    // Se este aparelho só tinha os dados seed padrão OU não possui edições offline pendentes,
    // a nuvem (Firestore) é 100% soberana — nunca injeta atletas seed nem sobrescreve dados reais!
    if (localState._isDefaultSeed || !pending.dirty) {
      const cleanRemote = Object.assign({}, remoteState);
      delete cleanRemote._isDefaultSeed;
      return { mergedState: cleanRemote, localHadNewerChanges: false };
    }

    ensureSyncMeta(localState);
    ensureSyncMeta(remoteState);

    const lMeta = localState._syncMeta;
    const rMeta = remoteState._syncMeta;
    const localUpdatedAt = Math.max(Number(lMeta.updatedAt || 0), pending.dirty ? Number(pending.updatedAt || 0) : 0);
    const remoteUpdatedAt = Number(rMeta.updatedAt || 0);

    const deletedSessions = Array.from(new Set([...(lMeta.deletedSessions || []), ...(rMeta.deletedSessions || [])]));
    const deletedSessSet = new Set(deletedSessions);
    const deletedAthleteIds = Array.from(new Set([...(lMeta.deletedAthleteIds || []), ...(rMeta.deletedAthleteIds || [])]));

    let localHadNewerChanges = Boolean(pending.dirty);

    // 1. Atletas
    const mergedAthletes = mergeByIdArray(localState.athletes, remoteState.athletes, deletedAthleteIds);
    if (mergedAthletes.localWon) localHadNewerChanges = true;

    // 2. Sessões de treino (união sem sobrescrever treinos feitos offline!)
    const sessionsUnion = [];
    const seenSess = new Set();
    [...(remoteState.sessions || []), ...(localState.sessions || [])].forEach((s) => {
      if (!s || deletedSessSet.has(s) || seenSess.has(s)) return;
      seenSess.add(s);
      sessionsUnion.push(s);
    });
    if (sessionsUnion.length !== (remoteState.sessions || []).length) {
      localHadNewerChanges = true;
    }

    // 3. Mapas chave-a-chave (presença, arremessos, PSE/notas, senhas)
    const attM = mergeKeyedMap(localState.attendance, remoteState.attendance, lMeta.attendanceTs, rMeta.attendanceTs, pending.dirty ? localUpdatedAt : 0, remoteUpdatedAt);
    const shotM = mergeKeyedMap(localState.shooting, remoteState.shooting, lMeta.shootingTs, rMeta.shootingTs, pending.dirty ? localUpdatedAt : 0, remoteUpdatedAt);
    const metaM = mergeKeyedMap(localState.sessionMeta, remoteState.sessionMeta, lMeta.sessionMetaTs, rMeta.sessionMetaTs, pending.dirty ? localUpdatedAt : 0, remoteUpdatedAt);
    const passM = mergeKeyedMap(localState.passwords, remoteState.passwords, lMeta.passwordsTs, rMeta.passwordsTs, pending.dirty ? localUpdatedAt : 0, remoteUpdatedAt);
    if (attM.localWon || shotM.localWon || metaM.localWon || passM.localWon) {
      localHadNewerChanges = true;
    }

    // 4. Jogos, Comunicados e Histórico de Partidas Scout
    const gamesM = mergeByIdArray(localState.games, remoteState.games, []);
    const annM = mergeByIdArray(localState.announcements, remoteState.announcements, []);
    const scoutHistM = mergeByIdArray(localState.scoutHistory, remoteState.scoutHistory, []);
    if (gamesM.localWon || annM.localWon || scoutHistM.localWon) localHadNewerChanges = true;

    // 5. ProLab e ScoutData
    const useLocalProLab = Number(lMeta.proLabUpdatedAt || (pending.dirty ? localUpdatedAt : 0)) > Number(rMeta.proLabUpdatedAt || remoteUpdatedAt);
    const useLocalScout = Number(lMeta.scoutUpdatedAt || (pending.dirty ? localUpdatedAt : 0)) > Number(rMeta.scoutUpdatedAt || remoteUpdatedAt);
    if (useLocalProLab || useLocalScout) localHadNewerChanges = true;

    const mergedState = Object.assign({}, remoteState, {
      athletes: mergedAthletes.list,
      sessions: sessionsUnion,
      attendance: attM.map,
      shooting: shotM.map,
      sessionMeta: metaM.map,
      passwords: passM.map,
      games: gamesM.list,
      announcements: annM.list,
      scoutHistory: scoutHistM.list,
      prescriptionDone: Object.assign({}, remoteState.prescriptionDone || {}, localState.prescriptionDone || {}),
      athleteGoals: Object.assign({}, remoteState.athleteGoals || {}, localState.athleteGoals || {}),
      currentGame: localState.currentGame || remoteState.currentGame || null,
      wellness: Object.assign({}, remoteState.wellness || {}, localState.wellness || {}),
      proLab: useLocalProLab ? (localState.proLab || remoteState.proLab) : (remoteState.proLab || localState.proLab),
      scoutData: useLocalScout ? (localState.scoutData || remoteState.scoutData) : (remoteState.scoutData || localState.scoutData),
      publishedStats: Object.assign({}, remoteState.publishedStats || {}, localState.publishedStats || {}),
      bdayWhatsappSent: Object.assign({}, remoteState.bdayWhatsappSent || {}, localState.bdayWhatsappSent || {}),
      currentSession: localState.currentSession && sessionsUnion.includes(localState.currentSession)
        ? localState.currentSession
        : (remoteState.currentSession || sessionsUnion[sessionsUnion.length - 1] || null),
      currentGameId: localState.currentGameId || remoteState.currentGameId || null,
      _syncMeta: {
        updatedAt: Math.max(localUpdatedAt, remoteUpdatedAt, Date.now()),
        deviceId: getDeviceId(),
        attendanceTs: attM.ts,
        shootingTs: shotM.ts,
        sessionMetaTs: metaM.ts,
        passwordsTs: passM.ts,
        proLabUpdatedAt: Math.max(Number(lMeta.proLabUpdatedAt || 0), Number(rMeta.proLabUpdatedAt || 0)),
        scoutUpdatedAt: Math.max(Number(lMeta.scoutUpdatedAt || 0), Number(rMeta.scoutUpdatedAt || 0)),
        deletedSessions,
        deletedAthleteIds
      }
    });
    delete mergedState._isDefaultSeed;

    return { mergedState, localHadNewerChanges };
  }

  global.RuralSync = {
    getDeviceId,
    ensureSyncMeta,
    getPendingSyncInfo,
    markLocalMutation,
    clearPendingSync,
    mergeRemoteAndLocalState
  };

  /* -----------------------------------------------------------------------
     3. IMPORTADOR NATIVO DE PLANILHAS .XLSX (ZIP/XML OFFLINE) & .CSV
     ----------------------------------------------------------------------- */
  async function inflateRawBytes(compressedBytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Navegador sem suporte a DecompressionStream para .xlsx. Use .csv.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(compressedBytes);
    writer.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(out);
  }

  async function unzipXlsxEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    const entries = {};

    // Localiza End of Central Directory (0x06054b50)
    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset < 0) throw new Error('Arquivo .xlsx inválido (cabeçalho ZIP não encontrado).');

    const cdCount = view.getUint16(eocdOffset + 10, true);
    let cdPos = view.getUint32(eocdOffset + 16, true);
    const td = new TextDecoder('utf-8');

    for (let idx = 0; idx < cdCount; idx++) {
      if (view.getUint32(cdPos, true) !== 0x02014b50) break;
      const compression = view.getUint16(cdPos + 10, true);
      const compSize = view.getUint32(cdPos + 20, true);
      const nameLen = view.getUint16(cdPos + 28, true);
      const extraLen = view.getUint16(cdPos + 30, true);
      const commentLen = view.getUint16(cdPos + 32, true);
      const localHeaderOffset = view.getUint32(cdPos + 42, true);
      const name = td.decode(bytes.subarray(cdPos + 46, cdPos + 46 + nameLen));
      cdPos += 46 + nameLen + extraLen + commentLen;

      if (name === 'xl/sharedStrings.xml' || name === 'xl/worksheets/sheet1.xml') {
        const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
        const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
        const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
        const slice = bytes.subarray(dataStart, dataStart + compSize);
        if (compression === 0) {
          entries[name] = td.decode(slice);
        } else if (compression === 8) {
          const raw = await inflateRawBytes(slice);
          entries[name] = td.decode(raw);
        }
      }
    }
    return entries;
  }

  function colRefToIndex(ref) {
    const letters = String(ref || '').replace(/\d+/g, '').toUpperCase();
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return Math.max(0, idx - 1);
  }

  function excelSerialToISO(serial) {
    const num = Number(serial);
    if (!Number.isFinite(num) || num < 10000 || num > 65000) return '';
    // Base Excel 1899-12-30
    const ms = Date.UTC(1899, 11, 30) + Math.round(num) * 86400000;
    const d = new Date(ms);
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  }

  function normalizeImportedBirthDate(val) {
    const s = String(val || '').trim();
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const br = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
    if (br) {
      let yr = br[3];
      if (yr.length === 2) yr = Number(yr) > 30 ? '19' + yr : '20' + yr;
      return `${yr}-${br[2].padStart(2, '0')}-${br[1].padStart(2, '0')}`;
    }
    if (/^\d{5}(\.\d+)?$/.test(s)) return excelSerialToISO(s);
    return '';
  }

  function parseCsvRows(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '');
    const firstLine = clean.split(/\r?\n/).find((l) => l.trim().length > 0) || '';
    const sep = (firstLine.split(';').length > firstLine.split(',').length) ? ';' : ',';
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const next = clean[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { cell += '"'; i++; }
        else if (ch === '"') { inQuotes = false; }
        else { cell += ch; }
      } else {
        if (ch === '"') { inQuotes = true; }
        else if (ch === sep) { row.push(cell.trim()); cell = ''; }
        else if (ch === '\r' && next === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = ''; i++; }
        else if (ch === '\n') { row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
        else { cell += ch; }
      }
    }
    if (cell.length || row.length) {
      row.push(cell.trim());
      rows.push(row);
    }
    return rows;
  }

  async function parseXlsxRows(arrayBuffer) {
    const entries = await unzipXlsxEntries(arrayBuffer);
    const sheetXml = entries['xl/worksheets/sheet1.xml'];
    if (!sheetXml) throw new Error('Aba principal (sheet1.xml) não encontrada no arquivo .xlsx.');

    const parser = new DOMParser();
    const sharedStrings = [];
    if (entries['xl/sharedStrings.xml']) {
      const ssDoc = parser.parseFromString(entries['xl/sharedStrings.xml'], 'application/xml');
      const sis = ssDoc.getElementsByTagName('si');
      for (let i = 0; i < sis.length; i++) {
        const ts = sis[i].getElementsByTagName('t');
        let txt = '';
        for (let j = 0; j < ts.length; j++) txt += ts[j].textContent || '';
        sharedStrings.push(txt);
      }
    }

    const shDoc = parser.parseFromString(sheetXml, 'application/xml');
    const rowNodes = shDoc.getElementsByTagName('row');
    const rows = [];
    for (let r = 0; r < rowNodes.length; r++) {
      const cells = rowNodes[r].getElementsByTagName('c');
      const rowArr = [];
      for (let c = 0; c < cells.length; c++) {
        const cellNode = cells[c];
        const colIdx = colRefToIndex(cellNode.getAttribute('r'));
        const type = cellNode.getAttribute('t');
        let val = '';
        if (type === 'inlineStr') {
          const tNodes = cellNode.getElementsByTagName('t');
          for (let j = 0; j < tNodes.length; j++) val += tNodes[j].textContent || '';
        } else {
          const vNode = cellNode.getElementsByTagName('v')[0];
          const rawVal = vNode ? (vNode.textContent || '') : '';
          val = (type === 's') ? (sharedStrings[Number(rawVal)] || '') : rawVal;
        }
        rowArr[colIdx] = String(val || '').trim();
      }
      rows.push(rowArr.map((x) => (x == null ? '' : x)));
    }
    return rows;
  }

  function extractAthletesFromRows(rows) {
    let headerIdx = -1;
    for (let i = 0; i < Math.min(rows.length, 20); i++) {
      const joined = rows[i].map((c) => String(c || '').toLowerCase()).join('|');
      if (joined.includes('nome') && (joined.includes('cpf') || joined.includes('curso') || joined.includes('nascimento') || joined.includes('rg'))) {
        headerIdx = i;
        break;
      }
    }
    if (headerIdx < 0) return [];

    const headers = rows[headerIdx].map((h) => String(h || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    const findCol = (...patterns) => headers.findIndex((h) => patterns.some((p) => h.includes(p)));

    const cName = findCol('nome', 'atleta');
    const cRg = findCol('rg');
    const cCpf = findCol('cpf');
    const cBirth = findCol('nasc', 'anivers');
    const cMat = findCol('matric');
    const cCurso = findCol('curso');
    const cGroup = findCol('grupo', 'equipe', 'categ');
    const cPhone = findCol('fone', 'cel', 'whatsapp', 'tel');
    const cEmergName = findCol('emergencia', 'responsavel');
    const cEmergPhone = findCol('fone emerg', 'tel emerg');
    const cBlood = findCol('sang');

    const extracted = [];
    let currentSectionGroup = 'Principal';

    for (let i = headerIdx + 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || !r.length) continue;
      const nonEmpty = r.filter((c) => String(c || '').trim() !== '');
      if (!nonEmpty.length) {
        if (extracted.length >= 6) currentSectionGroup = 'Base';
        continue;
      }
      const firstCell = String(r[0] || '').toUpperCase();
      if (firstCell.includes('PERCENTUAL DE ARREMESSO') || firstCell === 'ATLETA' || firstCell === 'TOTAL') {
        break;
      }
      const name = String(r[cName >= 0 ? cName : 0] || '').trim();
      if (!name || name.toLowerCase() === 'nome') continue;

      const curso = cCurso >= 0 ? String(r[cCurso] || '').trim() : '';
      let group = cGroup >= 0 ? String(r[cGroup] || '').trim() : '';
      if (!group) {
        group = curso.toLowerCase() === 'base' ? 'Base' : currentSectionGroup;
      } else {
        group = group.toLowerCase().includes('base') ? 'Base' : 'Principal';
      }

      extracted.push({
        name,
        rg: cRg >= 0 ? String(r[cRg] || '').trim() : '',
        cpf: cCpf >= 0 ? String(r[cCpf] || '').trim() : '',
        birthDate: cBirth >= 0 ? normalizeImportedBirthDate(r[cBirth]) : '',
        matricula: cMat >= 0 ? String(r[cMat] || '').trim() : '',
        curso: curso || (group === 'Base' ? 'Base' : 'UFRPE'),
        group,
        phone: cPhone >= 0 ? String(r[cPhone] || '').trim() : '',
        emergencyName: cEmergName >= 0 ? String(r[cEmergName] || '').trim() : '',
        emergencyPhone: cEmergPhone >= 0 ? String(r[cEmergPhone] || '').trim() : '',
        bloodType: cBlood >= 0 ? String(r[cBlood] || '').trim() : ''
      });
    }
    return extracted;
  }

  async function importAthletesFromFile(file) {
    const ext = String(file.name || '').toLowerCase();
    let rows = [];
    if (ext.endsWith('.xlsx')) {
      const ab = await file.arrayBuffer();
      rows = await parseXlsxRows(ab);
    } else {
      const txt = await file.text();
      rows = parseCsvRows(txt);
    }
    return extractAthletesFromRows(rows);
  }

  global.RuralSpreadsheetImport = {
    importAthletesFromFile,
    parseCsvRows,
    parseXlsxRows,
    extractAthletesFromRows,
    normalizeImportedBirthDate
  };

  /* -----------------------------------------------------------------------
     4. GERADOR DE QR CODE 100% OFFLINE (ISO/IEC 18004 · BYTE MODE · EC-L)
     Suporta URLs de até 152 bytes (Versões 1 a 7) em SVG puro sem internet
     ----------------------------------------------------------------------- */
  const QR_VERSIONS_L = [
    null,
    { size: 21, dataCW: 19, ecCW: 7, blocks: 1, align: [] },
    { size: 25, dataCW: 34, ecCW: 10, blocks: 1, align: [6, 18] },
    { size: 29, dataCW: 55, ecCW: 15, blocks: 1, align: [6, 22] },
    { size: 33, dataCW: 80, ecCW: 20, blocks: 1, align: [6, 26] },
    { size: 37, dataCW: 108, ecCW: 26, blocks: 1, align: [6, 30] },
    { size: 41, dataCW: 136, ecCW: 18, blocks: 2, align: [6, 34] },
    { size: 45, dataCW: 156, ecCW: 20, blocks: 2, align: [6, 22, 38] }
  ];

  // GF(256) com polinômio primitivo 0x11D
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
      rem[ecLen - 1] = 0;
      for (let j = 0; j < ecLen; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return rem;
  }

  function makeQRMatrix(text) {
    const bytes = new TextEncoder().encode(String(text || ''));
    let ver = -1;
    for (let v = 1; v < QR_VERSIONS_L.length; v++) {
      // 4 bits modo + 8 bits tamanho + bytes*8 + 4 bits terminador <= dataCW*8
      if (bytes.length + 2 <= QR_VERSIONS_L[v].dataCW) {
        ver = v;
        break;
      }
    }
    if (ver < 0) throw new Error('Texto excede capacidade do QR Code offline.');

    const spec = QR_VERSIONS_L[ver];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    bytes.forEach((b) => pushBits(b, 8));
    const maxBits = spec.dataCW * 8;
    for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCW = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCW.push(b);
    }
    let padToggle = 0;
    while (dataCW.length < spec.dataCW) {
      dataCW.push(padToggle % 2 === 0 ? 0xec : 0x11);
      padToggle++;
    }

    // Divide em blocos e intercala data + EC
    const blockSize = Math.floor(spec.dataCW / spec.blocks);
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let b = 0; b < spec.blocks; b++) {
      const slice = dataCW.slice(offset, offset + blockSize);
      offset += blockSize;
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, spec.ecCW));
    }

    const codewords = [];
    for (let i = 0; i < blockSize; i++) {
      for (let b = 0; b < spec.blocks; b++) codewords.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < spec.ecCW; i++) {
      for (let b = 0; b < spec.blocks; b++) codewords.push(ecBlocks[b][i]);
    }

    const size = spec.size;
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setMod = (r, c, dark, funcFlag) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      grid[r][c] = dark ? 1 : 0;
      if (funcFlag) isFunc[r][c] = 1;
    };

    const drawFinder = (top, left) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = top + r, cc = left + c;
          if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
          const dark =
            (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
            (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          setMod(rr, cc, dark, true);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    const aligns = spec.align;
    for (let i = 0; i < aligns.length; i++) {
      for (let j = 0; j < aligns.length; j++) {
        const ar = aligns[i], ac = aligns[j];
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setMod(ar + dr, ac + dc, dark, true);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setMod(6, i, i % 2 === 0, true);
      if (!isFunc[i][6]) setMod(i, 6, i % 2 === 0, true);
    }

    // Dark module + reserva de format info
    setMod(size - 8, 8, true, true);
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setMod(8, i, false, true);
      if (!isFunc[i][8]) setMod(i, 8, false, true);
    }
    for (let i = size - 8; i < size; i++) {
      if (!isFunc[8][i]) setMod(8, i, false, true);
      if (!isFunc[i][8]) setMod(i, 8, false, true);
    }
    if (ver >= 7) {
      // Version 7 info bits: 0x07C94 (18 bits)
      const vBits = 0x07c94;
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >>> i) & 1) === 1;
        const a = Math.floor(i / 3), b = size - 11 + (i % 3);
        setMod(a, b, bit, true);
        setMod(b, a, bit, true);
      }
    }

    // Preenche bits em zigue-zague + aplica máscara 0 ((r+c)%2===0)
    const allBits = [];
    codewords.forEach((cw) => {
      for (let b = 7; b >= 0; b--) allBits.push((cw >>> b) & 1);
    });
    let bitIdx = 0;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const r = upward ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFunc[r][c]) {
            const rawBit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            const masked = ((r + c) % 2 === 0) ? (rawBit ^ 1) : rawBit;
            grid[r][c] = masked;
          }
        }
      }
      upward = !upward;
    }

    // Format Info para EC-L (01) + Mask 0 (000) -> 0b111011111000100 (0x77C4)
    const fmt = 0x77c4;
    const fmtBits = [];
    for (let i = 14; i >= 0; i--) fmtBits.push((fmt >>> i) & 1);
    // Cópia 1 (ao redor do finder superior esquerdo)
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    coords1.forEach(([r, c], i) => { grid[r][c] = fmtBits[i]; });
    // Cópia 2 (inferior esquerdo + superior direito)
    const coords2 = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8], [size - 5, 8], [size - 6, 8], [size - 7, 8],
      [8, size - 8], [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4], [8, size - 3], [8, size - 2], [8, size - 1]
    ];
    coords2.forEach(([r, c], i) => { grid[r][c] = fmtBits[i]; });

    return grid;
  }

  function renderQRSvg(text, pixelSize) {
    const grid = makeQRMatrix(text);
    const n = grid.length;
    const quiet = 3;
    const dim = n + quiet * 2;
    const px = pixelSize || 220;
    let paths = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="QR Code Check-in Rural Hoops"><rect width="${dim}" height="${dim}" fill="#ffffff" rx="2"/><path d="${paths}" fill="#06162d"/></svg>`;
  }

  global.RuralQR = {
    makeQRMatrix,
    renderQRSvg
  };

  /* -----------------------------------------------------------------------
     5. CONECTOR BACKGROUND WEB PUSH (NETLIFY FUNCTIONS + VAPID)
     ----------------------------------------------------------------------- */
  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
    return outputArray;
  }

  async function subscribeBackgroundWebPush(roleLabel) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      return { ok: false, reason: 'unsupported' };
    }
    if (['localhost', '127.0.0.1'].includes(global.location.hostname)) {
      return { ok: false, reason: 'local-preview' };
    }
    try {
      const cfgResp = await fetch('/.netlify/functions/push-subscribe', { method: 'GET' });
      if (!cfgResp.ok) return { ok: false, reason: 'endpoint-unavailable' };
      const cfg = await cfgResp.json();
      if (!cfg.vapidPublicKey) return { ok: false, reason: 'vapid-not-configured' };

      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(cfg.vapidPublicKey)
        });
      }
      await fetch('/.netlify/functions/push-subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: sub.toJSON(),
          role: roleLabel || 'member',
          deviceId: getDeviceId()
        })
      });
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: e.message || 'error' };
    }
  }

  async function broadcastBackgroundWebPush(title, body, category) {
    if (!navigator.onLine || ['localhost', '127.0.0.1'].includes(global.location.hostname)) {
      return { ok: false, skipped: true };
    }
    const staffToken = getStaffApiToken();
    if (!staffToken) {
      return { ok: false, reason: 'staff-auth-required' };
    }
    try {
      const resp = await fetch('/.netlify/functions/push-broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-rural-staff-token': staffToken
        },
        body: JSON.stringify({ title, body, category: category || 'training' })
      });
      return { ok: resp.ok, status: resp.status };
    } catch (e) {
      return { ok: false };
    }
  }

  global.RuralWebPush = {
    subscribeBackgroundWebPush,
    broadcastBackgroundWebPush
  };
})(typeof window !== 'undefined' ? window : globalThis);
