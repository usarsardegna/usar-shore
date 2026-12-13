/* USAR-SHORE · dati tecnici
   Fonti: Paratech PN 22-796195 (LongShore, 2009), PN 22-796198 (LockStroke/AcmeThread, 2018),
   brochure Paratech US&R Kits / Absolute Flying Raker; Vetter AIRSHORE art. 9987019202 (ed. 11/2014)
   tramite "Schede rapide AIRSHORE ART" USAR M Sardegna; USACE US&R Shoring Operations Guide ed. 5.0 (ott. 2021).
   Ideata e realizzata da Alessio Corvino. */
'use strict';
const APP_VERSION = '1.4.3';

/* ---------- SISTEMI ---------- */
const SISTEMI = {
  paratech: {
    id: 'paratech', nome: 'Paratech', sede: 'Comando di Cagliari', colore: '#e07a10',
    fonte: 'Manuali Paratech PN 22-796195 e PN 22-796198',
    pressioneMax: 'Crolli: max 3,4 bar (50 psi), poi serrare a mano la ghiera (USACE SOG). Mai oltre 17,2 bar (limite del comando).',
  },
  airshore: {
    id: 'airshore', nome: 'Airshore ART', sede: 'Comando di Sassari', colore: '#1f4e8c',
    fonte: 'Vetter AIRSHORE art. 9987019202 (ed. 11/2014) – Schede rapide USAR M Sardegna',
    pressioneMax: 'Edifici crollati: max 2,5 bar. Avvio comando max 4,0 bar. Solo aria compressa o CO₂.',
    noPortate: true,
  }
};

/* ---------- CATALOGO PEZZI ----------
   tipo: puntello | prolunga | base | accessorio
   min/max/len in cm; agg = aumento di lunghezza della base (cm) */
