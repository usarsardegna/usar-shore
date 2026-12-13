/* USAR-SHORE · Sollevamento con tripode e bipode (non è puntellamento).
   Disegni schematici originali. Ideata e realizzata da Alessio Corvino */
'use strict';
const SVG_TRIPODE = `<svg viewBox="0 0 240 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tripode per sollevamento">
 <rect width="240" height="150" fill="#fff"/><line x1="10" y1="138" x2="230" y2="138" stroke="#555" stroke-width="2"/>
 <g stroke="#e07a10" stroke-width="7" stroke-linecap="round"><line x1="120" y1="18" x2="48" y2="134"/><line x1="120" y1="18" x2="192" y2="134"/><line x1="120" y1="18" x2="128" y2="136"/></g>
 <g stroke="#9aa3ad" stroke-width="3"><line x1="120" y1="18" x2="74" y2="92"/><line x1="120" y1="18" x2="166" y2="92"/></g>
 <circle cx="120" cy="18" r="9" fill="#333"/><line x1="120" y1="27" x2="120" y2="104" stroke="#1f4e8c" stroke-width="2.5"/>
 <path d="M114 104 h12 v6 h-12z" fill="#1f4e8c"/><rect x="104" y="110" width="32" height="20" rx="3" fill="#777"/><text x="120" y="124" font-size="9" text-anchor="middle" fill="#fff" font-family="Arial">carico</text>
 <rect x="166" y="86" width="16" height="12" rx="2" fill="#1f4e8c"/><text x="198" y="96" font-size="8" fill="#1f4e8c" font-family="Arial">verricello</text>
 <path d="M48 136 Q120 146 192 136" fill="none" stroke="#333" stroke-width="2" stroke-dasharray="3 3"/><text x="120" y="148" font-size="8" text-anchor="middle" fill="#333" font-family="Arial">catena tra le basi</text>
</svg>`;
const SVG_BIPODE = `<svg viewBox="0 0 240 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bipode per sollevamento e traslazione">
 <rect width="240" height="150" fill="#fff"/><path d="M10 120 H95 V138 H230" fill="none" stroke="#555" stroke-width="2"/><rect x="95" y="120" width="55" height="18" fill="#d9d4cc"/>
 <g stroke="#e07a10" stroke-width="7" stroke-linecap="round"><line x1="128" y1="22" x2="88" y2="118"/><line x1="134" y1="22" x2="176" y2="136"/></g>
 <circle cx="131" cy="20" r="8" fill="#333"/>
 <g stroke="#2e7d32" stroke-width="2"><line x1="131" y1="20" x2="22" y2="118"/><line x1="131" y1="20" x2="232" y2="134"/></g>
 <text x="40" y="92" font-size="8" fill="#2e7d32" font-family="Arial">tirante</text><text x="196" y="108" font-size="8" fill="#2e7d32" font-family="Arial">tirante</text>
 <line x1="131" y1="28" x2="122" y2="88" stroke="#1f4e8c" stroke-width="2.5"/><rect x="106" y="88" width="30" height="18" rx="3" fill="#777"/><text x="121" y="100" font-size="8" text-anchor="middle" fill="#fff" font-family="Arial">carico</text>
 <path d="M150 97 l26 0" stroke="#c8102e" stroke-width="2"/><path d="M176 97 l-6 -4 v8z" fill="#c8102e"/><path d="M96 97 l-26 0" stroke="#c8102e" stroke-width="2"/><path d="M70 97 l6 -4 v8z" fill="#c8102e"/>
 <text x="186" y="88" font-size="8" fill="#c8102e" font-family="Arial">traslazione</text>
 <rect x="14" y="108" width="14" height="10" rx="2" fill="#1f4e8c"/><rect x="214" y="124" width="14" height="10" rx="2" fill="#1f4e8c"/>
 <text x="30" y="132" font-size="8" fill="#1f4e8c" font-family="Arial">verricello / paranco</text>
</svg>`;

