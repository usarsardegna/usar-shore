/* USAR-SHORE · come misurare: disegni quotati con lettere A, B, C e campi corrispondenti.
   Disegni schematici originali. Ideata e realizzata da Alessio Corvino */
'use strict';
const COL = {A: '#e5484d', B: '#2f6fe0', C: '#16a34a'};
const q = (L, x1, y1, x2, y2, tx, ty) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${COL[L]}" stroke-width="3" marker-start="url(#a${L})" marker-end="url(#a${L})"/>
  <circle cx="${tx}" cy="${ty}" r="11" fill="${COL[L]}"/><text x="${tx}" y="${ty + 5}" font-size="14" font-weight="bold" fill="#fff" text-anchor="middle" font-family="Arial">${L}</text>`;
const DEFS = `<defs>${['A', 'B', 'C'].map(L => `<marker id="a${L}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="${COL[L]}"/></marker>`).join('')}</defs>`;
const svgQ = body => `<svg viewBox="0 0 320 190" xmlns="http://www.w3.org/2000/svg" class="quota">${DEFS}<rect width="320" height="190" fill="#fff"/>${body}</svg>`;
const T = (x, y, t, s = 10, c = '#333', a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}" font-family="Arial">${t}</text>`;
const STRUT = (x1, y1, x2, y2, w = 6) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e07a10" stroke-width="${w}" stroke-linecap="round"/>`;
const SUOLO = `<line x1="10" y1="170" x2="310" y2="170" stroke="#555" stroke-width="3"/>`;

const QUOTE = {
  raker: sis => svgQ(`${SUOLO}<rect x="40" y="20" width="14" height="150" fill="#cfc8bd"/>${T(47,15,'parete',9)}
    <rect x="54" y="40" width="6" height="128" fill="#666"/>${T(36,100,'binario',8,'#333','end')}
    ${STRUT(60,62,205,168)}${STRUT(62,160,168,162,5)}
    ${sis === 'paratech' ? `<path d="M180 168 A26 26 0 0 1 186 150" fill="none" stroke="#333" stroke-width="1.5"/>${T(178,160,'45°/60°',9,'#333','end')}` : `<path d="M60 92 A30 30 0 0 0 81 84" fill="none" stroke="#333" stroke-width="1.5"/>${T(66,122,'30°/45°/60°',9,'#333','start')}`}
    ${q('A',22,62,22,168,22,115)}${T(150,100,'puntello lungo',10,'#e07a10','start')}${T(110,182,'puntello corto',9,'#e07a10')}
    <g transform="translate(232,28)"><rect width="78" height="60" fill="#f4f1ec" stroke="#999"/>${T(39,-4,'vista dall\'alto',8)}<rect x="6" y="6" width="66" height="7" fill="#cfc8bd"/>
     <line x1="16" y1="13" x2="16" y2="44" stroke="#e07a10" stroke-width="3"/><line x1="62" y1="13" x2="62" y2="44" stroke="#e07a10" stroke-width="3"/>
     <line x1="8" y1="52" x2="70" y2="52" stroke="${COL.B}" stroke-width="3" marker-start="url(#aB)" marker-end="url(#aB)"/></g><circle cx="271" cy="100" r="11" fill="${COL.B}"/>${T(271,105,'B',14,'#fff')}`),
  stampella: sis => svgQ(`${SUOLO}<rect x="40" y="20" width="14" height="150" fill="#cfc8bd"/>${T(47,15,'parete',9)}
    <polygon points="54,170 54,130 75,145 100,170" fill="#a09080"/>${T(78,166,'macerie',8,'#fff')}
    <rect x="54" y="40" width="6" height="62" fill="#666"/>${T(36,72,'binario',8,'#333','end')}
    ${STRUT(60,50,180,168)}${STRUT(61,99,85,75,5)}
    ${q('A',22,50,22,168,22,115)}${T(132,96,'puntello lungo',10,'#e07a10','start')}${T(76,104,'corto',9,'#e07a10','start')}
    <g transform="translate(232,28)"><rect width="78" height="60" fill="#f4f1ec" stroke="#999"/>${T(39,-4,'vista dall\'alto',8)}<rect x="6" y="6" width="66" height="7" fill="#cfc8bd"/>
     <line x1="16" y1="13" x2="16" y2="44" stroke="#e07a10" stroke-width="3"/><line x1="62" y1="13" x2="62" y2="44" stroke="#e07a10" stroke-width="3"/>
     <line x1="8" y1="52" x2="70" y2="52" stroke="${COL.B}" stroke-width="3" marker-start="url(#aB)" marker-end="url(#aB)"/></g><circle cx="271" cy="100" r="11" fill="${COL.B}"/>${T(271,105,'B',14,'#fff')}`),
  finestra: svgQ(`${SUOLO}<rect x="40" y="10" width="240" height="160" fill="#cfc8bd"/><rect x="95" y="40" width="130" height="130" fill="#fff"/>
    <rect x="95" y="40" width="130" height="10" fill="#8a6a3a"/><rect x="95" y="160" width="130" height="10" fill="#8a6a3a"/>${STRUT(110,50,110,160)}${STRUT(210,50,210,160)}
    ${q('A',95,26,225,26,160,26)}${q('B',250,40,250,170,264,105)}${T(160,92,'apertura',9,'#666')}`),
  verticale: svgQ(`${SUOLO}<rect x="20" y="18" width="280" height="14" fill="#9c9488"/>${T(160,13,'solaio',11)}
    <rect x="50" y="32" width="220" height="8" fill="#8a6a3a"/><rect x="50" y="162" width="220" height="8" fill="#8a6a3a"/>
    ${STRUT(70,40,70,162)}${STRUT(160,40,160,162)}${STRUT(250,40,250,162)}
    ${q('A',30,32,30,170,30,100)}${q('B',50,180,270,180,160,180)}`),
  orizzontale: svgQ(`${SUOLO}${T(100,12,'vista di fronte',9)}<rect x="20" y="20" width="30" height="150" fill="#cfc8bd"/><rect x="150" y="20" width="30" height="150" fill="#cfc8bd"/>
    <rect x="50" y="35" width="7" height="120" fill="#8a6a3a"/><rect x="143" y="35" width="7" height="120" fill="#8a6a3a"/>
    ${STRUT(57,55,143,55)}${STRUT(57,135,143,135)}${q('A',50,95,150,95,100,95)}${q('C',72,35,72,155,72,118)}
    <g transform="translate(205,30)"><rect width="105" height="120" fill="#f4f1ec" stroke="#999"/>${T(52,-5,'vista dall\'alto',9)}
     <rect x="8" y="8" width="14" height="104" fill="#cfc8bd"/><rect x="83" y="8" width="14" height="104" fill="#cfc8bd"/>
     <line x1="22" y1="30" x2="83" y2="30" stroke="#e07a10" stroke-width="4"/><line x1="22" y1="90" x2="83" y2="90" stroke="#e07a10" stroke-width="4"/>
     <line x1="52" y1="10" x2="52" y2="110" stroke="${COL.B}" stroke-width="3" marker-start="url(#aB)" marker-end="url(#aB)"/></g>
    <circle cx="257" cy="90" r="11" fill="${COL.B}"/><text x="257" y="95" font-size="14" font-weight="bold" fill="#fff" text-anchor="middle" font-family="Arial">B</text>`),
  trincea: svgQ(`<polygon points="0,40 60,40 60,182 0,182" fill="#b89b72"/><polygon points="190,40 320,40 320,182 190,182" fill="#b89b72"/><rect x="60" y="174" width="130" height="8" fill="#9b8160"/>
    <line x1="0" y1="40" x2="60" y2="40" stroke="#6b5537" stroke-width="3"/><line x1="190" y1="40" x2="320" y2="40" stroke="#6b5537" stroke-width="3"/>
    <rect x="60" y="44" width="5" height="128" fill="#d9c49a"/><rect x="65" y="44" width="7" height="128" fill="#8a6a3a"/><rect x="185" y="44" width="5" height="128" fill="#d9c49a"/><rect x="178" y="44" width="7" height="128" fill="#8a6a3a"/>
    ${STRUT(72,62,178,62)}${STRUT(72,108,178,108)}${STRUT(72,154,178,154)}
    ${q('A',40,40,40,174,40,105)}${q('B',60,28,190,28,125,28)}
    <g transform="translate(212,62)"><rect width="100" height="96" fill="#f4f1ec" stroke="#999"/>${T(50,-4,'vista dall\'alto',9)}
     <rect x="6" y="6" width="88" height="14" fill="#b89b72"/><rect x="6" y="76" width="88" height="14" fill="#b89b72"/>
     <line x1="25" y1="20" x2="25" y2="76" stroke="#e07a10" stroke-width="3"/><line x1="75" y1="20" x2="75" y2="76" stroke="#e07a10" stroke-width="3"/>
     <line x1="8" y1="48" x2="92" y2="48" stroke="${COL.C}" stroke-width="3" marker-start="url(#aC)" marker-end="url(#aC)"/></g>
    <circle cx="262" cy="110" r="11" fill="${COL.C}"/><text x="262" y="115" font-size="14" font-weight="bold" fill="#fff" text-anchor="middle" font-family="Arial">C</text>`),
  legno: svgQ(`${SUOLO}<rect x="40" y="20" width="16" height="150" fill="#cfc8bd"/>${T(48,15,'muro',9)}
    <rect x="56" y="30" width="9" height="140" fill="#b07a3c" stroke="#6b4a22"/><rect x="56" y="160" width="160" height="9" fill="#b07a3c" stroke="#6b4a22"/>
    <line x1="64" y1="40" x2="208" y2="160" stroke="#b07a3c" stroke-width="9"/><line x1="64" y1="95" x2="140" y2="160" stroke="#c8945a" stroke-width="4"/>
    <polygon points="200,160 216,160 216,152" fill="#e0b070" stroke="#6b4a22"/>${T(150,95,'puntone',10,'#6b4a22','start')}${T(70,185,'base',9,'#6b4a22','start')}${T(70,28,'ritto',9,'#6b4a22','start')}
    ${q('A',26,30,26,170,26,100)}
    <g transform="translate(232,28)"><rect width="78" height="60" fill="#f4f1ec" stroke="#999"/>${T(39,-4,'vista dall\'alto',8)}<rect x="6" y="6" width="66" height="7" fill="#cfc8bd"/>
     <line x1="16" y1="13" x2="16" y2="44" stroke="#b07a3c" stroke-width="3"/><line x1="39" y1="13" x2="39" y2="44" stroke="#b07a3c" stroke-width="3"/><line x1="62" y1="13" x2="62" y2="44" stroke="#b07a3c" stroke-width="3"/>
     <line x1="8" y1="52" x2="70" y2="52" stroke="${COL.B}" stroke-width="3" marker-start="url(#aB)" marker-end="url(#aB)"/></g><circle cx="271" cy="100" r="11" fill="${COL.B}"/>${T(271,105,'B',14,'#fff')}`),
  cribbing: svgQ(`${SUOLO}<rect x="70" y="16" width="180" height="16" fill="#9c9488"/>${T(160,12,'carico',9)}
    ${[0,1,2,3,4,5,6].map(i => { const y = 160 - i * 18; return i % 2 ? `<rect x="100" y="${y}" width="120" height="14" fill="#b07a3c" stroke="#6b4a22"/>` : `<rect x="104" y="${y}" width="16" height="14" fill="#c8945a" stroke="#6b4a22"/><rect x="200" y="${y}" width="16" height="14" fill="#c8945a" stroke="#6b4a22"/>`; }).join('')}
    <polygon points="104,52 150,40 150,52" fill="#e0b070" stroke="#6b4a22"/><polygon points="216,52 170,40 170,52" fill="#e0b070" stroke="#6b4a22"/>${T(160,36,'cunei',8)}
    ${q('A',60,32,60,170,60,100)}${q('B',100,184,220,184,160,184)}${T(238,120,'≥10 cm',8,'#333','start')}`),
  colonna: svgQ(`${SUOLO}<rect x="60" y="14" width="200" height="14" fill="#9c9488"/><rect x="120" y="28" width="80" height="6" fill="#777"/><rect x="120" y="162" width="80" height="8" fill="#777"/>
    ${STRUT(140,34,140,162)}${STRUT(160,34,160,162)}${STRUT(180,34,180,162)}${q('A',90,28,90,170,90,100)}${T(160,11,'carico',11)}`),
  tripode: svgQ(`${SUOLO}<rect x="100" y="12" width="120" height="12" fill="#9c9488"/>${STRUT(160,30,90,168)}${STRUT(160,30,230,168)}${STRUT(160,30,170,168)}
    <circle cx="160" cy="28" r="6" fill="#333"/><line x1="160" y1="30" x2="160" y2="170" stroke="#999" stroke-dasharray="4 4"/>
    ${q('A',40,26,40,170,40,100)}${q('B',160,180,230,180,195,180)}${T(250,186,'piede',8)}${T(160,186,'centro',8)}`),
  solaio: svgQ(`${SUOLO}<polygon points="20,60 300,140 300,152 20,72" fill="#9c9488"/>${T(60,55,'solaio inclinato',9)}
    <rect x="60" y="160" width="200" height="8" fill="#666"/>${STRUT(100,82,100,160)}${STRUT(220,116,220,160)}
    ${q('B',85,82,85,160,85,125)}${q('A',235,118,235,160,250,140)}${q('C',100,178,220,178,160,178)}`),
  soll_tripode: svgQ(`${SUOLO}<polygon points="120,170 200,170 205,178 115,178" fill="#555"/>${STRUT(160,22,95,168)}${STRUT(160,22,225,168)}${STRUT(160,22,168,168)}
    <circle cx="160" cy="20" r="7" fill="#333"/><line x1="160" y1="27" x2="160" y2="120" stroke="#1f4e8c" stroke-width="2"/><rect x="148" y="120" width="24" height="16" fill="#777"/>
    ${q('A',40,20,40,170,40,95)}${q('B',160,185,225,185,192,185)}${T(160,150,'foro / pozzo',8,'#fff')}`),
  soll_bipode: svgQ(`${SUOLO}${STRUT(160,22,95,168)}${STRUT(160,22,225,168)}<circle cx="160" cy="20" r="7" fill="#333"/>
    <line x1="160" y1="20" x2="20" y2="160" stroke="#16a34a" stroke-width="1.5" stroke-dasharray="5 3"/><line x1="160" y1="20" x2="300" y2="160" stroke="#16a34a" stroke-width="1.5" stroke-dasharray="5 3"/>
    ${T(52,120,'tirante',8,'#16a34a')}${T(270,120,'tirante',8,'#16a34a')}
    ${q('A',60,20,60,170,60,95)}${q('B',95,184,225,184,160,184)}`),
};

/* campi: lettera (se è una misura del disegno), testo, unità, come misurare, facoltativo */
const CAMPI = {
  raker: [{k: 'H', L: 'A', t: 'Altezza del punto di inserimento', u: 'm', h: 'Da terra al punto dove il ritegno tiene la parete: all\'altezza del solaio o al massimo 60 cm sotto.'},
          {k: 'L', L: 'B', t: 'Lunghezza della parete da puntellare', u: 'm', h: 'Il tratto di parete da tenere: serve per sapere quanti ritegni (uno ogni 2,4 m al massimo).'},
          {k: 'angT', sis: 'airshore', t: 'Angolo in alto tra binario e puntello (CNVVF)', u: 'seg', o: [30, 45, 60], h: '45° è il più usato. 30° = puntello più ripido, serve poco spazio davanti alla parete; 60° = più disteso, serve più spazio.'},
          {k: 'angG', sis: 'paratech', t: 'Angolo del puntello con il terreno (Paratech)', u: 'seg', o: [45, 60], h: 'Manuale Paratech: 45° o 60° (Tab. 2-1 e 2-2). 60° arriva più in alto con la stessa lunghezza.'},
          {k: 'fondo', t: 'Terreno dove appoggia la piastra', u: 'seg', o: ['duro', 'terra'], h: 'Duro = asfalto o cemento. Terra = morale di contrasto più lungo e più tondini.'}],
  stampella: [{k: 'H', L: 'A', t: 'Altezza del punto di inserimento', u: 'm', h: 'Da terra al punto alto dove la stampella tiene la parete.'},
          {k: 'L', L: 'B', t: 'Lunghezza della parete da puntellare', u: 'm', h: 'Serve per sapere quante stampelle (una ogni 2,4 m al massimo).'},
          {k: 'angT', sis: 'airshore', t: 'Angolo in alto tra binario e puntello (CNVVF)', u: 'seg', o: [30, 45, 60], h: '45° è il più usato. 30° = puntello più ripido, serve poco spazio davanti alla parete; 60° = più disteso, serve più spazio.'},
          {k: 'angG', sis: 'paratech', t: 'Angolo del puntello con il terreno (Paratech)', u: 'seg', o: [45, 60], h: 'Manuale Paratech: 45° o 60° (Tab. 2-1 e 2-2). 60° arriva più in alto con la stessa lunghezza.'},
          {k: 'fondo', t: 'Terreno dove appoggia la piastra', u: 'seg', o: ['duro', 'terra']},
          {k: 'R', t: 'Lunghezza del binario', u: 'm', f: 1, h: 'Se lasci vuoto: 1,83 m Paratech, 1,50 m Airshore (binario corto).'}],
  finestra: [{k: 'W', L: 'A', t: 'Larghezza dell\'apertura', u: 'm', h: 'Da spalla a spalla, nel punto più stretto.'},
             {k: 'D', L: 'B', t: 'Altezza dell\'apertura', u: 'm', h: 'Dal davanzale (o pavimento) all\'architrave.'},
             {k: 'tT', t: 'Spessore trave di testa', u: 'cm', f: 1, h: 'La tavola o il morale sotto l\'architrave. 0 se non c\'è.'},
             {k: 'tB', t: 'Spessore trave di base', u: 'cm', f: 1, h: 'La tavola sul davanzale. 0 se non c\'è.'},
             {k: 'basi', t: 'Basi dei puntelli', u: 'basi', f: 1}, {k: 'carico', t: 'Peso stimato sopra', u: 'kg', f: 1, h: 'Se lo conosci (o usa «Stima carico»).'}],
  verticale: [{k: 'D', L: 'A', t: 'Altezza pavimento – solaio', u: 'm', h: 'Dal pavimento a sotto il solaio o la trave, dove andrà la trave di testa.'},
              {k: 'L', L: 'B', t: 'Lunghezza della zona da puntellare', u: 'm', h: 'Il tratto di solaio da tenere: serve per sapere quanti puntelli.'},
              {k: 'tT', t: 'Spessore trave di testa', u: 'cm', f: 1}, {k: 'tB', t: 'Spessore trave di base', u: 'cm', f: 1},
              {k: 'basi', t: 'Basi dei puntelli', u: 'basi', f: 1}, {k: 'carico', t: 'Peso stimato sopra', u: 'kg', f: 1, h: 'Se lo conosci (o usa «Stima carico»).'}],
  orizzontale: [{k: 'D', L: 'A', t: 'Distanza tra le due pareti', u: 'm', h: 'Da parete a parete, dove andranno i puntelli.'},
                {k: 'L', L: 'B', t: 'Lunghezza del tratto', u: 'm', h: 'Quanto è lungo il tratto di pareti da tenere (vista dall\'alto).'},
                {k: 'H', L: 'C', t: 'Altezza della zona da tenere', u: 'm', h: 'Da quanto in basso a quanto in alto vanno messi i puntelli.'},
                {k: 'tT', t: 'Spessore trave a muro lato 1', u: 'cm', f: 1}, {k: 'tB', t: 'Spessore trave a muro lato 2', u: 'cm', f: 1}, {k: 'basi', t: 'Basi dei puntelli', u: 'basi', f: 1}],
  trincea: [{k: 'H', L: 'A', t: 'Profondità dello scavo', u: 'm', h: 'Dal bordo al fondo, nel punto più profondo.'},
            {k: 'D', L: 'B', t: 'Larghezza dello scavo', u: 'm', h: 'Da parete a parete, all\'altezza dove vanno i puntelli (se si allarga verso l\'alto, misura in alto).'},
            {k: 'L', L: 'C', t: 'Lunghezza del tratto da proteggere', u: 'm', h: 'Quanto è lungo il pezzo di scavo dove si deve entrare (vista dall\'alto).'},
            {k: 'suolo', t: 'Terreno', u: 'seg', o: ['A', 'B', 'C'], h: 'A compatto · B medio o già scavato · C sciolto, bagnato o già franato. In dubbio: C.'},
            {k: 'tT', t: 'Spessore pannello + tavolone lato 1', u: 'cm', f: 1}, {k: 'tB', t: 'Spessore pannello + tavolone lato 2', u: 'cm', f: 1}, {k: 'basi', t: 'Basi dei puntelli', u: 'basi', f: 1}],
  legno: [{k: 'tipo', t: 'Scheda STOP', u: 'seg', o: ['Ritegno', 'Contrasto', 'Solai', 'Aperture'], h: 'Ritegno = parete che spancia; Contrasto = tra due edifici vicini; Solai = sostegno di solai e balconi; Aperture = porte e finestre.'},
          {k: 'classe', t: 'Classe', u: 'seg', o: ['A', 'B'], h: 'A = scossa forte (VIII MCS o più) o subito dopo; B = più debole o molti mesi dopo. In dubbio: A.'},
          {k: 'H', L: 'A', t: 'Altezza', u: 'm', h: 'Ritegno: altezza del muro da ritenere. Contrasto: altezza totale. Solai: da terra al solaio.'},
          {k: 'L', L: 'B', t: 'Lunghezza del fronte da presidiare', u: 'm', h: 'Serve per sapere quanti presidi.'},
          {k: 'sm', t: 'Spessore del muro', u: 'm', tipi: ['Ritegno', 'Contrasto'], h: 'Se non lo sai: 0,50 m. Oltre 1,00 m serve un progetto.'},
          {k: 'base', t: 'Spazio per la base a terra', u: 'seg', o: ['corta', 'lunga'], tipi: ['Ritegno'], h: 'Corta: 1,5 / 2,5 / 3,5 m; lunga: 2,5 / 3,5 / 4,5 m (R1 / R2 / R3).'},
          {k: 'D', t: 'Interasse tra i presidi', u: 'm', tipi: ['Ritegno'], h: 'Se lasci vuoto: 1,50 m.'},
          {k: 'modo', t: 'Tipo di contrasto', u: 'seg', o: ['alla pari', 'in scarico'], tipi: ['Contrasto'], h: 'Alla pari: puntoni orizzontali tra pareti alla stessa quota; in scarico: inclinati verso il basso.'},
          {k: 'Lc', L: 'C', t: 'Distanza tra le pareti / luce del solaio', u: 'm', tipi: ['Contrasto', 'Solai']},
          {k: 'i', t: 'Interasse dei ritti', u: 'seg', o: [1, 1.5, 2, 2.5], tipi: ['Solai'], h: 'Più è piccolo, più il solaio è sostenuto.'}],
  cribbing: [{k: 'H', L: 'A', t: 'Altezza da riempire', u: 'm', h: 'Da terra (fondo solido) a sotto il carico.'},
             {k: 'legno', t: 'Legname', u: 'seg', o: ['10×10', '15×15'], h: '10×10: circa 2.700 kg per punto; 15×15: circa 6.800 kg per punto.'},
             {k: 'tipo', t: 'Tipo di catasta', u: 'seg', o: ['2×2', '3×3'], h: '2×2 = 2 pezzi per strato (4 punti); 3×3 = 3 pezzi (9 punti).'},
             {k: 'instabile', t: 'Il carico può spostarsi di lato?', u: 'seg', o: ['no', 'sì'], h: 'Se sì, altezza massima 2 volte la base invece di 3.'},
             {k: 'Lp', L: 'B', t: 'Lunghezza dei pezzi', u: 'm', f: 1, h: 'Se lasci vuoto: 0,60 m (10×10) o 0,90 m (15×15).'},
             {k: 'carico', t: 'Peso del carico (se lo sai)', u: 'kg', f: 1}],
  colonna: [{k: 'H', L: 'A', t: 'Altezza libera', u: 'm', h: 'Dal pavimento a sotto il carico da sostenere.'}, {k: 'ingombro', t: 'Ingombro piastre e snodi', u: 'cm', f: 1, h: 'Stima: da misurare in magazzino.'}],
  tripode: [{k: 'H', L: 'A', t: 'Altezza del punto da sostenere', u: 'm', h: 'Da terra a sotto il punto dove appoggia la testa del tripode.'},
            {k: 'r', L: 'B', t: 'Distanza piede – centro', u: 'm', h: 'Quanto stanno lontani i piedi dal centro. Se lasci vuoto: metà dell\'altezza.'},
            {k: 'ingombro', t: 'Ingombro testa e basi', u: 'cm', f: 1}],
  solaio: [{k: 'L1', L: 'A', t: 'Puntello corto', u: 'm', h: 'Dal piano di appoggio a sotto il solaio, nel punto più basso, in perpendicolare al solaio.'},
           {k: 'L2', L: 'B', t: 'Puntello lungo', u: 'm', h: 'Stessa misura nel punto più alto.'},
           {k: 'dist', L: 'C', t: 'Distanza tra i due puntelli', u: 'm', h: 'Lungo il rail, tra i due attacchi.'},
           {k: 'fondo', t: 'Terreno', u: 'seg', o: ['duro', 'terra']}],
};
const badge = L => L ? `<b class="lett" style="background:${COL[L]}">${L}</b>` : '';

const campiDi = (cfg, sis) => { const tp = (typeof vals === 'function' ? vals(cfg).tipo : null) || 'Ritegno'; return (CAMPI[cfg] || []).filter(f => (!f.sis || f.sis === sis) && (!f.tipi || f.tipi.includes(tp))); };