const PEZZI = [
  // PARATECH – AcmeThread (Ø 7,6 cm)
  {id:'P-AT12', sis:'paratech', tipo:'puntello', fam:'acme', nome:'AcmeThread 31–38 cm', cod:'22-796212', min:31, max:38},
  {id:'P-AT19', sis:'paratech', tipo:'puntello', fam:'acme', nome:'AcmeThread 48–63 cm', cod:'22-796206', min:48, max:63},
  {id:'P-AT25', sis:'paratech', tipo:'puntello', fam:'acme', nome:'AcmeThread 64–91 cm', cod:'22-796200', min:64, max:91},
  {id:'P-AT37', sis:'paratech', tipo:'puntello', fam:'acme', nome:'AcmeThread 94–147 cm', cod:'22-796202', min:94, max:147},
  {id:'P-AT56', sis:'paratech', tipo:'puntello', fam:'acme', nome:'AcmeThread 142–223 cm', cod:'22-796204', min:142, max:223},
  // PARATECH – LockStroke
  {id:'P-LS19', sis:'paratech', tipo:'puntello', fam:'acme', nome:'LockStroke 49–63 cm', cod:'22-796006', min:49, max:63},
  {id:'P-LS25', sis:'paratech', tipo:'puntello', fam:'acme', nome:'LockStroke 64–91 cm', cod:'22-796000', min:64, max:91},
  {id:'P-LS37', sis:'paratech', tipo:'puntello', fam:'acme', nome:'LockStroke 94–147 cm', cod:'22-796002', min:94, max:147},
  {id:'P-LS55', sis:'paratech', tipo:'puntello', fam:'acme', nome:'LockStroke 140–226 cm', cod:'22-796004', min:140, max:226},
  // PARATECH – LongShore (Ø 8,9 cm)
  {id:'P-LG610', sis:'paratech', tipo:'puntello', fam:'long', nome:'LongShore 610 · 183–295 cm', cod:'22-796360', min:183, max:295},
  {id:'P-LG812', sis:'paratech', tipo:'puntello', fam:'long', nome:'LongShore 812 · 233–373 cm', cod:'22-796370', min:233, max:373},
  {id:'P-LG1016', sis:'paratech', tipo:'puntello', fam:'long', nome:'LongShore 1016 · 290–503 cm', cod:'22-796390', min:290, max:503},
  // PARATECH – prolunghe
  {id:'P-E6', sis:'paratech', tipo:'prolunga', fam:'acme', nome:'Prolunga 15 cm', cod:'22-796017', len:15},
  {id:'P-E12', sis:'paratech', tipo:'prolunga', fam:'acme', nome:'Prolunga 30 cm', cod:'22-796012', len:30},
  {id:'P-E24', sis:'paratech', tipo:'prolunga', fam:'acme', nome:'Prolunga 61 cm', cod:'22-796024', len:61},
  {id:'P-E36', sis:'paratech', tipo:'prolunga', fam:'acme', nome:'Prolunga 91 cm', cod:'22-796036', len:91},
  {id:'P-LE2', sis:'paratech', tipo:'prolunga', fam:'long', nome:'Prolunga LongShore 61 cm', cod:'22-796342', len:61},
  {id:'P-LE4', sis:'paratech', tipo:'prolunga', fam:'long', nome:'Prolunga LongShore 122 cm', cod:'22-796356', len:122},
  {id:'P-LE6', sis:'paratech', tipo:'prolunga', fam:'long', nome:'Prolunga LongShore 170 cm', cod:'22-796376', len:170},
  // PARATECH – basi (aumento lunghezza da Tab. 2-1)
  {id:'P-RB6', sis:'paratech', tipo:'base', nome:'Base rigida 15 cm', cod:'22-796070', agg:2.5},
  {id:'P-SB6', sis:'paratech', tipo:'base', nome:'Base snodata 15 cm', cod:'22-796060', agg:4.5},
  {id:'P-HB6', sis:'paratech', tipo:'base', nome:'Base incernierata 15 cm', cod:'22-796140', agg:8.1},
  {id:'P-RB12', sis:'paratech', tipo:'base', nome:'Base rigida 30 cm', cod:'22-796180A', agg:2.9},
  {id:'P-SB12', sis:'paratech', tipo:'base', nome:'Base snodata 30 cm', cod:'22-796180B', agg:5.8},
  {id:'P-HB12', sis:'paratech', tipo:'base', nome:'Base incernierata 30 cm (con anello)', cod:'22-796180C', agg:8.4},
  {id:'P-CH4', sis:'paratech', tipo:'base', nome:'Base a U per morale 10×10', cod:'22-796134', agg:8.4},
  {id:'P-CH6', sis:'paratech', tipo:'base', nome:'Base a U per morale 15×15', cod:'22-796136', agg:8.4},
  {id:'P-AB', sis:'paratech', tipo:'base', nome:'Angle base 3"×4"', cod:'22-796092', agg:8.6},
  {id:'P-VB', sis:'paratech', tipo:'base', nome:'Base a V', cod:'22-796090', agg:4.6},
  // PARATECH – raker e accessori
  {id:'P-RAIL6', sis:'paratech', tipo:'accessorio', nome:'Rail raker 183 cm', cod:'22-796258C'},
  {id:'P-SPLICE', sis:'paratech', tipo:'accessorio', nome:'Giunto rail (splice)', cod:'22-796469'},
  {id:'P-LATCH', sis:'paratech', tipo:'accessorio', nome:'Attacco rail (rail latch base)', cod:'22-796250'},
  {id:'P-JUNC', sis:'paratech', tipo:'accessorio', nome:'Nodo raker (raker junction)', cod:'22-796290'},
  {id:'P-RAB', sis:'paratech', tipo:'accessorio', nome:'Angle base raker', cod:'22-796475'},
  {id:'P-NAIL', sis:'paratech', tipo:'accessorio', nome:'Nailing pad con morsetto', cod:'22-796310'},
  {id:'P-SPOT', sis:'paratech', tipo:'accessorio', nome:'Testa tripode (spot shore)', cod:'22-796300'},
  {id:'P-CONV', sis:'paratech', tipo:'accessorio', nome:'Adattatore (extension converter)', cod:'22-796035'},
  {id:'P-CHAIN', sis:'paratech', tipo:'accessorio', nome:'Catena 6 m Gr. 80', cod:'22-796165'},
  {id:'P-TRIH', sis:'paratech', tipo:'accessorio', nome:'Testa tripode (kit tripode 22-796300)', cod:'22-796010'},
  {id:'P-HB6A', sis:'paratech', tipo:'accessorio', nome:'Base incernierata 15 cm con anello (kit tripode)', cod:'22-796150'},
  {id:'P-CH9', sis:'paratech', tipo:'accessorio', nome:'Catena 9,1 m con gancio (kit tripode)', cod:'22-796155'},
  {id:'P-BIH', sis:'paratech', tipo:'accessorio', nome:'Testa bipode (kit bipode 22-796810)', cod:'22-796820'},
  {id:'P-BIB', sis:'paratech', tipo:'accessorio', nome:'Base bipode incernierata con anello', cod:'22-796180E'},
  {id:'P-CTRL', sis:'paratech', tipo:'accessorio', nome:'Comando Dual Deadman G2', cod:'22-796103G2'},
  {id:'P-REG', sis:'paratech', tipo:'accessorio', nome:'Riduttore Strut/Airgun', cod:'22-895400G2'},
  {id:'P-LOAD', sis:'paratech', tipo:'accessorio', nome:'Indicatore di carico', cod:'22-796550'},
  {id:'P-HAM', sis:'paratech', tipo:'accessorio', nome:'Martello da puntellamento', cod:'22-796430'},

  // AIRSHORE ART
  {id:'A-AA', sis:'airshore', tipo:'puntello', fam:'corto', nome:'ART-AA 33–45 cm', cod:'7200 0130 01', min:33, max:45, maxProl:61},
  {id:'A-A', sis:'airshore', tipo:'puntello', fam:'corto', nome:'ART-A 53–70 cm («TIPO A»)', cod:'7200 0013 02', min:53, max:70, maxProl:61},
  {id:'A-B', sis:'airshore', tipo:'puntello', fam:'corto', nome:'ART-B 66–94 cm', cod:'7200 0015 02', min:66, max:94, maxProl:61},
  {id:'A-C', sis:'airshore', tipo:'puntello', fam:'corto', nome:'ART-C 84–125 cm', cod:'7200 0018 02', min:84, max:125, maxProl:61},
  {id:'A-D', sis:'airshore', tipo:'puntello', fam:'corto', nome:'ART-D 115–170 cm', cod:'7200 0095 01', min:115, max:170, maxProl:61},
  {id:'A-E', sis:'airshore', tipo:'puntello', fam:'lungo', nome:'ART-E4.5-7 137–213 cm («TIPO E»)', cod:'7200 0024 02', min:137, max:213, maxProl:183},
  {id:'A-F', sis:'airshore', tipo:'puntello', fam:'lungo', nome:'ART-F7-11 213–335 cm («TIPO F»)', cod:'7200 0004 02', min:213, max:335, maxProl:183},
  {id:'A-E6', sis:'airshore', tipo:'prolunga', nome:'Prolunga ART-E6 15 cm', cod:'7200 0026 01', len:15},
  {id:'A-E12', sis:'airshore', tipo:'prolunga', nome:'Prolunga ART-E12 30 cm', cod:'7200 0022 01', len:30},
  {id:'A-E18', sis:'airshore', tipo:'prolunga', nome:'Prolunga ART-E18 45 cm', cod:'7200 0098 01', len:45},
  {id:'A-E24', sis:'airshore', tipo:'prolunga', nome:'Prolunga ART-E24 61 cm', cod:'7200 0023 01', len:61},
  {id:'A-E36', sis:'airshore', tipo:'prolunga', nome:'Prolunga ART-E36 91,5 cm', cod:'7200 0331 00', len:91.5, soloBasso:true},
  {id:'A-E48', sis:'airshore', tipo:'prolunga', nome:'Prolunga ART-E48 122 cm', cod:'7200 0025 01', len:122, soloBasso:true},
  {id:'A-E72', sis:'airshore', tipo:'prolunga', nome:'Prolunga ART-E72 183 cm', cod:'7200 0027 01', len:183, soloBasso:true},
  {id:'A-SC', sis:'airshore', tipo:'accessorio', nome:'Snodo statico ART-SC («KLEVIS FISSI»)', cod:'7200 0043 00', verifica:'probabile'},
  {id:'A-C45', sis:'airshore', tipo:'accessorio', nome:'Snodo 45° ART-C45 («KLEVIS 45»)', cod:'7200 0006 00', verifica:'probabile'},
  {id:'A-45SC', sis:'airshore', tipo:'accessorio', nome:'Snodo 45° un lato («KLEVIS STATICO 45»)', cod:'ART-45SC?', verifica:'da verificare'},
  {id:'A-TH', sis:'airshore', tipo:'accessorio', nome:'Piastra di testa ART-TH («PIASTRE COLONNA» / «PIASTRA TRIPODE»)', cod:'7200 0005 00', verifica:'probabile'},
  {id:'A-P4560', sis:'airshore', tipo:'accessorio', nome:'Snodi binario P45 / P60 («KLEVIS FISSI PER SLITTA»)', cod:'7200 0034/0035 00', verifica:'probabile'},
  {id:'A-RR', sis:'airshore', tipo:'accessorio', nome:'Binari («SLITTE MEDIE» + «SLITTE CORTE»)', cod:'ART-RR', verifica:'da verificare'},
  {id:'A-RRA', sis:'airshore', tipo:'accessorio', nome:'Adattatore binario ART-RRA', cod:'7200 0039 00'},
  {id:'A-RRN', sis:'airshore', tipo:'accessorio', nome:'Piastra chiodabile ART-RRN', cod:'7200 0040 00'},
  {id:'A-BPB12', sis:'airshore', tipo:'accessorio', nome:'Piastra di base 300 mm ART-BPB12', cod:'7200 0304 00'},
  {id:'A-ANC', sis:'airshore', tipo:'accessorio', nome:'«ANCORAGGI PIASTRA A PERNO»', cod:'—', verifica:'da verificare'},
  {id:'A-CHAIN', sis:'airshore', tipo:'accessorio', nome:'Catena di sicurezza treppiede', cod:'7200 0335 00'},
  {id:'A-STRAP', sis:'airshore', tipo:'accessorio', nome:'Cinghia a cricchetto («FASCE CRICCHETTO»)', cod:'7200 0010 00'},
  {id:'A-BIK', sis:'airshore', tipo:'accessorio', nome:'«KLEVIS BIPODE»', cod:'—', verifica:'da verificare'},
  {id:'A-BIP', sis:'airshore', tipo:'accessorio', nome:'«PIASTRA BIPODE»', cod:'—', verifica:'da verificare'},
  {id:'A-HEAD', sis:'airshore', tipo:'accessorio', nome:'Testine (U, V, piastra, punta…)', cod:'ART-CG/VB/FB…', verifica:'non in elenco'},
  {id:'A-HPWIN', sis:'airshore', tipo:'accessorio', nome:'Kit verricello treppiede ART-HPWIN', cod:'7200 0056 00', verifica:'non in elenco'},
  {id:'A-CTRL', sis:'airshore', tipo:'accessorio', nome:'Comando 2,5 bar + tubo di riempimento', cod:'—', verifica:'non in elenco'},
];
const P = Object.fromEntries(PEZZI.map(p => [p.id, p]));

