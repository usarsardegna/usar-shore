/* USAR-SHORE · interfaccia. Ideata e realizzata da Alessio Corvino – Comando VVF Cagliari */
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = {get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
            set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
const num = x => { if (x == null || x === '') return null; const n = parseFloat(String(x).replace(',', '.')); return isNaN(n) ? null : n; };
async function forzaAggiornamento() {
  if (!navigator.onLine) return toast('Serve la rete per aggiornare');
  if (!confirm('Scarico di nuovo l\'app dal sito. Registro, misure e impostazioni restano. Continuare?')) return;
  try { if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k);
    if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) {}
  location.replace(location.pathname + '?v=' + Date.now());
}
const fonteImg = src => /\/cn_/.test(src) ? 'dal Manuale formazione USAR Medium CNVVF' : /\/(pt_|ls_|foto_)/.test(src) ? 'dai manuali Paratech' : 'dai manuali Vetter Airshore';
function toast(t) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('usar-shore|' + t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

/* ---------- configurazione (config.json nel repository + impostazioni locali) ---------- */
let CFG = {elencoUrl: '', elencoFoglio: '', ingombri: null, pinOperatore: '', pinAmministratore: '', tacUrl: ''};
async function caricaConfig() {
  try { const r = await fetch('config.json', {cache: 'no-cache'}); if (r.ok) Object.assign(CFG, await r.json()); } catch (e) {}
  Object.assign(CFG, LS.get('us_cfg', {}));
}

/* ---------- stato ---------- */
const S = {
  view: 'home', sis: LS.get('us_sis', 'paratech'), cfg: null, step: 0, admin: false,
  v: LS.get('us_valori', {}),
  ril: LS.get('us_rilievo', {luogo: '', operatore: '', tipo: '', danni: [], note: '', risposte: {}}),
  foto: [], presi: {},
};
const inv = sis => LS.get('us_inv_' + sis, INVENTARIO_BASE[sis]);
const invMeta = () => LS.get('us_inv_meta', {paratech: 'APP_ELENCO · copia del 12/12/2026', airshore: 'APP_ELENCO · copia del 12/12/2026', data: null});
function vals(cfg) { const d = defaults(cfg), g = ingombroDef(cfg, S.sis); if (g != null) d.ingombro = g; const v = Object.assign(d, (S.v[cfg] || {})); if (S.v[cfg] && S.v[cfg].ingombro == null && g != null) v.ingombro = g; return v; }
function defaults(cfg) {
  return ({raker: {angT: 45, angG: 45, fondo: 'duro'}, stampella: {angT: 45, angG: 45, fondo: 'duro'}, finestra: {tT: 10, tB: 5, basi: 'snodata'}, verticale: {tT: 10, tB: 10, basi: 'snodata'},
    orizzontale: {tT: 10, tB: 10, basi: 'snodata'}, trincea: {tT: 5, tB: 5, basi: 'snodata', suolo: 'C'}, cribbing: {legno: '10×10', tipo: '2×2', instabile: 'no'}, legno: {tipo: 'Ritegno', classe: 'A', base: 'corta', modo: 'alla pari', i: 1.5}, colonna: {}, tripode: {}, bipode: {}, solaio: {fondo: 'duro', dist: 1.5}})[cfg] || {};
}
function salvaV(cfg, k, x) { S.v[cfg] = Object.assign({}, S.v[cfg] || {}, {[k]: x}); LS.set('us_valori', S.v); }

/* ---------- intestazione e navigazione ---------- */
const MENU = [['home', '⌂', 'Home'], ['rilievo', '🔎', 'Rilievo'], ['registro', '📋', 'Registro'], ['inventario', '▦', 'Materiale'], ['schede', '📘', 'Schede'], ['info', 'ⓘ', 'Info']];
function shell(body, nav = S.view) {
  const btn = (cls) => MENU.map(([v, i, t]) => { const n = v === 'registro' && nav !== 'pin' ? daControllare().length : 0;
    return `<button class="${nav === v ? 'on' : ''}" onclick="go('${v}')">${cls === 'bot' ? `<i>${i}${n ? `<b class="badge">${n}</b>` : ''}</i>${t}` : `${i} ${t}${n ? `<b class="badge">${n}</b>` : ''}`}</button>`; }).join('');
  $('#app').innerHTML = `
  <header class="hdr"><div class="brand"><img src="img/logo_vvf.png" alt="VVF"><img src="img/logo_usar.png" alt="USAR"><img class="appic" src="icons/icon-192.png" alt="" oncontextmenu="return false" onpointerdown="window._lp=setTimeout(()=>{if(S.view!=='pin'){pinTarget='admin';go('pin')}},3000)" onpointerup="clearTimeout(window._lp)" onpointerleave="clearTimeout(window._lp)">
   <div class="tit"><small>VIGILI DEL FUOCO / USAR M SARDEGNA</small><b>USAR-SHORE</b><span><i class="net ${navigator.onLine ? '' : 'off'}"></i>${navigator.onLine ? 'In linea' : 'Senza rete'} · ${SISTEMI[S.sis].nome}${S.admin ? ' · AMMINISTRATORE' : ''}</span></div></div>
   ${nav === 'pin' ? '' : `<nav class="top">${btn('top')}</nav>`}</header>
  <main class="v-${S.view}">${body}</main>
  <footer class="pie">Ideata e realizzata da <b>Alessio Corvino</b> · v${APP_VERSION}<br>Strumento di supporto: non sostituisce lo Structures Specialist né le procedure CNVVF<br>Iniziativa non ufficiale USAR M Sardegna · Immagini dai manuali Paratech e Vetter · <a onclick="go('info')">Info e avvertenze</a></footer>
  ${nav === 'pin' ? '' : `<nav class="bot">${btn('bot')}</nav>`}`;
  window.scrollTo(0, 0);
}
function go(v, extra) { S.view = v; if (extra) Object.assign(S, extra); render(); }
function render() { ({home, rilievo, registro, sollevamento, config: configView, passi: passiView, inventario, schede, info, pin: pinView})[S.view](); }
const AVVISO = '', AVVISO_INFO = `<div class="avviso"><b>⚠ Strumento di supporto.</b> Non sostituisce la valutazione dello Structures Specialist (StS) né le procedure CNVVF. Iniziativa non ufficiale.</div>`;

/* ---------- PIN ---------- */
let pinBuf = '', pinTarget = 'op';
function pinView() {
  shell(`<div class="pin"><img src="icons/icon-192.png" width="96" alt=""><h2>${pinTarget === 'op' ? 'Accesso operatore' : 'Accesso amministratore'}</h2>
   <div class="src">${pinTarget === 'op' ? 'Inserisci il PIN USAR-SHORE (resta memorizzato su questo dispositivo)' : 'PIN amministratore: modifica materiale e impostazioni'}</div>
   <div class="dots2">${[0, 1, 2, 3].map(i => `<i class="${i < pinBuf.length ? 'f' : ''}"></i>`).join('')}</div><div class="err" id="perr"></div>
   <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map(k => `<button onclick="pinKey('${k}')">${k}</button>`).join('')}</div>
   ${pinTarget === 'admin' ? '<button class="btn sec" onclick="go(\'info\')">Annulla</button>' : ''}</div>`, '');
}
document.addEventListener('keydown', e => { if (S.view !== 'pin' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pinKey(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); pinKey('⌫'); } else if (e.key === 'Escape' || e.key === 'Delete') { e.preventDefault(); pinKey('C'); } });
async function pinKey(k) {
  if (k === 'C') pinBuf = ''; else if (k === '⌫') pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += k;
  if (pinBuf.length === 4) {
    const pinCorr = pinBuf, h = await sha(pinBuf); pinBuf = '';
    if (pinTarget === 'op' && (h === CFG.pinOperatore || h === CFG.pinAmministratore)) { LS.set('us_op_ok', CFG.pinOperatore); if (h === CFG.pinOperatore) { LS.set('us_op_pin', pinCorr); reg().forEach(x => tacAccoda(x)); setTimeout(() => tacInvia(), 1500); } if (h === CFG.pinAmministratore) S.admin = true; if (navigator.onLine) setTimeout(() => sincronizza(true), 500); return go('home'); }
    if (pinTarget === 'admin' && h === CFG.pinAmministratore) { S.admin = true; toast('Accesso amministratore attivo'); return go('info'); }
    pinView(); $('#perr').textContent = 'PIN errato'; return;
  }
  pinView();
}

/* ---------- HOME ---------- */
function selSis() {
  return `<div class="sis">${Object.values(SISTEMI).map(s => `<button class="${S.sis === s.id ? 'on' : ''}" onclick="setSis('${s.id}')"><b>${s.nome}</b><small>${s.sede}</small></button>`).join('')}</div>`;
}
function setSis(id) { S.sis = id; LS.set('us_sis', id); render(); }
function home() {
  const dc = daControllare(), att = reg().filter(x => !x.smontato).length;
  const alert = dc.length ? `<button class="alert ko big" onclick="go('registro')">⚠ ${dc.length} puntellament${dc.length > 1 ? 'i' : 'o'} da controllare ora →</button>`
    : att ? `<button class="alert ok big" onclick="go('registro')">✔ ${att} puntellament${att > 1 ? 'i' : 'o'} in opera · controlli in regola →</button>` : '';
  const tiles = Object.entries(CONFIG).map(([k, c]) => { const ok = c.sis.includes(S.sis);
    return `<button class="tile ${ok ? '' : 'no'}" onclick="${ok ? `apri('${k}')` : `toast('${c.nome}: solo con ${c.sis.map(x => SISTEMI[x].nome).join(', ')}')`}">
      ${c.daVerificare ? '<span class="tag">da verificare</span>' : ''}<img src="${c.img[S.sis] || Object.values(c.img)[0]}" alt=""><b>${c.nome}</b><small>${ok ? c.sotto : 'solo ' + c.sis.map(x => SISTEMI[x].nome).join(', ')}</small></button>`; }).join('')
    + `<button class="tile" onclick="go('sollevamento')"><span class="tag" style="background:#2f5fb3">non è puntellamento</span><img src="${S.sis === 'paratech' ? 'img/pt_tripode_uso.jpg' : 'img/as_tripode.jpg'}" alt=""><b>Sollevamento</b><small>tripode e bipode con verricello o paranco</small></button>`;
  shell(`<div class="homegrid"><aside><img class="hero" src="icons/icon-512.png" alt="">${alert}
     <h2>1 · Con che materiale lavori?</h2>${selSis()}
     <button class="btn sec small" onclick="go('rilievo')">🔎 Non sei sicuro? Rilevamento e aiuto alla scelta</button>
     <div class="nota">⚠ Strumento di supporto: non sostituisce lo Structures Specialist (StS) né le procedure CNVVF.</div></aside>
   <section><h2>2 · Che puntellamento ti serve?</h2><div class="tiles">${tiles}</div></section></div>`);
}
function apri(cfg) { S.cfg = cfg; S.presi = {}; if (!CONFIG[cfg].sis.includes(S.sis)) S.sis = CONFIG[cfg].sis[0]; go('config'); }

/* ---------- RILEVAMENTO ---------- */
function rilievo() {
  const r = S.ril, sugg = DOMANDE.filter((d, i) => r.risposte[i] === 'si');
  shell(`${AVVISO}<h2>Rilevamento della situazione</h2>
  <div class="card"><h3>Dati</h3>
   <div class="fld full"><label>Luogo / indirizzo / settore<input type="text" value="${esc(r.luogo)}" oninput="setR('luogo',this.value)"></label></div>
   <div class="fld full"><label>Struttura / edificio (marcatura)<input type="text" value="${esc(r.struttura || '')}" placeholder="es. Struttura A" oninput="setR('struttura',this.value)"></label></div>
   <div class="fld full"><label>Operatore / squadra<input type="text" value="${esc(r.operatore)}" oninput="setR('operatore',this.value)"></label></div>
   <button class="btn sec small" onclick="gpsRilievo()">📍 ${r.gps ? 'Posizione presa: ' + r.gps.lat + ', ' + r.gps.lon + ' (±' + r.gps.acc + ' m) · aggiorna' : 'Prendi posizione GPS'}</button>
   <div class="fld full"><label>Tipo di costruzione<select onchange="setR('tipo',this.value)"><option value="">— scegli —</option>${TIPI_COSTRUZIONE.map(t => `<option ${r.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div></div>
  <div class="card"><h3>Danni osservati</h3>${DANNI.map(d => `<div class="domanda"><span>${d}</span><input type="checkbox" style="width:24px;height:24px" ${r.danni.includes(d) ? 'checked' : ''} onchange="togDanno('${esc(d)}',this.checked)"></div>`).join('')}
   <div class="full" style="margin-top:8px"><textarea rows="3" placeholder="Note (fessure, carichi, accessi, pericoli…)" oninput="setR('note',this.value)">${esc(r.note)}</textarea></div>
   <label class="btn sec small" style="margin-top:8px">📷 Aggiungi foto alla scheda<input type="file" accept="image/*" capture="environment" multiple hidden onchange="addFoto(this.files)"></label>
   <div class="foto">${S.foto.map(f => `<img src="${f}" alt="">`).join('')}</div></div>
  <div class="card"><h3>Cosa devi stabilizzare?</h3>${DOMANDE.map((d, i) => `<div class="domanda"><span>${d.q}</span><div class="seg">
     <button class="${r.risposte[i] === 'si' ? 'on' : ''}" onclick="risp(${i},'si')">Sì</button><button class="${r.risposte[i] === 'no' ? 'on' : ''}" onclick="risp(${i},'no')">No</button></div></div>`).join('')}</div>
  ${sugg.length ? `<div class="card"><h3>Puntellamenti suggeriti</h3>${sugg.map(d => { const c = CONFIG[d.cfg];
     return `<button class="btn ${c.sis.includes(S.sis) ? '' : 'sec'}" onclick="apri('${d.cfg}')">▶ ${c.nome}${c.sis.includes(S.sis) ? '' : ' (con ' + SISTEMI[c.sis[0]].nome + ')'}</button>`; }).join('')}
     ${r.danni.includes('Fondazioni / terreno ceduto') ? '<ul class="chk"><li class="ko">Fondazioni o terreno ceduti: il puntellamento di soccorso può non bastare. Decide lo StS.</li></ul>' : ''}
     ${r.danni.includes('Edificio torto (racked)') ? '<ul class="chk"><li class="warn">Edificio torto: ritegni sugli spigoli per fermare la torsione (Paratech 2-2.5).</li></ul>' : ''}
     ${r.danni.includes('Fessure a X sulle pareti') ? '<ul class="chk"><li class="warn">Fessure a X: sollecitazioni in due direzioni, valutazione approfondita dello StS.</li></ul>' : ''}</div>`
    : '<div class="src" style="text-align:center">Rispondi alle domande: ti suggerisco il puntellamento.</div>'}
  <button class="btn sec small" onclick="nuovoRilievo()">🗑 Nuovo rilevamento (svuota)</button>`, 'rilievo');
}
function setR(k, v) { S.ril[k] = v; LS.set('us_rilievo', S.ril); }
function togDanno(d, on) { S.ril.danni = S.ril.danni.filter(x => x !== d); if (on) S.ril.danni.push(d); LS.set('us_rilievo', S.ril); rilievo(); }
function risp(i, v) { S.ril.risposte[i] = v; LS.set('us_rilievo', S.ril); rilievo(); }
function nuovoRilievo() { if (!confirm('Svuotare il rilevamento e le misure?')) return; S.ril = {luogo: '', struttura: '', operatore: '', tipo: '', danni: [], note: '', risposte: {}, gps: null}; S.foto = []; S.v = {}; LS.set('us_rilievo', S.ril); LS.set('us_valori', {}); rilievo(); }
function addFoto(files) {
  [...files].forEach(f => { const rd = new FileReader(); rd.onload = e => { const im = new Image(); im.onload = () => {
    const c = document.createElement('canvas'), k = Math.min(1, 1000 / Math.max(im.width, im.height)); c.width = im.width * k; c.height = im.height * k;
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); S.foto.push(c.toDataURL('image/jpeg', .75)); rilievo(); }; im.src = e.target.result; }; rd.readAsDataURL(f); });
}

/* ---------- CONFIGURAZIONE: misure, calcolo, materiale ---------- */
/* campi e disegni quotati in js/misure.js */
function campo(cfg, f, v) {
  const {k, L, t, u, o, h} = f, aiuto = h ? `<small>${h}</small>` : '';
  if (u === 'seg') return `<div class="fld2">${badge(L) || '<b class="lett vuota">•</b>'}<label>${t}${aiuto}</label><div class="seg">${o.map(x => `<button class="${String(v[k]) === String(x) ? 'on' : ''}" onclick="setV('${k}','${x}',true)">${typeof x === 'number' ? (k.startsWith('ang') ? x + '°' : String(x).replace('.', ',') + ' m') : x}</button>`).join('')}</div></div>`;
  if (u === 'basi') return S.sis === 'paratech'
    ? `<div class="fld2"><b class="lett vuota">+</b><label>${t}<small>Paratech: cambia di poco la lunghezza (Tab. 2-1)</small></label><div class="seg">${[['snodata', 'snodate'], ['rigida', 'rigide'], ['u', 'a U']].map(([x, tt]) => `<button class="${v[k] === x ? 'on' : ''}" onclick="setV('${k}','${x}',true)">${tt}</button>`).join('')}</div></div>`
    : `<div class="fld2"><b class="lett vuota">+</b><label>Ingombro testine e snodi<small>${ingombroMisurato() ? 'valore misurato in magazzino' : 'stima: il manuale non lo riporta'}</small></label><span class="inp"><input type="text" inputmode="decimal" value="${v.ingombro != null ? String(v.ingombro).replace('.', ',') : 10}" oninput="setV('ingombro',this.value)"><i>cm</i></span></div>`;
  return `<div class="fld2${L && !f.f && (v[k] == null || v[k] === '') ? ' manca' : ''}">${badge(L) || '<b class="lett vuota">+</b>'}<label>${t}${aiuto}</label>
    <span class="inp"><input type="text" inputmode="decimal" placeholder="${u === 'm' ? 'es. 2,50' : u === 'kg' ? 'es. 1000' : 'es. 10'}" value="${v[k] != null && v[k] !== '' ? String(v[k]).replace('.', ',') : ''}" oninput="setV('${k}',this.value)" onchange="rifai(this,'${k}')"><i>${u}</i></span></div>`;
}
function rifai(el, k) { const x = vals(S.cfg)[k]; if (x != null && x !== '') el.value = String(x).replace('.', ','); }
function setV(k, x, rer) { let n = num(x); const f = (campiDi(S.cfg, S.sis) || []).find(c => c.k === k);
  clearTimeout(window._cT); if (f && f.u === 'm' && n != null && n >= 20) { n = n / 100; const m = fmtM(Math.round(n * 100)); window._cT = setTimeout(() => toast(`Hai scritto ${x}: lo leggo come centimetri = ${m}`), 900); }
  salvaV(S.cfg, k, (f && f.u === 'seg') || k === 'basi' ? (isNaN(+x) ? x : +x) : n); rer ? configView() : (aggiornaRis(), aggProg()); }
function aggProg() { const v = vals(S.cfg), lett = campiDi(S.cfg, S.sis).filter(f => f.L && !f.f), fatte = lett.filter(f => v[f.k] != null && v[f.k] !== '').length, p = $('.prog');
  if (p) { p.className = 'prog' + (fatte === lett.length ? ' ok' : ''); p.textContent = fatte === lett.length ? '✔ Misure complete' : `Misure inserite: ${fatte} di ${lett.length}`; }
  document.querySelectorAll('.fld2 input').forEach(i => { const m = (i.getAttribute('oninput') || '').match(/setV\('(\w+)'/); if (!m) return; const f = campiDi(S.cfg, S.sis).find(c => c.k === m[1]); if (f && f.L && !f.f) i.closest('.fld2').classList.toggle('manca', v[f.k] == null || v[f.k] === ''); }); }

function configView() {
  const c = CONFIG[S.cfg], v = vals(S.cfg);
  shell(`<div class="cfggrid"><div class="colL"><h2>${c.nome} <span class="src">· ${c.sotto}</span></h2>
   <div class="sis">${c.sis.map(id => `<button class="${S.sis === id ? 'on' : ''}" onclick="setSis('${id}')"><b>${SISTEMI[id].nome}</b><small>${SISTEMI[id].sede}</small></button>`).join('')}</div>
   <div class="card misure" style="margin-top:10px">
     <div class="tabm"><button class="${S.vistaImg ? '' : 'on'}" onclick="S.vistaImg=0;configView()">📏 Come misurare</button><button class="${S.vistaImg ? 'on' : ''}" onclick="S.vistaImg=1;configView()">🖼 Immagine dal manuale</button></div>
     ${S.vistaImg ? `<img class="fig" src="${c.img[S.sis]}" alt=""><div class="src" style="text-align:center">${c.schema ? 'Schema USAR-SHORE (disegno, non dai manuali)' : 'Immagine tratta ' + fonteImg(c.img[S.sis])}</div>`
       : `<div class="quotabox">${typeof QUOTE[S.cfg] === 'function' ? QUOTE[S.cfg](S.sis) : (QUOTE[S.cfg] || '')}</div><div class="src" style="text-align:center">Misura con il metro le quote colorate e scrivile qui sotto, nella casella con la stessa lettera. Metri con la virgola (2,50); se scrivi 250 lo leggo come centimetri.</div>`}
     ${(() => { const F = campiDi(S.cfg, S.sis), base = F.filter(f => !f.f), avz = F.filter(f => f.f), lett = F.filter(f => f.L && !f.f), fatte = lett.filter(f => v[f.k] != null && v[f.k] !== '').length;
       return `<div class="prog ${fatte === lett.length ? 'ok' : ''}">${fatte === lett.length ? '✔ Misure complete' : `Misure inserite: ${fatte} di ${lett.length}`}</div>
       ${base.map(f => campo(S.cfg, f, v)).join('')}
       ${avz.length ? `<details class="avz" ${S.avz ? 'open' : ''} ontoggle="S.avz=this.open"><summary>Altre opzioni (facoltative: se non sai, lascia così)</summary>${avz.map(f => campo(S.cfg, f, v)).join('')}</details>` : ''}`; })()}
     ${['verticale', 'finestra'].includes(S.cfg) ? `<button class="btn sec small" onclick="stimaCarico()">⚖ Stima carico (orientativa)</button><div id="stima"></div>` : ''}</div></div>
   <div class="colR" id="ris"></div></div>`, 'home');
  aggiornaRis();
}
function stimaCarico() {
  $('#stima').innerHTML = `<div class="card" style="background:#f6f8fb"><div class="fld"><label>Superficie gravante</label><input id="sa" type="text" inputmode="decimal" placeholder="0"> m²</div>
   <div class="fld"><label>Tipo di solaio</label><select id="ss">${SOLAI.map(s => `<option value="${s.kg}">${s.nome} · ${s.kg} kg/m²</option>`).join('')}</select></div>
   <div class="fld"><label>Spessore macerie sopra<small>${PESO_MACERIE} kg/m³ orientativo</small></label><input id="sm" type="text" inputmode="decimal" placeholder="0"> m</div>
   <button class="btn blu small" onclick="usaStima()">Usa questa stima</button><div class="src">Valori orientativi: la stima dei carichi spetta allo Structures Specialist.</div></div>`;
}
function usaStima() { const a = num($('#sa').value) || 0, k = num($('#ss').value) || 0, m = num($('#sm').value) || 0; const t = Math.round(a * (k + m * PESO_MACERIE)); salvaV(S.cfg, 'carico', t); toast('Carico stimato: ' + t.toLocaleString('it-IT') + ' kg'); configView(); }

const UNITA1 = {legno: 'presidio', cribbing: 'catasta', raker: 'ritegno', stampella: 'stampella', finestra: 'montante', verticale: 'puntello', orizzontale: 'puntello', trincea: 'puntello', colonna: 'colonna', tripode: 'tripode', solaio: 'puntellamento'};
const UNITA = {legno: 'presidi', cribbing: 'cataste', raker: 'ritegni', stampella: 'stampelle', finestra: 'montanti', verticale: 'puntelli', orizzontale: 'puntelli', trincea: 'puntelli', colonna: 'colonne', tripode: 'tripodi', bipode: 'bipodi', solaio: 'puntellamenti'};
let ULTIMO = null;
function aggiornaRis() {
  const v = vals(S.cfg), I = inv(S.sis), R = calcola(S.cfg, S.sis, v, I); ULTIMO = R;
  if (!R) { $('#ris').innerHTML = '<div class="card src" style="text-align:center">Inserisci le misure: il risultato compare qui.</div>'; return; }
  const manc = R.mat.mancanti(I), mon = montabili(R.mat, I, R.unita);
  const righeMat = Object.entries(R.mat.m).filter(([, q]) => q > 0).map(([id, q]) => {
    const p = P[id], ha = I[id] || 0, ver = p.verifica, man = ha < q;
    return `<tr class="${man ? (ver ? 'ver' : 'manca') : ''}"><td><input type="checkbox" ${S.presi[id] ? 'checked' : ''} onchange="S.presi['${id}']=this.checked"></td>
      <td>${esc(p.nome)}<span class="stato src">${p.cod}${ver ? ' · ' + ver : ''}${man ? (ver ? ' · verificare in magazzino' : ' · mancano ' + (q - ha)) : ''}</span></td><td class="q">${q}<span class="stato">ne hai ${ha}</span></td></tr>`;
  }).join('');
  const reg = regoleDi(S.cfg, S.sis);
  const nk = R.check.filter(c => c.l === 'ko').length, nw = R.check.filter(c => c.l === 'warn').length;
  const sem = nk ? ['ko', '✖ NON PRONTO', 'risolvi i punti in rosso (' + nk + ')'] : nw ? ['warn', '! MONTABILE CON ATTENZIONE', 'leggi i punti in arancio (' + nw + ')'] : ['ok', '✔ PRONTO DA MONTARE', 'materiale disponibile e limiti rispettati'];
  $('#ris').innerHTML = `<div class="sem ${sem[0]}"><b>${sem[1]}</b><span>${sem[2]}</span><span style="opacity:.8;font-size:11.5px;margin-top:3px">Supporto: la decisione finale spetta allo StS</span></div>
   <div class="card res"><h3>Risultato</h3>${R.righe.map(([a, b]) => `<div class="r"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}
     <div class="src" style="margin-top:6px">Lunghezze indicative tra le basi: regolare sempre in opera.</div></div>
   <div class="card"><h3>Verifiche</h3><ul class="chk">${R.check.map(c => `<li class="${c.l}">${esc(c.t)}</li>`).join('')}</ul></div>
   <div class="card mat"><h3>Materiale da prendere</h3>
     ${mon != null ? `<div class="r" style="font-weight:800;color:${mon >= (R.unita || 1) ? 'var(--ok)' : 'var(--ko)'};margin-bottom:6px">Con il materiale in inventario: ${mon >= R.unita ? 'tutto disponibile ✔' : 'puoi montare ' + mon + ' ' + (mon === 1 ? UNITA1[S.cfg] || UNITA[S.cfg] : UNITA[S.cfg]) + ' su ' + R.unita}</div>` : ''}
     <table>${righeMat}</table>${R.mat.extra.map(t => `<div class="src" style="margin-top:6px">+ ${esc(t)}</div>`).join('')}
     <div class="src" style="margin-top:6px">Inventario: ${esc(invMeta()[S.sis])}</div></div>
   <div class="card"><h3>Regole da rispettare</h3>${reg.map(([t, f]) => `<div class="regola">${esc(t)}<small>Fonte: ${esc(f)}</small></div>`).join('')}
     <div class="regola">${esc(SISTEMI[S.sis].pressioneMax)}<small>Fonte: ${esc(SISTEMI[S.sis].fonte)}</small></div></div>
   <button class="btn" onclick="go('passi',{step:0})">▶ Montaggio passo passo</button>
   <div class="row"><button class="btn blu" onclick="stampa()">🖨 Stampa / PDF</button><button class="btn verde" onclick="condividi()">📤 Condividi</button></div>
   <button class="btn sec" onclick="salvaInRegistro()">💾 Salva nel registro (controlli ogni ${ORE_CONTROLLO} h)</button>`;
}

/* ---------- MONTAGGIO ---------- */
function passiDi(sis, cfg) {
  const T = PASSI[sis] || {};
  if (T[cfg]) return T[cfg];
  if (sis === 'airshore') return T._base.concat(cfg === 'solaio' ? [['Due puntellamenti', 'Almeno 2 puntelli per puntellamento; il secondo a non più di 2,40 m. Basi bloccate contro lo scivolamento.', 'img/as_modelli.jpg']]
    : cfg === 'verticale' || cfg === 'orizzontale' ? [['Ripeti e controventa', 'Altri puntelli all\'interasse calcolato; controventi in legno con piastre chiodabili. Ogni puntello con due spinotti.', 'img/as_modelli.jpg']] : []);
  return [];
}
function passiView() {
  const L = passiDi(S.sis, S.cfg), i = Math.min(S.step, L.length - 1), [t, d, img] = L[i];
  shell(`<h2>${CONFIG[S.cfg].nome} · ${SISTEMI[S.sis].nome} <span class="src">passo ${i + 1} di ${L.length}</span></h2>
   <div class="steps"><img class="img" src="${img}" alt=""><div class="dots">${L.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
   <div class="card txt"><b>${esc(t)}.</b> ${esc(d)}</div>
   <div class="avviso">Controlla che tutti i perni e i fermi siano scattati. Mani lontane da pistone e ghiera durante l'estensione.</div>
   <div class="row"><button class="btn sec" onclick="go('passi',{step:${Math.max(0, i - 1)}})" ${i === 0 ? 'disabled' : ''}>◀ Indietro</button>
   ${i < L.length - 1 ? `<button class="btn" onclick="go('passi',{step:${i + 1}})">Avanti ▶</button>` : `<button class="btn verde" onclick="go('config')">✔ Fine</button>`}</div>
   <button class="btn sec small" onclick="go('config')">Torna al calcolo</button></div>`, 'home');
}

/* ---------- STAMPA / PDF ---------- */
function testoRiepilogo() {
  const R = ULTIMO, c = CONFIG[S.cfg], r = S.ril, now = new Date();
  const L = [`USAR-SHORE · ${c.nome} · ${SISTEMI[S.sis].nome}`, now.toLocaleString('it-IT')];
  if (r.luogo) L.push('Luogo: ' + r.luogo); if (r.struttura) L.push('Struttura: ' + r.struttura); if (r.gps) L.push('Posizione: ' + mappaLink(r.gps)); if (r.operatore) L.push('Operatore: ' + r.operatore);
  if (R) { L.push(''); R.righe.forEach(([a, b]) => L.push(a + ': ' + b)); L.push(''); L.push('MATERIALE:');
    Object.entries(R.mat.m).filter(([, q]) => q > 0).forEach(([id, q]) => L.push('- ' + q + ' × ' + P[id].nome)); R.mat.extra.forEach(t => L.push('+ ' + t));
    const ko = R.check.filter(x => x.l !== 'ok'); if (ko.length) { L.push(''); L.push('ATTENZIONE:'); ko.forEach(x => L.push('! ' + x.t)); } }
  L.push(''); L.push('Supporto: non sostituisce lo StS né le procedure CNVVF.');
  return L.join('\n');
}
function stampa() {
  const R = ULTIMO, c = CONFIG[S.cfg], r = S.ril, v = vals(S.cfg), now = new Date();
  if (!R) return toast('Inserisci prima le misure');
  const misure = campiDi(S.cfg, S.sis).filter(f => v[f.k] != null && v[f.k] !== '').map(f => `<tr><td>${f.L ? f.L + ' · ' : ''}${f.t}</td><td>${esc(String(v[f.k]).replace('.', ','))} ${f.u === 'seg' || f.u === 'basi' ? (f.k === 'ang' ? '°' : '') : f.u}</td></tr>`).join('');
  $('#stampa').innerHTML = `
   <div class="ph"><img src="img/logo_vvf.png"><img src="img/logo_usar.png"><div><b>VIGILI DEL FUOCO</b><br><b style="color:#c8102e">USAR M SARDEGNA</b></div>
    <div style="margin-left:auto;text-align:right"><h1>SCHEDA DI PUNTELLAMENTO</h1>USAR-SHORE · ${now.toLocaleString('it-IT')}</div></div>
   <div class="warn"><b>Strumento di supporto.</b> Non sostituisce la valutazione dello Structures Specialist né le procedure CNVVF.</div>
   <h4>Rilevamento</h4><table><tr><td style="width:30%">Luogo</td><td>${esc(r.luogo)}</td></tr><tr><td>Struttura</td><td>${esc(r.struttura || '')}</td></tr><tr><td>Posizione GPS</td><td>${r.gps ? r.gps.lat + ', ' + r.gps.lon + ' (±' + r.gps.acc + ' m)' : ''}</td></tr><tr><td>Operatore / squadra</td><td>${esc(r.operatore)}</td></tr>
    <tr><td>Tipo di costruzione</td><td>${esc(r.tipo)}</td></tr><tr><td>Danni osservati</td><td>${esc(r.danni.join('; '))}</td></tr><tr><td>Note</td><td>${esc(r.note)}</td></tr></table>
   <h4>${c.nome} · ${SISTEMI[S.sis].nome} (${SISTEMI[S.sis].sede})</h4>
   <div style="display:flex;gap:10px" class="nob"><div style="flex:1"><table>${misure}</table><br><table>${R.righe.map(([a, b]) => `<tr><td>${a}</td><td><b>${esc(b)}</b></td></tr>`).join('')}</table></div>
    <div style="width:42%;text-align:center"><img class="fig" src="${c.img[S.sis]}"><div style="font-size:7.5pt">${c.schema ? 'Schema USAR-SHORE' : 'Immagine tratta ' + fonteImg(c.img[S.sis])}</div></div></div>
   <h4>Verifiche</h4><table>${R.check.map(x => `<tr><td style="width:8%">${x.l === 'ok' ? '✔' : x.l === 'warn' ? '!' : '✖'}</td><td>${esc(x.t)}</td></tr>`).join('')}</table>
   <h4>Materiale</h4><table><tr><th>Pezzo</th><th>Codice</th><th>Serve</th><th>In inventario</th><th>Preso</th></tr>
    ${Object.entries(R.mat.m).filter(([, q]) => q > 0).map(([id, q]) => `<tr><td>${esc(P[id].nome)}</td><td>${P[id].cod}</td><td>${q}</td><td>${inv(S.sis)[id] || 0}</td><td>☐</td></tr>`).join('')}</table>
    ${R.mat.extra.map(t => `<div style="font-size:9pt">+ ${esc(t)}</div>`).join('')}
   <h4>Regole</h4>${regoleDi(S.cfg, S.sis).map(([t, f]) => `<div style="font-size:9pt">• ${esc(t)} <i>(${esc(f)})</i></div>`).join('')}
   ${S.foto.length ? `<h4>Foto</h4>${S.foto.map(f => `<img src="${f}" style="width:48%;margin:1%">`).join('')}` : ''}
   <div class="firme nob"><div>Compilata da</div><div>Structures Specialist (StS)</div><div>Responsabile operazioni</div></div>
   <div class="foot"><span>Fonti: ${SISTEMI[S.sis].fonte}; ${FONTE_SOG}. ${esc(DIRITTI[1])}</span><span>Ideata e realizzata da Alessio Corvino</span></div>`;
  setTimeout(() => window.print(), 300);
}
async function condividi() {
  const t = testoRiepilogo();
  if (navigator.share) { try { await navigator.share({title: 'USAR-SHORE', text: t}); return; } catch (e) { if (e.name === 'AbortError') return; } }
  $('#ris').insertAdjacentHTML('beforeend', `<div class="card"><h3>Condividi</h3>
    <a class="btn verde" target="_blank" href="https://wa.me/?text=${encodeURIComponent(t)}">WhatsApp</a>
    <a class="btn blu" target="_blank" href="https://t.me/share/url?url=${encodeURIComponent('USAR-SHORE')}&text=${encodeURIComponent(t)}">Telegram</a>
    <button class="btn sec" onclick="navigator.clipboard.writeText(testoRiepilogo()).then(()=>toast('Copiato'))">Copia testo</button>
    <div class="src">Per inviare il PDF: «Stampa / PDF» → Salva come PDF → condividi il file.</div></div>`);
}

/* ---------- INVENTARIO ---------- */
function inventario() {
  const I = inv(S.sis), meta = invMeta();
  const pezzi = PEZZI.filter(p => p.sis === S.sis);
  const gruppi = [['puntello', 'Puntelli'], ['prolunga', 'Prolunghe'], ['base', 'Basi'], ['accessorio', 'Accessori']];
  shell(`<h2>Materiale disponibile</h2>${selSis()}
   <div style="height:10px"></div>${boxFabbisogno()}
   <div class="card"><div class="src">Fonte: <b>${esc(meta[S.sis])}</b>${meta.data ? '<br>Ultimo aggiornamento: ' + new Date(meta.data).toLocaleString('it-IT') : ''}</div>
    <button class="btn blu small" onclick="sincronizza()">↻ Aggiorna da APP_ELENCO (Logistica)</button><div id="sync"></div>
    ${S.admin ? '' : '<div class="src">Le quantità si correggono nel foglio della Logistica (o a mano con l\'accesso amministratore).</div>'}</div>
   ${gruppi.map(([t, n]) => { const L = pezzi.filter(p => p.tipo === t); if (!L.length) return '';
     return `<div class="card inv"><h3>${n}</h3>${L.map(p => `<div class="r"><div>${esc(p.nome)}<small>${p.cod}${p.verifica ? ' · ' + p.verifica : ''}</small></div>
       ${S.admin ? `<input type="number" min="0" value="${I[p.id] || 0}" onchange="setQ('${p.id}',this.value)">` : `<span class="q" style="color:${I[p.id] ? 'inherit' : '#bbb'}">${I[p.id] || 0}</span>`}</div>`).join('')}</div>`; }).join('')}
   ${S.admin ? '<button class="btn sec small" onclick="ripristina()">Ripristina inventario di partenza</button>' : ''}`, 'inventario');
}
function setQ(id, q) { const I = inv(S.sis); I[id] = Math.max(0, parseInt(q) || 0); LS.set('us_inv_' + S.sis, I); const m = invMeta(); m[S.sis] = 'modificato a mano (amministratore)'; m.data = Date.now(); LS.set('us_inv_meta', m); }
function ripristina() { if (!confirm('Ripristinare l\'inventario di partenza?')) return; localStorage.removeItem('us_inv_' + S.sis); inventario(); }

/* lettura di APP_ELENCO: CSV pubblicato dal foglio Google o JSON da Apps Script */
function parseCSV(t) {
  const rows = [], sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const ch = t[i];
    if (q) { if (ch === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (ch === '"') q = false; else f += ch; }
    else if (ch === '"') q = true; else if (ch === sep) { row.push(f); f = ''; } else if (ch === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (ch !== '\r') f += ch; }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
const normN = s => String(s || '').toUpperCase().replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
/* legge APP_ELENCO: ID del foglio Google (via gviz, senza permessi di scrittura) oppure un indirizzo CSV/JSON */
function leggiGviz(id, foglio) {
  return new Promise((ok, ko) => {
    const cb = '__usarElenco' + Date.now(), sc = document.createElement('script'), t = setTimeout(() => { fine(); ko(new Error('nessuna risposta dal foglio (rete o condivisione)')); }, 15000);
    const fine = () => { clearTimeout(t); delete window[cb]; sc.remove(); };
    window[cb] = r => { fine(); if (r.status === 'error') return ko(new Error((r.errors && r.errors[0] && r.errors[0].detailed_message) || 'foglio non leggibile: condividilo come «Chiunque abbia il link: visualizzatore»'));
      const cols = r.table.cols.map(c => c.label || ''), rows = r.table.rows.map(x => (x.c || []).map(c => c ? (c.v != null ? c.v : c.f) : ''));
      ok(cols.some(c => c) ? [cols].concat(rows) : rows); };
    sc.onerror = () => { fine(); ko(new Error('foglio non raggiungibile')); };
    sc.src = 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(id) + '/gviz/tq?tqx=out:json;responseHandler:' + cb + '&sheet=' + encodeURIComponent(foglio) + '&_=' + Date.now();
    document.head.appendChild(sc);
  });
}
async function leggiElenco() {
  const src = (CFG.elencoUrl || ELENCO_ID).trim();
  if (!/^https?:/.test(src)) return leggiGviz(src, CFG.elencoFoglio || ELENCO_FOGLIO);
  const m = src.match(/spreadsheets\/d\/([\w-]+)/); if (m && !/output=csv|format=csv/.test(src)) return leggiGviz(m[1], CFG.elencoFoglio || ELENCO_FOGLIO);
  const t = await (await fetch(src, {cache: 'no-store'})).text();
  try { const j = JSON.parse(t); const arr = Array.isArray(j) ? j : (j.data || j.righe || j.rows || []); return Array.isArray(arr[0]) ? arr : [Object.keys(arr[0])].concat(arr.map(o => Object.values(o))); }
  catch (e) { return parseCSV(t); }
}
async function sincronizza(silenzioso) {
  const box = $('#sync') || {set innerHTML(x) {}};
  box.innerHTML = '<div class="src">Lettura di APP_ELENCO in corso…</div>';
  try {
    const rows = await leggiElenco();
    const hi = rows.findIndex(r => r.some(c => /descr|voce|articolo|nome/i.test(c)));
    const H = rows[hi >= 0 ? hi : 0].map(c => String(c).toLowerCase().trim());
    const cN = H.findIndex(c => /descr|voce|articolo|nome/.test(c)), cQ = H.findIndex(c => /^q\.?t|quant|pezzi/.test(c));
    const cG = H.findIndex(c => /gruppo|marca|categoria/.test(c)), cM = H.findIndex(c => /manutenz/.test(c) && !/nota/.test(c));
    if (cN < 0 || cQ < 0) throw new Error('colonne DESCRIZIONE/QTA non trovate (intestazioni: ' + H.join(', ') + ')');
    const mappa = Object.assign({}, MAPPA_ELENCO, LS.get('us_mappa', {}));
    const tot = {paratech: {}, airshore: {}}, nonMap = new Set(); let inMan = 0;
    rows.slice((hi >= 0 ? hi : 0) + 1).forEach(r => {
      const n = normN(r[cN]), g = normN(cG >= 0 ? r[cG] : ''); let q = num(r[cQ]); if (!n || q == null) return;
      const nostro = /PARATECH|AIRSHORE/.test(n + ' ' + g);
      let id = mappa[n];
      if (!id && nostro) { const p = PEZZI.find(p => p.cod.length > 6 && n.includes(p.cod.replace(/\s/g, ''))); if (p) id = p.id; }
      if (!id) { if (nostro) nonMap.add(n); return; }
      if (id === '-') return;
      const man = cM >= 0 ? num(r[cM]) : null; if (man > 0) { q = Math.max(0, q - man); inMan += man; }
      const s = P[id].sis; tot[s][id] = (tot[s][id] || 0) + q;
    });
    const m = invMeta(); const agg = [];
    ['paratech', 'airshore'].forEach(s => { if (Object.keys(tot[s]).length) { LS.set('us_inv_' + s, tot[s]); m[s] = 'APP_ELENCO (Logistica)'; agg.push(SISTEMI[s].nome + ' ' + Object.keys(tot[s]).length + ' voci'); } });
    m.data = Date.now(); LS.set('us_inv_meta', m);
    box.innerHTML = `<div class="src" style="color:var(--ok)">${agg.length ? '✔ Aggiornati: ' + agg.join(' · ') : 'Nessuna voce Paratech/Airshore riconosciuta.'}${inMan ? ' · esclusi ' + inMan + ' pezzi in manutenzione' : ''}</div>` +
      (nonMap.size && S.admin ? `<div class="card" style="background:#fff6e5"><b>Voci nuove da abbinare (${nonMap.size})</b>${[...nonMap].map(n => `<div class="fld"><label>${esc(n)}</label><select onchange="abbina('${esc(n).replace(/'/g, "\\'")}',this.value)"><option value="">—</option><option value="-">ignora</option>${PEZZI.map(p => `<option value="${p.id}">${esc(SISTEMI[p.sis].nome + ' · ' + p.nome)}</option>`).join('')}</select></div>`).join('')}
        <button class="btn small" onclick="sincronizza()">Rileggi con gli abbinamenti</button></div>` : nonMap.size ? `<div class="src">${nonMap.size} voci nuove da far abbinare all'amministratore.</div>` : '');
    if (!silenzioso && agg.length) toast('Materiale aggiornato da APP_ELENCO');
    if (silenzioso && ['inventario', 'config'].includes(S.view)) render();
  } catch (e) { box.innerHTML = `<div class="src" style="color:var(--ko)">Lettura non riuscita: ${esc(e.message)}. Resta valida l'ultima copia salvata.</div>`; }
}
function abbina(n, id) { const m = LS.get('us_mappa', {}); m[n] = id; LS.set('us_mappa', m); }

/* ---------- SCHEDE E REGOLE ---------- */
function schede() {
  shell(`<h2>Schede rapide</h2>
   <a class="btn" href="schede/USAR-SHORE_Schede_rapide_Paratech_v2.pdf" target="_blank">📘 Schede rapide Paratech v2 (Cagliari)</a>
   <a class="btn blu" href="schede/Schede_rapide_puntelli_Airshore_ART.pdf" target="_blank">📘 Schede rapide Airshore ART (Sassari)</a>
   <a class="btn sec" href="schede/USAR-SHORE_Schede_sollevamento.pdf" target="_blank">📘 Scheda sollevamento: tripode e bipode</a>
   <a class="btn sec" href="schede/USAR-SHORE_Scheda_trincea.pdf" target="_blank">📘 Scheda trincea: Paratech e Airshore</a>
   <a class="btn sec" href="schede/USAR-SHORE_Scheda_cribbing.pdf" target="_blank">📘 Scheda cribbing (catasta)</a>
   <a class="btn sec" href="schede/USAR-SHORE_Scheda_legno_STOP.pdf" target="_blank">📘 Scheda legno (STOP) e tubo-giunto</a>
   <h2>Regole generali</h2><div class="card">${REGOLE.generali.map(([t, f]) => `<div class="regola">${esc(t)}<small>Fonte: ${esc(f)}</small></div>`).join('')}</div>
   ${Object.entries(CONFIG).map(([k, c]) => `<details class="card"><summary><b>${c.nome}</b></summary>${(REGOLE[k] || []).map(([t, f, ss]) => `<div class="regola">${esc(t)}<small>${ss ? (ss === 'paratech' ? 'Solo Paratech · ' : 'Solo Airshore · ') : ''}Fonte: ${esc(f)}</small></div>`).join('')}</details>`).join('')}
   <div class="src">Fonti: ${esc(FONTE_SOG)}; ${esc(SISTEMI.paratech.fonte)}; ${esc(SISTEMI.airshore.fonte)}. Traduzione e sintesi ad uso interno addestrativo.</div>`, 'schede');
}

/* ---------- INFO E AMMINISTRAZIONE ---------- */
function info() {
  shell(`<h2>Informazioni</h2>${AVVISO_INFO}
   <div class="card"><b>USAR-SHORE</b> · versione ${APP_VERSION} <button class="btn sec small" style="display:inline-block;width:auto;margin-left:8px" onclick="forzaAggiornamento()">🔄 Aggiorna app</button><br>App puntelli del Team USAR M Sardegna: Paratech (Comando di Cagliari) e Airshore ART (Comando di Sassari).<br><br>
    <b>Ideata e realizzata da VE Alessio Corvino – Comando VVF Cagliari</b><br><span class="src">Immagini tratte dai manuali Paratech e Vetter. Regole da USACE US&R Shoring Operations Guide ed. 5.0 (ott. 2021).</span></div>
   <details class="card"><summary><b>Diritti e marchi</b></summary>${DIRITTI.map(t => `<div class="regola">${esc(t)}</div>`).join('')}</details>
   <div class="card"><h3>Funziona senza rete</h3><div class="src">Dopo la prima apertura l'app, le immagini e le schede PDF restano sul dispositivo. Il materiale è l'ultima copia letta da APP_ELENCO.</div>
    <button class="btn sec small" id="inst" style="display:${window._inst ? 'block' : 'none'}" onclick="window._inst.prompt()">📲 Installa sul telefono</button></div>
   ${S.admin ? `<div class="card"><h3>Impostazioni amministratore</h3>
     <div class="full"><label>Foglio APP_ELENCO: ID del foglio Google o indirizzo CSV<small class="src"> (vuoto = foglio della Logistica predefinito)</small><input type="text" id="eurl" value="${esc(CFG.elencoUrl)}" placeholder="${ELENCO_ID}"></label></div>
     <button class="btn small" onclick="salvaUrl()">Salva indirizzo</button>
     <h3 style="margin-top:12px">Mappa USAR-TAC</h3><div class="src">Indirizzo dell'app web di USAR-TAC (va in config.json) e codice di controllo (resta solo su questo dispositivo, mai su GitHub). Ai colleghi il codice arriva dal link della tessera nella suite.</div>
     <div class="full"><label>Indirizzo app web USAR-TAC<input type="text" id="tacu" value="${esc(tacUrl())}" placeholder="https://script.google.com/macros/s/…/exec"></label></div>
     <div class="src">Codice per USAR-TAC = <b>PIN operatore</b> (lo stesso che si digita all'ingresso). Se cambi il PIN operatore, cambialo anche in USAR-TAC.</div>
     <button class="btn small" onclick="salvaTac()">Salva e prova invio</button>
     <h3 style="margin-top:12px">Ingombri misurati (cm)</h3><div class="src">Misura in magazzino e inserisci: l'app li usa al posto delle stime.</div>
     ${[['air_testa', 'Airshore: testina + snodo/piastra (totale 2 estremità)'], ['air_colonna', 'Airshore colonna: 2 piastre TH + snodi'], ['air_tripode', 'Airshore tripode: testa + basi'], ['pt_tripode', 'Paratech tripode: testa + adattatore + basi']]
       .map(([k, t]) => `<div class="fld"><label>${t}</label><input type="text" inputmode="decimal" id="ing_${k}" value="${ingombri()[k]}"></div>`).join('')}
     <button class="btn small" onclick="salvaIngombri()">Salva ingombri</button>
     <div class="fld"><label>Nuovo PIN operatore</label><input type="text" inputmode="numeric" maxlength="4" id="np1"></div>
     <div class="fld"><label>Nuovo PIN amministratore</label><input type="text" inputmode="numeric" maxlength="4" id="np2"></div>
     <button class="btn small" onclick="cambiaPin()">Cambia PIN</button>
     <button class="btn sec small" onclick="esporta()">⬇ Scarica config.json (da caricare su GitHub per tutti i telefoni)</button>
     <button class="btn sec small" onclick="S.admin=false;go('info')">Esci da amministratore</button></div>`
    : `<button class="btn sec" onclick="pinTarget='admin';go('pin')">🔐 Accesso amministratore</button>`}
   ${CFG.pinOperatore ? `<button class="btn sec small" onclick="if(confirm('Bloccare l\\'app su questo dispositivo?')){localStorage.removeItem('us_op_ok');localStorage.removeItem('us_op_pin');location.reload()}">Blocca l'app (richiede di nuovo il PIN)</button>` : ''}`, 'info');
}
function salvaIngombri() { const g = {misurato: true}; Object.keys(INGOMBRI_STD).forEach(k => { const n = num($('#ing_' + k).value); if (n != null) g[k] = n; });
  CFG.ingombri = g; const l = LS.get('us_cfg', {}); l.ingombri = g; LS.set('us_cfg', l); toast('Ingombri salvati: scarica config.json per tutti'); }
function salvaTac() { const l = LS.get('us_cfg', {}); l.tacUrl = CFG.tacUrl = $('#tacu').value.trim(); LS.set('us_cfg', l);
  reg().forEach(x => tacAccoda(x)); toast('Salvato: invio dei puntellamenti in corso'); tacInvia(true); }
function salvaUrl() { CFG.elencoUrl = $('#eurl').value.trim(); const l = LS.get('us_cfg', {}); l.elencoUrl = CFG.elencoUrl; LS.set('us_cfg', l); toast('Indirizzo salvato'); }
async function cambiaPin() {
  const a = $('#np1').value.trim(), b = $('#np2').value.trim(), l = LS.get('us_cfg', {});
  if (a) { if (!/^\d{4}$/.test(a)) return toast('PIN di 4 cifre'); CFG.pinOperatore = l.pinOperatore = await sha(a); LS.set('us_op_ok', CFG.pinOperatore); LS.set('us_op_pin', a); }
  if (b) { if (!/^\d{4}$/.test(b)) return toast('PIN di 4 cifre'); CFG.pinAmministratore = l.pinAmministratore = await sha(b); }
  LS.set('us_cfg', l); toast('PIN aggiornati su questo dispositivo: scarica config.json per tutti');
}
function esporta() {
  const b = new Blob([JSON.stringify({elencoUrl: CFG.elencoUrl, elencoFoglio: CFG.elencoFoglio, ingombri: CFG.ingombri || null, tacUrl: tacUrl(), pinOperatore: CFG.pinOperatore, pinAmministratore: CFG.pinAmministratore}, null, 2)], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'config.json'; a.click();
}

/* ---------- avvio ---------- */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window._inst = e; const b = $('#inst'); if (b) b.style.display = 'block'; });
window.addEventListener('online', render); window.addEventListener('offline', render);
(async () => {
  await caricaConfig();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const avevaSW = !!navigator.serviceWorker.controller; let ricaricata = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (avevaSW && !ricaricata) { ricaricata = true; toast('Aggiornamento installato: ricarico…'); setTimeout(() => location.reload(), 800); } });
    navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).then(r => { r.update(); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update(); }); }).catch(() => {});
  }
  const p = new URLSearchParams(location.search);
  if (p.get('sis') && SISTEMI[p.get('sis')]) S.sis = p.get('sis');
  if (location.hash.length > 1) { const h = new URLSearchParams(location.hash.slice(1)); if (h.get('tacurl')) { const l = LS.get('us_cfg', {}); l.tacUrl = h.get('tacurl').trim(); LS.set('us_cfg', l); } history.replaceState(null, '', location.pathname + location.search); }
  localStorage.removeItem('us_tac_codice');
  if (p.get('da')) { p.delete('da'); history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '')); }
  if (CFG.pinOperatore && (LS.get('us_op_ok', '') !== CFG.pinOperatore || !LS.get('us_op_pin', '') || await sha(LS.get('us_op_pin', '')) !== CFG.pinOperatore)) { pinTarget = 'op'; S.view = 'pin'; }
  if (S.view !== 'pin' && p.get('tipo') && CONFIG[p.get('tipo')]) return apri(p.get('tipo'));
  render();
  if (navigator.onLine && S.view !== 'pin') setTimeout(() => sincronizza(true), 800);
  setTimeout(() => tacControlla(), 1500);
})();
