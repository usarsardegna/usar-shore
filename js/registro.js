/* USAR-SHORE · registro puntellamenti, controlli, fabbisogno materiale, diritti.
   Ideata e realizzata da Alessio Corvino – Comando VVF Cagliari */
'use strict';
const ORE_CONTROLLO = 12;
const DIRITTI = [
  'USAR-SHORE è un\'iniziativa del Team USAR M Sardegna, non è un prodotto ufficiale del CNVVF né è approvata dai costruttori.',
  'Paratech® e Airshore® sono marchi dei rispettivi proprietari. Foto, disegni e tabelle sono dei costruttori (manuali Paratech e Vetter): sono riprodotti, citando la fonte, a solo scopo addestrativo e di supporto interno.',
  'Le regole di puntellamento sono tradotte e sintetizzate dalla USACE US&R Shoring Operations Guide (ed. 5.0, 2021), documento del governo degli Stati Uniti.',
  'Termini, configurazioni Airshore (colonna, ritegno, stampella, bipode, tripode, trincea), pressioni (2,4 bar; trincea 8,4 bar) e alcune foto sono tratti dal Manuale formazione USAR Medium del CNVVF (Direzione Centrale per la Formazione), per uso interno addestrativo.',
  'Il logo dei Vigili del Fuoco è del Corpo Nazionale dei Vigili del Fuoco; il logo Team USAR M Sardegna è del Team. Uso interno.',
  'Ideazione, testi, calcoli e realizzazione dell\'app: © 2026 VE Alessio Corvino – Comando VVF Cagliari.',
];
const reg = () => LS.get('us_reg', []);
const salvaReg = r => { try { const vecchi = Object.fromEntries(reg().map(x => [x.id, JSON.stringify(x)])); localStorage.setItem('us_reg', JSON.stringify(r)); r.forEach(x => { if (vecchi[x.id] !== JSON.stringify(x)) tacAccoda(x); }); tacInvia(); return true; } catch (e) { toast('Memoria piena: togli qualche foto o chiudi i puntellamenti smontati'); return false; } };
const oreDa = t => (Date.now() - t) / 3600000;
function scadenza(x) { const ult = Math.max(x.creato, ...x.controlli.map(c => c.t)); const ev = x.evento && x.evento > ult; return {ult, scaduto: ev || oreDa(ult) >= ORE_CONTROLLO, ev, mancano: ORE_CONTROLLO - oreDa(ult)}; }
const daControllare = () => reg().filter(x => !x.smontato && scadenza(x).scaduto);
const fmtOre = h => h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : Math.floor(h) + ' h ' + String(Math.round((h % 1) * 60)).padStart(2, '0') + ' min';
const fmtD = t => new Date(t).toLocaleString('it-IT', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});

/* ---------- posizione e struttura ---------- */
function prendiGPS(cb) {
  if (!navigator.geolocation) return toast('GPS non disponibile');
  toast('Ricerca posizione…');
  navigator.geolocation.getCurrentPosition(p => { const g = {lat: +p.coords.latitude.toFixed(6), lon: +p.coords.longitude.toFixed(6), acc: Math.round(p.coords.accuracy), t: Date.now()}; cb(g); toast('Posizione presa (±' + g.acc + ' m)'); },
    e => toast('Posizione non disponibile: ' + (e.code === 1 ? 'permesso negato' : 'segnale assente')), {enableHighAccuracy: true, timeout: 20000, maximumAge: 30000});
}
function gpsRilievo() { prendiGPS(g => { S.ril.gps = g; LS.set('us_rilievo', S.ril); rilievo(); }); }
const mappaLink = g => g ? `https://www.google.com/maps?q=${g.lat},${g.lon}` : '';