/* ---------- INVENTARI DI PARTENZA ----------
   Sassari: da APP_ELENCO (Allegato A delle schede Airshore).
   Cagliari: kit Paratech US&R Rescue Strut System (22-796901) come base:
   da allineare con APP_ELENCO con «Aggiorna da Logistica». */
const INVENTARIO_BASE = {
  // Cagliari: APP_ELENCO gruppo PARATECH (lettura del 12/12/2026)
  paratech: {'P-LE2':2,'P-LE4':2,'P-LE6':2,'P-LG610':4,'P-RAIL6':4,'P-LATCH':4,'P-SPLICE':2,'P-JUNC':2,'P-RAB':2,'P-HB12':2,'P-NAIL':6,
    'P-E12':2,'P-E24':2,'P-E36':2,'P-AT12':2,'P-AT19':2,'P-AT25':2,'P-AT37':2,'P-AT56':2,'P-RB6':15,'P-SB6':15,'P-REG':1,'P-CTRL':1,'P-LOAD':2,'P-HAM':4},
  // Sassari: APP_ELENCO gruppo AIRSHORE SS
  airshore: {'A-A':4,'A-E':3,'A-F':3,'A-E12':3,'A-E24':3,'A-E48':3,'A-SC':6,'A-C45':6,'A-45SC':2,'A-TH':3,'A-P4560':4,
    'A-RR':4,'A-ANC':4,'A-STRAP':2,'A-BIK':2,'A-BIP':1},
};
/* Foglio APP_ELENCO della Logistica (tutti i materiali: l'app prende solo Paratech e Airshore) */
const ELENCO_ID = '14gcITK37PqHQKZQaGKNsXvQ6SButSF6oR802bUhuNdI';
const ELENCO_FOGLIO = 'APP_ELENCO';
/* Corrispondenze voci APP_ELENCO → pezzi ('-' = voce Paratech/Airshore da ignorare) */
const MAPPA_ELENCO = {
  // Sassari
  'AIRSHORE TIPO A':'A-A','AIRSHORE TIPO E':'A-E','AIRSHORE TIPO F':'A-F','PROLUNGHE DA 12"':'A-E12','PROLUNGHE DA 24"':'A-E24',
  'PROLUNGHE DA 48"':'A-E48','FASCE CRICCHETTO':'A-STRAP','KLEVIS FISSI':'A-SC','KLEVIS 45':'A-C45','PIASTRE COLONNA':'A-TH',
  'PIASTRA TRIPODE':'A-TH','KLEVIS FISSI PER SLITTA':'A-P4560','KLEVIS STATICO 45':'A-45SC','KLEVIS BIPODE':'A-BIK',
  'PIASTRA BIPODE':'A-BIP','ANCORAGGI PIASTRA A PERNO':'A-ANC','SLITTE MEDIE':'A-RR','SLITTE CORTE':'A-RR',
  // Cagliari
  'PARATECH RITEGNO-STAMPELLA · 24 IN /61 CM PROLUNGA':'P-LE2','PARATECH RITEGNO-STAMPELLA · 48 IN/122 CM PROLUNGA':'P-LE4',
  'PARATECH RITEGNO-STAMPELLA · 67 IN/170 CM PROLUNGA':'P-LE6','PARATECH RITEGNO-STAMPELLA · 72-116 IN / 183-295 CM':'P-LG610',
  'PARATECH RITEGNO-STAMPELLA · RAKER RAIL 72 IN/183 CM':'P-RAIL6','PARATECH RITEGNO-STAMPELLA · RAKER RAIL LATCH':'P-LATCH',
  'PARATECH RITEGNO-STAMPELLA · RAKER RAIL SPLICE':'P-SPLICE','PARATECH RITEGNO-STAMPELLA · RAKER JUNCTION':'P-JUNC',
  'PARATECH RITEGNO-STAMPELLA · RAKER ANGLE BASE':'P-RAB','PARATECH RITEGNO-STAMPELLA · BASE PLATE 12 IN / 30,5 CM':'P-HB12',
  'PARATECH RITEGNO-STAMPELLA · PLACCA PER CHIODI CON MORSETTO':'P-NAIL',
  'PARATECH STABILIZZAZIONE · 12 IN /30 CM PROLUNGA':'P-E12','PARATECH STABILIZZAZIONE · 24 IN /61 CM PROLUNGA':'P-E24',
  'PARATECH STABILIZZAZIONE · 36 IN /91 CM PROLUNGA':'P-E36','PARATECH STABILIZZAZIONE · 12-15 IN / 31-38 CM':'P-AT12',
  'PARATECH STABILIZZAZIONE · 19-25 IN / 48-64 CM':'P-AT19','PARATECH STABILIZZAZIONE · 25-36 IN / 64-91 CM':'P-AT25',
  'PARATECH STABILIZZAZIONE · 37-58 IN / 94-147 CM':'P-AT37','PARATECH STABILIZZAZIONE · 56-88 IN / 142-224 CM':'P-AT56',
  'PARATECH BASI E KIT ARIA · 6 IN /15,2 CM BASI RIGIDE':'P-RB6','PARATECH BASI E KIT ARIA · 6 IN /15,2 CM BASI GIREVOLI':'P-SB6',
  'PARATECH BASI E KIT ARIA · REGOLATORE DI PRESSSIONE BOMBOLA ARIA':'P-REG','PARATECH BASI E KIT ARIA · REGOLATORE PRESSIONE PISTONI':'P-CTRL',
  'PARATECH BASI E KIT ARIA · INDICATORI DI CARICO':'P-LOAD','MARTELLI MULTIUSO PARATECH':'P-HAM',
  'PARATECH BASI E KIT ARIA · TUBI ARIA ROSSO/GIALLO/NERO':'-','CUSCINI PARATECH':'-','TUBI CUSCINI PARATECH':'-',
};

