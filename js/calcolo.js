/* USAR-SHORE · motore di calcolo. Ideata e realizzata da Alessio Corvino */
'use strict';
const cm = m => Math.round(m * 100);
const fmtM = c => (c / 100).toLocaleString('it-IT', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' m';
const fmtKg = k => k == null ? '—' : Math.round(k).toLocaleString('it-IT') + ' kg';
const ft = c => c / 30.48;

/* combinazioni di prolunghe ammesse */
function prolungheAmmesse(strut) {
  const out = [[]];
  if (strut.sis === 'paratech' && strut.fam === 'acme') {
    const ex = PEZZI.filter(p => p.tipo === 'prolunga' && p.sis === 'paratech' && p.fam === 'acme');
    ex.forEach(a => out.push([a]));
    ex.forEach((a, i) => ex.slice(i).forEach(b => { if (a.len + b.len <= 91) out.push([a, b]); }));
  } else if (strut.sis === 'paratech' && strut.fam === 'long') {
    PEZZI.filter(p => p.tipo === 'prolunga' && p.fam === 'long').forEach(a => out.push([a]));
  } else if (strut.sis === 'airshore') {
    PEZZI.filter(p => p.tipo === 'prolunga' && p.sis === 'airshore' && p.len <= strut.maxProl).forEach(a => out.push([a]));
  }
  return out;
}

/* carico di lavoro di un puntello (solo Paratech) */
function portata(strut, exts, lenCm) {
  if (strut.sis !== 'paratech') return {kg: null, nota: 'portata da verificare (tabella Vetter/Hurst non disponibile)'};
  const f = Math.ceil(ft(lenCm) - 0.001);
  if (strut.fam === 'acme') {
    if (f > 12) return {kg: null, nota: 'oltre 3,66 m: fuori tabella', ko: true};
    return {kg: PORTATA_ACME[Math.max(2, f)], nota: 'Tab. 2-7 Paratech'};
  }
  const own = PORTATA_LONG[strut.id], big = PORTATA_LONG['P-LG1016'];
  const pick = (tab) => { const ks = Object.keys(tab).map(Number); const k = Math.max(f, Math.min(...ks)); return k > Math.max(...ks) ? null : tab[k]; };
  let kg = exts.length && f >= 12 ? pick(big) : pick(own);
  if (kg == null && exts.length) kg = pick(big);
  if (kg == null) return {kg: null, nota: 'fuori tabella', ko: true};
  return {kg, nota: exts.length ? 'Tab. 1-2 Paratech (con prolunga: indicativo)' : 'Tab. 1-2 Paratech'};
}

/* tutte le soluzioni per coprire needCm con un puntello del sistema */
function soluzioni(sis, needCm, opz = {}) {
  const out = [];
  PEZZI.filter(p => p.sis === sis && p.tipo === 'puntello' && (!opz.fam || opz.fam.includes(p.fam)) && (!opz.solo || opz.solo.includes(p.id)))
    .forEach(s => prolungheAmmesse(s).forEach(ex => {
      if (opz.noProl && ex.length) return;
      const add = ex.reduce((a, e) => a + e.len, 0);
      const lo = s.min + add, hi = s.max + add - 1;
      if (needCm < lo || needCm > hi) return;
      if (s.fam === 'long' && needCm > 488) return;
      const corsa = (needCm - lo) / Math.max(1, hi - lo);
      let score = ex.length * 100 + s.max / 20 + Math.abs(corsa - 0.5) * 20 + add / 10;
      if (s.fam === 'long' && opz.preferAcme) score += 60;
      if (s.id.startsWith('P-LS')) score += 5; // a parità, AcmeThread
      out.push({strut: s, ext: ex, len: needCm, score, prolBasso: ex.some(e => e.soloBasso)});
    }));
  return out.sort((a, b) => a.score - b.score);
}

/* sceglie la migliore soluzione disponibile per n pezzi, consumando l'inventario di lavoro */
function scegli(sis, needCm, n, inv, opz = {}) {
  const tutte = soluzioni(sis, needCm, opz);
  const unita = s => Math.min(Math.floor((inv[s.strut.id] || 0)), ...conta(s.ext).map(([id, q]) => Math.floor((inv[id] || 0) / q)));
  const disp = tutte.find(s => unita(s) >= n);
  let best = disp;
  if (!best) { // nessuna basta per tutti: quella che ne fa di più con il materiale che c'è
    const parz = tutte.map(s => ({s, u: unita(s)})).filter(x => x.u > 0).sort((a, b) => b.u - a.u || a.s.score - b.s.score);
    best = parz.length ? parz[0].s : tutte[0] || null;
  }
  if (best) { const k = disp ? n : Math.min(n, Math.max(0, unita(best))); // consuma solo i pezzi che esistono davvero
    inv[best.strut.id] = (inv[best.strut.id] || 0) - k; conta(best.ext).forEach(([id, q]) => inv[id] = (inv[id] || 0) - q * k); }
  return best ? Object.assign({}, best, {disponibile: !!disp, n, ideale: tutte[0], alternative: tutte.slice(0, 4)}) : null;
}
function conta(ext) { const m = {}; ext.forEach(e => m[e.id] = (m[e.id] || 0) + 1); return Object.entries(m); }
function descr(sol) {
  if (!sol) return '—';
  return sol.strut.nome + (sol.ext.length ? ' + ' + sol.ext.map(e => e.nome.replace('Prolunga ', 'prol. ')).join(' + ') : '');
}

/* materiale: somma richieste */
function Materiale() { this.m = {}; this.extra = []; }
Materiale.prototype.add = function (id, q) { if (q > 0) this.m[id] = (this.m[id] || 0) + q; return this; };
Materiale.prototype.sol = function (s) { if (!s) return this; this.add(s.strut.id, s.n); conta(s.ext).forEach(([id, q]) => this.add(id, q * s.n)); return this; };
Materiale.prototype.nota = function (t) { this.extra.push(t); return this; };
Materiale.prototype.mancanti = function (inv) { return Object.entries(this.m).filter(([id, q]) => (inv[id] || 0) < q).map(([id, q]) => ({id, q, ha: inv[id] || 0, manca: q - (inv[id] || 0)})); };

/* ---------- CALCOLO PER CONFIGURAZIONE ---------- */
function calcola(cfg, sis, v, inventario) {
  const inv = Object.assign({}, inventario);
  const R = {righe: [], check: [], mat: new Materiale(), unita: null, sol: []};
  const ok = t => R.check.push({l: 'ok', t}), warn = t => R.check.push({l: 'warn', t}), ko = t => R.check.push({l: 'ko', t});
  const S = SISTEMI[sis];
  const accAir = (v.ingombro != null ? v.ingombro : 10);
  if (S.noPortate && cfg !== 'trincea') warn('Portate Airshore «da verificare»: il manuale 11/2014 non le riporta. Non usare valori di altri sistemi.');

  const basiPT = v.basi === 'u' ? ['P-CH4', 'P-CH4'] : v.basi === 'rigida' ? ['P-RB6', 'P-RB6'] : ['P-SB6', 'P-SB6'];
  const aggBasi = sis === 'paratech' ? basiPT.reduce((a, id) => a + P[id].agg, 0) : accAir;

  if (['finestra', 'verticale', 'orizzontale'].includes(cfg)) {
    const D = cm(v.D || 0), tT = v.tT || 0, tB = v.tB || 0;
    if (!D) return null;
    const need = D - tT - tB - aggBasi;
    let n, unitaTxt;
    if (cfg === 'finestra') { n = (v.W || 0) > 2.4 ? 3 : 2; unitaTxt = n + ' montanti'; }
    else if (cfg === 'verticale') { n = Math.max(3, Math.ceil((v.L || 0) / 1.2) + 1); unitaTxt = null; }
    else { const righe = (v.H || 0) > 2 ? 3 : 2, campate = Math.max(1, Math.ceil((v.L || 0) / 1.2)); n = righe * campate; unitaTxt = campate + ' coppie di travi a muro × ' + righe + ' puntelli'; }
    let sol = scegli(sis, need, n, Object.assign({}, inv), {preferAcme: true});
    let pt = sol ? portata(sol.strut, sol.ext, need) : null;
    if (cfg === 'verticale' && v.carico && pt && pt.kg) {
      const nCar = Math.ceil(v.carico / pt.kg);
      if (nCar > n) { n = nCar; sol = scegli(sis, need, n, Object.assign({}, inv), {preferAcme: true}); }
    }
    if (cfg === 'verticale') unitaTxt = n + ' puntelli, interasse ' + fmtM(cm((v.L || 0) / Math.max(1, n - 1)));
    R.righe.push(['Lunghezza puntello (tra le basi)', fmtM(need)]);
    if (!sol) { ko('Nessuna combinazione del sistema copre ' + fmtM(need) + '. Cambia sistema, spessori o configurazione.'); return R; }
    R.sol.push(sol); R.righe.push(['Puntello', descr(sol)]);
    R.righe.push(['Basi', sis === 'paratech' ? basiPT.map(id => P[id].nome).join(' + ') : 'testina + snodo/piastra (ingombro ' + accAir + ' cm)']);
    R.righe.push(['Quanti', unitaTxt]); R.unita = n;
    if (pt) { R.righe.push(['Portata per puntello', pt.kg ? fmtKg(pt.kg) + ' · ' + pt.nota : pt.nota]); if (pt.kg) R.righe.push(['Portata totale indicativa', fmtKg(pt.kg * n)]); if (pt.ko) ko('Lunghezza fuori dalle tabelle del costruttore.'); }
    if (v.carico) { if (pt && pt.kg) (pt.kg * n >= v.carico ? ok : ko)('Carico stimato ' + fmtKg(v.carico) + (pt.kg * n >= v.carico ? ' ≤ ' : ' > ') + 'portata ' + fmtKg(pt.kg * n)); }
    R.mat.sol(Object.assign({}, sol, {n}));
    if (sis === 'paratech') basiPT.forEach(id => R.mat.add(id, n)); else R.mat.add('A-HEAD', n).add('A-SC', n);
    if (cfg === 'finestra') {
      R.righe.push(['Trave di testa', 'almeno ' + Math.max(10, Math.ceil((v.W || 0) / 0.3 * 2.5)) + ' cm di altezza']);
      if ((v.W || 0) > 1.2) warn('Luce oltre 1,20 m: la trave di testa la dimensiona lo Structures Specialist.'); else ok('Luce entro 1,20 m.');
      if (v.carico > 900) warn('Carico oltre 900 kg su puntelli ad aria per finestra: consultare lo StS.');
      R.mat.nota('trave di testa e trave di base in legno, cunei, chiodi');
    }
    if (cfg === 'verticale') { if (sis === 'paratech') R.mat.add('P-NAIL', Math.ceil(n / 2)); R.mat.nota('trave di testa, trave di base, tavole 5×15 per controventi a X, chiodi'); if (n >= 3) ok('Almeno 3 puntelli con controventi a X.'); }
    if (cfg === 'orizzontale') { R.mat.nota('travi a muro 10×10 o 15×15, tavole 5×15 per controventi, chiodi'); ok('Interasse di riferimento ≤ 1,20 m.'); }
    if (sol.prolBasso) warn('Prolunga ' + sol.ext.map(e => e.nome).join('') + ': solo in basso, sul lato del tubo (puntello capovolto).');
    if (!sol.disponibile) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
    return R;
  }

  if (cfg === 'trincea') {
    const Hd = v.H || 0, W = v.D || 0, Lt = v.L || 0, suolo = v.suolo || 'C'; if (!Hd || !W) return null;
    const need = cm(W) - (v.tT || 0) - (v.tB || 0) - aggBasi, ft = x => x / 0.3048;
    const bandaP = [8, 12, 16, 20].find(b => ft(Hd) <= b), bandaL = [4, 8, 12].find(b => ft(W) <= b);
    let hs = 1.2, vs = 1.2, fuori = false;
    if (!bandaP) { ko('Profondità oltre 6,10 m: fuori dalle tabelle. Serve un sistema progettato.'); fuori = true; }
    else if (!bandaL) { ko('Larghezza oltre 3,66 m: fuori dalle tabelle. Serve un sistema progettato.'); fuori = true; }
    else { const c = TRINCEA_TAB[suolo][bandaP][bandaL];
      if (!c) { ko('Terreno ' + suolo + ' con questa profondità e larghezza: non ammesso dalla tabella (NA). Serve un sistema progettato.'); fuori = true; }
      else { hs = c[0] * 0.3048; vs = c[1] * 0.3048; } }
    const righe = Hd <= 1.2 ? 1 : Math.max(2, Math.ceil((Hd - 1.2) / vs) + 1), colonne = Lt <= 1.25 ? 1 : Math.ceil(Lt / hs) + 1, n = righe * colonne;
    R.righe.push(['Terreno', suolo + ' · ' + SUOLI[suolo]]);
    R.righe.push(['Lunghezza puntello (tra le basi)', fmtM(need)]);
    if (!fuori) R.righe.push(['Interasse massimo', 'orizzontale ' + fmtM(cm(hs)) + ' · verticale ' + fmtM(cm(vs)) + (sis === 'airshore' ? ' (riferimento Paratech)' : '')]);
    R.righe.push(['Puntelli', righe + ' in altezza × ' + colonne + ' lungo lo scavo = ' + n]);
    R.righe.push(['Posizione', righe === 1 ? 'a metà profondità' : 'il primo a 0,60 m dal bordo, l\'ultimo a 0,60 m dal fondo']);
    const sol = scegli(sis, need, n, Object.assign({}, inv), sis === 'paratech' ? {fam: ['acme']} : {});
    if (!sol) { ko('Nessun puntello ' + (sis === 'paratech' ? 'LockStroke/AcmeThread ' : '') + 'copre ' + fmtM(need) + '.'); return R; }
    R.sol.push(sol); R.righe.push(['Puntello', descr(sol)]);
    R.righe.push(['Pressione di posa', sis === 'paratech' ? (suolo === 'A' ? '10,3 bar (150 psi)' : suolo === 'B' ? '13,8 bar (200 psi)' : 'non indicata dal manuale per terreno C') : '10 bar consigliati (comando da 10 bar)']);
    R.unita = n; R.mat.sol(Object.assign({}, sol, {n}));
    if (sis === 'paratech') basiPT.forEach(id => R.mat.add(id, n)); else R.mat.add('A-HEAD', n).add('A-SC', n);
    R.mat.nota('pannelli in multistrato con tavoloni verticali (2 per ogni colonna di puntelli), tavole sul bordo, scala, cunei, chiodi');
    if (sis === 'paratech') { ok('Solo LockStroke/AcmeThread: tabelle Paratech per la trincea (coeff. 4:1).');
      if (suolo === 'C') warn('Terreno C: il manuale Paratech non indica la pressione di posa. Decide il responsabile.');
      if (!PEZZI.some(p => p.sis === 'paratech' && p.fam === 'acme' && p.tipo === 'puntello' && (inv[p.id] || 0) > 0)) ko('In inventario non ci sono LockStroke né AcmeThread: i LongShore non sono previsti per la trincea.'); }
    else { warn('Airshore: il manuale non dà interassi per la trincea. Valori Paratech solo come riferimento: decide il responsabile.'); warn('Pressione in trincea 10 bar: solo con comando e tubo da 10 bar. Mai oltre 2,5 bar negli edifici.'); }
    if (Hd > 1.5) warn('Scavo oltre 1,50 m: nessuno entra prima che le pareti siano puntellate.');
    ok('Nessuno sotto il bordo: posa dall\'alto, dall\'alto verso il basso.');
    if (sol.prolBasso) warn('Prolunga ' + sol.ext.map(e => e.nome).join('') + ': solo in basso.');
    if (!sol.disponibile) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
    return R;
  }

  if (cfg === 'raker') {
    const H = cm(v.H || 0), a = (v.ang || 45) * Math.PI / 180; if (!H) return null;
    const Lr = Math.round(H / Math.sin(a)), Ls = Math.round(H / Math.tan(a));
    let n = Math.max(2, Math.ceil((v.L || 0) / 2.44) + 1); if (n % 2) n++;
    R.unita = n;
    R.righe.push(['Lunghezza puntone raker (indicativa)', fmtM(Lr)]);
    if (sis === 'paratech') {
      R.righe.push(['Lunghezza puntone di base (indicativa)', fmtM(Ls)]);
      const sr = scegli('paratech', Lr, n, inv, {fam: ['long']});
      const ss = scegli('paratech', Ls, n, inv, {fam: ['long']});
      R.righe.push(['Puntone raker', sr ? descr(sr) : 'nessuna combinazione']);
      R.righe.push(['Puntone di base', ss ? descr(ss) : 'nessuna combinazione']);
      if (!sr || !ss) { ko('Lunghezze fuori dalle combinazioni LongShore (min 1,83 m, max 4,88 m con 1 prolunga): cambia angolo o punto di inserimento.'); R.unita = null; }
      const nr = Math.ceil((H + 30) / 183);
      R.righe.push(['Rail', nr + ' × 1,83 m' + (nr > 1 ? ' + ' + (nr - 1) + ' giunto' : '')]);
      R.righe.push(['Raker', n + ' (' + (n / 2 === 1 ? '1 coppia' : n / 2 + ' coppie') + '), interasse ≤ 2,40 m']);
      const tab = RAKER_TAB[v.ang || 45]; const ks = Object.keys(tab).map(Number);
      const fr = Math.max(Math.min(...ks), Math.ceil(ft(Lr) - 0.001));
      if (fr > 16) ko('Puntone raker oltre 4,88 m: fuori dalle tabelle Paratech.');
      else { const [hm, kg] = tab[fr]; R.righe.push(['Limite costruttore (' + fr + ' ft · ' + (v.ang || 45) + '°)', 'H max ' + fmtM(cm(hm)) + ' · ' + fmtKg(kg) + ' per coppia']);
        (H / 100 <= hm ? ok : ko)('Punto di inserimento ' + fmtM(H) + (H / 100 <= hm ? ' ≤ ' : ' > ') + 'H max ' + fmtM(cm(hm)) + ' (Tab. 2-' + ((v.ang || 45) == 45 ? 1 : 2) + ')'); }
      if (Lr > 335) warn('Puntone raker oltre 3,35 m: aggiungere un controvento intermedio (SOG p. 3-31).');
      [sr, ss].forEach(s => s && R.mat.sol(s)); R.sol.push(sr, ss);
      R.mat.add('P-RAIL6', nr * n).add('P-SPLICE', (nr - 1) * n).add('P-LATCH', 2 * n).add('P-JUNC', n).add('P-HB12', n).add('P-RAB', n).add('P-NAIL', 2 * n);
      R.mat.nota('picchetti Ø 25 mm (almeno ' + (v.fondo === 'terra' ? 6 : 3) + ' per raker), tasselli Ø 12 mm per il rail, tavole 5×15/5×20, chiodi');
      if (v.fondo === 'terra') R.mat.nota('trave di contrasto 15×15 o 20×20 cm, lunga almeno 1,20 m, per ogni raker');
      if ([sr, ss].some(s => s && !s.disponibile)) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
    } else {
      const sr = scegli('airshore', Lr, n, inv, {solo: ['A-F', 'A-E']});
      R.righe.push(['Puntello lungo (raker)', sr ? descr(sr) : 'nessuna combinazione']);
      R.righe.push(['Puntello corto', 'ART-E4.5-7 + prolunga E24 (composizione del manuale)']);
      R.righe.push(['Raker', n + ' (' + (n / 2 === 1 ? '1 coppia' : n / 2 + ' coppie') + ')']);
      if (!sr) ko('Nessuna combinazione Airshore per ' + fmtM(Lr) + '.');
      if (H + 30 > 300) warn('Binario Airshore 2 × 1,5 m: il punto di inserimento deve stare entro il binario. «SLITTE» da misurare.');
      warn('Angolo dato dagli snodi P45/P60 sul binario: verificare la geometria con lo StS.');
      if (sr) { R.mat.sol(sr); R.sol.push(sr); if (sr.prolBasso) warn('Prolunga lunga solo in basso, sul lato del tubo.'); if (!sr.disponibile) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.'); }
      R.mat.add('A-E', n).add('A-E24', n).add('A-C45', n).add('A-P4560', 2 * n).add('A-RR', 2 * n).add('A-RRA', n).add('A-RRN', 2 * n).add('A-BPB12', n);
      R.mat.nota('legname robusto per controventi, morali contro lo scivolamento della base, viti/tasselli');
    }
    ok('Mai un raker da solo: minimo una coppia controventata.');
    return R;
  }

  if (cfg === 'colonna') {
    const H = cm(v.H || 0); if (!H) return null;
    const ing = v.ingombro != null ? v.ingombro : 15;
    const need = H - ing;
    const sol = scegli('airshore', need, 3, inv, {noProl: true, solo: ['A-A', 'A-E', 'A-F', 'A-AA', 'A-B', 'A-C', 'A-D']});
    R.righe.push(['Lunghezza puntelli', fmtM(need) + ' (altezza − ' + ing + ' cm di piastre e snodi)']);
    if (!sol) { ko('Nessun puntello ART copre ' + fmtM(need) + ' senza prolunga.'); return R; }
    R.sol.push(sol); R.unita = 1;
    R.righe.push(['Puntelli', '3 × ' + sol.strut.nome]); R.righe.push(['Piastre e snodi', '2 piastre ART-TH + 6 snodi ART-SC']);
    R.mat.sol(sol).add('A-TH', 2).add('A-SC', 6);
    ok('Ogni puntello con DUE spinotti di sicurezza.');
    if (!sol.disponibile) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
    return R;
  }

  if (cfg === 'tripode' || cfg === 'bipode') {
    const H = cm(v.H || 0); if (!H) return null;
    const r = cm(v.r || (v.H || 0) * 0.5);
    const gambe = cfg === 'tripode' ? 3 : 2;
    const ing = v.ingombro != null ? v.ingombro : (sis === 'paratech' ? 25 : 15);
    const L = Math.round(Math.sqrt(H * H + r * r)) - ing;
    const angolo = Math.round(Math.atan(r / H) * 180 / Math.PI);
    R.righe.push(['Lunghezza gambe', fmtM(L) + ' (inclinazione ' + angolo + '° dalla verticale)']);
    const sol = scegli(sis, L, gambe, inv, sis === 'paratech' ? {fam: ['long', 'acme']} : {});
    if (!sol) { ko('Nessuna combinazione copre ' + fmtM(L) + '.'); return R; }
    R.sol.push(sol); R.unita = 1; R.righe.push(['Gambe', gambe + ' × ' + descr(sol)]);
    if (sis === 'paratech' && cfg === 'tripode' && sol.strut.fam === 'long') { const f = Math.max(6, Math.ceil(ft(L) - 0.001));
      if (f <= 16) R.righe.push(['Portata tripode (4:1)', fmtKg(TRI_SPOT[f]) + ' · manuale kit tripode 22-796300']); else ko('Gambe oltre 4,88 m: fuori tabella tripode.'); }
    R.mat.sol(sol);
    if (sis === 'paratech') { if (cfg === 'tripode') R.mat.add('P-SPOT', 1).add('P-CONV', 1).add('P-RB12', 1).add('P-HB12', 3).add('P-CHAIN', 1); else R.mat.add('P-HB12', 2); }
    else { if (cfg === 'tripode') R.mat.add('A-TH', 1).add('A-C45', 6).add('A-BPB12', 3).add('A-CHAIN', 1); else R.mat.add('A-BIK', 2).add('A-BIP', 1); }
    if (angolo > 30) warn('Gambe molto aperte (' + angolo + '°): controlla lo scivolamento delle basi.');
    if (cfg === 'bipode') ko('Bipode non descritto nei manuali disponibili: composizione da far approvare allo StS.');
    warn('Appoggio provvisorio: va sostituito con il sistema completo appena possibile.');
    if (!sol.disponibile) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
    return R;
  }

  if (cfg === 'solaio') {
    const L1 = cm(v.L1 || 0), L2 = cm(v.L2 || 0); if (!L1 || !L2) return null;
    const ag = sis === 'paratech' ? P['P-SB12'].agg + P['P-RB6'].agg : accAir;
    const s1 = scegli(sis, L1 - ag, 2, inv, sis === 'paratech' ? {fam: ['acme', 'long'], preferAcme: true} : {});
    const s2 = scegli(sis, L2 - ag, 2, inv, sis === 'paratech' ? {fam: ['acme', 'long'], preferAcme: true} : {});
    R.unita = 2;
    R.righe.push(['Puntello corto (×2)', s1 ? descr(s1) : 'nessuna combinazione']);
    R.righe.push(['Puntello lungo (×2)', s2 ? descr(s2) : 'nessuna combinazione']);
    R.righe.push(['Puntellamenti', '2, a non più di 2,40 m']);
    [s1, s2].forEach(s => { if (s) { R.mat.sol(s); R.sol.push(s); } });
    if (sis === 'paratech') {
      const nr = Math.max(1, Math.ceil(cm(v.dist || 1.5) / 183));
      R.mat.add('P-RAIL6', nr * 2).add('P-SPLICE', (nr - 1) * 2).add('P-LATCH', 2).add('P-RB6', 4).add('P-RAB', 2).add('P-NAIL', 4);
      if (v.fondo === 'terra') { R.mat.m['P-LATCH'] = 0; R.mat.add('P-SB12', 4); R.mat.nota('fondo in terra: scavo parallelo al solaio e tavola 45×45×5 cm sotto ogni puntello'); }
    } else R.mat.add('A-HEAD', 4).add('A-SC', 4);
    R.mat.nota('trave di testa 10×10 o 15×15, tavole 5×15 per controventi, chiodi, picchetti');
    ok('Almeno due puntelli per puntellamento.'); warn('Solo se il solaio è ancora collegato alla struttura. Appoggio con portata limitata.');
    if (![s1, s2].every(s => s)) ko('Lunghezze fuori dalle combinazioni del sistema.');
    else if ([s1, s2].some(s => !s.disponibile)) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
    return R;
  }
  return null;
}

/* quante unità complete si possono montare con l'inventario */
function montabili(mat, inv, unita) {
  if (!unita) return null;
  let k = Infinity;
  Object.entries(mat.m).forEach(([id, q]) => { if (q <= 0 || !P[id] || P[id].verifica === 'non in elenco') return; k = Math.min(k, Math.floor((inv[id] || 0) / (q / unita))); });
  return k === Infinity ? null : k;
}
if (typeof module !== 'undefined') module.exports = {calcola, soluzioni, portata, montabili};