const FONTE_TRI = 'Paratech, manuale kit tripode PN 22-796300';
const FONTE_BI = 'Paratech, scheda kit bipode 22-796810';
const FONTE_AIR = 'Vetter AIRSHORE, manuale art. 9987019200 (04/2011)';
const FONTE_CNS = 'Manuale formazione USAR Medium CNVVF (DCF), «Puntelli da soccorso» e «Sollevamento con tripode»';
const FONTE_CAT = 'Vetter, catalogo Airshore Rescue products 2006-2011, pag. 135 e 141';
const SOLL = {
  tripode: {nome: 'Tripode di sollevamento', img: {paratech: [['img/pt_tripode_uso.jpg', 'Tripode Paratech in uso'], ['img/pt_tripode_componenti.jpg', 'Componenti del kit 22-796300'], ['img/pt_tripode_sollevamento.jpg', 'Sollevamento: misure e carichi massimi'], ['img/pt_tripode_basi.jpg', 'Basi sul foro: posizione corretta']], airshore: [['img/as_tripode.jpg', 'Treppiede Airshore (manuale Vetter)']]}, gambe: 3, lab: 'Distanza piedi – centro',
    uso: 'Sollevare o calare in verticale un carico o una persona sotto la testa: pozzi, botole, varchi nei solai, vani, scavi.',
    paratech: {lim: {ang: 20, H: 3.3, Hlong: 4.26, foro: 2.7, carico: 2358, catena: 1428}, fonte: FONTE_TRI, fam: ['acme', 'long'],
      pezzi: {'P-TRIH': 1, 'P-HB6A': 3, 'P-CH9': 1},
      comp: ['3 puntelli: AcmeThread o LockStroke (31–226 cm) con prolunghe, oppure LongShore', 'testa tripode 22-796010 (occhiolo 2.358 kg verso il basso)', '3 basi incernierate 15 cm con anello 22-796150 (2.268 kg)', 'catena 9,1 m con gancio 22-796155 (1.428 kg), sempre in tiro tra le gambe', 'verricello o paranco e connettori certificati']},
    airshore: {lim: {pressione: 2.4}, fonte: FONTE_CNS + '; ' + FONTE_AIR, solo: ['A-F', 'A-E'],
      pezzi: {'A-TRH': 1, 'A-C45': 6, 'A-BPB12': 3, 'A-CHAIN': 1, 'A-HPWIN': 1},
      comp: ['testa: «PIASTRA TRIPODE» con 3 clevis 45°; a terra: 3 basi classiche 30 cm con un clevis 45° ciascuna (6 «KLEVIS 45» in tutto)', 'catena, corda o fascia tra le basi; 6 picchetti (CNVVF)', '3 puntelli ART-F7-11 («TIPO F»)', 'catena di sicurezza 7200 0335 00', 'kit verricello ART-HPWIN (venduto a parte), rulli e moschettoni']}},
  bipode: {nome: 'Bipode di sollevamento e traslazione', img: {paratech: [['img/pt_bipode_uso.jpg', 'Bipode Paratech in uso'], ['img/pt_bipode_kit.jpg', 'Kit bipode 22-796810: testa e 2 basi']], airshore: [['img/cn_bipode_foto.jpg', 'Bipode (cavalletto ad A) Airshore in uso'], ['img/cn_bipode_foto2.jpg', 'Assemblaggio a terra'], ['img/cn_bipode_schema.jpg', 'Bipode montato'], ['img/cn_bipode_disegno.jpg', 'Basi collegate con catena']]}, gambe: 2, lab: 'Distanza tra i due piedi',
    uso: 'Sollevare un carico e spostarlo da un lato all\'altro (ciglio di scavo, bordo, ostacolo) con verricelli o paranchi sui due lati. Non sta in piedi da solo: sempre tenuto con i tiranti davanti e dietro.',
    paratech: {lim: {apertura: 60}, fonte: FONTE_BI, fam: ['long', 'acme'],
      pezzi: {'P-BIH': 1, 'P-BIB': 2},
      comp: ['2 puntelli (LongShore o AcmeThread con prolunghe)', 'testa bipode 22-796820 (15 kg)', '2 basi incernierate con anello 22-796180E', 'tiranti davanti e dietro con ancoraggi', '2 verricelli o paranchi, connettori certificati']},
    airshore: {lim: {ang: 45, pressione: 2.4}, fonte: FONTE_CNS + '; ' + FONTE_CAT, solo: ['A-F', 'A-E'],
      pezzi: {'A-BIP': 1, 'A-BIK': 2, 'A-BPB12': 2, 'A-STRAP': 1},
      comp: ['2 puntelli Airshore (con prolunghe se servono)', 'in testa: 1 piastra del bipode («PIASTRA BIPODE») con i 2 clevis da 15° («KLEVIS BIPODE»)', 'a terra: 2 basi classiche con zoccolo da 30 cm (ART-BPB12) con i giunti perno', 'catena, corda o fascia tra le basi; 4 picchetti da 1"', '1 o 2 tirfor secondo il movimento da fare']}},
};
const REGOLE_SOLL = [
  ['Non è un puntellamento: è una manovra di sollevamento. La fanno operatori formati, con le procedure del team per funi e sollevamento.', 'USAR-SHORE'],
  ['Vale sempre il valore più basso tra kit, puntelli, verricello o paranco, funi e connettori.', 'Paratech, manuale kit tripode PN 22-796300'],
  ['Tripode Paratech: ogni gamba al massimo 20° dalla verticale; carico massimo del sistema in sollevamento 2.358 kg. Altezza massima 3,3 m con AcmeThread (foro 2,7 m), 4,26 m con LongShore (foro 3,14 m, catena 10,4 m).', FONTE_TRI],
  ['Tripode Paratech: porta le gambe almeno 5 cm verso il centro rispetto all\'apertura massima e metti la catena in tiro, così gambe e basi non si aprono sotto carico.', FONTE_TRI],
  ['Tripode sul foro: basi alla stessa distanza tra loro, parallele al bordo, e carico in linea tra occhiolo e centro del foro. Su terreno irregolare regola le gambe.', FONTE_TRI],
  ['Se mescoli LongShore e altri puntelli nel tripode non superare il valore più basso.', FONTE_TRI],
  ['Bipode Paratech: apertura massima 60° tra le gambe (linee di riferimento sulla testa).', FONTE_BI],
  ['Bipode: sempre tenuto con i tiranti davanti e dietro, ancorati. La portata del bipode non è pubblicata: decide il responsabile con il manuale del kit.', FONTE_BI],
  ['CNVVF · bipode (cavalletto ad A): non serve a puntellare ma a sollevare o spostare carichi, con uno o due tirfor. L\'angolo tra bipode e terreno non deve mai essere sotto i 45°; l\'angolo tra puntello e interno del cavalletto è di 70°. Basi bloccate con picchetti da 1" e collegate con corda, catena o fascia.', FONTE_CNS],
  ['CNVVF · tripode: sostiene dove non si può scaricare in verticale (voragine, macerie) o solleva carichi e persone. Basi collegate con catena, corda o fascia; con forze non verticali fuori dal triangolo delle basi servono controventature.', FONTE_CNS],
  ['CNVVF · i tripodi Airshore e Paratech non sono certificati per il sollevamento a scopo di salvataggio (come lo è il cavalletto Cevedale dei SAF avanzati). La testa si può usare come punto di attacco naturale, previa valutazione e con il tripode costruito correttamente: calata e recupero con kit SAF basico e 2 linee paritetiche.', FONTE_CNS],
  ['Airshore: il bipode nel catalogo Vetter si chiama A-frame (2 puntelli ART-F7-11, 2 piastre ART-BPB12, set ART-AFK). Serve a spostare carichi pesanti su brevi distanze quando non arriva una gru, e per il soccorso in scavi e trincee. Può essere azionato ad aria.', FONTE_CAT],
  ['Airshore: treppiede previsto dal manuale (pozzi, punti alti, scavi) con verricello a parte; aria con la centralina da 2,4 bar (manuale Vetter: max 2,5 bar); portate di sollevamento non indicate.', FONTE_AIR],
  ['Fune del carico il più verticale possibile, sotto la testa. Mai nessuno sotto il carico sospeso. Puntelli bloccati meccanicamente, mai solo ad aria.', 'Buona pratica · manuali Paratech e Vetter'],
];