/* ---------- PORTATE (solo Paratech) ---------- */
// AcmeThread / LockStroke – Tab. 2-7 PN 22-796198, carico di lavoro per lunghezza (piedi → kg)
const PORTATA_ACME = {2:9072,3:9072,4:9072,5:7508,6:6407,7:5934,8:5455,9:4145,10:2432,11:1784,12:1738};
// LongShore – Tab. 1-2 PN 22-796195, valori di lavoro raccomandati (piedi → kg), senza prolunghe
const PORTATA_LONG = {
  'P-LG610': {6:10000,7:10000,8:9100,9:7200,10:5400},
  'P-LG812': {10:7200,11:4500,12:3200},
  'P-LG1016':{12:4500,13:3200,14:2700,15:2000,16:1400},
};
// Raker LongShore – Tab. 2-1 (45°) e 2-2 (60°): lunghezza puntone raker (ft) → [H max inserimento m, carico coppia kg]
const RAKER_TAB = {
  45: {12:[2.59,4800],13:[2.74,4200],14:[3.05,3500],15:[3.20,2900],16:[3.35,2300]},
  60: {11:[2.90,4500],12:[3.17,3400],13:[3.43,3000],14:[3.66,2500],15:[3.96,2000],16:[4.21,1600]},
};

// Tripode Paratech con LongShore (spot shore) – manuale kit tripode PN 22-796300, coeff. 4:1 (piedi → kg)
const TRI_SPOT = {6:28141,7:28141,8:25583,9:20466,10:15350,11:12791,12:8954,13:8954,14:7675,15:5756,16:3837};

// Trincea – Paratech LockStroke/AcmeThread, Tab. 2-4/2-5/2-6 (coeff. 4:1). Chiave: profondità max (ft) → larghezza max (ft) → [interasse orizzontale ft, verticale ft]; null = non ammesso
const TRINCEA_TAB = {
  A: {8:{4:[8,4],8:[8,4],12:[4,4]}, 12:{4:[8,4],8:[8,4],12:[4,4]}, 16:{4:[8,4],8:[6,4],12:[4,4]}, 20:{4:[8,4],8:[6,4],12:[3,2]}},
  B: {8:{4:[8,4],8:[6,4],12:[2,4]}, 12:{4:[6,4],8:[4,4],12:[3,2]}, 16:{4:[6,4],8:[4,4],12:[2,2]}, 20:{4:[2,2],8:[2,2],12:null}},
  C: {8:{4:[6,4],8:[4,4],12:[2,2]}, 12:{4:[4,4],8:[3,4],12:null}, 16:{4:[3,4],8:[2,4],12:null}, 20:{4:[2,4],8:[2,2],12:null}},
};
const SUOLI = {A: 'compatto (argilla dura, mai scavato)', B: 'medio (limo, ghiaia, già scavato o fessurato)', C: 'sciolto (sabbia, bagnato, con acqua o già franato)'};
const FONTE_TR = 'Paratech PN 22-796195 (LockStroke/AcmeThread), Tab. 2-4, 2-5, 2-6';

