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
  raker: svgQ(`${SUOLO}<rect x="40" y="20" width="14" height="150" fill="#cfc8bd"/>${T(47,15,'parete',9)}
    <line x1="54" y1="62" x2="70" y2="62" stroke="#333" stroke-width="2"/>${T(118,58,'punto di inserimento',9,'#333')}
    ${STRUT(56,62,210,168)}${STRUT(56,166,210,168,5)}<rect x="52" y="40" width="6" height="128" fill="#666"/>
    ${q('A',26,62,26,168,26,115)}${T(150,105,'raker',11,'#e07a10')}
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
  raker: [{k: 'H', L: 'A', t: 'Altezza del punto di inserimento', u: 'm', h: 'Da terra al punto dove il raker spinge la parete: all\'altezza del solaio o al massimo 60 cm sotto.'},
          {k: 'L', L: 'B', t: 'Lunghezza della parete da puntellare', u: 'm', h: 'Il tratto di parete da tenere: serve per sapere quanti raker (uno ogni 2,40 m al massimo).'},
          {k: 'ang', t: 'Angolo del raker', u: 'seg', o: [45, 60], h: '45° per pareti più basse, 60° per arrivare più in alto.'},
          {k: 'fondo', t: 'Terreno dove appoggia la base', u: 'seg', o: ['duro', 'terra'], h: 'Duro = asfalto o cemento. Terra = serve la trave di contrasto.'}],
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