function sollevamento() {
  const I = inv(S.sis), v = S.v._soll || {};
  const card = (k) => { const x = SOLL[k], d = x[S.sis], L_ = d.lim, H = num(v[k + 'H']), D = num(v[k + 'D']), Q = num(v[k + 'Q']);
    let calc = '<div class="src">Inserisci altezza e apertura: l\'app calcola le gambe e verifica i limiti.</div>', chk = [];
    const mat = new Materiale(); Object.entries(d.pezzi).forEach(([id, q]) => mat.add(id, q));
    if (H && D) {
      const r = x.gambe === 3 ? D : D / 2, Lg = Math.round(Math.sqrt(H * H + r * r) * 100) - ingombroDef('tripode', S.sis), ang = Math.atan(r / H) * 180 / Math.PI;
      const sol = scegli(S.sis, Lg, x.gambe, Object.assign({}, I), S.sis === 'paratech' ? {fam: d.fam} : {solo: d.solo});
      if (sol) mat.sol(sol);
      if (L_.ang && S.sis === 'airshore' && k === 'bipode') chk.push(90 - ang >= 45 ? ['ok', `Angolo tra gamba e terreno ${Math.round(90 - ang)}° ≥ 45° (CNVVF)`] : ['ko', `Angolo tra gamba e terreno ${Math.round(90 - ang)}° sotto 45°: avvicina i piedi`]);
      else if (L_.ang) (ang <= L_.ang ? chk.push(['ok', `Inclinazione gambe ${Math.round(ang)}° ≤ ${L_.ang}°`]) : chk.push(['ko', `Inclinazione gambe ${Math.round(ang)}° oltre ${L_.ang}°: avvicina i piedi (max ${fmtM(Math.round(H * Math.tan(L_.ang * Math.PI / 180) * 100))} dal centro)`]));
      const lung = sol && sol.strut.fam === 'long', Hm = lung && L_.Hlong ? L_.Hlong : L_.H;
      if (Hm) chk.push(H <= Hm ? ['ok', `Altezza ${fmtM(cm(H))} ≤ ${fmtM(cm(Hm))} (${lung ? 'LongShore' : 'AcmeThread'})`] : ['ko', `Altezza oltre ${fmtM(cm(Hm))}: limite del kit per il sollevamento con ${lung ? 'LongShore' : 'AcmeThread'}`]);
      if (k === 'tripode' && L_.foro) chk.push(['ok', `Foro massimo: ${lung ? '3,14 m (LongShore)' : '2,70 m (AcmeThread)'}`]);
      if (k === 'tripode' && lung) chk.push(['warn', 'Con i LongShore il manuale prevede una catena di 10,4 m: quella del kit è di 9,1 m']);
      if (L_.apertura) { const sp = 2 * ang; chk.push(sp <= L_.apertura ? ['ok', `Apertura tra le gambe ${Math.round(sp)}° ≤ ${L_.apertura}°`] : ['ko', `Apertura tra le gambe ${Math.round(sp)}° oltre ${L_.apertura}°: avvicina i piedi`]); }
      if (Q) { if (L_.carico) chk.push(Q <= L_.carico ? ['ok', `Carico ${fmtKg(Q)} ≤ ${fmtKg(L_.carico)} (sistema)`] : ['ko', `Carico ${fmtKg(Q)} oltre ${fmtKg(L_.carico)}: tripode non adatto`]);
        else chk.push(['warn', `Carico ${fmtKg(Q)}: portata non pubblicata dal costruttore, decide il responsabile`]);
        if (L_.catena && Q > L_.catena) chk.push(['warn', `Carico oltre la portata della catena (${fmtKg(L_.catena)}): catena sempre in tiro e gambe entro ${L_.ang}°`]); }
      if (L_.pressione) chk.push(['warn', `Aria solo con la centralina da ${String(L_.pressione).replace('.', ',')} bar; ogni puntello con due perni`]);
      if (k === 'bipode') chk.push(['warn', 'Tiranti davanti e dietro obbligatori, ancorati']);
      if (S.sis === 'airshore' && k === 'bipode') chk.push(['warn', 'Angolo tra bipode e terreno mai sotto 45° (CNVVF). Portata non indicata: decide il ROS.']);
      if (k === 'tripode') chk.push(['warn', 'Non certificato per il sollevamento di persone: la testa è un punto di attacco naturale solo previa valutazione (manovra SAF basico, 2 linee paritetiche).']);
      calc = `<div class="res"><div class="r"><span>Lunghezza gamba (indicativa)</span><b>${fmtM(Lg)}</b></div><div class="r"><span>Inclinazione dalla verticale</span><b>${Math.round(ang)}°</b></div>
        <div class="r"><span>Puntelli</span><b>${sol ? x.gambe + ' × ' + esc(descr(sol)) : 'nessuna combinazione'}</b></div>
        <div class="r"><span>Portata</span><b>${L_.carico ? 'max ' + fmtKg(L_.carico) + ' (sistema)' : '<span style="color:#ffb84d">non pubblicata</span>'}</b></div></div>`;
    }
    const manc = mat.mancanti(I);
    const matHtml = Object.entries(mat.m).map(([id, q]) => { const ha = I[id] || 0; return `<div class="regola" style="padding:4px 0"><span style="color:${ha >= q ? '#4fd37a' : P[id].verifica ? '#ffb84d' : '#ff7b7f'}">${ha >= q ? '✔' : '✖'}</span> ${q} × ${esc(P[id].nome)} <small>${P[id].cod} · ne hai ${ha}${P[id].verifica ? ' · ' + P[id].verifica : ''}</small></div>`; }).join('');
    const G = x.img[S.sis], gi = Math.min(S['gal_' + k] || 0, Math.max(0, G.length - 1));
    const gal = G.length ? `<a href="${G[gi][0]}" target="_blank" title="Apri a tutto schermo"><img class="fig" src="${G[gi][0]}" alt=""></a><div class="src" style="text-align:center">${esc(G[gi][1])} · tocca per ingrandire · immagine dai manuali ${S.sis === 'paratech' ? 'Paratech' : 'Vetter'}</div>
      ${G.length > 1 ? `<div class="thumbs">${G.map((g, i) => `<img src="${g[0]}" class="${i === gi ? 'on' : ''}" onclick="S['gal_${k}']=${i};sollevamento()" alt="">`).join('')}</div>` : ''}`
      : `<div class="card2 src" style="padding:14px;text-align:center">📷 Foto non disponibile. Nel catalogo Vetter il bipode Airshore si chiama «A-frame»: appena arriva una foto di quello di Sassari montato la mettiamo qui. Lo schema delle misure è qui sotto.</div>`;
    return `<div class="card soll"><h3>${x.nome}</h3>${gal}
      <p style="margin:8px 0">${esc(x.uso)}</p>
      <div class="regola"><b>Cosa serve · ${SISTEMI[S.sis].nome}</b><small>${d.comp.map(esc).join(' · ')}</small></div>
      <div class="misure"><div class="quotabox">${QUOTE['soll_' + k]}</div>
       ${campoS(k, 'H', 'A', 'Altezza della testa', 'm', 'Da terra (piano delle basi) alla testa.')}
       ${campoS(k, 'D', 'B', x.lab, 'm', x.gambe === 3 ? 'Dal centro (sotto la testa) a un piede.' : 'Da un piede all\'altro.')}
       ${campoS(k, 'Q', '', 'Peso da sollevare (se lo sai)', 'kg', '')}</div>
      ${calc}${chk.length ? `<ul class="chk" style="margin-top:6px">${chk.map(([l, t]) => `<li class="${l}">${esc(t)}</li>`).join('')}</ul>` : ''}
      <div style="margin-top:8px"><b>Materiale</b> <span class="src">${manc.length ? '· mancano pezzi' : '· tutto disponibile'}</span>${matHtml}</div>
      <div class="src" style="margin-top:6px">Fonte: ${esc(d.fonte)}</div></div>`; };
  shell(`<h2>Sollevamento <span class="tag2">non è puntellamento</span></h2>${selSis()}
   <div class="avviso" style="margin-top:10px"><b>⚠ Manovra di sollevamento.</b> Composizione, gambe e limiti del costruttore. Per il tripode come <b>puntello</b> (spot shore) usa la tessera «Tripode puntello». ${S.sis === 'paratech' ? 'Kit tripode e bipode Paratech: non ancora presenti a Cagliari.' : 'Treppiede e bipode Airshore: presenti a Sassari (istruzioni CNVVF nel manuale USAR Medium).'}</div>
   <div class="duecol">${card('tripode')}${card('bipode')}</div>
   ${rulli()}
   <div class="card"><h3>Regole</h3>${REGOLE_SOLL.map(([t, f]) => `<div class="regola">${esc(t)}<small>Fonte: ${esc(f)}</small></div>`).join('')}
    <a class="btn blu small" href="schede/USAR-SHORE_Schede_sollevamento.pdf" target="_blank">📘 Scheda sollevamento (PDF)</a></div>`, 'home');
}
function rulli() {
  const v = S.v._soll || {}, Q = num(v.rulQ), Lb = num(v.rulL), W = num(v.rulW), pend = num(v.rulP) || 0;
  let out = '<div class="src">Scrivi lunghezza e larghezza della base del carico: l\'app calcola rulli e traino.</div>';
  if (Lb && W) {
    const lt = Math.ceil((W + 0.3) * 2) / 2, std = [1, 1.5, 2, 2.5, 3, 4, 5, 6].find(x => x >= lt) || lt, ia = Lb / 3, nr = Math.max(3, Math.ceil(Lb / ia)) + 2;
    const rows = [['Rulli (tubi Ø 48,3 mm)', nr + ' (sempre almeno 3 sotto il carico + 2 da spostare avanti)'], ['Lunghezza dei tubi', 'almeno ' + fmtM(cm(W + 0.3)) + ' → tubi da ' + String(std).replace('.', ',') + ' m'], ['Distanza tra i rulli', 'al massimo ' + fmtM(cm(ia))]];
    if (Q) { const f1 = Q * 0.05, f2 = Q * 0.1, fp = Q * pend / 100; rows.push(['Forza di traino orientativa', fmtKg(Math.round(f1 + fp)) + ' – ' + fmtKg(Math.round(f2 + fp)) + (pend ? ' (pendenza ' + pend + '%)' : ' (in piano)')]); rows.push(['Ritenuta a valle', pend ? 'obbligatoria: almeno ' + fmtKg(Math.round(fp + f2)) : 'consigliata (tirfor o fune di ritenuta)']); }
    out = '<div class="res">' + rows.map(([a, b]) => `<div class="r"><span>${a}</span><b>${esc(b)}</b></div>`).join('') + '</div>';
  }
  return `<div class="card soll"><h3>Scorrimento su rulli (tubi Innocenti)</h3>
    <p style="margin:6px 0">Per spostare un carico pesante su brevi distanze: il carico sta su una slitta di legno che scorre su tubi usati come rulli.</p>
    <div class="misure">${campoS('rul', 'L', 'A', 'Lunghezza della base del carico', 'm', 'Nel verso in cui va spostato.')}
    ${campoS('rul', 'W', 'B', 'Larghezza della base del carico', 'm', 'I tubi devono essere più lunghi.')}
    ${campoS('rul', 'Q', '', 'Peso del carico (se lo sai)', 'kg', '')}
    ${campoS('rul', 'P', '', 'Pendenza del percorso (se c\'è)', '%', 'In piano lascia vuoto.')}</div>${out}
    <ul class="chk" style="margin-top:6px"><li class="warn">Tubi tutti uguali, diritti e più lunghi della slitta; il carico su una slitta di tavoloni (TEC-RCA).</li>
    <li class="warn">Si recupera il rullo che esce dietro e si rimette davanti; mai mani tra rullo e slitta, nessuno davanti o a valle del carico.</li>
    <li class="warn">Traino con tirfor o argano; in pendenza sempre una ritenuta a valle. Forze orientative: decide il ROS.</li></ul>
    <div class="src" style="margin-top:6px">Fonte: CNVVF, Vademecum TEC 2025 (scheda RCA: tubi Innocenti come rulli, più lunghi del piano di appoggio in legno); forze orientative USAR-SHORE.</div></div>`;
}
function campoS(k, f, L, t, u, h) { const v = (S.v._soll || {})[k + f];
  return `<div class="fld2">${L ? badge(L) : '<b class="lett vuota">+</b>'}<label>${t}${h ? `<small>${h}</small>` : ''}</label>
   <span class="inp"><input type="text" inputmode="decimal" placeholder="${u === 'kg' ? 'es. 500' : 'es. 2,50'}" value="${v != null ? String(v).replace('.', ',') : ''}" oninput="setSoll('${k}${f}',this.value)"><i>${u}</i></span></div>`; }
function setSoll(k, x) { if (!/(Q|P)$/.test(k)) { const n = num(x); clearTimeout(window._cT); if (n >= 20) { x = String(n / 100); window._cT = setTimeout(() => toast(`Hai scritto ${n}: lo leggo come centimetri = ${fmtM(n)}`), 900); } } S.v._soll = Object.assign({}, S.v._soll || {}, {[k]: x}); LS.set('us_valori', S.v);
  clearTimeout(window._sT); window._sT = setTimeout(() => { const y = window.scrollY; const el = document.activeElement && document.activeElement.getAttribute('oninput'); sollevamento(); window.scrollTo(0, y);
    if (el) { const f = [...document.querySelectorAll('input')].find(i => i.getAttribute('oninput') === el); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } } }, 700); }