/* ---------- TIPI DI PUNTELLAMENTO ---------- */
const CONFIG = {
  raker:      {nome:'Raker', sotto:'parete fuori piombo, spanciata o lesionata', img:{paratech:'img/ls_raker_it.png', airshore:'img/as_raker2.jpg'}, sis:['paratech','airshore']},
  finestra:   {nome:'Finestra / porta', sotto:'architrave o apertura lesionata', img:{paratech:'img/ls_finestra_it.png', airshore:'img/as_modelli.jpg'}, sis:['paratech','airshore']},
  verticale:  {nome:'Verticale', sotto:'solaio o trave che flette', img:{paratech:'img/ls_verticale_it.png', airshore:'img/as_modelli.jpg'}, sis:['paratech','airshore']},
  orizzontale:{nome:'Orizzontale', sotto:'due pareti affacciate vicine', img:{paratech:'img/ls_orizzontale_it.png', airshore:'img/as_modelli.jpg'}, sis:['paratech','airshore']},
  trincea:    {nome:'Trincea / scavo', sotto:'pareti di uno scavo che possono franare', img:{paratech:'img/pt_trincea.jpg', airshore:'img/as_trincea.jpg'}, sis:['paratech','airshore']},
  colonna:    {nome:'Colonna', sotto:'carico pesante concentrato (3 puntelli uniti)', img:{airshore:'img/as_colonna.jpg'}, sis:['airshore']},
  tripode:    {nome:'Tripode puntello', sotto:'appoggio rapido temporaneo (spot shore)', img:{paratech:'img/ls_tripode_it.png', airshore:'img/as_tripode.jpg'}, sis:['paratech','airshore']},
  solaio:     {nome:'Solaio inclinato', sotto:'solaio crollato ma ancora collegato', img:{paratech:'img/ls_solaio_duro_it.png', airshore:'img/as_modelli.jpg'}, sis:['paratech','airshore']},
};

/* ---------- RILEVAMENTO: aiuto alla scelta ---------- */
const DOMANDE = [
  {q:'Una parete è fuori piombo, spanciata o lesionata e può ribaltarsi?', cfg:'raker'},
  {q:'Devi passare o lavorare sotto una porta o una finestra con architrave lesionato?', cfg:'finestra'},
  {q:'Un solaio o una trave flette o è fessurato e devi lavorare sotto?', cfg:'verticale'},
  {q:'Ci sono due pareti affacciate vicine (corridoio, vano, edifici accostati)?', cfg:'orizzontale'},
  {q:'Devi entrare in uno scavo o in una trincea (persona sepolta, tubazione, pozzetto)?', cfg:'trincea'},
  {q:'Un carico pesante e concentrato da sostenere in un punto (solo Airshore)?', cfg:'colonna'},
  {q:'Serve un appoggio rapido e provvisorio in un punto, in attesa del sistema completo?', cfg:'tripode'},
  {q:'Un solaio è crollato in modo inclinato ma è ancora collegato alla struttura?', cfg:'solaio'},
];
const TIPI_COSTRUZIONE = ['Muratura (pietra, mattoni, blocchi)','Cemento armato gettato','Prefabbricato / pannelli','Legno','Acciaio','Mista / non so'];
const DANNI = ['Fessure a X sulle pareti','Pareti fuori piombo o spanciate','Solaio inclinato o crollato','Travi o solai che flettono','Architravi lesionati','Pilastri danneggiati','Macerie pesanti sui solai','Fondazioni / terreno ceduto','Edificio torto (racked)'];

/* Stima carichi (orientativa: la verifica dei carichi spetta allo StS) */
const SOLAI = [
  {id:'lc', nome:'Laterocemento (~20 cm)', kg:300},
  {id:'ca', nome:'Soletta piena c.a. (~15 cm)', kg:360},
  {id:'leg', nome:'Solaio in legno', kg:100},
  {id:'acc', nome:'Lamiera grecata + getto', kg:250},
];
const PESO_MACERIE = 1600; // kg/m³, orientativo