/* ---------- salva nel registro ---------- */
function salvaInRegistro() {
  const R = ULTIMO; if (!R) return toast('Inserisci prima le misure');
  const c = CONFIG[S.cfg], r = S.ril;
  $('#ris').insertAdjacentHTML('beforeend', `<div class="card" id="salvaBox" style="border:2px solid var(--blu)"><h3>Salva nel registro</h3>
   <div class="fld full"><label>Struttura / edificio (marcatura)<input type="text" id="rgS" value="${esc(r.struttura || '')}" placeholder="es. Struttura A, Via Roma 12"></label></div>
   <div class="fld"><label>Lato<small>1 = fronte (indirizzo), poi in senso orario</small></label><div class="seg">${[1, 2, 3, 4].map(n => `<button onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on');window._lato=${n}">${n}</button>`).join('')}</div></div>
   <div class="fld"><label>Piano<small>0 = terra, -1 interrato</small></label><input type="text" id="rgP" inputmode="numeric" value="0"></div>
   <div class="fld full"><label>Punto preciso<input type="text" id="rgN" placeholder="es. parete nord vano scala"></label></div>
   <button class="btn sec small" onclick="prendiGPS(g=>{window._gps=g;$('#rgG').textContent='📍 '+g.lat+', '+g.lon+' (±'+g.acc+' m)'})">📍 Prendi posizione GPS</button><div class="src" id="rgG">${r.gps ? '📍 ' + r.gps.lat + ', ' + r.gps.lon + ' (dal rilevamento)' : 'Posizione non ancora presa'}</div>
   <button class="btn verde" onclick="confermaSalva()">💾 Salva puntellamento</button></div>`);
  window._lato = null; window._gps = r.gps || null;
  $('#salvaBox').scrollIntoView({behavior: 'smooth'});
}
function confermaSalva() {
  const R = ULTIMO, r = S.ril, I = inv(S.sis);
  const x = {id: 'P' + Date.now().toString(36).toUpperCase(), creato: Date.now(), sis: S.sis, cfg: S.cfg, v: vals(S.cfg),
    luogo: r.luogo, operatore: r.operatore, tipo: r.tipo, danni: r.danni, note: r.note,
    struttura: $('#rgS').value.trim(), lato: window._lato, piano: $('#rgP').value.trim(), punto: $('#rgN').value.trim(), gps: window._gps,
    righe: R.righe, check: R.check, mat: R.mat.m, extra: R.mat.extra, foto: S.foto.slice(0, 3), controlli: [], eventi: [], smontato: null};
  S.ril.struttura = x.struttura; LS.set('us_rilievo', S.ril);
  const L = reg(); L.unshift(x); if (salvaReg(L)) { toast('Salvato nel registro: primo controllo entro ' + ORE_CONTROLLO + ' ore'); go('registro'); }
}

/* ---------- vista registro ---------- */
function registro() {
  const L = reg(), att = L.filter(x => !x.smontato), chi = L.filter(x => x.smontato);
  const card = x => { const sc = scadenza(x), c = CONFIG[x.cfg];
    const stato = x.smontato ? `<span class="pill" style="background:#eee;color:#555">smontato ${fmtD(x.smontato)}</span>`
      : sc.scaduto ? `<div class="alert ko">⚠ ${sc.ev ? 'EVENTO REGISTRATO: controllare subito' : 'CONTROLLO SCADUTO da ' + fmtOre(-sc.mancano)}</div>`
      : `<div class="alert ok">✔ Prossimo controllo tra ${fmtOre(sc.mancano)}</div>`;
    return `<div class="card"><div style="display:flex;gap:10px"><img src="${c.img[x.sis]}" style="width:64px;height:64px;object-fit:contain;background:#fff;border-radius:8px">
      <div style="flex:1"><b>${c.nome}</b> · ${SISTEMI[x.sis].nome}<div class="src">${esc(x.struttura || x.luogo || 'senza luogo')}${x.lato ? ' · lato ' + x.lato : ''}${x.piano !== '' && x.piano != null ? ' · piano ' + esc(x.piano) : ''}${x.punto ? ' · ' + esc(x.punto) : ''}</div>
      <div class="src">Montato ${fmtD(x.creato)} · ${x.id}${x.gps ? ` · <a href="${mappaLink(x.gps)}" target="_blank">📍 mappa</a>` : ''}</div></div></div>${stato}
      ${x.controlli.length ? `<div class="src" style="margin-top:4px">Ultimo controllo: ${fmtD(x.controlli[0].t)} · ${x.controlli[0].ok ? 'OK' : 'PROBLEMI'}${x.controlli[0].nota ? ' · ' + esc(x.controlli[0].nota) : ''} (${x.controlli.length} controlli)</div>` : ''}
      ${x.smontato ? '' : `<div class="row" style="margin-top:6px"><button class="btn verde small" onclick="controllo('${x.id}')">✔ Controllo</button><button class="btn sec small" onclick="evento('${x.id}')">⚡ Scossa / evento</button></div>`}
      <div class="row"><button class="btn sec small" onclick="riapri('${x.id}')">↺ Riapri</button><button class="btn sec small" onclick="stampaReg(['${x.id}'])">🖨 Stampa</button>${x.smontato ? `<button class="btn sec small" onclick="eliminaReg('${x.id}')">🗑</button>` : `<button class="btn sec small" onclick="smonta('${x.id}')">⏏ Smontato</button>`}</div></div>`; };
  shell(`<h2>Registro puntellamenti</h2>
   <div class="avviso">Ispeziona ogni puntellamento <b>ogni ${ORE_CONTROLLO} ore</b> e <b>dopo ogni scossa</b>, vento forte o variazione di carico <span class="src">(USACE SOG p. 2-5)</span>. Il registro resta su questo telefono.</div>
   <div class="card" style="padding:8px 12px"><div id="tacStato">${tacStatoHtml()}</div>${tacUrl() && tacCodice() ? '<button class="btn sec small" style="margin-top:6px" onclick="reg().forEach(x=>tacAccoda(x));tacInvia(true)">🗺 Invia ora a USAR-TAC</button>' : ''}</div>
   ${att.length ? att.map(card).join('') : '<div class="card src" style="text-align:center">Nessun puntellamento in opera. Dopo il calcolo tocca «💾 Salva nel registro».</div>'}
   ${att.length ? `<div class="row"><button class="btn blu small" onclick="stampaReg(reg().filter(x=>!x.smontato).map(x=>x.id))">🖨 Stampa registro</button><button class="btn sec small" onclick="esportaTAC()">⬇ File per USAR-TAC</button></div>` : ''}
   ${chi.length ? `<details class="card"><summary><b>Smontati (${chi.length})</b></summary>${chi.map(card).join('')}</details>` : ''}`, 'registro');
}
function trova(id) { const L = reg(); return [L, L.find(x => x.id === id)]; }
function controllo(id) {
  const [L, x] = trova(id);
  const ok = confirm('Controllo di ' + CONFIG[x.cfg].nome + ' (' + (x.struttura || x.luogo || x.id) + ')\n\nOK = tutto a posto (puntelli in tiro, cunei e controventi in sede, nessun segno di sovraccarico)\nAnnulla = ci sono problemi');
  const nota = prompt(ok ? 'Note (facoltative):' : 'Descrivi il problema (es. cuneo allentato, trave schiacciata). Avvisa lo StS.', '') || '';
  x.controlli.unshift({t: Date.now(), ok, nota, chi: S.ril.operatore || ''}); x.evento = null;
  salvaReg(L); toast(ok ? 'Controllo registrato' : 'Problema registrato: avvisa lo Structures Specialist'); registro();
}
function evento(id) { const [L, x] = trova(id); const n = prompt('Evento (es. scossa di assestamento ore 14:20):', 'Scossa di assestamento'); if (n == null) return; x.evento = Date.now(); x.eventi.unshift({t: Date.now(), n}); salvaReg(L); registro(); }
function smonta(id) { if (!confirm('Segnare come smontato?')) return; const [L, x] = trova(id); x.smontato = Date.now(); salvaReg(L); registro(); }
function eliminaReg(id) { if (!confirm('Eliminare definitivamente dal registro?')) return; salvaReg(reg().filter(x => x.id !== id)); registro(); }
function riapri(id) { const [, x] = trova(id); S.v[x.cfg] = x.v; LS.set('us_valori', S.v); S.sis = x.sis; apri(x.cfg); }

function stampaReg(ids) {
  const L = reg().filter(x => ids.includes(x.id));
  $('#stampa').innerHTML = `<div class="ph"><img src="img/logo_vvf.png"><img src="img/logo_usar.png"><div><b>VIGILI DEL FUOCO</b><br><b style="color:#c8102e">USAR M SARDEGNA</b></div>
   <div style="margin-left:auto;text-align:right"><h1>REGISTRO PUNTELLAMENTI</h1>USAR-SHORE · ${new Date().toLocaleString('it-IT')}</div></div>
   <div class="warn">Ispezione ogni ${ORE_CONTROLLO} ore e dopo ogni scossa, vento forte o variazione di carico (USACE SOG p. 2-5). Strumento di supporto: non sostituisce lo StS né le procedure CNVVF.</div>
   ${L.map(x => `<div class="nob"><h4>${x.id} · ${CONFIG[x.cfg].nome} · ${SISTEMI[x.sis].nome}</h4><table>
     <tr><td style="width:28%">Struttura / punto</td><td>${esc([x.struttura, x.lato ? 'lato ' + x.lato : '', x.piano !== '' ? 'piano ' + x.piano : '', x.punto].filter(Boolean).join(' · '))}</td></tr>
     <tr><td>Luogo</td><td>${esc(x.luogo)}${x.gps ? ' · GPS ' + x.gps.lat + ', ' + x.gps.lon : ''}</td></tr>
     <tr><td>Montato</td><td>${new Date(x.creato).toLocaleString('it-IT')} · ${esc(x.operatore)}</td></tr>
     ${x.righe.map(([a, b]) => `<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('')}
     <tr><td>Stato</td><td>${x.smontato ? 'smontato ' + new Date(x.smontato).toLocaleString('it-IT') : 'in opera'}</td></tr></table>
     <table style="margin-top:3px"><tr><th>Data e ora</th><th>Controllo / evento</th><th>Esito</th><th>Note</th><th>Firma</th></tr>
     ${[...x.controlli.map(c => [c.t, 'Controllo', c.ok ? 'OK' : 'PROBLEMI', c.nota]), ...x.eventi.map(e => [e.t, 'Evento', '—', e.n])].sort((a, b) => b[0] - a[0]).map(r => `<tr><td>${new Date(r[0]).toLocaleString('it-IT')}</td><td>${r[1]}</td><td>${r[2]}</td><td>${esc(r[3])}</td><td></td></tr>`).join('')}
     ${[1, 2, 3].map(() => '<tr><td style="height:7mm"></td><td></td><td>☐ OK ☐ NO</td><td></td><td></td></tr>').join('')}</table></div>`).join('')}
   <div class="foot"><span>${esc(DIRITTI[1])}</span><span>Ideata e realizzata da Alessio Corvino</span></div>`;
  setTimeout(() => window.print(), 300);
}
function esportaTAC() {
  const L = reg().filter(x => !x.smontato).map(x => ({id: x.id, tipo: CONFIG[x.cfg].nome, sistema: SISTEMI[x.sis].nome, struttura: x.struttura, lato: x.lato, piano: x.piano, punto: x.punto,
    gps: x.gps, montato: new Date(x.creato).toISOString(), ultimoControllo: x.controlli[0] ? new Date(x.controlli[0].t).toISOString() : null, esitoUltimo: x.controlli[0] ? (x.controlli[0].ok ? 'OK' : 'PROBLEMI') : null,
    daControllare: scadenza(x).scaduto, riepilogo: x.righe.map(r => r.join(': '))}));
  const b = new Blob([JSON.stringify({app: 'USAR-SHORE', versione: APP_VERSION, esportato: new Date().toISOString(), puntellamenti: L}, null, 2)], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'USAR-SHORE_puntellamenti_' + new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-') + '.json'; a.click();
  toast('File pronto: caricalo in USAR-TAC');
}

/* ---------- fabbisogno materiale ---------- */
const TIPICI = {
  paratech: [['raker', 'Due ritegni (H 3,00 m, 45°)', {H: 3, angT: 45, L: 2, fondo: 'duro'}], ['stampella', 'Due stampelle (H 3,00 m, 45°)', {H: 3, angT: 45, L: 2, fondo: 'duro'}], ['raker', 'Ritegni per parete di 6 m', {H: 3, angT: 45, L: 6, fondo: 'duro'}],
    ['verticale', 'Sostegno verticale: 4 puntelli, H 2,70 m', {D: 2.7, L: 3, tT: 10, tB: 10, basi: 'snodata'}], ['finestra', 'Porte e finestre (luce 1,00 × 2,10 m)', {W: 1, D: 2.1, tT: 10, tB: 5, basi: 'snodata'}],
    ['tripode', 'Tripode spot shore (H 2,50 m)', {H: 2.5}], ['trincea', 'Trincea 2,00 m × 1,00 m, tratto 2,40 m', {H: 2, D: 1, L: 2.4, suolo: 'C'}], ['solaio', 'Solaio inclinato (puntelli 1,00 e 2,20 m)', {L1: 1, L2: 2.2, dist: 1.5, fondo: 'duro'}]],
  airshore: [['colonna', 'Colonna (H 3,00 m)', {H: 3}], ['tripode', 'Tripode (H 2,60 m)', {H: 2.6}], ['raker', 'Due ritegni (H 2,50 m, 45°)', {H: 2.5, angT: 45, L: 2}], ['stampella', 'Due stampelle (H 3,00 m, 45°)', {H: 3, angT: 45, L: 2}], ['trincea', 'Trincea 2,00 m × 1,00 m, tratto 2,40 m', {H: 2, D: 1, L: 2.4, suolo: 'C'}],
    ['verticale', 'Sostegno verticale: 3 puntelli, H 2,70 m', {D: 2.7, L: 2, tT: 10, tB: 10}]],
};
function fabbisogno(sis) {
  const I = inv(sis);
  return TIPICI[sis].map(([cfg, nome, v]) => { const R = calcola(cfg, sis, Object.assign(defaults(cfg), v, {ingombro: ingombroDef(cfg, sis)}), I); if (!R) return null;
    const man = R.mat.mancanti(I).filter(m => m.q > 0); const mon = montabili(R.mat, I, R.unita);
    return {cfg, nome, ok: !man.length, mon, unita: R.unita, man: man.filter(m => P[m.id].verifica !== 'non in elenco'), ver: man.filter(m => P[m.id].verifica === 'non in elenco')}; }).filter(Boolean);
}
function boxFabbisogno() {
  const F = fabbisogno(S.sis), inc = F.filter(f => !f.ok);
  return `<div class="card"><h3>Pezzi mancanti · consiglio</h3><div class="src" style="margin-bottom:6px">Configurazioni tipo con il materiale ${SISTEMI[S.sis].nome} di oggi.</div>
   ${F.map(f => `<div class="regola"><b style="color:${f.ok ? 'var(--ok)' : 'var(--ko)'}">${f.ok ? '✔' : '✖'} ${f.nome}</b>
     ${f.ok ? '<small>montabile con il materiale disponibile</small>' : `<small>${f.mon != null ? 'con il materiale di oggi: ' + f.mon + ' su ' + f.unita + ' · ' : ''}mancano: ${f.man.map(m => m.manca + ' × ' + esc(P[m.id].nome)).join(', ') || '—'}${f.ver.length ? ' · da verificare: ' + f.ver.map(m => esc(P[m.id].nome)).join(', ') : ''}</small>`}</div>`).join('')}
   <button class="btn blu small" onclick="stampaFabbisogno()">📄 PDF fabbisogno materiale</button></div>`;
}
function stampaFabbisogno() {
  const sez = ['paratech', 'airshore'].map(s => { const F = fabbisogno(s), tot = {};
    F.forEach(f => f.man.forEach(m => tot[m.id] = Math.max(tot[m.id] || 0, m.manca)));
    const ver = PEZZI.filter(p => p.sis === s && p.verifica && (inv(s)[p.id] || 0) > 0);
    return `<h4>${SISTEMI[s].nome} · ${SISTEMI[s].sede}</h4><table><tr><th>Configurazione tipo</th><th>Stato</th><th>Cosa manca</th></tr>
      ${F.map(f => `<tr><td>${f.nome}</td><td>${f.ok ? '✔ montabile' : '✖ ' + (f.mon != null ? f.mon + ' su ' + f.unita : 'incompleta')}</td><td>${f.man.map(m => m.manca + ' × ' + esc(P[m.id].nome) + ' (' + P[m.id].cod + ')').join('<br>')}${f.ver.length ? '<br><i>da verificare: ' + f.ver.map(m => esc(P[m.id].nome)).join(', ') + '</i>' : ''}</td></tr>`).join('')}</table>
      ${Object.keys(tot).length ? `<div style="margin-top:4px"><b>Per completare tutte le configurazioni tipo servono al massimo:</b> ${Object.entries(tot).map(([id, q]) => q + ' × ' + esc(P[id].nome) + ' (' + P[id].cod + ')').join('; ')}</div>` : ''}
      ${ver.length ? `<div style="margin-top:4px"><b>Voci di APP_ELENCO da verificare in magazzino (targhetta):</b> ${ver.map(p => esc(p.nome) + ' – ' + p.verifica).join('; ')}</div>` : ''}`; }).join('');
  $('#stampa').innerHTML = `<div class="ph"><img src="img/logo_vvf.png"><img src="img/logo_usar.png"><div><b>VIGILI DEL FUOCO</b><br><b style="color:#c8102e">USAR M SARDEGNA</b></div>
   <div style="margin-left:auto;text-align:right"><h1>FABBISOGNO MATERIALE PUNTELLI</h1>USAR-SHORE · ${new Date().toLocaleString('it-IT')}</div></div>
   <div class="warn">Consiglio generato dall'app sul materiale di APP_ELENCO (${esc(invMeta().data ? new Date(invMeta().data).toLocaleString('it-IT') : 'copia salvata')}). Le configurazioni tipo sono esempi: le reali necessità le valuta il responsabile con lo StS.</div>
   ${sez}<div class="firme"><div>Compilato da</div><div>Visto Logistica</div><div>Responsabile</div></div>
   <div class="foot"><span>${esc(DIRITTI[1])}</span><span>Ideata e realizzata da Alessio Corvino</span></div>`;
  setTimeout(() => window.print(), 300);
}

/* ---------- ingombri (misure reali delle testine Airshore, ecc.) ---------- */
const INGOMBRI_STD = {air_testa: 10, air_colonna: 15, air_tripode: 15, pt_tripode: 25};
const ingombri = () => Object.assign({}, INGOMBRI_STD, CFG.ingombri || {});
function ingombroDef(cfg, sis) { const g = ingombri();
  if (sis === 'airshore') return cfg === 'colonna' ? g.air_colonna : (cfg === 'tripode' || cfg === 'bipode') ? g.air_tripode : g.air_testa;
  return (cfg === 'tripode' || cfg === 'bipode') ? g.pt_tripode : null; }
const ingombroMisurato = () => !!(CFG.ingombri && CFG.ingombri.misurato);

/* ---------- invio automatico a USAR-TAC ----------
   indirizzo: config.json (tacUrl) · codice = PIN operatore digitato all'ingresso (resta solo sul dispositivo, mai su GitHub) */
const tacCodice = () => LS.get('us_op_pin', '');
const tacUrl = () => (LS.get('us_cfg', {}).tacUrl || CFG.tacUrl || '').trim();
function tacRecord(x) {
  const sc = scadenza(x), c = x.controlli[0];
  return {id: x.id, aggiornato: new Date().toISOString(), sistema: SISTEMI[x.sis].nome, tipo: CONFIG[x.cfg].nome, struttura: x.struttura || '', lato: x.lato || '', piano: x.piano || '', punto: x.punto || '',
    lat: x.gps ? x.gps.lat : '', lon: x.gps ? x.gps.lon : '', precisione: x.gps ? x.gps.acc : '', montato: new Date(x.creato).toISOString(),
    ultimoControllo: c ? new Date(c.t).toISOString() : '', esito: c ? (c.ok ? 'OK' : 'PROBLEMI') : '', daControllare: !x.smontato && sc.scaduto, smontato: !!x.smontato,
    riepilogo: x.righe.map(r => r.join(': ')).join(' · ')};
}
function tacAccoda(x) { const q = LS.get('us_tac_coda', {}); q[x.id] = tacRecord(x); LS.set('us_tac_coda', q); const st = LS.get('us_tac_stato', {}); st[x.id] = !x.smontato && scadenza(x).scaduto; LS.set('us_tac_stato', st); }
function tacControlla() { // i controlli scaduti cambiano stato col tempo: rimanda chi è cambiato
  const st = LS.get('us_tac_stato', {}); reg().forEach(x => { const d = !x.smontato && scadenza(x).scaduto; if (st[x.id] !== undefined && st[x.id] !== d) tacAccoda(x); }); tacInvia(); }
let tacInCorso = false;
async function tacInvia(manuale) {
  const url = tacUrl(), cod = tacCodice(), q = LS.get('us_tac_coda', {}), L = Object.values(q);
  if (!url || !cod) { if (manuale) toast(!url ? 'Indirizzo USAR-TAC non impostato' : 'Codice USAR-TAC non presente su questo dispositivo'); return; }
  if (!L.length) { if (manuale) toast('Nessun puntellamento da inviare'); return; }
  if (!navigator.onLine || tacInCorso) return; tacInCorso = true;
  try {
    const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({action: 'puntellamento', codice: cod, puntellamenti: L})});
    const j = await r.json();
    if (!j.ok) throw new Error(j.err || 'errore');
    const q2 = LS.get('us_tac_coda', {});
    (j.esiti || []).forEach(e => { if (e.ok && q2[e.id] && q2[e.id].aggiornato === (q[e.id] || {}).aggiornato) delete q2[e.id]; });
    LS.set('us_tac_coda', q2); LS.set('us_tac_ultimo', Date.now());
    if (manuale) toast('Inviati a USAR-TAC: ' + (j.salvati != null ? j.salvati : L.length));
  } catch (e) { LS.set('us_tac_errore', String(e.message || e)); if (manuale) toast('Invio a USAR-TAC non riuscito: ' + (e.message || e)); }
  tacInCorso = false; if (S.view === 'registro') { const b = document.getElementById('tacStato'); if (b) b.innerHTML = tacStatoHtml(); }
}
function tacStatoHtml() {
  if (!tacUrl() || !tacCodice()) return '<span class="src">Mappa USAR-TAC: non collegata su questo dispositivo (entra con il PIN operatore).</span>';
  const n = Object.keys(LS.get('us_tac_coda', {})).length, u = LS.get('us_tac_ultimo', 0);
  return (n ? `<b style="color:var(--warn,#ffb84d)">⏳ ${n} da inviare a USAR-TAC</b> (partono appena c'è rete)` : '<b style="color:#4fd37a">✔ Mappa USAR-TAC aggiornata</b>') + (u ? ` <span class="src">· ultimo invio ${new Date(u).toLocaleString('it-IT')}</span>` : '');
}
window.addEventListener('online', () => tacInvia());
setInterval(() => tacControlla(), 10 * 60 * 1000);
