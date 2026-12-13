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
  if (strut.sis !== 'paratech') { const k = [120, 240, 360].find(x => lenCm <= x); if (!k) return {kg: null, nota: 'oltre 3,60 m: nessun valore di prova Vetter', ko: true};
    return {kg: Math.round(PROVA_AIR[k] / 2), nota: 'metà del valore di prova Vetter ' + PROVA_AIR[k].toLocaleString('it-IT') + ' kg (coeff. 2:1): indicativo'}; }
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
  if (S.noPortate && !['trincea', 'cribbing'].includes(cfg)) warn('Portate Airshore indicative: metà dei valori di prova Vetter (coeff. 2:1 CNVVF, due perni). Controlla l\'etichetta del puntello; decide lo StS.');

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

  if (cfg === 'legno') {
    const tipo = v.tipo || 'Ritegno', cl = v.classe || 'A', H = v.H || 0; if (!H) return null;
    const sm = v.sm || 0.5, fr = v.L || 0, cun = sec => CUNEI[sec] ? CUNEI[sec].join('×') + ' cm' : '—';
    R.righe.push(['Scheda', {Ritegno: 'STOP-PR · ritegno', Contrasto: 'STOP-PC · contrasto', Solai: 'STOP-SB · sostegno solai (schema S)', Aperture: 'STOP-SA · aperture'}[tipo] + ' · classe ' + cl]);
    let sec = 0, n = null;
    if (tipo === 'Ritegno') {
      if (H > 7) { ko('Altezza oltre 7 m: serve un progetto specifico (scheda PR).'); return R; }
      const t = H <= 3 ? 'R1' : H <= 5 ? 'R2' : 'R3', T = STOP_PR[t], D = v.D || 1.5, b = v.base === 'lunga' ? 1 : 0;
      if (sm > 1) { ko('Muro oltre 1,00 m di spessore: fuori tabella (n.c.).'); return R; }
      const riga = T.D.find(([dm]) => D <= dm + 1e-9);
      R.righe.push(['Tipo', t + ' (altezza ' + T.H[0].toLocaleString('it-IT') + '–' + T.H[1].toLocaleString('it-IT') + ' m)']);
      R.righe.push(['Base a terra', fmtM(cm(T.B[b])) + (b ? ' (lunga)' : ' (corta)')]);
      if (!riga) { ko('Interasse ' + fmtM(cm(D)) + ' oltre il massimo della scheda per ' + t + ' (' + fmtM(cm(T.D[T.D.length - 1][0])) + ').'); return R; }
      sec = riga[1][sm <= 0.6 ? 's1' : 's2'][cl][b];
      if (!sec) { ko('Combinazione n.c. nella scheda: serve un progetto specifico.'); return R; }
      n = Math.max(2, Math.ceil(fr / D) + 1);
      const Lp = Math.sqrt(H * H + T.B[b] * T.B[b]);
      R.righe.push(['Puntone superiore', sec + '×' + sec + ' cm, lungo circa ' + fmtM(cm(Lp))]);
      R.righe.push(['Presidi', n + ' a interasse ≤ ' + fmtM(cm(D))]);
      R.righe.push(['Giunzioni', VITI_PR[sec] || '5 viti 6×240']);
      R.mat.nota(n + ' puntoni ' + sec + '×' + sec + ' da ' + fmtM(cm(Lp)) + ', ritti e basi della stessa sezione, traversi 10×10, tavoloni 5×20 (interasse max 1 m), tavole 2,5×12 per diagonali e rompitratta, picchetti e funghetti, viti');
      if (t === 'R3') warn('R3 tra 1,5 e 2,0 m di interasse: in alcuni casi la scheda dà n.c. Controlla la scheda originale.');
    } else if (tipo === 'Contrasto') {
      if ((v.Lc || 0) > 8) ko('Distanza tra le pareti oltre 8 m: fuori dalla scheda PC.');
      if (H > 9) { ko('Altezza totale oltre 9 m: fuori dalla scheda PC.'); return R; }
      const riga = STOP_PC.find(([hm]) => H <= hm), mod = v.modo === 'in scarico' ? 'scarico' : 'pari';
      const [im, s2] = riga[1][mod][cl][sm <= 0.6 ? 1 : 0]; sec = s2;
      n = Math.max(2, Math.ceil(fr / im) + 1);
      R.righe.push(['Contrasto', mod === 'pari' ? 'alla pari' : 'in scarico']);
      R.righe.push(['Sezione dei puntoni', sec + '×' + sec + ' cm']);
      R.righe.push(['Interasse massimo', fmtM(cm(im))]);
      if (v.Lc) R.righe.push(['Lunghezza puntone (distanza tra le pareti)', fmtM(cm(v.Lc))]);
      R.righe.push(['Presidi', n]);
      R.mat.nota('puntoni ' + sec + '×' + sec + ', longheroni a terra 15×15 o più, morali di controvento 10×10, tavoloni 5×20 con 3 viti 5×100, tavolato di protezione 5×20');
      warn('Ogni puntone al massimo 4 m e fino a 3 impalcati (scheda PC).');
    } else if (tipo === 'Solai') {
      const i = +(v.i || 1.5), luce = v.Lc || 0; if (!luce) { warn('Scrivi la luce del solaio (C).'); return R; }
      if (luce > 7) { ko('Luce oltre 7 m: fuori dalla scheda SB.'); return R; }
      const c = STOP_SB[i][[3, 4, 5, 6, 7].findIndex(x => luce <= x)];
      if (!c || !c[0]) { ko('Combinazione n.c. (luce ' + fmtM(cm(luce)) + ', interasse ' + fmtM(cm(i)) + '): riduci l\'interasse o serve un progetto.'); return R; }
      sec = c[0]; n = Math.max(2, Math.ceil(fr / i) + 1);
      R.righe.push(['Sezione dei ritti', sec + '×' + sec + ' cm · schema ' + c[1] + ' della scheda']);
      R.righe.push(['File di ritti', n + ' a interasse ' + fmtM(cm(i))]);
      if (H > 6) ko('Altezza oltre 6 m: fuori dalla scheda SB.');
      if (H > 4 && c[1] === 'S1') ko('Oltre 4 m di altezza lo schema S1 non si usa: passa a S2 (interasse più piccolo o scheda).');
      if (H > 4) warn('Tra 4 e 6 m: rompitratta a metà altezza (2 tavole 2,5×12 con 3 viti).');
      R.mat.nota('ritti ' + sec + '×' + sec + ' lunghi circa ' + fmtM(cm(H)) + ', traversi e correnti, controventi 2 tavole 2,5×12 con 3 viti 5×100');
      warn('Solai intermedi: si puntella dal piano più basso verso l\'alto.');
    } else {
      warn('Aperture (SA): la sezione dipende da larghezza dell\'apertura (fino a 3 m), solaio che grava e spessore del muro. Usa la tabella 1 della scheda STOP-SA.');
      sec = 13; R.righe.push(['Riferimento', 'sezioni minime 8–20 cm secondo tabella SA']);
      R.mat.nota('ritti e traversi della sezione da scheda SA, tavole 2,5×12 (3 viti 5×100) fino a 15×15, tavoloni 5×20 oltre, cunei');
    }
    if (sec) R.righe.push(['Cunei in coppia (TEC-CNL)', cun(sec)]);
    R.unita = n || 1;
    ok('Valori minimi del Vademecum STOP: verificali sulla scheda originale; decide il ROS / StS.');
    return R;
  }

  if (cfg === 'cribbing') {
    const H = cm(v.H || 0); if (!H) return null;
    const leg = v.legno === '15×15' ? 15 : 10, sp = leg === 15 ? 14 : 9, punti = v.tipo === '3×3' ? 9 : 4, n1 = v.tipo === '3×3' ? 3 : 2;
    const Lp = cm(v.Lp || (leg === 15 ? 0.9 : 0.6)), utile = Lp - 20, rap = v.instabile === 'sì' ? 2 : 3;
    const hMax = Math.min(rap * utile, leg === 15 ? 180 : 120), capP = leg === 15 ? 6800 : 2720, cap = capP * punti;
    const strati = Math.max(2, Math.ceil((H - 4) / sp)), pezzi = strati * n1;
    R.unita = 1;
    R.righe.push(['Catasta', v.tipo === '3×3' ? '3×3 (9 punti di contatto)' : '2×2 (4 punti di contatto)']);
    R.righe.push(['Legname', leg + '×' + leg + ' cm, pezzi da ' + fmtM(Lp) + ' (base utile ' + fmtM(utile) + ')']);
    R.righe.push(['Strati', strati + ' (spessore reale circa ' + sp + ' cm) + cunei in cima']);
    R.righe.push(['Pezzi di legno', pezzi + ' + ' + (punti === 9 ? 3 : 2) + ' coppie di cunei']);
    R.righe.push(['Altezza massima', fmtM(hMax) + ' (' + rap + ' volte la base utile, limite ' + (leg === 15 ? '1,80' : '1,20') + ' m)']);
    R.righe.push(['Portata indicativa', fmtKg(cap) + ' (' + fmtKg(capP) + ' per punto)']);
    (H <= hMax ? ok : ko)('Altezza ' + fmtM(H) + (H <= hMax ? ' ≤ ' : ' > ') + 'massimo ' + fmtM(hMax) + (H <= hMax ? '' : ': allarga la base (pezzi più lunghi, 3×3) o usa i puntelli'));
    if (v.carico) (v.carico <= cap ? ok : ko)('Carico ' + fmtKg(v.carico) + (v.carico <= cap ? ' ≤ ' : ' > ') + 'portata ' + fmtKg(cap) + (v.carico <= cap ? '' : ': usa 15×15 o 3×3, o più cataste'));
    warn('Portata valida solo se il carico appoggia su tutti i punti di contatto.');
    ok('Pezzi che sporgono almeno 10 cm agli incroci; strati alternati a 90°.');
    R.mat.nota(pezzi + ' pezzi ' + leg + '×' + leg + ' lunghi ' + fmtM(Lp) + ', ' + (punti === 9 ? 3 : 2) + ' coppie di cunei, tavola di base se il fondo non è solido');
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
    R.righe.push(['Pressione di posa', sis === 'paratech' ? (suolo === 'A' ? '10,3 bar (150 psi)' : suolo === 'B' ? '13,8 bar (200 psi)' : 'non indicata dal manuale per terreno C') : '8,4 bar raccomandati (centralina trincea 7,9–20 bar, CNVVF)']);
    if (sis === 'airshore') R.righe.push(['Moduli CNVVF', colonne + ' × (2 binari per trincea + 2 puntelli)']);
    R.unita = n; R.mat.sol(Object.assign({}, sol, {n}));
    if (sis === 'paratech') basiPT.forEach(id => R.mat.add(id, n)); else R.mat.add('A-TRR', 2 * colonne).add('A-SL23', 2 * n).add('A-CTRT', 1);
    if (sis === 'airshore') R.mat.nota('bombola d\'aria e riduttore, 2 corde per calare i binari');
    R.mat.nota('pannelli in multistrato con tavoloni verticali (2 per ogni colonna di puntelli), tavole sul bordo, scala, cunei, chiodi');
    if (sis === 'paratech') { ok('Solo LockStroke/AcmeThread: tabelle Paratech per la trincea (coeff. 4:1).');
      if (suolo === 'C') warn('Terreno C: il manuale Paratech non indica la pressione di posa. Decide il responsabile.');
      if (!PEZZI.some(p => p.sis === 'paratech' && p.fam === 'acme' && p.tipo === 'puntello' && (inv[p.id] || 0) > 0)) ko('In inventario non ci sono LockStroke né AcmeThread: i LongShore non sono previsti per la trincea.'); }
    else { warn('Airshore: il manuale CNVVF non dà interassi per la trincea. Valori Paratech solo come riferimento: decide il ROS.');
      if (righe > 2) warn('Ogni modulo CNVVF ha 2 puntelli: con questa profondità ne servono ' + righe + ' in altezza per colonna. Decide il ROS.');
      warn('Chi scende tra i binari lo fa solo con la pressione tenuta sui pulsanti; blocca un puntello alla volta con il perno (in trincea basta una spina). I pulsanti si rilasciano solo a puntello bloccato.'); }
    if (Hd > 1.5) warn('Scavo oltre 1,50 m: nessuno entra prima che le pareti siano puntellate.');
    ok('Nessuno sotto il bordo: posa dall\'alto, dall\'alto verso il basso.');
    if (sol.prolBasso) warn('Prolunga ' + sol.ext.map(e => e.nome).join('') + ': solo in basso.');
    if (!sol.disponibile) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
    return R;
  }

  if (cfg === 'raker' || cfg === 'stampella') {
    const st = cfg === 'stampella', nomeU = st ? 'stampella' : 'ritegno', nomeP = st ? 'stampelle' : 'ritegni';
    const H = cm(v.H || 0); if (!H) return null;
    const angT = sis === 'paratech' ? 90 - +(v.angG || 45) : +(v.angT || (v.ang ? 90 - v.ang : 45)), g = 90 - angT, t = angT * Math.PI / 180;
    const Lr = Math.round(H / Math.cos(t)), base = Math.round(H * Math.tan(t));
    const imax = sis === 'paratech' ? 2.44 : Math.min(2.43, (v.H || 0)); let n = Math.max(2, Math.ceil((v.L || 0) / imax) + 1);
    R.unita = n;
    R.righe.push(sis === 'paratech' ? ['Angolo con il terreno (Paratech)', g + '°'] : ['Angolo in alto (binario – puntello)', angT + '° · col terreno ' + g + '°']);
    R.righe.push(['Lunghezza puntello lungo (indicativa)', fmtM(Lr)]);
    R.righe.push(['Distanza della base dalla parete', fmtM(base)]);
    let Lc, Rb;
    if (st) {
      Rb = cm(v.R || (sis === 'paratech' ? 1.83 : 1.5));
      if (H - Rb < 30) { ko('Binario di ' + fmtM(Rb) + ' quasi a terra con inserimento a ' + fmtM(H) + ': usa il ritegno, oppure un binario più corto.'); R.unita = null; return R; }
      Lc = Math.round(Rb * Math.sin(t) / Math.sin(Math.PI - t - Math.PI / 4));
      R.righe.push(['Binario', fmtM(Rb) + ' · il fondo resta a ' + fmtM(H - Rb) + ' da terra']);
      R.righe.push(['Puntello corto (dallo snodo 45° in basso al puntello lungo)', fmtM(Lc)]);
    } else { Lc = base - 20; R.righe.push(['Puntello corto (a circa 20 cm da terra)', fmtM(Lc)]); }
    if (sis === 'paratech') {
      const sr = scegli('paratech', Lr, n, inv, {fam: ['long']});
      const ss = scegli('paratech', Lc, n, inv, st ? {} : {fam: ['long']});
      R.righe.push(['Puntello lungo', sr ? descr(sr) : 'nessuna combinazione']);
      R.righe.push(['Puntello corto', ss ? descr(ss) : 'nessuna combinazione']);
      if (!sr || !ss) { ko('Lunghezze fuori dalle combinazioni Paratech (LongShore min 1,83 m, max 4,88 m con 1 prolunga): cambia angolo o punto di inserimento.'); R.unita = null; }
      const nr = st ? Math.max(1, Math.ceil(Rb / 183)) : Math.ceil((H + 30) / 183);
      R.righe.push(['Binari', nr + ' × 1,83 m' + (nr > 1 ? ' + ' + (nr - 1) + ' giunto' : '') + ' per ' + nomeU]);
      R.righe.push([st ? 'Stampelle' : 'Ritegni', n + ', interasse ≤ ' + fmtM(cm(imax))]);
      { const tab = RAKER_TAB[g]; const ks = Object.keys(tab).map(Number);
        const fr = Math.max(Math.min(...ks), Math.ceil(ft(Lr) - 0.001));
        if (fr > 16) ko('Puntello lungo oltre 4,88 m: fuori dalle tabelle Paratech.');
        else { const [hm, kg] = tab[fr]; R.righe.push(['Limite costruttore (' + fr + ' ft · ' + g + '° col terreno)', 'H max ' + fmtM(cm(hm)) + ' · ' + fmtKg(kg) + ' ogni due']);
          (H / 100 <= hm ? ok : ko)('Punto di inserimento ' + fmtM(H) + (H / 100 <= hm ? ' ≤ ' : ' > ') + 'H max ' + fmtM(cm(hm)) + ' (Tab. 2-' + (g == 45 ? 1 : 2) + ')');
          if (st) warn('Le tabelle Paratech sono del ritegno: per la stampella la verifica spetta allo StS.'); } }
      if (Lr > 335) warn('Puntello lungo oltre 3,35 m: aggiungere un controvento intermedio (SOG p. 3-31).');
      [sr, ss].forEach(x => x && R.mat.sol(x)); R.sol.push(sr, ss);
      R.mat.add('P-RAIL6', nr * n).add('P-SPLICE', (nr - 1) * n).add('P-LATCH', 2 * n).add('P-HB12', n).add('P-RAB', n).add('P-NAIL', 2 * n);
      if (st) R.mat.add('P-CLC', n); else R.mat.add('P-JUNC', n);
      if ([sr, ss].some(x => x && !x.disponibile)) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
    } else {
      const sr = scegli('airshore', Lr, n, inv, {solo: ['A-F', 'A-E']});
      const ss = scegli('airshore', Lc, n, inv, {});
      R.righe.push(['Puntello lungo', sr ? descr(sr) : 'nessuna combinazione']);
      R.righe.push(['Puntello corto', ss ? descr(ss) : 'nessuna combinazione']);
      R.righe.push([st ? 'Stampelle' : 'Ritegni', n + ', interasse ≤ ' + fmtM(cm(imax))]);
      if (!sr || !ss) { ko('Nessuna combinazione Airshore per queste lunghezze: cambia angolo o punto di inserimento.'); R.unita = null; }
      [sr, ss].forEach(x => { if (x) { R.mat.sol(x); R.sol.push(x); if (x.prolBasso) warn('Prolunga 48" o 72" solo sul lato cilindro (valvola), solo su puntelli E ed F.'); } });
      if ([sr, ss].some(x => x && !x.disponibile)) ko('Con il materiale in inventario non basta: vedi pezzi mancanti.');
      R.mat.add(st ? 'A-RRC' : 'A-RRM', n).add('A-C45', 3 * n).add('A-P4560', 2 * n).add('A-RRN', 2 * n).add('A-RRA', n).add('A-BPB12', n);
      warn('Binario Airshore (' + (st ? '«SLITTE CORTE»' : '«SLITTE MEDIE»') + '): lunghezza da misurare; il punto di inserimento deve stare sul binario.');
      warn('Airshore: aria solo con la centralina da 2,4 bar; entrambi i perni inseriti (coefficiente 2:1).');
    }
    if (sis === 'paratech') { R.mat.nota('per ogni ' + nomeU + ': almeno 2 tondini d\'acciaio Ø 25 mm per la base incernierata; tavole 5×15 o 5×20 e chiodi per i controventi; tasselli o chiodi per fissare il binario al muro');
      if (v.fondo === 'terra') R.mat.nota('fondo instabile: trave 15×15 o 20×20 lunga 3 m dietro le basi angolari, con almeno 8 tondini Ø 25 mm (Paratech 2-3.1)');
      ok('Mai da solo: almeno due ' + nomeP + ' a non più di 2,44 m, controventati (Paratech).'); }
    else { R.mat.nota('per ogni ' + nomeU + ': 2 tondini d\'acciaio Ø 25 mm (1") per la piastra, morale 15×15 in contrasto con altri tondini, asse di legno dietro il binario; tavole incrociate e chiodi per collegare i ' + nomeP);
      if (v.fondo === 'terra') R.mat.nota('terreno cedevole: morale di contrasto più lungo e più tondini');
      ok('Mai da solo: almeno due ' + nomeP + (st ? ' collegate' : ' collegati') + ' con tavole incrociate (CNVVF).'); }
    ok('Assemblaggio a terra, fuori dall\'area di ribaltamento della parete.');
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
    else { if (cfg === 'tripode') R.mat.add('A-TRH', 1).add('A-C45', 6).add('A-BPB12', 3).add('A-CHAIN', 1); else R.mat.add('A-BIK', 2).add('A-BIP', 1); }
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