/* ---------- REGOLE ---------- */
const FONTE_SOG = 'USACE US&R Shoring Operations Guide, ed. 5.0, ott. 2021';
const REGOLE = {
  generali: [
    ['Ispeziona i puntellamenti ogni 12 ore e dopo scosse di assestamento, vento forte, esplosioni o variazioni di carico.', FONTE_SOG+', p. 2-5'],
    ['Segni di sovraccarico (cunei che si imbarcano, travi di testa che si schiacciano): aggiungere puntelli e far rivalutare allo StS.', FONTE_SOG+', p. 2-5'],
    ['Nella squadra di puntellamento c\'è un addetto alla sicurezza.', FONTE_SOG+', p. 2-7'],
    ['Puntelli ad aria: massimo 3,4 bar (50 psi), poi serrare la ghiera a mano. L\'aria compressa ha causato incidenti.', FONTE_SOG+', p. 2-52'],
    ['Airshore negli edifici crollati: massimo 2,5 bar.', 'Vetter AIRSHORE ed. 11/2014'],
    ['Il puntello non serve a sollevare: solo a sostenere. Mai puntare un puntello verso le persone.', 'Manuali Paratech / Vetter'],
    ['Un puntellamento si monta sempre come sistema, con controventi in entrambe le direzioni.', 'Paratech PN 22-796195, 2-1.3'],
  ],
  raker: [
    ['Angolo tra 30° e 60°; i più usati 45° e 60°; 60° è il massimo raccomandato.', FONTE_SOG+', pp. 3-4, 4-27'],
    ['Punto di inserimento a livello del solaio o al massimo 60 cm sotto.', FONTE_SOG+', p. 3-4 · Paratech 2-2.10'],
    ['Interasse tra i raker al massimo 2,40 m (8 ft); mai un raker da solo.', FONTE_SOG+', pp. 3-7, 4-26'],
    ['Ogni raker ha la sua trave di contrasto: lunga almeno 1,20 m, picchetti Ø 25 mm × 90 cm: 3 su asfalto/cemento, 6 su terreno coesivo. La sabbia non tiene i picchetti.', FONTE_SOG+', p. 3-9'],
    ['Puntone raker più lungo di 3,35 m (11 ft): serve un controvento intermedio.', FONTE_SOG+', p. 3-31'],
    ['Rail fissato al muro con 2 tasselli Ø 12 mm su cemento o 2 tirafondi su legno.', FONTE_SOG+', p. 3-31'],
    ['Paratech: una sola prolunga per puntone, puntone + prolunga ≤ 4,88 m; il rail sporge almeno 30 cm sopra il punto di inserimento.', 'Paratech PN 22-796195'],
  ],
  finestra: [
    ['Trave di testa alta 2,5 cm per ogni 30 cm di luce, minimo 10×10 cm. Luce oltre 1,20 m: la trave la dimensiona lo StS.', FONTE_SOG+', pp. 2-50, 2-51'],
    ['Due montanti; il puntellamento prefabbricato va fatto 4 cm più corto dell\'apertura in ogni direzione.', FONTE_SOG+', p. 2-52'],
    ['Puntelli ad aria per finestra: carico oltre 900 kg → consultare lo StS.', FONTE_SOG+', p. 2-59'],
  ],
  verticale: [
    ['Con puntelli metallici: almeno 3 puntelli, con trave di testa, trave di base e controventi a X.', FONTE_SOG+', p. 2-57'],
    ['Riferimento legno: interasse massimo 1,20 m (morali 10×10) e 1,50 m (15×15).', FONTE_SOG+', pp. 2-23, 2-24'],
    ['Il numero e l\'interasse dei puntelli dipendono dalla lunghezza e dal carico di lavoro (tabelle del costruttore).', 'Paratech PN 22-796195, 2-3.5'],
  ],
  orizzontale: [
    ['Riferimento legno: interasse massimo 1,20 m (10×10) e 1,50 m (15×15); controventi a X 5×15 con 5 chiodi per estremità.', FONTE_SOG+', p. 3-28'],
    ['Pareti parallele spanciate: puntellamento a 3 puntelli senza passaggio.', FONTE_SOG+', p. 3-26'],
    ['Travi a muro piombate e parallele, fissate con chiodi; controventi solo se non bloccano l\'accesso.', 'Paratech PN 22-796195, 2-3.3'],
  ],
  trincea: [
    ['Nessuno entra nello scavo finché le pareti non sono puntellate: i puntelli si mettono dall\'alto, dall\'esterno, dall\'alto verso il basso.', 'Buona pratica soccorso in trincea'],
    ['Scavi oltre 1,50 m di profondità: pareti armate o con pendenza sicura. Vietato depositare materiale sul ciglio.', 'D.Lgs. 81/2008, artt. 119 e 120'],
    ['Paratech: in trincea solo LockStroke e AcmeThread (le tabelle non valgono per i LongShore). Un puntello deve stare entro 0,60 m dal fondo e entro 0,60 m dal bordo. Coefficiente di sicurezza 4:1.', FONTE_TR],
    ['Paratech: pressione di installazione 10,3 bar (150 psi) per terreno A e 13,8 bar (200 psi) per terreno B. Per il terreno C il manuale non la indica.', FONTE_TR],
    ['Paratech: non usare i puntelli come scala nello scavo; scavi e trincee secondo OSHA 1926 Subpart P.', 'Paratech PN 22-796195, avvertenze'],
    ['Airshore: in trincea pressione consigliata 10 bar con comando da 10 bar (negli edifici max 2,5 bar). Testine e basi fissate contro lo scivolamento; due spinotti.', 'Vetter AIRSHORE, manuale art. 9987019200'],
    ['Airshore: il manuale non dà interassi né profondità massime per la trincea. L\'app mostra i valori Paratech solo come riferimento: decide il responsabile.', 'USAR-SHORE'],
    ['In dubbio sul terreno scegli sempre il tipo peggiore (C). Terra di scavo ad almeno 0,60 m dal bordo; scala entro 7,5 m da chi lavora nello scavo.', 'OSHA 1926.651'],
  ],
  colonna: [
    ['Tutti i puntelli della colonna devono avere DUE spinotti di sicurezza.', 'Vetter AIRSHORE ed. 11/2014'],
    ['Messa in tiro a mano o ad aria, massimo 2,5 bar; poi ogni puntello si blocca singolarmente.', 'Vetter AIRSHORE ed. 11/2014'],
  ],
  bipode: [
    ['Configurazione non descritta nei manuali disponibili: la composizione va approvata dallo StS.', 'USAR-SHORE'],
    ['Con il puntello inclinato è obbligatorio impedire lo scivolamento della base (effetto catapulta).', 'Vetter AIRSHORE ed. 11/2014'],
  ],
  tripode: [
    ['È un appoggio temporaneo, da usare finché non si monta il sistema completo.', 'Paratech PN 22-796195, 1-5.2.7'],
    ['Basi collegate tra loro con la catena (o cinghia a cricchetto), oppure picchettate.', 'Paratech 2-3.4 · Vetter AIRSHORE'],
    ['Puntelli singoli a T ad aria: provvisori e poco stabili, carico centrato, non oltre 1.800 kg.', FONTE_SOG+', p. 2-56'],
  ],
  solaio: [
    ['Almeno due puntelli: è un appoggio temporaneo con portata limitata.', FONTE_SOG+', p. 2-58'],
    ['Funziona solo se il solaio sostenuto è ancora collegato alla struttura.', FONTE_SOG+', p. 2-58'],
    ['Bloccare prima lo scivolamento del solaio (macerie) e montare appoggi temporanei.', 'Paratech PN 22-796195, 2-3.6'],
    ['Seconda coppia a non più di 2,40 m; trave di base fissata.', 'Paratech 2-3.6 · '+FONTE_SOG+', p. 4-30'],
  ],
};

/* ---------- MONTAGGIO PASSO PASSO ---------- */
const PASSI = {
  paratech: {
    raker: [
      ['Zona sicura','Scegli un\'area piana di circa 6×6 m vicino alla parete ma fuori dalla zona di crollo: il raker si preassembla lì.','img/ls_raker_it.png'],
      ['Rail','Unisci i rail con il giunto: tira i pomelli, infila fino in fondo, rilascia e controlla che i perni siano scattati.','img/ls_componenti_it.png'],
      ['Attacchi rail','Infila di sbieco gli attacchi rail (perno in alto): uno al punto di inserimento, uno in basso per il puntone di base.','img/ls_componenti_it.png'],
      ['Prolunghe e puntoni','Prolunghe negli attacchi rail, poi i puntoni: la vite (pistone) verso l\'esterno. Il più lungo va sul raker.','img/ls_componenti_it.png'],
      ['Chiudi il triangolo','Estendi i puntoni fino quasi a toccarsi. Monta il nodo raker: lato snodato sul puntone raker, lato fisso sul puntone di base. Poi la base incernierata 30 cm.','img/ls_componenti_it.png'],
      ['In posizione','Solleva il raker e appoggialo alla parete: il rail deve toccare in basso e al punto di inserimento (spessorare se serve). Base piatta a terra, ghiere avvitate.','img/ls_raker_it.png'],
      ['Ancoraggio','Picchetta la base (almeno 2 picchetti Ø 25 mm), infila l\'angle base sui picchetti. Terreno debole: trave di contrasto con 8 picchetti. Fissa il rail al muro.','img/ls_raker_it.png'],
      ['Ristringi','Ristringi le ghiere: i puntoni devono essere in compressione e ben tesi.','img/foto_flyingraker.jpg'],
      ['Secondo raker','Monta il secondo raker a non più di 2,40 m dal primo. Mai un raker da solo.','img/foto_flyingraker.jpg'],
      ['Controventi','4 nailing pad (2 per raker, a 30 cm dagli attacchi). Tavole 5×15 orizzontali in alto e in basso e controvento a X, chiodatura a 5 punti.','img/ls_raker_it.png'],
    ],
    finestra: [
      ['Valuta l\'apertura','Se serve, prepara trave di testa e trave di base (10×20 o 15×30 cm) per avere appoggi sani.','img/ls_finestra_it.png'],
      ['Componi il puntello','Monta le basi sul pistone e sul tubo: tira il pomello, infila, rilascia. Controlla lo scatto.','img/ls_finestra_it.png'],
      ['Posiziona','Pistone in basso per arrivare comodo alla ghiera. Trave di base in bolla, spessorata e chiodata.','img/ls_finestra_it.png'],
      ['Estendi','Sfila il tubo e avvita la ghiera finché la base superiore tocca l\'architrave o la trave di testa.','img/ls_finestra_it.png'],
      ['Secondo montante','Ripeti per il secondo puntello. Quanti e a che distanza: secondo lunghezza e portata (tabella).','img/ls_finestra_it.png'],
      ['Fissa e stringi','Chioda le basi alle travi e stringi le ghiere: puntelli in compressione e ben tesi.','img/ls_finestra_it.png'],
    ],
    verticale: [
      ['Travi di appoggio','Trave di base in bolla (spessorata e chiodata) e, se serve, trave di testa sotto il solaio.','img/ls_verticale_it.png'],
      ['Componi i puntelli','Basi su pistone e tubo; pistone in basso per arrivare alla ghiera.','img/ls_verticale_it.png'],
      ['Estendi','Sfila e avvita la ghiera finché tocca la trave di testa. Ripeti per tutti i puntelli all\'interasse calcolato.','img/ls_verticale_it.png'],
      ['Fissa','Chioda tutte le basi alle travi e stringi le ghiere.','img/ls_verticale_it.png'],
      ['Controventi','Nailing pad a metà di un puntello sì e uno no; tavole 5×15 in diagonale, chiodatura a 5 punti.','img/ls_verticale_it.png'],
    ],
    orizzontale: [
      ['Travi a muro','Travi a muro (10×10 o 15×15) piombate e parallele tra loro, spessorate e chiodate.','img/ls_orizzontale_it.png'],
      ['Componi i puntelli','Basi rigide, a U o angle base su pistone e tubo.','img/ls_orizzontale_it.png'],
      ['Posiziona','Puntello orizzontale tra le travi: sfila finché le basi toccano entrambe, poi avvita la ghiera.','img/ls_orizzontale_it.png'],
      ['Ripeti e fissa','Altri puntelli all\'interasse calcolato; chioda le basi e stringi le ghiere.','img/ls_orizzontale_it.png'],
      ['Controventi','Se non blocca l\'accesso: nailing pad su un puntello sì e uno no e tavole in diagonale.','img/ls_orizzontale_it.png'],
    ],
    trincea: [
      ['Metti in sicurezza','Allontana mezzi e persone dal bordo, togli la terra dal ciglio, metti tavole o pannelli sul bordo per camminare.','img/pt_trincea.jpg'],
      ['Pannelli','Cala i pannelli (multistrato con tavoloni verticali) contro le due pareti, uno di fronte all\'altro.','img/pt_trincea.jpg'],
      ['Primo puntello in alto','Dall\'alto, con l\'attrezzo di posa: puntello a 0,60 m dal bordo, basi snodate sui tavoloni. Pressione: 10,3 bar terreno A, 13,8 bar terreno B.','img/pt_trincea.jpg'],
      ['Puntelli in basso','Poi verso il basso, all\'interasse verticale calcolato; l\'ultimo entro 0,60 m dal fondo. Blocca le ghiere.','img/pt_trincea.jpg'],
      ['Ripeti lungo lo scavo','Stessa colonna di puntelli all\'interasse orizzontale calcolato. Solo dopo si entra.','img/pt_trincea.jpg'],
    ],
    tripode: [
      ['Basi','Base incernierata 30 cm sul tubo di ciascuno dei 3 puntelli (se la ghiera finisce troppo in alto, montala sul pistone).','img/ls_tripode_it.png'],
      ['Testa','Preassembla piastra rigida 30 cm + adattatore + testa tripode.','img/ls_tripode_it.png'],
      ['Gambe','Infila i 3 puntelli nella testa e blocca i perni.','img/ls_tripode_it.png'],
      ['Apri e posiziona','Apri a tripode sotto il punto da sostenere; trave di base spessorata se serve. Chioda le basi.','img/ls_tripode_it.png'],
      ['Catena','Passa la catena negli occhielli di ogni puntello e aggancia: le gambe non si aprono.','img/ls_tripode_it.png'],
      ['Stringi','Alza le ghiere fino al contatto e serra: puntelli in compressione. È un appoggio provvisorio.','img/ls_tripode_it.png'],
    ],
    solaio: [
      ['Blocca lo scivolamento','Se serve, ferma il solaio con macerie e monta appoggi temporanei (tripode).','img/ls_solaio_duro_it.png'],
      ['Trave di testa','Trave di testa 10×10 o 15×15 sotto il solaio, spessorata e fissata.','img/ls_solaio_duro_it.png'],
      ['Rail e attacchi','In zona sicura: rail (con giunto se servono due) e attacchi rail alla distanza giusta tra i puntelli.','img/ls_solaio_duro_it.png'],
      ['Puntelli','Puntelli negli attacchi (pistone verso l\'attacco), prolunghe sul tubo, basi in testa.','img/ls_solaio_duro_it.png'],
      ['In posizione','Infila sotto il solaio, estendi fino alla trave di testa (più perpendicolari possibile), avvita le ghiere.','img/ls_solaio_duro_it.png'],
      ['Ancora','Angle base in fondo al rail, trave di contrasto se il fondo è debole, rail fissato al pavimento.','img/ls_solaio_duro_it.png'],
      ['Seconda coppia','Secondo puntellamento a non più di 2,40 m, nailing pad e controventi.','img/ls_solaio_duro_it.png'],
    ],
    bipode: [
      ['Configurazione da verificare','Il bipode non è descritto nei manuali Paratech disponibili: usa i passi del tripode con 2 gambe solo se lo approva lo StS.','img/ls_tripode_it.png'],
    ],
  },
  airshore: {
    trincea: [
      ['Metti in sicurezza','Allontana mezzi e persone dal bordo, togli la terra dal ciglio, tavole sul bordo per camminare.','img/as_trincea.jpg'],
      ['Pannelli','Pannelli o tavoloni contro le due pareti, uno di fronte all\'altro.','img/as_trincea.jpg'],
      ['Componi i puntelli','Puntello ART con al massimo una prolunga, testine fissate ai pannelli (chiodi o viti), due spinotti.','img/as_trincea.jpg'],
      ['Posa dall\'alto','Primo puntello vicino al bordo, poi verso il basso. Comando da 10 bar: pressione consigliata 10 bar in trincea.','img/as_trincea.jpg'],
      ['Ripeti e controlla','Altri puntelli lungo lo scavo all\'interasse deciso dal responsabile; spinotti inseriti. Solo dopo si entra.','img/as_trincea.jpg'],
    ],
    _base: [
      ['Scegli e componi','Scegli puntello e lunghezza; monta testina, snodo e piastra di base. Fermi scattati, spinotto della piastra inserito. Al massimo una prolunga.','img/as_componenti.jpg'],
      ['Niente spinotti','In questa fase NESSUNO spinotto di sicurezza nel pistone o nel manicotto.','img/as_manicotto.jpg'],
      ['Estendi','Sfila (a mano o ad aria, max 2,5 bar) finché testina e piastra toccano carico e appoggio.','img/as_componenti.jpg'],
      ['Primo spinotto','Inserisci il primo spinotto in un foro libero del pistone; ruota il manicotto con le maniglie a T fino all\'ultima posizione di blocco.','img/as_spinotto.jpg'],
      ['Secondo spinotto','Blocca le maniglie a T e inserisci il secondo spinotto sfalsato di 90°.','img/as_manicotto.jpg'],
      ['Fissa','Fissa testina e piastra contro lo scivolamento (chiodi, viti). Controlla che il puntello sia in sede prima di continuare.','img/as_componenti.jpg'],
    ],
    colonna: [
      ['Prima piastra','Appoggia gli snodi ART-SC sulla prima piastra di testa e fissali con gli spinotti.','img/as_colonna.jpg'],
      ['Puntelli','Infila i 3 puntelli sugli snodi con il tubo di sostegno; fermo bloccato. Ad aria: raccordi raggiungibili.','img/as_colonna.jpg'],
      ['Seconda piastra','Appoggia la seconda piastra (snodi già fissati) in asse sui pistoni: i perni entrano nelle sedi.','img/as_colonna.jpg'],
      ['Messa in tiro','Porta in posizione e metti in tiro a mano o ad aria (max 2,5 bar).','img/as_colonna.jpg'],
      ['Blocca ogni puntello','Ogni puntello con DUE spinotti di sicurezza, come nella messa in tiro singola.','img/as_spinotto.jpg'],
    ],
    tripode: [
      ['Testa','3 snodi ART-C45 sulla piastra di testa ART-TH, lato funzionale, fissati con gli spinotti.','img/as_tripode.jpg'],
      ['Basi','Uno snodo C45 su ogni piastra di base BPB12, fissato con lo spinotto.','img/as_tripode.jpg'],
      ['Gambe','Puntelli F infilati con il tubo sugli snodi della testa e bloccati; attacchi aria di lato o verso l\'esterno.','img/as_tripode.jpg'],
      ['Piedi','Piastre di base sui pistoni, piastra di attacco verso l\'esterno, bloccate.','img/as_tripode.jpg'],
      ['Ancora le basi','Su fondo liscio: catena o cinghia a cricchetto tra le piastre. Altrimenti morali, picchetti o occhielli.','img/as_tripode.jpg'],
      ['Altezza','Regola a mano o ad aria (max 2,5 bar) e blocca ogni puntello con due spinotti.','img/as_tripode.jpg'],
    ],
    raker: [
      ['Binari','Unisci 2 binari ART-RR5 con l\'adattatore ART-RRA, fissato con lo spinotto.','img/as_snodi_binario.jpg'],
      ['Piede','Snodo C45 sulla piastra di base BPB12, fissato con lo spinotto.','img/as_raker1.jpg'],
      ['Snodi binario','Snodo P45 e snodo P60 alle estremità del binario, con spinotti. Il P60 va in alto.','img/as_snodi_binario.jpg'],
      ['Puntello lungo','Puntello F con il tubo sullo snodo P60; il pistone va allo snodo C45 della piastra. Adattatore RRA all\'ultima posizione sul pistone.','img/as_raker2.jpg'],
      ['Puntello corto','Puntello E con il tubo sullo snodo P45; prolunga E24 sul pistone collegata alla testa dell\'adattatore RRA.','img/as_raker2.jpg'],
      ['Controventi','Legname robusto in diagonale o di traverso con 4 piastre chiodabili. Ancoraggio approvato dallo StS.','img/as_raker1.jpg'],
    ],
    bipode: [
      ['Configurazione da verificare','«KLEVIS BIPODE» e «PIASTRA BIPODE» non sono nel manuale: leggi la targhetta e fai approvare la composizione allo StS.','img/as_modelli.jpg'],
    ],
  }
};
