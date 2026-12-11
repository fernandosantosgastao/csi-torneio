const CLASS_COLORS = {
  "Substantivo": "#38bdf8",
  "Adjetivo":    "#c084fc",
  "Artigo":      "#2dd4bf",
  "Numeral":     "#fb923c",
  "Pronome":     "#818cf8",
  "Verbo":       "#fbbf24",
  "Advérbio":    "#34d399",
  "Preposição":  "#f472b6",
  "Conjunção":   "#a3e635",
  "Interjeição": "#f87171"
};

const GRAMMAR_CLASSES = Object.keys(CLASS_COLORS);
const GRID_SIZE = 14;
const MATH_INTERVAL_MS = 120000;
const STAGE_MATH_COUNT = 3;
const RECOMP_MATH_COUNT = 3;
const MAX_MATH_ATTEMPTS_PER_QUESTION = 3;
const MAX_RECOMP_ERRORS = 2;
const AUTO_RECOMP_DEFAULT_COUNT = 2;
const PENALTY_DEFAULT_MS = 120000;
const RESTORE_WINDOW_DAYS = 30;
const RESTORE_WINDOW_MS = RESTORE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
const SLOW_LATENCY_THRESHOLD_MS = 1400;
const VERY_SLOW_LATENCY_THRESHOLD_MS = 3500;
const ROOM_PIN_LENGTH = 6;
const TEACHER_IDLE_LOCK_MS = 5 * 60 * 1000;
const GUEST_INACTIVITY_CLEANUP_MS = 10 * 60 * 1000;

const CLASS_EXPLANATIONS = {
  "Substantivo": "É a classe de palavra responsável por dar nome aos seres, coisas, sentimentos, lugares e objetos. Pode ser dividida em SUBSTANTIVO PRÓPRIO e COMUM: o próprio nomeia seres/pessoas específicos (ex.: Fernando) e o comum nomeia seres ou objetos no geral (ex.: cobra, cabana).",
  "Adjetivo": "Caracteriza ou atribui qualidade/estado ao substantivo (ex.: velha cabana, água limpa).",
  "Artigo": "Acompanha o substantivo para determiná-lo de forma definida (o, a, os, as) ou indefinida (um, uma, uns, umas).",
  "Numeral": "Indica quantidade exata, ordem, multiplicação ou fração (ex.: dois, primeiro, dobro, metade).",
  "Pronome": "Substitui ou acompanha o substantivo, indicando pessoas do discurso, posse, demonstração ou indefinição (ex.: ele, alguém, aquele).",
  "Verbo": "Indica ação, estado ou fenômeno da natureza, variando em tempo, modo e pessoa (ex.: correr, cuidar, abrir).",
  "Advérbio": "É a classe de palavra responsável por modificar o verbo, o adjetivo ou outro advérbio, indicando modo, tempo, lugar, intensidade etc. Ex.: correu \"DEPRESSA\" — a palavra DEPRESSA é um advérbio que atribui modo à ação de correr.",
  "Preposição": "Palavra invariável que liga termos de uma oração, estabelecendo relação de sentido (ex.: com, para, de, em).",
  "Conjunção": "Liga orações ou termos semelhantes, indicando adição, oposição, tempo, conclusão etc. (ex.: mas, porém, e, quando).",
  "Interjeição": "Expressa emoção, advertência, apelo ou reação súbita (ex.: Cuidado!, Socorro!, Silêncio!)"
};

const PRACTICE_WORD_BANK = [
  { word: "CORDA", cls: "Substantivo", context: "A [CORDA] firme prendeu o barco no cais." },
  { word: "CADERNO", cls: "Substantivo", context: "Anotei todas as fórmulas no meu [CADERNO]." },
  { word: "SILENCIOSO", cls: "Adjetivo", context: "O gato [SILENCIOSO] observava a janela." },
  { word: "BRILHANTE", cls: "Adjetivo", context: "A ideia [BRILHANTE] resolveu o problema da equipe." },
  { word: "UMAS", cls: "Artigo", context: "Encontramos [UMAS] cartas antigas na gaveta." },
  { word: "OS", cls: "Artigo", context: "Todos [OS] alunos concluíram a investigação." },
  { word: "PRIMEIRO", cls: "Numeral", context: "O [PRIMEIRO] colocado recebeu a medalha." },
  { word: "DOBRO", cls: "Numeral", context: "A caixa guardava o [DOBRO] de moedas." },
  { word: "AQUELES", cls: "Pronome", context: "[AQUELES] mapas pertenciam ao capitão." },
  { word: "ALGUEM", cls: "Pronome", context: "Parece que [ALGUEM] deixou uma pista aqui." },
  { word: "CORRER", cls: "Verbo", context: "Precisamos [CORRER] antes que a chuva forte comece." },
  { word: "SALTAR", cls: "Verbo", context: "O atleta conseguiu [SALTAR] o obstáculo sem falhar." },
  { word: "DEVAGAR", cls: "Advérbio", context: "O motorista seguiu [DEVAGAR] pela neblina." },
  { word: "CEDO", cls: "Advérbio", context: "Acordamos [CEDO] para arrumar o material escolar." },
  { word: "SOBRE", cls: "Preposição", context: "O livro ficou [SOBRE] a mesa da biblioteca." },
  { word: "CONTRA", cls: "Preposição", context: "O vento soprava forte [CONTRA] a janela." },
  { word: "POREM", cls: "Conjunção", context: "Estudamos muito, [POREM] o desafio era difícil." },
  { word: "EMBORA", cls: "Conjunção", context: "[EMBORA] estivesse tarde, terminamos a tarefa." },
  { word: "ATENCAO", cls: "Interjeição", context: "— [ATENCAO!] — avisou a coordenadora no pátio." },
  { word: "BRAVO", cls: "Interjeição", context: "— [BRAVO!] — comemorou a plateia após a peça." }
];

const VERIFIED_TEACHER_DOMAINS = [
  "prof.educacao.sp.gov.br",
  "professor.educacao.sp.gov.br"
];

const BLOCKED_INSTITUTIONAL_DOMAINS = [
  "servidor.educacao.sp.gov.br",
  "educacao.sp.gov.br"
];

const ROLE_TITLES = {
  guest: "Sem conta",
  user: "Usuário",
  operator: "Operador",
  comunicacao: "Comunicação & Divulgação",
  moderator: "Moderador Pleno",
  mod_junior: "Moderador Júnior",
  mod_pleno: "Moderador Pleno",
  mod_senior: "Moderador Sênior",
  qa_tester: "Equipe de testes",
  teacher: "Professor",
  admin: "Administrador"
};

function normalizeCanonicalRole(rawRole) {
  const r = String(rawRole || "").trim().toLowerCase();
  if (r === "admin" || r === "administrator" || r === "adm" || r === "administrador") return "admin";
  if (r === "mod_senior" || r === "moderador_senior" || r === "senior_mod") return "mod_senior";
  if (r === "mod_pleno" || r === "moderador_pleno" || r === "moderator" || r === "moderador" || r === "gm") return "mod_pleno";
  if (r === "mod_junior" || r === "moderador_junior" || r === "junior_mod") return "mod_junior";
  if (r === "comunicacao" || r === "comunicação" || r === "divulgacao" || r === "divulgação" || r === "mascote") return "comunicacao";
  if (r === "teacher" || r === "professor") return "teacher";
  if (r === "operator" || r === "operador") return "operator";
  if (r === "qa_tester" || r === "qa" || r === "bot_test" || r === "bot_server_test") return "qa_tester";
  return "user";
}

const STORIES = [
  {
    title: "O Enigma da Cabana do Mago",
    mathSetting: "na cabana do mago",
    mathItems: ["moedas de prata", "pergaminhos antigos", "cristais arcanos", "frascos de elixir"],
    html: `1. Na <span class="word-tag" data-w="VELHA">(1) velha</span> <span class="word-tag" data-w="CABANA">(2) cabana</span> abandonada, existia <span class="word-tag" data-w="UM">(3) um</span> baú <span class="word-tag" data-w="AMARELO">(4) amarelo</span> <span class="word-tag" data-w="COM">(5) com</span> <span class="word-tag" data-w="TRINTA">(6) trinta</span> moedas de prata.<br>2. O mágico <span class="word-tag" data-w="QUE">(7) que</span> <span class="word-tag" data-w="CUIDA">(8) cuida</span> do lugar exige o dobro das moedas <span class="word-tag" data-w="PARA">(9) para</span> entregar a chave.<br>3. <span class="word-tag" data-w="ONTEM">(10) Ontem</span>, dividimos doze pergaminhos igualmente entre quatro cofres, <span class="word-tag" data-w="MAS">(11) mas</span> <span class="word-tag" data-w="NINGUEM">(12) ninguém</span> <span class="word-tag" data-w="ABRIU">(13) abriu</span> a porta.<br>4. — <span class="word-tag" data-w="CUIDADO">(14) Cuidado!</span> — gritou o guardião, descendo quinze degraus <span class="word-tag" data-w="DEPRESSA">(15) depressa</span> antes de subir <span class="word-tag" data-w="SEIS">(16) seis</span>.`,
    words: [
      { word: "VELHA", display: "(1) velha", cls: "Adjetivo", sentence: "Na [velha] cabana abandonada...", hint: "Caracteriza o substantivo 'cabana'." },
      { word: "CABANA", display: "(2) cabana", cls: "Substantivo", sentence: "Na velha [cabana] abandonada...", hint: "Nomeia a construção." },
      { word: "UM", display: "(3) um", cls: "Artigo", sentence: "Existia [um] baú amarelo...", hint: "Artigo indefinido." },
      { word: "AMARELO", display: "(4) amarelo", cls: "Adjetivo", sentence: "Um baú [amarelo]...", hint: "Indica cor/qualidade." },
      { word: "COM", display: "(5) com", cls: "Preposição", sentence: "Baú amarelo [com] trinta moedas...", hint: "Palavra invariável que liga termos." },
      { word: "TRINTA", display: "(6) trinta", cls: "Numeral", sentence: "[Trinta] moedas de prata.", hint: "Quantidade numérica exata." },
      { word: "QUE", display: "(7) que", cls: "Pronome", sentence: "O mágico [que] cuida...", hint: "Pronome relativo." },
      { word: "CUIDA", display: "(8) cuida", cls: "Verbo", sentence: "Que [cuida] do lugar...", hint: "Indica ação." },
      { word: "PARA", display: "(9) para", cls: "Preposição", sentence: "[Para] entregar a chave.", hint: "Preposição de finalidade." },
      { word: "ONTEM", display: "(10) Ontem", cls: "Advérbio", sentence: "[Ontem], dividimos doze pergaminhos...", hint: "Advérbio de tempo." },
      { word: "MAS", display: "(11) mas", cls: "Conjunção", sentence: "...entre quatro cofres, [mas] ninguém abriu...", hint: "Conjunção de oposição." },
      { word: "NINGUEM", display: "(12) ninguém", cls: "Pronome", sentence: "...mas [ninguém] abriu a porta.", hint: "Pronome indefinido." },
      { word: "ABRIU", display: "(13) abriu", cls: "Verbo", sentence: "...ninguém [abriu] a porta.", hint: "Verbo no passado." },
      { word: "CUIDADO", display: "(14) Cuidado!", cls: "Interjeição", sentence: "— [Cuidado!] — gritou o guardião...", hint: "Interjeição de advertência." },
      { word: "DEPRESSA", display: "(15) depressa", cls: "Advérbio", sentence: "...descendo quinze degraus [depressa]...", hint: "Advérbio de modo." },
      { word: "SEIS", display: "(16) seis", cls: "Numeral", sentence: "...antes de subir [seis].", hint: "Numeral cardinal." }
    ]
  },
  {
    title: "O Tesouro do Navio Fantasma",
    mathSetting: "no navio fantasma",
    mathItems: ["rubis brilhantes", "moedas de ouro", "mapas antigos", "bússolas douradas"],
    html: `1. O <span class="word-tag" data-w="GRANDE">(1) grande</span> <span class="word-tag" data-w="NAVIO">(2) navio</span> ancorou <span class="word-tag" data-w="PERTO">(3) perto</span> da ilha <span class="word-tag" data-w="ESCURA">(4) escura</span> <span class="word-tag" data-w="COM">(5) com</span> <span class="word-tag" data-w="VINTE">(6) vinte</span> caixas de ouro.<br>2. O capitão <span class="word-tag" data-w="NOS">(7) nos</span> <span class="word-tag" data-w="AVISOU">(8) avisou</span> que cada caixa guarda o triplo <span class="word-tag" data-w="DE">(9) de</span> rubis brilhantes.<br>3. <span class="word-tag" data-w="HOJE">(10) Hoje</span>, repartimos dezoito mapas antigos entre três marujos, <span class="word-tag" data-w="POREM">(11) porém</span> <span class="word-tag" data-w="ALGUEM">(12) alguém</span> <span class="word-tag" data-w="ESCONDEU">(13) escondeu</span> <span class="word-tag" data-w="AS">(14) as</span> chaves.<br>4. — <span class="word-tag" data-w="SOCORRO">(15) Socorro!</span> — gritou o pirata, navegando <span class="word-tag" data-w="QUATRO">(16) quatro</span> léguas para o norte.`,
    words: [
      { word: "GRANDE", display: "(1) grande", cls: "Adjetivo", sentence: "O [grande] navio ancorou...", hint: "Caracteriza 'navio'." },
      { word: "NAVIO", display: "(2) navio", cls: "Substantivo", sentence: "O grande [navio] ancorou...", hint: "Substantivo comum." },
      { word: "PERTO", display: "(3) perto", cls: "Advérbio", sentence: "...ancorou [perto] da ilha...", hint: "Advérbio de lugar." },
      { word: "ESCURA", display: "(4) escura", cls: "Adjetivo", sentence: "...da ilha [escura]...", hint: "Qualifica 'ilha'." },
      { word: "COM", display: "(5) com", cls: "Preposição", sentence: "...[com] vinte caixas...", hint: "Preposição." },
      { word: "VINTE", display: "(6) vinte", cls: "Numeral", sentence: "...[vinte] caixas de ouro.", hint: "Numeral cardinal." },
      { word: "NOS", display: "(7) nos", cls: "Pronome", sentence: "O capitão [nos] avisou...", hint: "Pronome oblíquo." },
      { word: "AVISOU", display: "(8) avisou", cls: "Verbo", sentence: "O capitão nos [avisou]...", hint: "Verbo de ação." },
      { word: "DE", display: "(9) de", cls: "Preposição", sentence: "...o triplo [de] rubis...", hint: "Preposição." },
      { word: "HOJE", display: "(10) Hoje", cls: "Advérbio", sentence: "[Hoje], repartimos dezoito mapas...", hint: "Advérbio de tempo." },
      { word: "POREM", display: "(11) porém", cls: "Conjunção", sentence: "...entre três marujos, [porém] alguém...", hint: "Conjunção adversativa." },
      { word: "ALGUEM", display: "(12) alguém", cls: "Pronome", sentence: "...porém [alguém] escondeu...", hint: "Pronome indefinido." },
      { word: "ESCONDEU", display: "(13) escondeu", cls: "Verbo", sentence: "...alguém [escondeu] as chaves.", hint: "Verbo no pretérito." },
      { word: "AS", display: "(14) as", cls: "Artigo", sentence: "...escondeu [as] chaves.", hint: "Artigo definido." },
      { word: "SOCORRO", display: "(15) Socorro!", cls: "Interjeição", sentence: "— [Socorro!] — gritou o pirata...", hint: "Interjeição de socorro." },
      { word: "QUATRO", display: "(16) quatro", cls: "Numeral", sentence: "...navegando [quatro] léguas...", hint: "Numeral cardinal." }
    ]
  },
  {
    title: "O Laboratório do Alquimista",
    mathSetting: "no laboratório do alquimista",
    mathItems: ["gotas azuis", "frascos de poção", "cristais dourados", "tubos de ensaio"],
    html: `1. <span class="word-tag" data-w="AQUELE">(1) Aquele</span> <span class="word-tag" data-w="CIENTISTA">(2) cientista</span> <span class="word-tag" data-w="MALUCO">(3) maluco</span> <span class="word-tag" data-w="MISTUROU">(4) misturou</span> <span class="word-tag" data-w="OITO">(5) oito</span> gotas <span class="word-tag" data-w="AZUIS">(6) azuis</span> <span class="word-tag" data-w="EM">(7) em</span> <span class="word-tag" data-w="CADA">(8) cada</span> frasco.<br>2. <span class="word-tag" data-w="ELE">(9) Ele</span> usou cinco vidros grandes <span class="word-tag" data-w="E">(10) e</span> anotou <span class="word-tag" data-w="TUDO">(11) tudo</span> <span class="word-tag" data-w="RAPIDAMENTE">(12) rapidamente</span> no caderno.<br>3. <span class="word-tag" data-w="SEMPRE">(13) Sempre</span> <span class="word-tag" data-w="SOBRA">(14) sobra</span> <span class="word-tag" data-w="UMA">(15) uma</span> poção mágica!<br>4. — <span class="word-tag" data-w="EURECA">(16) Eureca!</span> — comemorou o mestre ao ver o brilho dourado.`,
    words: [
      { word: "AQUELE", display: "(1) Aquele", cls: "Pronome", sentence: "[Aquele] cientista maluco...", hint: "Pronome demonstrativo." },
      { word: "CIENTISTA", display: "(2) cientista", cls: "Substantivo", sentence: "Aquele [cientista] maluco...", hint: "Substantivo comum." },
      { word: "MALUCO", display: "(3) maluco", cls: "Adjetivo", sentence: "Aquele cientista [maluco]...", hint: "Adjetivo." },
      { word: "MISTUROU", display: "(4) misturou", cls: "Verbo", sentence: "...[misturou] oito gotas...", hint: "Verbo." },
      { word: "OITO", display: "(5) oito", cls: "Numeral", sentence: "...[oito] gotas azuis...", hint: "Numeral." },
      { word: "AZUIS", display: "(6) azuis", cls: "Adjetivo", sentence: "...gotas [azuis]...", hint: "Adjetivo." },
      { word: "EM", display: "(7) em", cls: "Preposição", sentence: "...[em] cada frasco.", hint: "Preposição." },
      { word: "CADA", display: "(8) cada", cls: "Pronome", sentence: "...em [cada] frasco.", hint: "Pronome indefinido." },
      { word: "ELE", display: "(9) Ele", cls: "Pronome", sentence: "[Ele] usou cinco vidros...", hint: "Pronome pessoal." },
      { word: "E", display: "(10) e", cls: "Conjunção", sentence: "...grandes [e] anotou tudo...", hint: "Conjunção aditiva." },
      { word: "TUDO", display: "(11) tudo", cls: "Pronome", sentence: "...anotou [tudo] rapidamente...", hint: "Pronome indefinido." },
      { word: "RAPIDAMENTE", display: "(12) rapidamente", cls: "Advérbio", sentence: "...anotou tudo [rapidamente]...", hint: "Advérbio de modo." },
      { word: "SEMPRE", display: "(13) Sempre", cls: "Advérbio", sentence: "[Sempre] sobra uma poção...", hint: "Advérbio de tempo." },
      { word: "SOBRA", display: "(14) sobra", cls: "Verbo", sentence: "Sempre [sobra] uma poção...", hint: "Verbo." },
      { word: "UMA", display: "(15) uma", cls: "Artigo", sentence: "...[uma] poção mágica!", hint: "Artigo indefinido." },
      { word: "EURECA", display: "(16) Eureca!", cls: "Interjeição", sentence: "— [Eureca!] — comemorou...", hint: "Interjeição." }
    ]
  },
  {
    title: "A Torre do Relógio Antigo",
    mathSetting: "na torre do relógio",
    mathItems: ["engrenagens de bronze", "molas antigas", "ponteiros dourados", "sinos pequenos"],
    html: `1. <span class="word-tag" data-w="DOZE">(1) Doze</span> <span class="word-tag" data-w="ENGRENAGENS">(2) engrenagens</span> <span class="word-tag" data-w="PESADAS">(3) pesadas</span> <span class="word-tag" data-w="GIRAM">(4) giram</span> <span class="word-tag" data-w="LENTAMENTE">(5) lentamente</span> <span class="word-tag" data-w="DENTRO">(6) dentro</span> <span class="word-tag" data-w="DA">(7) da</span> torre.<br>2. <span class="word-tag" data-w="NOSSO">(8) Nosso</span> relojoeiro <span class="word-tag" data-w="CONSERTOU">(9) consertou</span> sete peças <span class="word-tag" data-w="ANTES">(10) antes</span> <span class="word-tag" data-w="DO">(11) do</span> meio-dia.<br>3. O sino <span class="word-tag" data-w="DOURADO">(12) dourado</span> toca <span class="word-tag" data-w="QUANDO">(13) quando</span> <span class="word-tag" data-w="OS">(14) os</span> ponteiros <span class="word-tag" data-w="SE">(15) se</span> encontram.<br>4. — <span class="word-tag" data-w="SILENCIO">(16) Silêncio!</span> — pediu o guarda ao ouvir o mecanismo.`,
    words: [
      { word: "DOZE", display: "(1) Doze", cls: "Numeral", sentence: "[Doze] engrenagens pesadas...", hint: "Numeral." },
      { word: "ENGRENAGENS", display: "(2) engrenagens", cls: "Substantivo", sentence: "Doze [engrenagens] pesadas...", hint: "Substantivo." },
      { word: "PESADAS", display: "(3) pesadas", cls: "Adjetivo", sentence: "Doze engrenagens [pesadas]...", hint: "Adjetivo." },
      { word: "GIRAM", display: "(4) giram", cls: "Verbo", sentence: "...engrenagens pesadas [giram]...", hint: "Verbo." },
      { word: "LENTAMENTE", display: "(5) lentamente", cls: "Advérbio", sentence: "...giram [lentamente]...", hint: "Advérbio." },
      { word: "DENTRO", display: "(6) dentro", cls: "Advérbio", sentence: "...[dentro] da torre.", hint: "Advérbio." },
      { word: "DA", display: "(7) da", cls: "Preposição", sentence: "...dentro [da] torre.", hint: "Preposição/contração (de + a)." },
      { word: "NOSSO", display: "(8) Nosso", cls: "Pronome", sentence: "[Nosso] relojoeiro consertou...", hint: "Pronome possessivo." },
      { word: "CONSERTOU", display: "(9) consertou", cls: "Verbo", sentence: "Nosso relojoeiro [consertou]...", hint: "Verbo." },
      { word: "ANTES", display: "(10) antes", cls: "Advérbio", sentence: "...sete peças [antes]...", hint: "Advérbio." },
      { word: "DO", display: "(11) do", cls: "Preposição", sentence: "...antes [do] meio-dia.", hint: "Preposição/contração (de + o)." },
      { word: "DOURADO", display: "(12) dourado", cls: "Adjetivo", sentence: "O sino [dourado] toca...", hint: "Adjetivo." },
      { word: "QUANDO", display: "(13) quando", cls: "Conjunção", sentence: "...toca [quando] os ponteiros...", hint: "Conjunção temporal." },
      { word: "OS", display: "(14) os", cls: "Artigo", sentence: "...quando [os] ponteiros...", hint: "Artigo definido." },
      { word: "SE", display: "(15) se", cls: "Pronome", sentence: "...os ponteiros [se] encontram.", hint: "Pronome." },
      { word: "SILENCIO", display: "(16) Silêncio!", cls: "Interjeição", sentence: "— [Silêncio!] — pediu...", hint: "Interjeição." }
    ]
  }
];

const AUTH_STORAGE_KEY = "csi_teacher_auth";
const LAST_ROUTE_KEY = "csi_last_route_ptbr_v1";
const ACTIVE_MATCH_STORAGE_KEY = "csi_active_match_v1";
const PENDING_MATH_STORAGE_KEY = "csi_pending_math_v1";
const ROOM_POPUPS_STORAGE_KEY = "csi_admin_room_popups_v1";
const POPUP_VIEWS_STORAGE_KEY = "csi_admin_popup_views_v1";
const NOTIFICATIONS_STORAGE_KEY = "csi_admin_notifications_v1";
const OPERATOR_INVITES_STORAGE_KEY = "csi_operator_invites_v1";
const GUEST_SESSION_KEY = "csi_guest_session_v1";
const ADMIN_PURGED_ROOMS_KEY = "csi_admin_purged_rooms_v1";

let authSession = null;
let currentProfile = null;
let moderatorsEmails = [];
let operatorInvites = [];
let cachedRoomsForAdmin = [];
let cachedPublic24hRooms = [];
let cachedUsersForAdmin = [];
let botTestAllowed = true;
let authLoadedOnce = false;
let routeStack = [];
let handlingPopState = false;
let recoveryTokenReady = false;
let recoveryAccessToken = "";

let activeRoomPin = "";
let activeRoomState = null;
let activeRoomMeta = null;
let activePlayerNick = "";
let activePlayerClass = "Geral";
let isOfflineBotMode = false;
let offlineBotInterval = null;
let liveSyncFallbackInterval = null;
let teacherHeartbeatInterval = null;
let teacherPortalHeartbeatInterval = null;
let guestInactivityTimer = null;
let lastProcessedEventId = 0;
let lastHandledBroadcastCmdId = 0;
const seenEventIds = new Set();
let eventStreamChannel = null;
let roomStateChannel = null;
let sbClient = null;
let uiRenderDebounce = null;
let twoMinTimerInterval = null;
let lastTriggeredRoomMathCycle = 0;
let eventWriteChain = Promise.resolve();
let autoStageAdvanceInFlight = false;
let wordHintClearTimeout = null;
let powerupRoundLockUntilMs = 0;
let powerupRoundLockerName = "";
let healthCheckInFlight = false;
let pseudoFullscreenActive = false;
let localNonceCounter = 0;

const systemIssuesLog = [];
const auditFindings = [];
const workingChecksList = [];
const closedRoomsReportList = [];
let lastMeasuredLatencyMs = 0;
let lastHealthLevel = "online";
let lastHealthSummary = "Sistema operacional e conectado.";

let cachedSchoolsFromDb = [];
let cachedSchoolRequests = [];
let activeSchoolContextSlug = "";

let orientationState = {
  active: false,
  targetWordItem: null,
  wrongClasses: [],
  questions: [],
  answers: {}
};

let recompState = {
  active: false,
  reason: "grammar",
  targetWordItem: null,
  wrongClasses: [],
  waitInterval: null,
  waitEndsAtMs: 0,
  grammarErrors: 0,
  mathErrors: 0
};

let authRefreshPromise = null;
let authRefreshInterval = null;

function decodeJwtExpSec(token) {
  try {
    const parts = String(token || "").split(".");
    if (parts.length < 2) return 0;
    const base64Url = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (base64Url.length % 4)) % 4;
    const jsonStr = atob(base64Url + "=".repeat(padLen));
    const payload = JSON.parse(jsonStr);
    return Number(payload?.exp || 0);
  } catch (e) {
    return 0;
  }
}

function isJwtExpired(token, leewaySec = 30) {
  if (!token) return true;
  const expSec = decodeJwtExpSec(token);
  if (!expSec) return false;
  return expSec <= (Math.floor(Date.now() / 1000) + Number(leewaySec || 0));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeJsSingle(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\r/g, "")
    .replace(/\n/g, " ");
}

function shuffleArray(list) {
  const arr = Array.isArray(list) ? [...list] : [];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

window.__onSupabaseProxyActivated = function () {
  sbClient = null;
};

function activateSameOriginSupabaseProxy() {
  if (typeof window !== "undefined" && window.location && /^https?:$/i.test(window.location.protocol)) {
    const proxyBase = `${window.location.origin}/api-sb`;
    if (SUPABASE_URL !== proxyBase) {
      SUPABASE_URL = proxyBase;
      sbClient = null;
    }
    return proxyBase;
  }
  return "";
}

function safePublishableSupabaseFetch(input, init = {}) {
  const headers = new Headers(init?.headers || {});
  const authHdr = headers.get("Authorization") || headers.get("authorization") || "";
  if (authHdr && authHdr.includes("sb_publishable_")) {
    headers.delete("Authorization");
    headers.delete("authorization");
  }
  if (!headers.has("apikey")) {
    headers.set("apikey", SUPABASE_KEY);
  }
  return fetch(input, { ...init, headers });
}

function getSupabaseClient() {
  if (!window.supabase?.createClient) return null;
  if (!sbClient) {
    sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: "csi_sb_pkce_helper"
      },
      global: {
        fetch: safePublishableSupabaseFetch
      }
    });
  }
  return sbClient;
}

function syncSupabaseClientAuth() {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    const userToken = authSession?.access_token || "";
    const hasValidUserToken = !!(userToken && !isJwtExpired(userToken, 10));
    if (userToken && !hasValidUserToken && authSession?.refresh_token && navigator.onLine !== false) {
      ensureFreshAuthSession(true).catch(() => {});
    }
    const token = hasValidUserToken ? userToken : SUPABASE_KEY;
    if (client.realtime?.setAuth) {
      Promise.resolve(client.realtime.setAuth(token)).catch(() => {});
    }
  } catch (e) {}
}

let realtimeChannelsHealthy = { events: false, room: false };
let lastFallbackPollAtMs = 0;

function removeRealtimeChannels() {
  realtimeChannelsHealthy = { events: false, room: false };
  const client = sbClient;
  if (eventStreamChannel) {
    try { client?.removeChannel(eventStreamChannel); } catch (e) {}
    eventStreamChannel = null;
  }
  if (roomStateChannel) {
    try { client?.removeChannel(roomStateChannel); } catch (e) {}
    roomStateChannel = null;
  }
}

function stopTeacherHeartbeat() {
  if (teacherHeartbeatInterval) {
    clearInterval(teacherHeartbeatInterval);
    teacherHeartbeatInterval = null;
  }
}

function stopTeacherPortalHeartbeat() {
  if (teacherPortalHeartbeatInterval) {
    clearInterval(teacherPortalHeartbeatInterval);
    teacherPortalHeartbeatInterval = null;
  }
}

let lastRoomSnapshotUpdatedAt = "";
let lastTeacherPortalBeatAtMs = 0;
let lastTeacherRoomBeatAtMs = 0;
let activeTeacherPortalPins = [];

function startTeacherPortalHeartbeat(roomPins) {
  stopTeacherPortalHeartbeat();
  const pins = Array.from(new Set((Array.isArray(roomPins) ? roomPins : []).map(p => String(p || "").trim().toUpperCase()).filter(Boolean)));
  activeTeacherPortalPins = pins;
  if (!authSession || !pins.length) return;
  const pingAll = (force = false) => {
    if (!authSession) {
      stopTeacherPortalHeartbeat();
      return;
    }
    if (!force && (document.hidden || navigator.onLine === false)) return;
    lastTeacherPortalBeatAtMs = Date.now();
    pins.forEach(cleanPin => {
      callSupabaseRpc("set_room_access_state", { p_pin: cleanPin, p_action: "heartbeat" }).catch(() => {});
    });
  };
  pingAll(true);
  teacherPortalHeartbeatInterval = setInterval(() => pingAll(false), 180000);
}

function startTeacherHeartbeat(pin) {
  stopTeacherHeartbeat();
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin || !authSession) return;
  const sendBeat = (force = false) => {
    if (!authSession || activeRoomPin !== cleanPin) {
      stopTeacherHeartbeat();
      return;
    }
    const teacherConsoleOpen = !document.getElementById("teacherLiveConsole")?.classList.contains("hidden");
    const adminInspectorOpen = !document.getElementById("adminRoomInspector")?.classList.contains("hidden");
    const portalVisible = !document.getElementById("routePortalProfessor")?.classList.contains("hidden");
    if (!teacherConsoleOpen && !adminInspectorOpen && !(portalVisible && canAccessTeacherGenerator())) {
      stopTeacherHeartbeat();
      return;
    }
    if (!force && (document.hidden || navigator.onLine === false)) return;
    lastTeacherRoomBeatAtMs = Date.now();
    callSupabaseRpc("set_room_access_state", { p_pin: cleanPin, p_action: "heartbeat" }).catch(() => {});
  };
  sendBeat(true);
  teacherHeartbeatInterval = setInterval(() => sendBeat(false), 150000);
}

if (typeof document !== "undefined" && !window.__csiTeacherBeatVisBound) {
  window.__csiTeacherBeatVisBound = true;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || navigator.onLine === false || !authSession) return;
    const now = Date.now();
    if (teacherHeartbeatInterval && activeRoomPin && (now - lastTeacherRoomBeatAtMs) >= 120000) {
      lastTeacherRoomBeatAtMs = now;
      callSupabaseRpc("set_room_access_state", { p_pin: activeRoomPin, p_action: "heartbeat" }).catch(() => {});
    }
    if (teacherPortalHeartbeatInterval && activeTeacherPortalPins.length && (now - lastTeacherPortalBeatAtMs) >= 120000) {
      lastTeacherPortalBeatAtMs = now;
      activeTeacherPortalPins.forEach(cleanPin => {
        callSupabaseRpc("set_room_access_state", { p_pin: cleanPin, p_action: "heartbeat" }).catch(() => {});
      });
    }
  });
}

function teardownActiveRoomSession(options = {}) {
  const { clearStorage = false, keepOffline = false } = options;
  removeRealtimeChannels();
  stopTeacherHeartbeat();
  if (typeof resetRecompState === "function") resetRecompState();
  if (twoMinTimerInterval) { clearInterval(twoMinTimerInterval); twoMinTimerInterval = null; }
  if (liveSyncFallbackInterval) { clearInterval(liveSyncFallbackInterval); liveSyncFallbackInterval = null; }
  if (!keepOffline && offlineBotInterval) { clearInterval(offlineBotInterval); offlineBotInterval = null; }
  if (wordHintClearTimeout) { clearTimeout(wordHintClearTimeout); wordHintClearTimeout = null; }
  if (uiRenderDebounce) { clearTimeout(uiRenderDebounce); uiRenderDebounce = null; }
  if (guestInactivityTimer) { clearTimeout(guestInactivityTimer); guestInactivityTimer = null; }

  if (!keepOffline) isOfflineBotMode = false;
  mathSessionState.active = false;
  mathSessionState.task = null;
  pendingMathAfterQuiz = null;
  activeQuizItem = null;
  autoStageAdvanceInFlight = false;
  lastProcessedEventId = 0;
  lastHandledBroadcastCmdId = 0;
  lastRoomSnapshotUpdatedAt = "";
  seenEventIds.clear();
  lastTriggeredRoomMathCycle = 0;
  activeRoomPin = "";
  activeRoomState = null;
  activeRoomMeta = null;
  activePlayerNick = "";
  activePlayerClass = "Geral";

  if (clearStorage) clearSavedMatchContext();

  closeMatchFocusMode();
  closeRecompositionChoiceModal();
  closeEliminatedPlayerModal();
  closeOrientationReviewModal();
  closePodiumClassificationModal();
  closeGrammarQuizModal();
  document.getElementById("twoMinMathModal")?.classList.add("hidden");
  document.getElementById("activeArenaSection")?.classList.add("hidden");
  document.getElementById("btnLeaveActiveRoom")?.classList.add("hidden");
}

function canLockOrTesterAccessRoom() {
  if (!authSession) return false;
  return isAdminUser() || hasModPrivilege("can_create_lock_trash_rooms", 3);
}

function isRoomLockedForNormalUsers(row) {
  const st = row?.state || {};
  return !!(row?.admin_locked || st.adminLocked);
}

function isRoomPermanentlyDeletedFlag(row) {
  const st = row?.state || {};
  return !!(row?.admin_deleted || st.adminDeleted);
}

function getForbiddenPuzzleWordsSet() {
  const forbidden = new Set();
  const currentStory = STORIES[(activeRoomState?.storyIdx || 0) % STORIES.length];
  (currentStory?.words || []).forEach(w => forbidden.add(String(w.word || "").toUpperCase()));
  STORIES.forEach(st => (st.words || []).forEach(w => forbidden.add(String(w.word || "").toUpperCase())));
  return forbidden;
}

function buildOrientationQuestions(targetClasses = []) {
  const forbidden = getForbiddenPuzzleWordsSet();
  const safePool = PRACTICE_WORD_BANK.filter(entry => !forbidden.has(String(entry.word || "").toUpperCase()));
  const priorityPool = safePool.filter(entry => targetClasses.includes(entry.cls));
  const restPool = safePool.filter(entry => !targetClasses.includes(entry.cls));
  const ordered = [...shuffleArray(priorityPool), ...shuffleArray(restPool)];
  const chosen = [];
  const usedClasses = new Set();
  for (const item of ordered) {
    if (chosen.length >= 2) break;
    if (!usedClasses.has(item.cls) || ordered.length <= 2) {
      chosen.push(item);
      usedClasses.add(item.cls);
    }
  }
  while (chosen.length < 2 && ordered.length > chosen.length) {
    const next = ordered.find(item => !chosen.includes(item));
    if (!next) break;
    chosen.push(next);
  }

  return chosen.map((entry, idx) => {
    const distractors = shuffleArray(GRAMMAR_CLASSES.filter(c => c !== entry.cls)).slice(0, 3);
    const options = shuffleArray([entry.cls, ...distractors]);
    return {
      id: `q_orient_${idx}`,
      index: idx + 1,
      word: entry.word,
      context: entry.context,
      correct: entry.cls,
      options
    };
  });
}

function renderOrientationQuestionsList(questions) {
  const qBox = document.getElementById("orientationQuestionsContainer");
  if (!qBox) return;
  qBox.innerHTML = questions.map(q => {
    const optsHtml = q.options.map(opt => {
      const safeOptJs = escapeJsSingle(opt);
      const safeOptHtml = escapeHtml(opt);
      return `<button type="button" class="class-btn orient-opt-btn" data-qid="${escapeHtml(q.id)}" data-opt="${safeOptHtml}" onclick="selectOrientationOption('${escapeJsSingle(q.id)}', '${safeOptJs}', this)"><span class="color-dot" style="background:${CLASS_COLORS[opt] || "#38bdf8"};"></span> ${safeOptHtml}</button>`;
    }).join("");
    return `
      <div class="orientation-quiz-card">
        <div style="font-weight:900; font-size:0.95rem; color:#f8fafc;">${q.index}. ${escapeHtml(q.word)}</div>
        <div style="font-size:0.84rem; color:#cbd5e1; margin-top:4px;">${escapeHtml(q.context)}</div>
        <div class="orientation-options-grid">${optsHtml}</div>
      </div>
    `;
  }).join("");
}

function openOrientationReviewModal(wordItem, wrongClassesArr) {
  if (isCurrentPlayerPermanentlyEliminated()) return;
  const lessonsToShow = [];
  if (wordItem?.cls && !lessonsToShow.includes(wordItem.cls)) {
    lessonsToShow.push(wordItem.cls);
  }
  (wrongClassesArr || []).forEach(c => {
    if (c && !lessonsToShow.includes(c)) lessonsToShow.push(c);
  });

  const questions = buildOrientationQuestions(lessonsToShow);
  orientationState = {
    active: true,
    targetWordItem: wordItem,
    wrongClasses: [...(wrongClassesArr || [])],
    questions,
    answers: {}
  };

  document.getElementById("orientationIntroSubtitle").textContent =
    wordItem
      ? `Você encontrou a palavra "${wordItem.word}", mas errou 3 tentativas. Revise as classes abaixo e acerte as 2 questões para tentar classificar novamente.`
      : "Revise as classes abaixo e acerte as 2 questões para retornar à partida.";

  document.getElementById("orientationLessonsList").innerHTML = lessonsToShow.map(clsName => {
    const desc = CLASS_EXPLANATIONS[clsName] || "Classe gramatical da língua portuguesa.";
    return `<div class="orientation-lesson-item"><strong style="color:${CLASS_COLORS[clsName] || "#facc15"};">${escapeHtml(clsName.toUpperCase())}:</strong> ${escapeHtml(desc)}</div>`;
  }).join("");

  renderOrientationQuestionsList(questions);

  const fb = document.getElementById("orientationFeedbackMsg");
  if (fb) {
    fb.classList.add("hidden");
    fb.textContent = "";
  }

  document.getElementById("orientationReviewModal")?.classList.remove("hidden");
}

function selectOrientationOption(qid, optValue, btnEl) {
  orientationState.answers[qid] = optValue;
  document.querySelectorAll(`.orient-opt-btn[data-qid="${qid}"]`).forEach(b => b.classList.remove("picked-opt"));
  if (btnEl) btnEl.classList.add("picked-opt");
}

function closeOrientationReviewModal() {
  orientationState.active = false;
  document.getElementById("orientationReviewModal")?.classList.add("hidden");
}

async function submitOrientationPracticeTest() {
  const fb = document.getElementById("orientationFeedbackMsg");
  const allAnswered = orientationState.questions.every(q => !!orientationState.answers[q.id]);
  if (!allAnswered) {
    if (fb) {
      fb.textContent = "Responda as 2 questões antes de concluir a revisão.";
      fb.classList.remove("hidden");
    }
    return;
  }

  const allCorrect = orientationState.questions.every(q => orientationState.answers[q.id] === q.correct);
  if (!allCorrect) {
    recompState.grammarErrors = Number(recompState.grammarErrors || 0) + 1;
    if (recompState.grammarErrors >= MAX_RECOMP_ERRORS) {
      await triggerPermanentEliminationFromRecomposition(
        "Você errou 2 vezes na revisão de gramática da recomposição. Você foi eliminado e está no modo de visualização."
      );
      return;
    }

    const targetClasses = [];
    if (orientationState.targetWordItem?.cls) targetClasses.push(orientationState.targetWordItem.cls);
    (orientationState.wrongClasses || []).forEach(c => { if (!targetClasses.includes(c)) targetClasses.push(c); });
    orientationState.questions = buildOrientationQuestions(targetClasses);
    orientationState.answers = {};
    renderOrientationQuestionsList(orientationState.questions);
    if (fb) {
      fb.textContent = `Ainda há erro na classificação (${recompState.grammarErrors}/${MAX_RECOMP_ERRORS} erros). Releia as explicações acima e tente novamente.`;
      fb.classList.remove("hidden");
    }
    return;
  }

  const targetItem = orientationState.targetWordItem || recompState.targetWordItem;
  const me = getCurrentPlayerRecord();
  const playerKey = isOfflineBotMode ? "p_solo_player" : makePlayerKey(activePlayerNick, activePlayerClass);
  resetRecompState();
  if (me) {
    me.eliminated = false;
    me.penaltyUntilMs = 0;
  }
  closeOrientationReviewModal();
  closeRecompositionChoiceModal();

  if (activeRoomPin && me && !me.eliminatedPermanent) {
    await publishRoomEvent({
      room_pin: activeRoomPin,
      event_type: "RECOMP_COMPLETED",
      player_key: playerKey,
      player_name: activePlayerNick,
      player_class: activePlayerClass,
      points: 50
    });
  }

  syncEliminationPenaltyUi();

  if (targetItem) {
    if (activeRoomState?.claimedWords?.[targetItem.word]) {
      toast(`A palavra "${targetItem.word}" já foi classificada por ${activeRoomState.claimedWords[targetItem.word].by}.`);
      return;
    }
    toast("📘 Revisão gramatical concluída! Classifique a palavra agora.");
    openGrammarQuiz(targetItem);
  } else {
    toast("📘 Revisão gramatical concluída! Você voltou para a partida.");
  }
}

function getAdminPurgedRooms() {
  try {
    const arr = JSON.parse(localStorage.getItem(ADMIN_PURGED_ROOMS_KEY) || "[]");
    return Array.isArray(arr) ? arr.map(p => String(p).toUpperCase()) : [];
  } catch (e) {
    return [];
  }
}

function markRoomPurgedByAdmin(pin) {
  const clean = String(pin || "").trim().toUpperCase();
  if (!clean) return;
  const list = new Set(getAdminPurgedRooms());
  list.add(clean);
  try { localStorage.setItem(ADMIN_PURGED_ROOMS_KEY, JSON.stringify(Array.from(list))); } catch (e) {}
}

function clearRoomPurgedMark(pin) {
  const clean = String(pin || "").trim().toUpperCase();
  const list = getAdminPurgedRooms().filter(p => p !== clean);
  try { localStorage.setItem(ADMIN_PURGED_ROOMS_KEY, JSON.stringify(list)); } catch (e) {}
}

function clearAllPurgedMarks() {
  try { localStorage.removeItem(ADMIN_PURGED_ROOMS_KEY); } catch (e) {}
}

function isStudentOrInstitutionalEmail(emailStr) {
  const clean = String(emailStr || "").trim().toLowerCase();
  const atIdx = clean.lastIndexOf("@");
  if (atIdx <= 0) return false;
  const domain = clean.slice(atIdx + 1);
  return (
    domain.endsWith(".edu") ||
    domain.endsWith(".edu.br") ||
    domain.endsWith(".gov.br") ||
    domain.startsWith("al.") ||
    domain.startsWith("aluno.") ||
    domain.includes(".aluno.") ||
    domain.includes(".student.") ||
    domain.includes("seduc") ||
    domain.includes("etec")
  );
}

function classifyRegistrationEmail(emailStr) {
  const clean = String(emailStr || "").trim().toLowerCase();
  const atIdx = clean.lastIndexOf("@");
  if (atIdx <= 0 || atIdx === clean.length - 1 || !clean.slice(atIdx + 1).includes(".")) {
    return { status: "invalid", message: "Informe um e-mail válido." };
  }

  const domain = clean.slice(atIdx + 1);

  if (VERIFIED_TEACHER_DOMAINS.includes(domain)) {
    return {
      status: "verified_teacher",
      role: "teacher",
      verifiedTeacher: true,
      domain
    };
  }

  if (
    domain === "al.educacao.sp.gov.br" ||
    domain === "aluno.educacao.sp.gov.br" ||
    domain.startsWith("al.") ||
    domain.startsWith("aluno.") ||
    domain.includes(".aluno.")
  ) {
    return {
      status: "blocked_student",
      domain,
      message: "E-mails estudantis não são aceitos no cadastro comum. Estudantes entram pelo código escolar sem conta."
    };
  }

  if (
    BLOCKED_INSTITUTIONAL_DOMAINS.includes(domain) ||
    domain.endsWith(".educacao.sp.gov.br") ||
    domain.endsWith(".gov.br") ||
    domain.endsWith(".edu.br") ||
    domain.endsWith(".edu") ||
    domain.startsWith("servidor.") ||
    domain.includes("seduc") ||
    domain.includes("etec")
  ) {
    return {
      status: "blocked_institutional",
      domain,
      message: `O domínio @${domain} não é liberado no cadastro automático. Para acesso exclusivo, entre em contato com a administração e solicite uma conta dedicada.`
    };
  }

  if (isStudentOrInstitutionalEmail(clean)) {
    return {
      status: "blocked_student",
      domain,
      message: "E-mails estudantis ou institucionais não são aceitos no cadastro comum. Estudantes entram pelo código escolar sem conta."
    };
  }

  return {
    status: "standard_user",
    role: "user",
    verifiedTeacher: false,
    domain
  };
}

function setResetStatusMessage(msg, isError = false) {
  const el = document.getElementById("resetFlowStatusMsg");
  if (!el) return;
  el.textContent = msg || "";
  el.style.color = isError ? "#fda4af" : "#7dd3fc";
}

function revealResetPasswordStep(statusMsg = "Verificação concluída. Digite sua nova senha abaixo.") {
  recoveryTokenReady = true;
  document.getElementById("resetNewPasswordBox")?.classList.remove("hidden");
  setResetStatusMessage(statusMsg, false);
  setTimeout(() => document.getElementById("resetNewPasswordInput")?.focus(), 60);
}

function openForgotPasswordModal(prefillEmail = "") {
  const loginEmail = String(prefillEmail || document.getElementById("entrarEmailInput")?.value || "").trim().toLowerCase();
  const resetField = document.getElementById("resetEmailField");
  if (resetField && loginEmail) resetField.value = loginEmail;
  if (!recoveryTokenReady) {
    document.getElementById("resetNewPasswordBox")?.classList.add("hidden");
    setResetStatusMessage("");
  }
  document.getElementById("forgotPasswordModal")?.classList.remove("hidden");
}

function closeForgotPasswordModal() {
  document.getElementById("forgotPasswordModal")?.classList.add("hidden");
}

async function sendRecoveryCodeToEmail() {
  const email = String(document.getElementById("resetEmailField")?.value || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return setResetStatusMessage("Informe um e-mail válido para enviar o código.", true);
  }

  const btn = document.getElementById("btnSendResetCode");
  if (btn) btn.disabled = true;
  setResetStatusMessage("Enviando código/link de recuperação...", false);

  try {
    const redirectUrl = `${window.location.origin}/entrar`;
    const res = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        redirect_to: redirectUrl
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const errText = errData.msg || errData.message || errData.error_description || `Falha HTTP ${res.status}`;
      if (res.status >= 500) {
        recordSystemIssue("Recuperação de Senha", "Falha no serviço de recuperação de senha", errText, "error");
      }
      return setResetStatusMessage(`Não foi possível enviar: ${errText}`, true);
    }

    setResetStatusMessage("Código/link enviado para o seu e-mail. Digite o código recebido acima ou clique no link do e-mail.", false);
    toast("📧 Código de redefinição enviado para seu e-mail.");
  } catch (err) {
    setResetStatusMessage(`Erro de conexão: ${err?.message || "verifique a rede"}`, true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function verifyRecoveryOtpCode() {
  const email = String(document.getElementById("resetEmailField")?.value || "").trim().toLowerCase();
  const token = String(document.getElementById("resetOtpCodeField")?.value || "").replace(/[\s-]+/g, "").trim();

  if (!email || !email.includes("@")) {
    return setResetStatusMessage("Informe o mesmo e-mail para validar o código.", true);
  }
  if (!token) {
    return setResetStatusMessage("Digite o código recebido no seu e-mail.", true);
  }

  const btn = document.getElementById("btnVerifyResetCode");
  if (btn) btn.disabled = true;
  setResetStatusMessage("Validando código...", false);

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        token,
        type: "recovery"
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      const msg = data.msg || data.message || data.error_description || "Código inválido ou expirado.";
      return setResetStatusMessage(msg, true);
    }

    recoveryAccessToken = data.access_token;
    authSession = {
      access_token: data.access_token,
      refresh_token: data.refresh_token || "",
      expires_at: data.expires_at || 0,
      user: data.user
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
    syncSupabaseClientAuth();
    revealResetPasswordStep("✅ Código validado! Agora informe e salve sua nova senha.");
  } catch (err) {
    setResetStatusMessage(`Erro ao validar código: ${err?.message || "sem rede"}`, true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function confirmNewPasswordReset() {
  const newPass = String(document.getElementById("resetNewPasswordInput")?.value || "");
  const confirmPass = String(document.getElementById("resetConfirmPasswordInput")?.value || "");

  if (newPass.length < 6) {
    return setResetStatusMessage("A nova senha deve ter pelo menos 6 caracteres.", true);
  }
  if (newPass !== confirmPass) {
    return setResetStatusMessage("As senhas digitadas não coincidem.", true);
  }

  const tokenToUse = recoveryAccessToken || authSession?.access_token;
  if (!tokenToUse) {
    return setResetStatusMessage("Valide o código no e-mail ou abra o link de recuperação primeiro.", true);
  }

  const btn = document.getElementById("btnConfirmNewPassword");
  if (btn) btn.disabled = true;
  setResetStatusMessage("Salvando nova senha...", false);

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: "PUT",
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${tokenToUse}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ password: newPass })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data.msg || data.message || data.error_description || "Não foi possível atualizar a senha.";
      return setResetStatusMessage(msg, true);
    }

    recoveryTokenReady = false;
    recoveryAccessToken = "";
    authSession = null;
    currentProfile = null;
    try { localStorage.removeItem(AUTH_STORAGE_KEY); } catch (e) {}
    syncSupabaseClientAuth();
    syncMenuRoleVisibility();

    document.getElementById("resetNewPasswordInput").value = "";
    document.getElementById("resetConfirmPasswordInput").value = "";
    document.getElementById("resetOtpCodeField").value = "";
    closeForgotPasswordModal();
    toast("✅ Senha redefinida com sucesso! Entre com sua nova senha.");
    await navigateToRoute("/entrar", true, false);
  } catch (err) {
    setResetStatusMessage(`Erro ao salvar senha: ${err?.message || "sem rede"}`, true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleRecoveryCallbackFromUrl() {
  try {
    const rawHash = String(window.location.hash || "");
    const rawSearch = String(window.location.search || "");
    const hashParams = new URLSearchParams(rawHash.startsWith("#") ? rawHash.slice(1) : rawHash);
    const searchParams = new URLSearchParams(rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch);

    const type = hashParams.get("type") || searchParams.get("type") || "";
    const accessToken = hashParams.get("access_token") || "";
    const refreshToken = hashParams.get("refresh_token") || "";
    const expiresAt = Number(hashParams.get("expires_at") || 0);
    const tokenHash = searchParams.get("token_hash") || hashParams.get("token_hash") || "";
    const code = searchParams.get("code") || "";
    const errorDesc = hashParams.get("error_description") || searchParams.get("error_description") || "";

    if (errorDesc) {
      await navigateToRoute("/entrar", true, false);
      openForgotPasswordModal();
      setResetStatusMessage(`Link de recuperação inválido ou expirado: ${errorDesc}`, true);
      return true;
    }

    if (type === "recovery" && accessToken) {
      recoveryAccessToken = accessToken;
      authSession = {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_at: expiresAt,
        user: authSession?.user || null
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
      syncSupabaseClientAuth();
      try {
        window.history.replaceState({ route: "/entrar", sentinel: true }, "", "/entrar");
      } catch (e) {}
      await navigateToRoute("/entrar", true, false);
      openForgotPasswordModal();
      revealResetPasswordStep("✅ Link verificado! Digite sua nova senha abaixo.");
      return true;
    }

    if (tokenHash && (!type || type === "recovery")) {
      const vRes = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {
        method: "POST",
        headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ token_hash: tokenHash, type: "recovery" })
      });
      const vData = await vRes.json().catch(() => ({}));
      if (vRes.ok && vData?.access_token) {
        recoveryAccessToken = vData.access_token;
        authSession = {
          access_token: vData.access_token,
          refresh_token: vData.refresh_token || "",
          expires_at: vData.expires_at || 0,
          user: vData.user || null
        };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
        syncSupabaseClientAuth();
        try {
          window.history.replaceState({ route: "/entrar", sentinel: true }, "", "/entrar");
        } catch (e) {}
        await navigateToRoute("/entrar", true, false);
        openForgotPasswordModal();
        revealResetPasswordStep("✅ Link de recuperação confirmado! Digite sua nova senha abaixo.");
        return true;
      }
    }

    if (code) {
      const client = getSupabaseClient();
      if (client) {
        const { data, error } = await client.auth.exchangeCodeForSession(code);
        if (!error && data?.session?.access_token) {
          recoveryAccessToken = data.session.access_token;
          authSession = {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token || "",
            expires_at: data.session.expires_at || 0,
            user: data.session.user
          };
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
          syncSupabaseClientAuth();
          try {
            window.history.replaceState({ route: "/entrar", sentinel: true }, "", "/entrar");
          } catch (e) {}
          await navigateToRoute("/entrar", true, false);
          openForgotPasswordModal();
          revealResetPasswordStep("✅ Link de recuperação confirmado! Digite sua nova senha abaixo.");
          return true;
        }
      }
    }
  } catch (e) {}
  return false;
}

let moderatorsLevelsByEmail = {};

function getEffectiveRole() {
  if (!authSession || !authSession.access_token) return "guest";
  if (currentProfile?.is_super_master) return "admin";
  if (currentProfile?.is_blocked || currentProfile?.deleted_at) return "guest";
  const r = normalizeCanonicalRole(currentProfile?.role || "user");
  if (r !== "user") return r;
  const emailLower = String(currentProfile?.email || authSession?.user?.email || "").trim().toLowerCase();
  if (emailLower && moderatorsEmails.includes(emailLower)) {
    return normalizeCanonicalRole(moderatorsLevelsByEmail[emailLower] || "mod_pleno");
  }
  return "user";
}

function getModLevel(role = getEffectiveRole()) {
  const r = role === "guest" ? "guest" : normalizeCanonicalRole(role);
  if (r === "admin") return 4;
  if (r === "mod_senior") return 3;
  if (r === "mod_pleno") return 2;
  if (r === "mod_junior") return 1;
  return 0;
}

function isAnyModeratorUser() {
  const lvl = getModLevel();
  return !!(authSession && lvl >= 1 && lvl <= 3);
}

function hasModPrivilege(privKey, minLevel = 1) {
  if (!authSession) return false;
  if (isAdminUser()) return true;
  const lvl = getModLevel();
  if (lvl < Math.max(1, Number(minLevel || 1))) return false;
  const privs = currentProfile?.custom_privileges;
  if (privs && typeof privs === "object" && privKey && Object.prototype.hasOwnProperty.call(privs, privKey)) {
    const val = privs[privKey];
    if (typeof val === "boolean") return val;
    const str = String(val ?? "true").trim().toLowerCase();
    return !(str === "false" || str === "0" || str === "off" || str === "no");
  }
  return true;
}

function isRoomProtectedSchoolForCurrentUser(roomObj, stateOverride = null) {
  if (isAdminUser()) return false;
  if (!isAnyModeratorUser()) return false;
  const st = stateOverride || roomObj?.rawState || roomObj?.state || {};
  const cat = String(roomObj?.roomCategory || roomObj?.room_category || st.roomCategory || "").trim().toLowerCase();
  const hasOwner = !!(roomObj?.ownerId || roomObj?.owner_id || st.isTeacherRoom || roomObj?.isTeacherRoom || String(st.assignedOwnerEmail || roomObj?.assignedOwnerEmail || "").trim() || String(st.createdByRole || "").toLowerCase() === "teacher");
  return cat === "school" || hasOwner;
}

function isAdminUser() {
  return !!(authSession && getEffectiveRole() === "admin");
}

function isComunicacaoUser() {
  return !!(authSession && getEffectiveRole() === "comunicacao");
}

function isAdminOrModeratorUser() {
  return !!(authSession && getModLevel() >= 1);
}

function isTeacherOnlyUser() {
  return !!(authSession && getEffectiveRole() === "teacher");
}

function isInstitutionalTeacherAccount() {
  if (!authSession || isAdminUser()) return false;
  if (isTeacherOnlyUser()) return true;
  const email = String(authSession?.user?.email || currentProfile?.email || "").trim().toLowerCase();
  if (!email) return false;
  const cls = typeof classifyRegistrationEmail === "function" ? classifyRegistrationEmail(email) : null;
  return cls?.status === "verified_teacher";
}

function canAccessControlPanel() {
  if (!authSession) return false;
  const r = getEffectiveRole();
  return r === "admin" || r === "comunicacao" || r === "mod_junior" || r === "mod_pleno" || r === "mod_senior" || r === "operator" || r === "qa_tester";
}

function canAccessAdminSubRoute(subKey) {
  if (!canAccessControlPanel()) return false;
  const r = getEffectiveRole();
  if (r === "admin") return true;
  const k = String(subKey || "overview");
  // Estúdio exclusivo para Comunicação & Divulgação: APENAS publicações oficiais e comunicados gerais
  if (r === "comunicacao") {
    return k === "blog_posts" || k === "messages";
  }
  if (r === "mod_junior" || r === "mod_pleno" || r === "mod_senior") {
    if (["overview", "salas_online", "salas_offline", "rooms_assign", "room_detail", "servers_tests"].includes(k)) return true;
    if (k === "history") return hasModPrivilege("can_view_audit", 1);
    if (k === "stories") return hasModPrivilege("can_edit_stories", 2);
    if (k === "room_creator" || k === "trash" || k === "messages") return hasModPrivilege("can_create_lock_trash_rooms", 3);
    if (["schools", "school_detail", "school_teachers", "school_teacher_rooms", "school_user"].includes(k)) {
      return hasModPrivilege("can_review_schools", 3);
    }
    if (k === "roles_invites") return hasModPrivilege("can_view_members", 3);
    return false;
  }
  if (r === "operator" || r === "qa_tester") {
    return ["overview", "salas_online", "salas_offline", "room_detail", "servers_tests"].includes(k);
  }
  return false;
}

function canAccessTeacherGenerator() {
  if (!authSession) return false;
  return getEffectiveRole() === "teacher";
}

function canUseGuestCodeFlow() {
  return !authSession;
}

function getActionActorLabel() {
  const r = getEffectiveRole();
  return ROLE_TITLES[r] || "Sem conta";
}

async function persistAuditLogToSupabase(actionType, targetPin = null, details = {}) {
  if (!authSession?.access_token || !canAccessControlPanel()) return;
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/admin_audit_logs`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "return=minimal" },
      body: JSON.stringify({
        actor_id: authSession.user?.id || null,
        actor_email: currentProfile?.email || authSession.user?.email || "",
        actor_label: getActionActorLabel(),
        action_type: actionType,
        target_pin: targetPin || null,
        details: details || {}
      })
    }).catch(() => {});
  } catch (e) {}
}

function markGuestSessionActive(nick, cls, pin) {
  if (authSession) return;
  try {
    sessionStorage.setItem(GUEST_SESSION_KEY, JSON.stringify({
      nick: nick || "Estudante",
      cls: cls || "Sem conta",
      pin: pin || "",
      lastActiveAt: Date.now()
    }));
  } catch (e) {}
  resetGuestInactivityTimer();
}

function resetGuestInactivityTimer() {
  if (guestInactivityTimer) clearTimeout(guestInactivityTimer);
  if (authSession || !activeRoomPin || isOfflineBotMode) return;
  guestInactivityTimer = setTimeout(() => {
    if (activeRoomState && activeRoomState.started === false && !activeRoomState.ended) {
      resetGuestInactivityTimer();
      return;
    }
    purgeGuestDataCompletely("Sessão de estudante encerrada por inatividade. Dados removidos.");
    kickStudentToCodeLobby("Sessão de estudante encerrada por inatividade.");
  }, GUEST_INACTIVITY_CLEANUP_MS);
}

async function purgeGuestDataCompletely(noticeMsg = "") {
  const pinToClean = activeRoomPin;
  const keyToClean = activePlayerNick ? makePlayerKey(activePlayerNick, activePlayerClass) : "";
  const wasOffline = isOfflineBotMode;

  try { sessionStorage.removeItem(GUEST_SESSION_KEY); } catch (e) {}
  try { localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY); } catch (e) {}
  try { localStorage.removeItem(PENDING_MATH_STORAGE_KEY); } catch (e) {}

  if (!authSession && !wasOffline && pinToClean && keyToClean) {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/rpc/leave_guest_player`, {
        method: "POST",
        keepalive: true,
        headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ p_pin: pinToClean, p_player_key: keyToClean })
      }).catch(() => {});
    } catch (e) {}
  }

  if (noticeMsg) toast(noticeMsg);
}

function loadOperatorInvites() {
  operatorInvites = [];
  try { localStorage.removeItem(OPERATOR_INVITES_STORAGE_KEY); } catch (e) {}
}

function saveOperatorInvites() {
  // Convites são persistidos exclusivamente no servidor (public.role_invites)
}

async function checkPendingOperatorInviteForCurrentUser() {
  if (!authSession?.access_token) return;
  const myEmail = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
  if (!myEmail) return;

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/role_invites?email=ilike.${encodeURIComponent(myEmail)}&status=eq.pending&select=id,email,role,status&limit=1`,
      { cache: "no-store", headers: getHeaders(false) }
    );
    if (!res.ok) return;
    const rows = await res.json().catch(() => []);
    const inv = Array.isArray(rows) && rows[0] ? rows[0] : null;
    if (!inv) return;

    const roleName = ROLE_TITLES[inv.role] || inv.role || "Operador";
    const accepted = window.confirm(`Você recebeu um convite para atuar como ${roleName}.\n\nDeseja aceitar o convite agora?`);
    if (!accepted) return;

    const rpcRes = await callSupabaseRpc("accept_role_invite", {});
    if (rpcRes && rpcRes.ok) {
      await loadSessionAndProfile();
      syncMenuRoleVisibility();
      toast("✅ Convite aceito.");
    } else {
      toast("Não foi possível aceitar o convite no servidor.");
    }
  } catch (e) {}
}

function closeAllNavDropdowns() {
  document.querySelectorAll(".nav-submenu-panel.open, .mobile-submenu-list.open").forEach(el => el.classList.remove("open"));
  document.querySelectorAll(".nav-dropdown.open").forEach(el => {
    el.classList.remove("open");
    el.querySelector(":scope > .nav-pill-btn")?.setAttribute("aria-expanded", "false");
  });
  document.getElementById("mobileDrawerUserBtn")?.setAttribute("aria-expanded", "false");
}

window.closeAllNavDropdowns = closeAllNavDropdowns;

window.handleNavGroupClick = function(route, submenuId, ev) {
  if (ev && typeof ev.stopPropagation === "function") {
    ev.stopPropagation();
  }
  const sub = submenuId ? document.getElementById(submenuId) : null;
  if (sub) {
    const wasOpen = sub.classList.contains("open");
    closeAllNavDropdowns();
    if (!wasOpen) {
      sub.classList.add("open");
      const parentDrop = sub.closest(".nav-dropdown");
      if (parentDrop) {
        parentDrop.classList.add("open");
        parentDrop.querySelector(":scope > .nav-pill-btn")?.setAttribute("aria-expanded", "true");
      }
      if (submenuId === "subMobileUser") {
        document.getElementById("mobileDrawerUserBtn")?.setAttribute("aria-expanded", "true");
      }
    }
    return;
  }
  if (route) navigateToRoute(route);
};

window.openUserMenuDestination = async function(kind) {
  closeAllNavDropdowns();
  toggleMobileNavDrawer(true);
  await navigateToRoute("/membro");
  setTimeout(() => {
    if (kind === "conta") {
      const card = document.getElementById("memberAccountDataCard");
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "start" });
        document.getElementById("memberFullNameInput")?.focus({ preventScroll: true });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, 80);
};

(function bindNavDropdownGlobalListeners() {
  if (window.__csiNavListenersBound) return;
  window.__csiNavListenersBound = true;
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (t.closest("#mobileDrawerUserBtn")) return;
    if (t.closest("#subMobileUser") || t.closest(".nav-dropdown")) {
      if (t.closest(".nav-submenu-panel .nav-pill-btn, .nav-submenu-panel .mobile-submenu-btn")) {
        closeAllNavDropdowns();
      }
      return;
    }
    closeAllNavDropdowns();
  }, false);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllNavDropdowns();
      toggleMobileNavDrawer(true);
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) toggleMobileNavDrawer(true);
  });
})();

function syncMenuRoleVisibility() {
  const isLogged = !!(authSession && authSession.access_token);
  const role = getEffectiveRole();
  const isTeacherOnly = isTeacherOnlyUser();
  const canCtrl = canAccessControlPanel();
  const canTeacher = canAccessTeacherGenerator();
  const allowGuestCode = canUseGuestCodeFlow();

  const navHomeBtn = document.getElementById("navHomeBtn");
  const navGroupSalasOnline = document.getElementById("navGroupSalasOnline");
  const navGroupSalasOffline = document.getElementById("navGroupSalasOffline");
  const navGroupCodigoEscolar = document.getElementById("navGroupCodigoEscolar");
  const navGroupShop = document.getElementById("navGroupShop");
  const memberOpenShopBtn = document.getElementById("memberOpenShopBtn");
  const hideShopForTeacher = isInstitutionalTeacherAccount();
  const navGroupTeacher = document.getElementById("navGroupTeacher");
  const navGroupAdmin = document.getElementById("navGroupAdmin");
  const navGroupMember = document.getElementById("navGroupMember");

  document.querySelectorAll(".user-auth-logged-in").forEach(el => el.classList.toggle("hidden", !isLogged));
  document.querySelectorAll(".user-auth-logged-out").forEach(el => el.classList.toggle("hidden", isLogged));
  navGroupMember?.classList.remove("hidden");

  if (!isLogged) {
    navHomeBtn?.parentElement?.classList.remove("hidden");
    navGroupSalasOnline?.classList.add("hidden");
    navGroupSalasOffline?.classList.remove("hidden");
    navGroupCodigoEscolar?.classList.remove("hidden");
    navGroupTeacher?.classList.add("hidden");
    navGroupAdmin?.classList.add("hidden");
  } else if (isTeacherOnly) {
    navHomeBtn?.parentElement?.classList.add("hidden");
    navGroupSalasOnline?.classList.add("hidden");
    navGroupSalasOffline?.classList.add("hidden");
    navGroupCodigoEscolar?.classList.add("hidden");
    navGroupTeacher?.classList.remove("hidden");
    navGroupAdmin?.classList.add("hidden");
  } else {
    navHomeBtn?.parentElement?.classList.remove("hidden");
    navGroupSalasOnline?.classList.remove("hidden");
    navGroupSalasOffline?.classList.remove("hidden");
    navGroupCodigoEscolar?.classList.add("hidden");
    navGroupTeacher?.classList.toggle("hidden", !canTeacher);
    navGroupAdmin?.classList.toggle("hidden", !canCtrl);
  }

  document.getElementById("navGroupSalasOfflineItem")?.classList.toggle("hidden", isLogged && isTeacherOnly);
  document.querySelectorAll("#subAdmin .mobile-submenu-btn[data-subkey]").forEach(btn => {
    const key = btn.getAttribute("data-subkey");
    const allowed = isLogged && typeof canAccessAdminSubRoute === "function" ? canAccessAdminSubRoute(key) : false;
    btn.classList.toggle("hidden", !allowed);
  });

  const homeTopLoginBtn = document.getElementById("homeTopLoginBtn");
  const homeTopSignupBtn = document.getElementById("homeTopSignupBtn");
  const homeTopControlBtn = document.getElementById("homeTopControlPanelBtn");
  const homeBtnRequestSchool = document.getElementById("homeBtnRequestSchool");
  const homeLogoutBtn = document.getElementById("homeBtnLogout");
  const homeRoleBadge = document.getElementById("homeRoleBadge");
  const homeAdminCard = document.getElementById("homeAdminCard");
  const homeTeacherCard = document.getElementById("homeTeacherCard");
  const homeGuestCodeTile = document.getElementById("homeGuestCodeTile");
  const homeOnlineTile = document.getElementById("homeOnlineTile");
  const homeOfflineTile = document.getElementById("homeOfflineTile");
  const extBar = document.getElementById("adminExternalShortcutsBar");

  if (homeRoleBadge) homeRoleBadge.textContent = ROLE_TITLES[role] || role;
  if (homeTopLoginBtn) homeTopLoginBtn.classList.toggle("hidden", isLogged);
  if (homeTopSignupBtn) homeTopSignupBtn.classList.toggle("hidden", isLogged);
  if (homeLogoutBtn) homeLogoutBtn.classList.toggle("hidden", !isLogged);
  if (homeTopControlBtn) homeTopControlBtn.classList.toggle("hidden", !canCtrl);
  if (homeBtnRequestSchool) homeBtnRequestSchool.classList.toggle("hidden", !isLogged);

  if (homeOnlineTile) homeOnlineTile.classList.toggle("hidden", !isLogged || isTeacherOnly);
  if (homeOfflineTile) homeOfflineTile.classList.toggle("hidden", isTeacherOnly);
  if (homeGuestCodeTile) homeGuestCodeTile.classList.toggle("hidden", !allowGuestCode || isTeacherOnly);
  if (homeTeacherCard) homeTeacherCard.classList.toggle("hidden", !canTeacher);
  if (homeAdminCard) homeAdminCard.classList.toggle("hidden", !canCtrl);
  if (navGroupShop) navGroupShop.classList.toggle("hidden", hideShopForTeacher);
  if (memberOpenShopBtn) memberOpenShopBtn.classList.toggle("hidden", hideShopForTeacher);
  if (extBar) extBar.classList.toggle("hidden", role !== "admin");

  const isMasterAdmin = role === "admin";
  const isComms = role === "comunicacao";
  const navCtrlBtn = document.getElementById("navControlPanelBtn");
  if (navCtrlBtn) {
    navCtrlBtn.innerHTML = isComms
      ? `<span>🦊 Estúdio de Comunicação</span> <span class="csi-nav-user-caret">▾</span>`
      : `<span>🛡️ Painel de Controle</span> <span class="csi-nav-user-caret">▾</span>`;
    navCtrlBtn.setAttribute(
      "onclick",
      isComms
        ? "handleNavGroupClick('/painel-de-controle/publicacoes', 'subAdmin', event)"
        : "handleNavGroupClick('/painel-de-controle', 'subAdmin', event)"
    );
  }
  if (homeTopControlBtn) {
    homeTopControlBtn.textContent = isComms ? "🦊 Estúdio de Comunicação" : "🎮 Painel de Controle";
    homeTopControlBtn.setAttribute(
      "onclick",
      isComms ? "navigateToRoute('/painel-de-controle/publicacoes')" : "navigateToRoute('/painel-de-controle')"
    );
  }
  document.getElementById("btnClosedRoomsAlertLight")?.classList.toggle("hidden", isComms);
  document.getElementById("subTabFocusVisual")?.classList.toggle("hidden", !isMasterAdmin);
  document.getElementById("memberAdminQuickMaintenanceCard")?.classList.toggle("hidden", !isMasterAdmin);
  document.getElementById("adminBrandingStudioCard")?.classList.toggle("hidden", !isMasterAdmin);
  document.querySelectorAll("#subAdmin .mobile-submenu-btn").forEach(btn => {
    const oc = String(btn.getAttribute("onclick") || "");
    const match = oc.match(/navigateToRoute\(['"]([^'"]+)['"]\)/);
    if (match && match[1]) {
      const parsed = parseControlRoutePtBr(match[1]);
      if (parsed) {
        btn.classList.toggle("hidden", !canAccessAdminSubRoute(parsed.subKey));
      }
    }
  });

  const entrarBtnEscolar = document.getElementById("entrarBtnEscolar");
  if (entrarBtnEscolar) entrarBtnEscolar.classList.toggle("hidden", isLogged);

  if (typeof syncUniversalHeaderAndDrawerAvatars === "function") {
    syncUniversalHeaderAndDrawerAvatars();
  } else {
    const labelEl = document.getElementById("mobileDrawerUserLabel");
    const avatarEl = document.getElementById("mobileDrawerAvatar");
    if (labelEl && avatarEl) {
      const displayName = isLogged ? (currentProfile?.full_name || currentProfile?.email || authSession?.user?.email || "CONTA") : "ENTRAR";
      labelEl.textContent = displayName;
      avatarEl.textContent = isLogged ? displayName.slice(0, 2).toUpperCase() : "👤";
    }
  }
}

function parseControlRoutePtBr(pathname) {
  let decodedPath = String(pathname || "");
  try { decodedPath = decodeURIComponent(decodedPath); } catch (e) {}
  const clean = decodedPath.replace(/\/+$/, "").toLowerCase();
  if (!clean.startsWith("/painel-de-controle")) return null;

  if (clean === "/painel-de-controle/salas/salas-online") {
    return { subKey: "salas_online", route: "/painel-de-controle/salas/salas-online", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/salas/salas-offiline" || clean === "/painel-de-controle/salas/salas-offline") {
    return { subKey: "salas_offline", route: "/painel-de-controle/salas/salas-offiline", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/gerar-salas/criador-de-salas") {
    return { subKey: "room_creator", route: "/painel-de-controle/gerar-salas/criador-de-salas", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/contos") {
    return { subKey: "stories", route: "/painel-de-controle/contos", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/modo-foco") {
    return { subKey: "focus_visual", route: "/painel-de-controle/modo-foco", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/publicacoes") {
    return { subKey: "blog_posts", route: "/painel-de-controle/publicacoes", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/loja") {
    return { subKey: "shop", route: "/painel-de-controle/loja", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }

  const roomDedicatedMatch = clean.match(/^\/painel-de-controle\/salas\/([a-z0-9-]+)$/i);
  if (roomDedicatedMatch) {
    const slug = roomDedicatedMatch[1];
    let normalizedPin = slug.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (slug === "24h-online") normalizedPin = "A24H01";
    else if (slug === "offline") normalizedPin = "OFFLINE";
    else if (slug === "solo-niveis" || slug === "offline-niveis") normalizedPin = "SOLO01";
    return { subKey: "room_detail", route: clean, roomPin: normalizedPin, roomSlug: slug };
  }

  const teacherRoomsMatch = clean.match(/^\/painel-de-controle\/escolas\/([^/]+)\/professores\/([^/]+)\/salas$/i);
  if (teacherRoomsMatch) {
    return {
      subKey: "school_teacher_rooms",
      route: clean,
      schoolSlug: teacherRoomsMatch[1],
      teacherSlug: teacherRoomsMatch[2],
      userSlug: ""
    };
  }

  const schoolTeachersMatch = clean.match(/^\/painel-de-controle\/escolas\/([^/]+)\/professores$/i);
  if (schoolTeachersMatch) {
    return {
      subKey: "school_teachers",
      route: clean,
      schoolSlug: schoolTeachersMatch[1],
      teacherSlug: "",
      userSlug: ""
    };
  }

  const userMatch = clean.match(/^\/painel-de-controle\/escolas\/([^/]+)\/([^/]+)$/i);
  if (userMatch) return { subKey: "school_user", route: clean, schoolSlug: userMatch[1], teacherSlug: "", userSlug: userMatch[2] };

  const schoolMatch = clean.match(/^\/painel-de-controle\/escolas\/([^/]+)$/i);
  if (schoolMatch) return { subKey: "school_detail", route: clean, schoolSlug: schoolMatch[1], teacherSlug: "", userSlug: "" };

  if (clean === "/painel-de-controle/escolas") return { subKey: "schools", route: clean, schoolSlug: "", teacherSlug: "", userSlug: "" };
  if (
    clean === "/painel-de-controle/salas" ||
    clean === "/painel-de-controle/salas-e-atribuicoes" ||
    clean === "/painel-de-controle/salas-e-atribuições"
  ) {
    return { subKey: "rooms_assign", route: clean === "/painel-de-controle/salas" ? "/painel-de-controle/salas" : "/painel-de-controle/salas-e-atribuicoes", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/cargos-e-convites" || clean === "/painel-de-controle/membros") {
    return { subKey: "roles_invites", route: clean, schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/selos" || clean === "/painel-de-controle/selos-de-verificacao" || clean === "/painel-de-controle/selos-de-verificação") {
    return { subKey: "badges", route: "/painel-de-controle/selos", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/servidores-e-testes") return { subKey: "servers_tests", route: clean, schoolSlug: "", teacherSlug: "", userSlug: "" };
  if (clean === "/painel-de-controle/mensagens") return { subKey: "messages", route: clean, schoolSlug: "", teacherSlug: "", userSlug: "" };
  if (clean === "/painel-de-controle/historico" || clean === "/painel-de-controle/histórico") {
    return { subKey: "history", route: "/painel-de-controle/historico", schoolSlug: "", teacherSlug: "", userSlug: "" };
  }
  if (clean === "/painel-de-controle/lixeira") return { subKey: "trash", route: clean, schoolSlug: "", teacherSlug: "", userSlug: "" };

  return { subKey: "overview", route: "/painel-de-controle", schoolSlug: "", teacherSlug: "", userSlug: "" };
}

function extractSalasRouteInfo(pathname) {
  let decoded = String(pathname || "");
  try { decoded = decodeURIComponent(decoded); } catch (e) {}
  const clean = decoded.replace(/\/+$/, "").toLowerCase();
  if (clean === "/salas") return { kind: "salas_hub", route: "/salas", pin: "" };
  if (clean === "/salas/salas-online" || clean === "/salas/online-24h") return { kind: "online_24h", route: "/salas/salas-online", pin: "" };
  if (clean === "/salas/salas-offiline" || clean === "/salas/salas-offline" || clean === "/salas/offline") {
    return { kind: "offline_solo", route: "/salas/salas-offiline", pin: "" };
  }
  if (clean === "/salas/salas-offiline-bots" || clean === "/salas/salas-offline-bots") {
    return { kind: "offline_bot", route: "/salas/salas-offiline-bots", pin: "" };
  }
  if (clean === "/salas/salas-escolares") return { kind: "escolares", route: clean, pin: "" };

  const escolarRoomMatch = clean.match(/^\/salas\/salas-escolares\/([a-z0-9_-]+)$/i);
  if (escolarRoomMatch) {
    return { kind: "room_arena_escolar", route: clean, pin: escolarRoomMatch[1].toUpperCase() };
  }

  const arena24hMatch = clean.match(/^\/salas\/(?:salas-online|online-24h)\/([a-z0-9-]+)$/i);
  if (arena24hMatch) {
    const slug = arena24hMatch[1];
    const mPin = slug.match(/^([a-z0-9]{4,10})(?:-|$)/i);
    return { kind: "room_arena_24h", route: clean, pin: mPin ? mPin[1].toUpperCase() : "" };
  }

  return null;
}

const RESERVED_TOP_ROUTES = new Set(["/", "/index.html", "/login", "/entrar", "/cadastro", "/salas", "/membro", "/perfil", "/minha-conta", "/portal-do-professor", "/gerador-de-salas", "/conta.html", "/publicacao", "/noticias", "/ranking-online", "/ranking-offline", "/loja"]);

function extractBlogPostIdFromRoute(pathname) {
  let decoded = String(pathname || "").trim();
  try { decoded = decodeURIComponent(decoded); } catch (e) {}
  const clean = decoded.replace(/\/+$/, "");
  const m = clean.match(/^\/publicacao\/([a-zA-Z0-9_-]{4,64})$/i);
  return m ? m[1] : "";
}

function extractPublicMemberHandle(pathname) {
  let decoded = String(pathname || "").trim();
  try { decoded = decodeURIComponent(decoded); } catch (e) {}
  const clean = decoded.replace(/\/+$/, "");
  if (!clean || RESERVED_TOP_ROUTES.has(clean.toLowerCase())) return "";
  if (clean.startsWith("/painel-de-controle") || clean.startsWith("/salas/") || clean.startsWith("/publicacao")) return "";
  const m = clean.match(/^\/@?([a-zA-Z0-9._-]{3,32})$/);
  return m ? m[1].toLowerCase() : "";
}

function normalizePath(pathname) {
  let p = String(pathname || "/");
  try { p = decodeURIComponent(p); } catch (e) {}
  p = p.replace(/\/+$/, "") || "/";
  if (p === "/index.html") return "/";
  if (p === "/login") return "/entrar";
  const ctrl = parseControlRoutePtBr(p);
  if (ctrl) return ctrl.route;
  if (extractSalasRouteInfo(p)) return p;
  if (p === "/membro" || p === "/perfil" || p === "/minha-conta") return "/membro";
  if (p === "/portal-do-professor" || p === "/gerador-de-salas") return "/portal-do-professor";
  if (p === "/cadastro" || p === "/entrar" || p === "/" || p === "/noticias" || p === "/ranking-online" || p === "/ranking-offline" || p === "/loja") return p;
  const blogPostId = extractBlogPostIdFromRoute(p);
  if (blogPostId) return `/publicacao/${blogPostId}`;
  const handle = extractPublicMemberHandle(p);
  if (handle) return `/${handle}`;
  return "/";
}

function readInitialRoute() {
  const rawPath = String(window.location.pathname || "/").replace(/\/+$/, "") || "/";
  if (rawPath !== "/" && rawPath !== "/index.html") {
    return normalizePath(rawPath);
  }
  try {
    const saved = normalizePath(localStorage.getItem(LAST_ROUTE_KEY) || "/");
    return saved || "/";
  } catch (e) {
    return "/";
  }
}

function formatSubRouteFriendlyName(subKey) {
  const map = {
    overview: "Visão geral",
    salas_online: "Salas Online (24h)",
    salas_offline: "Salas Offline",
    room_creator: "Criador de Salas",
    stories: "Estúdio de Contos",
    focus_visual: "Modo Foco e Tabuleiro",
    blog_posts: "Publicações / Blog",
    rooms_assign: "Salas e atribuições",
    room_detail: "Sala dedicada",
    schools: "Escolas",
    school_detail: "Detalhes da escola",
    school_teachers: "Professores da escola",
    school_teacher_rooms: "Salas do professor",
    school_user: "Usuário da escola",
    roles_invites: "Membros, cargos e convites",
    badges: "Selos de Verificação",
    servers_tests: "Servidores e diagnóstico",
    messages: "Mensagens",
    history: "Histórico",
    trash: "Lixeira"
  };
  return map[subKey] || "Painel de Controle";
}

function setControlSubpageVisibility(subKey) {
  const defaultAllowedSubKey = isComunicacaoUser() ? "blog_posts" : "overview";
  const effectiveSubKey = canAccessAdminSubRoute(subKey) ? subKey : defaultAllowedSubKey;
  const isAdmin = isAdminUser();
  document.querySelectorAll("#routeControlPanel .admin-subpage").forEach(el => el.classList.add("hidden"));
  document.getElementById("adminRoomInspector")?.classList.add("hidden");

  document.getElementById("btnControlNukeAll")?.classList.toggle("hidden", !isAdmin);
  document.getElementById("adminExternalShortcutsBar")?.classList.toggle("hidden", !isAdmin);
  document.getElementById("adminOverviewMaintenanceCard")?.classList.toggle("hidden", !isAdmin);
  document.getElementById("adminOverviewMyBadgeQuickCard")?.classList.toggle("hidden", !isAdmin);
  document.getElementById("adminBrandingStudioCard")?.classList.toggle("hidden", !isAdmin);
  if (isAdmin && typeof syncAllSelfBadgePickersUi === "function") {
    syncAllSelfBadgePickersUi();
  }
  if (typeof syncAdminGranularActionButtonsVisibility === "function") {
    syncAdminGranularActionButtonsVisibility(effectiveSubKey);
  if (typeof csiRenderRoomsConfigTree === "function") csiRenderRoomsConfigTree(effectiveSubKey);
  }

  document.getElementById("subTabOverview")?.classList.toggle("hidden", !canAccessAdminSubRoute("overview"));
  document.getElementById("subTabSalasOnline")?.classList.toggle("hidden", !canAccessAdminSubRoute("salas_online"));
  document.getElementById("subTabSalasOffline")?.classList.toggle("hidden", !canAccessAdminSubRoute("salas_offline"));
  document.getElementById("subTabRoomCreator")?.classList.toggle("hidden", !canAccessAdminSubRoute("room_creator"));
  document.getElementById("subTabStories")?.classList.toggle("hidden", !canAccessAdminSubRoute("stories"));
  document.getElementById("subTabFocusVisual")?.classList.toggle("hidden", !canAccessAdminSubRoute("focus_visual"));
  document.getElementById("subTabBlogPosts")?.classList.toggle("hidden", !canAccessAdminSubRoute("blog_posts"));
  document.getElementById("subTabShop")?.classList.toggle("hidden", !canAccessAdminSubRoute("shop"));
  document.getElementById("subTabRoomsAssign")?.classList.toggle("hidden", !canAccessAdminSubRoute("rooms_assign"));
  document.getElementById("subTabSchools")?.classList.toggle("hidden", !canAccessAdminSubRoute("schools"));
  document.getElementById("subTabRoles")?.classList.toggle("hidden", !canAccessAdminSubRoute("roles_invites"));
  document.getElementById("subTabBadges")?.classList.toggle("hidden", !canAccessAdminSubRoute("badges"));
  document.getElementById("mobileSubAdminBadgesBtn")?.classList.toggle("hidden", !canAccessAdminSubRoute("badges"));
  document.getElementById("subTabServers")?.classList.toggle("hidden", !canAccessAdminSubRoute("servers_tests"));
  document.getElementById("subTabMessages")?.classList.toggle("hidden", !canAccessAdminSubRoute("messages"));
  document.getElementById("subTabHistory")?.classList.toggle("hidden", !canAccessAdminSubRoute("history"));
  document.getElementById("subTabTrash")?.classList.toggle("hidden", !canAccessAdminSubRoute("trash"));
  document.getElementById("subTabOverview")?.classList.toggle("active", effectiveSubKey === "overview");
  document.getElementById("subTabSalasOnline")?.classList.toggle("active", effectiveSubKey === "salas_online");
  document.getElementById("subTabSalasOffline")?.classList.toggle("active", effectiveSubKey === "salas_offline");
  document.getElementById("subTabRoomCreator")?.classList.toggle("active", effectiveSubKey === "room_creator");
  document.getElementById("subTabStories")?.classList.toggle("active", effectiveSubKey === "stories");
  document.getElementById("subTabFocusVisual")?.classList.toggle("active", effectiveSubKey === "focus_visual");
  document.getElementById("subTabBlogPosts")?.classList.toggle("active", effectiveSubKey === "blog_posts");
  document.getElementById("subTabShop")?.classList.toggle("active", effectiveSubKey === "shop");
  document.getElementById("subTabRoomsAssign")?.classList.toggle("active", effectiveSubKey === "rooms_assign" || effectiveSubKey === "room_detail");
  document.getElementById("subTabSchools")?.classList.toggle("active", effectiveSubKey.startsWith("school"));
  document.getElementById("subTabRoles")?.classList.toggle("active", effectiveSubKey === "roles_invites");
  document.getElementById("subTabBadges")?.classList.toggle("active", effectiveSubKey === "badges");
  document.getElementById("subTabServers")?.classList.toggle("active", effectiveSubKey === "servers_tests");
  document.getElementById("subTabMessages")?.classList.toggle("active", effectiveSubKey === "messages");
  document.getElementById("subTabHistory")?.classList.toggle("active", effectiveSubKey === "history");
  document.getElementById("subTabTrash")?.classList.toggle("active", effectiveSubKey === "trash");

  if (effectiveSubKey === "overview") document.getElementById("adminPageOverview")?.classList.remove("hidden");
  else if (effectiveSubKey === "salas_online") document.getElementById("adminPageSalasOnline")?.classList.remove("hidden");
  else if (effectiveSubKey === "salas_offline") {
    document.getElementById("adminPageSalasOffline")?.classList.remove("hidden");
    initAdminOfflineLevelsStudio().catch(() => {});
  }
  else if (effectiveSubKey === "room_creator") {
    document.getElementById("adminPageRoomCreator")?.classList.remove("hidden");
    syncRoomCreatorFormMode();
  }
  else if (effectiveSubKey === "stories") {
    document.getElementById("adminPageStories")?.classList.remove("hidden");
    loadPublishedStoriesFromDb().catch(() => {});
    loadSelectedStageRuleIntoEditor();
    renderAdminStageRulesTable();
  }
  else if (effectiveSubKey === "focus_visual") {
    document.getElementById("adminPageFocusVisual")?.classList.remove("hidden");
    openFocusVisualStudio();
  }
  else if (effectiveSubKey === "blog_posts") {
    document.getElementById("adminPageBlogPosts")?.classList.remove("hidden");
    openAdminBlogStudio();
  }
  else if (effectiveSubKey === "shop") {
    document.getElementById("adminPageShop")?.classList.remove("hidden");
    loadShopCatalogAndInventory(true).catch(() => {});
  }
  else if (effectiveSubKey === "rooms_assign") document.getElementById("adminPageRoomsAssign")?.classList.remove("hidden");
  else if (effectiveSubKey === "room_detail") document.getElementById("adminRoomInspector")?.classList.remove("hidden");
  else if (
    effectiveSubKey === "schools" ||
    effectiveSubKey === "school_detail" ||
    effectiveSubKey === "school_teachers" ||
    effectiveSubKey === "school_teacher_rooms" ||
    effectiveSubKey === "school_user"
  ) {
    document.getElementById("adminPageSchools")?.classList.remove("hidden");
    document.getElementById("adminSchoolCreateCard")?.classList.toggle("hidden", effectiveSubKey !== "schools");
    document.getElementById("adminSchoolRequestsCard")?.classList.toggle("hidden", effectiveSubKey !== "schools");
    document.getElementById("adminSchoolsSearchResultsCard")?.classList.toggle("hidden", effectiveSubKey !== "schools");
    document.getElementById("adminSchoolDetailCard")?.classList.toggle("hidden", effectiveSubKey !== "school_detail");
    document.getElementById("adminSchoolTeachersCard")?.classList.toggle("hidden", effectiveSubKey !== "school_teachers");
    document.getElementById("adminSchoolTeacherRoomsCard")?.classList.toggle("hidden", effectiveSubKey !== "school_teacher_rooms");
    document.getElementById("adminSchoolUserDetailCard")?.classList.toggle("hidden", effectiveSubKey !== "school_user");
  } else if (effectiveSubKey === "roles_invites") document.getElementById("adminPageRolesInvites")?.classList.remove("hidden");
  else if (effectiveSubKey === "badges") {
    document.getElementById("adminPageBadges")?.classList.remove("hidden");
    if (typeof openAdminVerificationBadgesStudio === "function") openAdminVerificationBadgesStudio();
  }
  else if (effectiveSubKey === "servers_tests") document.getElementById("adminPageServersTests")?.classList.remove("hidden");
  else if (effectiveSubKey === "messages") document.getElementById("adminPageMessages")?.classList.remove("hidden");
  else if (effectiveSubKey === "history") {
    document.getElementById("adminPageHistory")?.classList.remove("hidden");
    renderAdminHistoryView();
  } else if (effectiveSubKey === "trash") document.getElementById("adminPageTrash")?.classList.remove("hidden");
}

function showRouteSection(route) {
  toggleMobileNavDrawer(true);
  const ctrlSub = parseControlRoutePtBr(route);
  const salasInfo = extractSalasRouteInfo(route);
  const standaloneAuth = route === "/entrar" || route === "/cadastro";
  const isArenaRoute = !!(salasInfo && (salasInfo.kind === "room_arena_escolar" || salasInfo.kind === "room_arena_24h"));

  document.body.classList.toggle("auth-standalone-active", standaloneAuth);
  document.querySelectorAll(".route-view").forEach(sec => sec.classList.add("hidden"));
  const isOfflineArenaRoute = !!(salasInfo && (salasInfo.kind === "offline_solo" || salasInfo.kind === "offline_bot"));
  if (!isArenaRoute && !(isOfflineBotMode && isOfflineArenaRoute)) document.getElementById("activeArenaSection")?.classList.add("hidden");

  document.getElementById("navLoginBtn")?.classList.toggle("active", route === "/entrar");
  document.getElementById("navSignupBtn")?.classList.toggle("active", route === "/cadastro");
  document.getElementById("navHomeBtn")?.classList.toggle("active", route === "/");
  document.getElementById("navSalasHubBtn")?.classList.toggle("active", salasInfo?.kind === "salas_hub");
  document.getElementById("navSalasOfflineBtn")?.classList.toggle("active", salasInfo?.kind === "offline_solo" || salasInfo?.kind === "offline_bot");
  document.getElementById("navRankingOnlineBtn")?.classList.toggle("active", route === "/ranking-online");
  document.getElementById("navRankingOfflineBtn")?.classList.toggle("active", route === "/ranking-offline");
  document.getElementById("navSalasOnlineBtn")?.classList.toggle("active", salasInfo?.kind === "online_24h" || salasInfo?.kind === "room_arena_24h");
  document.getElementById("navCodigoEscolarBtn")?.classList.toggle("active", salasInfo?.kind === "escolares" || salasInfo?.kind === "room_arena_escolar");
  document.getElementById("navShopBtn")?.classList.toggle("active", route === "/loja");
  document.getElementById("navCreateClassBtn")?.classList.toggle("active", route === "/portal-do-professor");
  document.getElementById("navMemberBtn")?.classList.toggle("active", route === "/membro");
  document.getElementById("navControlPanelBtn")?.classList.toggle("active", !!ctrlSub);

  if (route === "/entrar") document.getElementById("routeEntrar")?.classList.remove("hidden");
  else if (route === "/cadastro") {
    document.getElementById("routeCadastro")?.classList.remove("hidden");
    onCadastroEmailInputChange();
    loadPublicSchoolsForSignup(false).catch(() => {});
  }
  else if (route === "/") document.getElementById("routeHome")?.classList.remove("hidden");
  else if (route === "/noticias") document.getElementById("routeNoticias")?.classList.remove("hidden");
  else if (route === "/ranking-online") document.getElementById("routeRankingOnline")?.classList.remove("hidden");
  else if (route === "/ranking-offline") document.getElementById("routeRankingOffline")?.classList.remove("hidden");
  else if (route === "/loja") document.getElementById("routeShop")?.classList.remove("hidden");
  else if (salasInfo?.kind === "salas_hub") {
    document.getElementById("routeSalasHub")?.classList.remove("hidden");
  }
  else if (salasInfo?.kind === "online_24h") {
    document.getElementById("routeSalasOnline24h")?.classList.remove("hidden");
    const gateEl = document.getElementById("salasOnlineAuthGate");
    const contentEl = document.getElementById("salasOnlineContent");
    if (gateEl) gateEl.classList.toggle("hidden", !!authSession);
    if (contentEl) contentEl.classList.toggle("hidden", !authSession);
    if (authSession) loadPublicRoomsByCategory("online").catch(() => {});
  }
  else if (salasInfo?.kind === "offline_solo") {
    document.getElementById("routeSalasOffline")?.classList.remove("hidden");
    renderOfflineSoloRoute().catch(() => {});
  }
  else if (salasInfo?.kind === "offline_bot") {
    document.getElementById("routeSalasOfflineBots")?.classList.remove("hidden");
    renderOfflineBotsRoute().catch(() => {});
  }
  else if (salasInfo?.kind === "escolares") {
    document.getElementById("routeSalasEscolares")?.classList.remove("hidden");
    syncEscolarRouteView();
  } else if (isArenaRoute) {
    document.getElementById("activeArenaSection")?.classList.remove("hidden");
  } else if (route === "/portal-do-professor") {
    document.getElementById("routePortalProfessor")?.classList.remove("hidden");
  } else if (route === "/membro") {
    document.getElementById("routeMembro")?.classList.remove("hidden");
    renderMemberProfileRoute();
  } else if (extractBlogPostIdFromRoute(route)) {
    document.getElementById("routeBlogPostDetail")?.classList.remove("hidden");
    openBlogPostDetailRoute(extractBlogPostIdFromRoute(route));
  } else if (extractPublicMemberHandle(route)) {
    document.getElementById("routePublicMemberProfile")?.classList.remove("hidden");
    openPublicMemberProfileRoute(extractPublicMemberHandle(route));
  } else if (ctrlSub) {
    document.getElementById("routeControlPanel")?.classList.remove("hidden");
    const friendly = formatSubRouteFriendlyName(ctrlSub.subKey);
    document.getElementById("adminBreadcrumbBar").textContent = `Painel de Controle • ${friendly}`;
    document.getElementById("controlCurrentSubRoute").textContent = friendly;
    setControlSubpageVisibility(ctrlSub.subKey);
  }
}

function pushBackSentinel(route) {
  try {
    window.history.replaceState({ route, sentinel: true }, "", route);
  } catch (e) {}
}

function recordRouteHistory(route, replaceState = false) {
  if (handlingPopState) return;
  try {
    if (replaceState) {
      pushBackSentinel(route);
    } else if (window.location.pathname !== route || !window.history.state?.sentinel) {
      window.history.pushState({ route, sentinel: true }, "", route);
    }
  } catch (e) {}
}

async function navigateToRoute(targetPath, replaceState = false, persistRoute = true) {
  let route = normalizePath(targetPath);
  const ctrlSub = parseControlRoutePtBr(route);
  const salasInfo = extractSalasRouteInfo(route);
  const isArenaTarget = !!(salasInfo && (salasInfo.kind === "room_arena_escolar" || salasInfo.kind === "room_arena_24h"));

  if (authLoadedOnce) {
    if (isTeacherOnlyUser() && route !== "/portal-do-professor") {
      toast("Conta de professor: acesso exclusivo ao Portal do Professor para gerenciar suas salas.");
      route = "/portal-do-professor";
    } else if (ctrlSub && !canAccessControlPanel()) {
      toast("Acesso restrito ao Painel de Controle.");
      route = "/";
    } else if (ctrlSub && !canAccessAdminSubRoute(ctrlSub.subKey)) {
      if (!isComunicacaoUser()) {
        toast("Seu cargo não tem permissão para acessar esta subárea do Painel de Controle.");
      }
      route = isComunicacaoUser() ? "/painel-de-controle/publicacoes" : "/painel-de-controle";
    } else if (route === "/portal-do-professor" && !canAccessTeacherGenerator()) {
      toast("Portal do Professor disponível apenas para contas de professor.");
      route = "/";
    } else if ((salasInfo?.kind === "escolares" || salasInfo?.kind === "room_arena_escolar") && authSession) {
      toast("Acesso por código escolar é exclusivo para estudantes sem conta.");
      route = "/";
    } else if ((salasInfo?.kind === "online_24h" || salasInfo?.kind === "room_arena_24h") && !authSession) {
      toast("Entre em uma conta para acessar as Salas Online.");
      route = "/";
    } else if (authSession && !isAdminUser() && Array.isArray(currentProfile?.allowed_pages) && !currentProfile.allowed_pages.includes("*")) {
      const alwaysAllowed = new Set(["/", "/membro", "/entrar", "/cadastro"]);
      const baseCheck = salasInfo?.kind === "online_24h" || salasInfo?.kind === "room_arena_24h"
        ? "/salas/salas-online"
        : (salasInfo ? "/salas" : (ctrlSub ? "/painel-de-controle" : route));
      if (!alwaysAllowed.has(route) && !currentProfile.allowed_pages.includes(route) && !currentProfile.allowed_pages.includes(baseCheck)) {
        toast("Acesso a esta página não está liberado para sua conta.");
        route = "/";
      }
    }
  }

  const finalSalas = extractSalasRouteInfo(route);
  const finalCtrl = parseControlRoutePtBr(route);
  const finalIsArena = !!(finalSalas && (finalSalas.kind === "room_arena_escolar" || finalSalas.kind === "room_arena_24h"));
  const finalIsConsole = route === "/portal-do-professor" || finalCtrl?.subKey === "room_detail";

  if (!finalIsArena && !finalIsConsole) {
    teardownActiveRoomSession({ clearStorage: false, keepOffline: false });
  } else {
    closeMatchFocusMode();
    isOfflineBotMode = false;
    if (offlineBotInterval) { clearInterval(offlineBotInterval); offlineBotInterval = null; }
  }

  const prevRoute = routeStack[routeStack.length - 1];
  if (!handlingPopState && prevRoute !== route) routeStack.push(route);
  if (persistRoute) {
    try { localStorage.setItem(LAST_ROUTE_KEY, route); } catch (e) {}
  }

  recordRouteHistory(route, replaceState);
  showRouteSection(route);
  syncMenuRoleVisibility();
  updateOnlineCounterUi();

  if (finalIsArena && finalSalas.pin) {
    await openRoomBySlugRoute(finalSalas.pin, route, finalSalas.kind);
  } else if (finalSalas?.kind === "online_24h") {
    await syncSalas24hView();
  } else if (route === "/noticias") {
    await loadSiteBlogPosts(false);
    subscribeSitePostsRealtime();
  } else if (route === "/ranking-online") {
    await loadGlobalRankingTable();
  } else if (route === "/ranking-offline") {
    await loadOfflineGlobalRankingTable();
  } else if (route === "/loja") {
    if (isInstitutionalTeacherAccount()) {
      toast("A loja de moedas não está disponível para contas institucionais de professor.");
      await navigateToRoute("/portal-do-professor");
      return;
    }
    await loadShopCatalogAndInventory(true);
  } else if (route === "/portal-do-professor") {
    syncTeacherGeneratorView();
    if (authSession && canAccessTeacherGenerator()) await loadTeacherOwnRooms();
  } else if (finalCtrl && canAccessControlPanel()) {
    await refreshControlPanel(false);
    setControlSubpageVisibility(finalCtrl.subKey);
    if (finalCtrl.subKey === "room_detail") {
      await inspectRoomInConsole(finalCtrl.roomPin, false);
      setControlSubpageVisibility("room_detail");
    } else if (finalCtrl.subKey === "school_detail") {
      openSchoolDetailRoute(finalCtrl.schoolSlug);
    } else if (finalCtrl.subKey === "school_teachers") {
      openSchoolTeachersRoute(finalCtrl.schoolSlug);
    } else if (finalCtrl.subKey === "school_teacher_rooms") {
      openSchoolTeacherRoomsRoute(finalCtrl.schoolSlug, finalCtrl.teacherSlug);
    } else if (finalCtrl.subKey === "school_user") {
      openSchoolUserDetailRoute(finalCtrl.schoolSlug, finalCtrl.userSlug);
    }
  }
}

async function navigateAdminSubRoute(targetSubPath) {
  if (!canAccessControlPanel()) return toast("Acesso restrito.");
  const parsed = parseControlRoutePtBr(targetSubPath);
  if (parsed && !canAccessAdminSubRoute(parsed.subKey)) {
    if (!isComunicacaoUser()) toast("Seu cargo não tem permissão para acessar esta subárea.");
    return navigateAdminSubRoute(isComunicacaoUser() ? "/painel-de-controle/publicacoes" : "/painel-de-controle");
  }
  const routeToUse = parsed ? parsed.route : "/painel-de-controle";
  if (parsed?.subKey !== "room_detail") {
    removeRealtimeChannels();
    stopTeacherHeartbeat();
  }
  if (window.location.pathname !== routeToUse) {
    try { window.history.pushState({ route: routeToUse, sentinel: true }, "", routeToUse); } catch (e) {}
  }
  try { localStorage.setItem(LAST_ROUTE_KEY, routeToUse); } catch (e) {}
  showRouteSection(routeToUse);
  await refreshControlPanel(false);
  setControlSubpageVisibility(parsed?.subKey || "overview");
  if (parsed?.subKey === "room_detail") {
    await inspectRoomInConsole(parsed.roomPin, false);
    setControlSubpageVisibility("room_detail");
  } else if (parsed?.subKey === "school_detail") {
    openSchoolDetailRoute(parsed.schoolSlug);
  } else if (parsed?.subKey === "school_teachers") {
    openSchoolTeachersRoute(parsed.schoolSlug);
  } else if (parsed?.subKey === "school_teacher_rooms") {
    openSchoolTeacherRoomsRoute(parsed.schoolSlug, parsed.teacherSlug);
  } else if (parsed?.subKey === "school_user") {
    openSchoolUserDetailRoute(parsed.schoolSlug, parsed.userSlug);
  }
}

function togglePasswordFieldVisibility(inputId, btnEl) {
  const el = document.getElementById(inputId);
  if (!el) return;
  const nextType = el.type === "password" ? "text" : "password";
  el.type = nextType;
  if (btnEl) btnEl.textContent = nextType === "text" ? "🙈" : "👁️";
}
window.togglePasswordFieldVisibility = togglePasswordFieldVisibility;

function translateSupabaseAuthErrorPtBr(errObj, status = 400) {
  const code = String(errObj?.error_code || errObj?.code || "").toLowerCase();
  const rawMsg = String(errObj?.message || errObj?.msg || errObj?.error_description || errObj?.error || "").trim();
  const low = rawMsg.toLowerCase();
  if (code === "upstream_unreachable" || status === 502 || status === 540 || low.includes("paused") || low.includes("project is paused")) {
    return "O projeto tznqkmhqyyklpaluglqn no Supabase está PAUSADO ou indisponível na origem. Abra supabase.com/dashboard -> clique no seu projeto -> clique em Restore / Unpause Project (e confira em Project Settings > API se a URL do projeto ainda é tznqkmhqyyklpaluglqn.supabase.co).";
  }
  if (code === "proxy_not_deployed") {
    return "Seu navegador não consegue falar direto com o Supabase (certificado interceptado pela rede/antivírus) e o túnel educacaosp.org/api-sb ainda não foi publicado (HTTP 404/405). Suba no GitHub a pasta functions/api-sb/ (arquivo [[path]].js) e o arquivo _routes.json, aguarde o deploy da Cloudflare e tente de novo.";
  }
  if (status === 401 && (low.includes("apikey") || low.includes("invalid api key"))) {
    return `Chave pública SUPABASE_KEY inválida ou revogada no Supabase (HTTP 401: ${rawMsg}).`;
  }
  if (errObj?.offline || status === 0 || status === 503 || low.includes("failed to fetch") || low.includes("networkerror") || low.includes("timeout") || low.includes("aborted")) {
    const detail = rawMsg ? ` [${rawMsg}]` : "";
    return `Servidor tznqkmhqyyklpaluglqn.supabase.co não respondeu${detail}. Causas prováveis: (1) Projeto pausado no painel do Supabase ou (2) Operadora bloqueando *.supabase.co (suba functions/_middleware.js no GitHub ou use DNS 1.1.1.1).`;
  }
  if (code === "email_not_confirmed" || low.includes("email not confirmed")) {
    return "E-mail ainda não confirmado no Supabase. Execute fix_login_contas_auth.sql no SQL Editor para liberar todas as contas.";
  }
  if (code === "user_banned" || low.includes("user is banned")) {
    return "Esta conta está bloqueada pela administração.";
  }
  if (status >= 500 || low.includes("database error")) {
    return `Erro interno em auth.users no Supabase (HTTP ${status}: ${rawMsg || "schema"}). Execute fix_login_contas_auth.sql no SQL Editor.`;
  }
  if (code === "invalid_credentials" || low.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos no banco. Use o botão 👁️ para conferir a senha ou rode SELECT public.sql_force_reset_password('seu@email.com', 'NovaSenha123'); no SQL Editor.";
  }
  return rawMsg ? `${rawMsg} (HTTP ${status})` : `E-mail ou senha incorretos (HTTP ${status}).`;
}

async function postPasswordGrantWithTimeout(baseUrl, email, password, timeoutMs = 6000) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const tid = controller ? setTimeout(() => { try { controller.abort(); } catch (e) {} }, timeoutMs) : null;
  try {
    const res = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: controller ? controller.signal : undefined
    });
    const ct = String(res.headers?.get("content-type") || "").toLowerCase();
    if (ct.includes("text/html") || res.status === 404 || res.status === 405) {
      return { ok: false, networkFailed: false, proxyMissing: true, status: 404, errorObj: { code: "proxy_not_deployed", message: "Proxy /api-sb não implantado" } };
    }
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.access_token) {
      return {
        ok: true,
        session: {
          access_token: data.access_token,
          refresh_token: data.refresh_token || "",
          expires_at: data.expires_at || 0,
          user: data.user
        }
      };
    }
    return { ok: false, networkFailed: (res.status === 502 || res.status === 503 || res.status === 504), status: res.status, errorObj: data };
  } catch (err) {
    return { ok: false, networkFailed: true, status: 0, errorObj: { message: err?.name === "AbortError" ? `Timeout ${Math.round(timeoutMs / 1000)}s` : (err?.message || "Failed to fetch"), offline: true } };
  } finally {
    if (tid) clearTimeout(tid);
  }
}

async function attemptPasswordGrantRequest(email, password) {
  const firstBase = SUPABASE_URL;
  const firstTry = await postPasswordGrantWithTimeout(firstBase, email, password, 6000);
  if (firstTry.ok || !firstTry.networkFailed) {
    return firstTry;
  }

  if (typeof window !== "undefined" && window.location && /^https?:$/i.test(window.location.protocol)) {
    const proxyBase = `${window.location.origin}/api-sb`;
    if (firstBase !== proxyBase) {
      const proxyTry = await postPasswordGrantWithTimeout(proxyBase, email, password, 15000);
      if (proxyTry.ok) {
        activateSameOriginSupabaseProxy();
        return proxyTry;
      }
      if (!proxyTry.proxyMissing) {
        if (proxyTry.status > 0 && proxyTry.status !== 502) {
          activateSameOriginSupabaseProxy();
        }
        return proxyTry;
      }
      return proxyTry;
    }
  }

  return firstTry;
}

async function authenticateEmailPasswordUnified(rawEmail, rawPassword) {
  const email = String(rawEmail || "").trim().toLowerCase();
  const password = String(rawPassword || "");
  if (!email || password.length < 6) {
    return { ok: false, message: "Informe e-mail e senha (mínimo 6 caracteres)." };
  }

  let attempt = await attemptPasswordGrantRequest(email, password);
  if (!attempt.ok && password !== password.trim() && password.trim().length >= 6) {
    const trimmedAttempt = await attemptPasswordGrantRequest(email, password.trim());
    if (trimmedAttempt.ok) attempt = trimmedAttempt;
  }

  if (!attempt.ok || !attempt.session?.access_token) {
    if (attempt.status >= 500) {
      recordSystemIssue("Acesso", "Erro no servidor de autenticação", translateSupabaseAuthErrorPtBr(attempt.errorObj, attempt.status), "error");
    }
    return {
      ok: false,
      message: translateSupabaseAuthErrorPtBr(attempt.errorObj, attempt.status)
    };
  }

  return { ok: true, session: attempt.session };
}

async function submitEntrarPage() {
  const diagEl = document.getElementById("entrarDiagBox");
  if (diagEl) { diagEl.textContent = ""; diagEl.classList.add("hidden"); }
  const btn = document.getElementById("btnSubmitEntrarMain");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Autenticando..."; }
  try {
    const email = String(document.getElementById("entrarEmailInput")?.value || "").trim().toLowerCase();
    const password = String(document.getElementById("entrarSenhaInput")?.value || "");
    const authRes = await authenticateEmailPasswordUnified(email, password);
    if (!authRes.ok) {
      if (diagEl) {
        diagEl.textContent = `⚠️ ${authRes.message}`;
        diagEl.classList.remove("hidden");
      }
      return toast(authRes.message);
    }

    authSession = {
      access_token: authRes.session.access_token,
      refresh_token: authRes.session.refresh_token || "",
      expires_at: authRes.session.expires_at || 0,
      user: authRes.session.user
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
    syncSupabaseClientAuth();
    await loadSessionAndProfile();
    await loadPlatformState();
    await checkPendingOperatorInviteForCurrentUser();

    if (isTeacherOnlyUser()) {
      toast("Login de professor realizado. Acesso exclusivo ao Portal do Professor.");
      await navigateToRoute("/portal-do-professor");
      await checkAndDisplayPendingNotifications();
      return;
    }

    toast("Login realizado com sucesso.");
    await navigateToRoute("/");
    await checkAndDisplayPendingNotifications();
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "🔐 ENTRAR"; }
  }
}

let cachedPublicSchoolsForSignup = [];
let publicSchoolsLoadedForSignup = false;

async function loadPublicSchoolsForSignup(force = false) {
  const selectEl = document.getElementById("cadastroSchoolSelect");
  if (!selectEl) return;
  if (publicSchoolsLoadedForSignup && !force && cachedPublicSchoolsForSignup.length) {
    renderSignupSchoolOptions();
    return;
  }
  if (navigator.onLine === false) {
    renderSignupSchoolOptions();
    return;
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/schools?select=id,cie_code,name,city,active&order=name.asc&limit=500`, {
      cache: "no-store",
      headers: { "apikey": SUPABASE_KEY }
    });
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      cachedPublicSchoolsForSignup = (Array.isArray(rows) ? rows : []).filter(s => s && s.active !== false);
      publicSchoolsLoadedForSignup = true;
    }
  } catch (e) {}
  renderSignupSchoolOptions();
}

function renderSignupSchoolOptions() {
  const selectEl = document.getElementById("cadastroSchoolSelect");
  if (!selectEl) return;
  const previousValue = selectEl.value;
  const opts = [`<option value="">Selecione sua escola na lista...</option>`];
  cachedPublicSchoolsForSignup.forEach(s => {
    const val = String(s.cie_code || s.id || "").trim();
    if (!val) return;
    const label = `${s.name || val}${s.cie_code ? ` (CIE: ${s.cie_code})` : ""}${s.city ? ` — ${s.city}` : ""}`;
    opts.push(`<option value="${escapeHtml(val)}">${escapeHtml(label)}</option>`);
  });
  opts.push(`<option value="__NOT_FOUND__">❓ Não encontrei minha escola</option>`);
  selectEl.innerHTML = opts.join("");
  if (previousValue && Array.from(selectEl.options).some(o => o.value === previousValue)) {
    selectEl.value = previousValue;
  }
  onCadastroSchoolSelectChange();
}

function onCadastroEmailInputChange() {
  const email = String(document.getElementById("cadastroEmailInput")?.value || "").trim().toLowerCase();
  const box = document.getElementById("cadastroTeacherSchoolBox");
  const customBox = document.getElementById("cadastroCustomSchoolBox");
  if (!box) return;
  const check = classifyRegistrationEmail(email);
  if (check.status === "verified_teacher") {
    box.classList.remove("hidden");
    loadPublicSchoolsForSignup(false).catch(() => {});
    onCadastroSchoolSelectChange();
  } else {
    box.classList.add("hidden");
    customBox?.classList.add("hidden");
  }
}

function onCadastroSchoolSelectChange() {
  const selectEl = document.getElementById("cadastroSchoolSelect");
  const customBox = document.getElementById("cadastroCustomSchoolBox");
  if (!selectEl || !customBox) return;
  if (selectEl.value === "__NOT_FOUND__") {
    customBox.classList.remove("hidden");
  } else {
    customBox.classList.add("hidden");
  }
}

async function submitCadastroPage() {
  const fullName = String(document.getElementById("cadastroNomeInput")?.value || "").trim();
  const email = String(document.getElementById("cadastroEmailInput")?.value || "").trim().toLowerCase();
  const birthDate = String(document.getElementById("cadastroNascimentoInput")?.value || "").trim();
  const password = String(document.getElementById("cadastroSenhaInput")?.value || "");
  const noticeBox = document.getElementById("cadastroInstitutionalNotice");

  if (noticeBox) {
    noticeBox.classList.add("hidden");
    noticeBox.textContent = "";
  }

  if (!fullName) return toast("Informe seu nome completo.");
  if (!email || password.length < 6) return toast("Informe e-mail e senha (mínimo 6 caracteres).");
  if (!birthDate) return toast("Informe sua data de nascimento.");

  const classification = classifyRegistrationEmail(email);

  if (classification.status === "invalid") {
    return toast(classification.message);
  }

  if (classification.status === "blocked_institutional") {
    if (noticeBox) {
      noticeBox.textContent = `⛔ ${classification.message}`;
      noticeBox.classList.remove("hidden");
    }
    return toast("Domínio institucional não liberado no cadastro automático.");
  }

  if (classification.status === "blocked_student") {
    if (noticeBox) {
      noticeBox.textContent = `⚠️ ${classification.message}`;
      noticeBox.classList.remove("hidden");
    }
    return toast("E-mail estudantil não permitido no cadastro.");
  }

  let selectedSchoolCie = "";
  let selectedSchoolName = "";
  let selectedSchoolNotes = "";
  let isUnregisteredSchool = false;

  if (classification.status === "verified_teacher") {
    const selectedVal = String(document.getElementById("cadastroSchoolSelect")?.value || "").trim();
    if (!selectedVal) {
      document.getElementById("cadastroTeacherSchoolBox")?.classList.remove("hidden");
      document.getElementById("cadastroSchoolSelect")?.focus();
      return toast("🏫 Escolha sua escola na lista ou selecione 'Não encontrei minha escola'.");
    }
    if (selectedVal === "__NOT_FOUND__") {
      const customSchoolName = String(document.getElementById("cadastroCustomSchoolNameInput")?.value || "").trim();
      if (customSchoolName.length < 3) {
        document.getElementById("cadastroCustomSchoolBox")?.classList.remove("hidden");
        document.getElementById("cadastroCustomSchoolNameInput")?.focus();
        return toast("🏫 Informe o nome completo da sua escola.");
      }
      selectedSchoolCie = "";
      selectedSchoolName = customSchoolName;
      selectedSchoolNotes = "Escola não cadastrada";
      isUnregisteredSchool = true;
    } else {
      const matched = cachedPublicSchoolsForSignup.find(
        s => String(s.cie_code || s.id || "").trim().toUpperCase() === selectedVal.toUpperCase()
      );
      selectedSchoolCie = matched?.cie_code ? String(matched.cie_code).trim().toUpperCase() : "";
      selectedSchoolName = matched?.name ? String(matched.name).trim() : selectedVal;
      selectedSchoolNotes = "";
      isUnregisteredSchool = false;
    }
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      data: {
        full_name: fullName,
        birth_date: birthDate,
        role: classification.status === "verified_teacher" ? "teacher" : "user",
        school_cie: selectedSchoolCie,
        school_name: selectedSchoolName,
        school_unregistered: isUnregisteredSchool
      }
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status >= 500) {
      recordSystemIssue("Cadastro", "Falha ao criar conta", data.msg || data.error_description || `HTTP ${res.status}`, "error");
    }
    return toast(data.msg || data.error_description || "Não foi possível criar a conta.");
  }

  if (!data.access_token) {
    if (noticeBox) {
      noticeBox.textContent = "📧 Cadastro realizado! Confirme o link enviado ao seu e-mail antes de entrar.";
      noticeBox.classList.remove("hidden");
    }
    toast("📧 Cadastro criado! Verifique seu e-mail para confirmar a conta.");
    await navigateToRoute("/entrar");
    return;
  }

  authSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token || "",
    expires_at: data.expires_at || 0,
    user: data.user
  };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
  syncSupabaseClientAuth();

  if (data.user?.id) {
    const profilePatchPayload = {
      full_name: fullName,
      email,
      birth_date: birthDate,
      role: classification.status === "verified_teacher" ? "teacher" : "user"
    };
    if (selectedSchoolCie || selectedSchoolName || selectedSchoolNotes) {
      profilePatchPayload.school_cie = selectedSchoolCie;
      profilePatchPayload.school_name = selectedSchoolName;
      profilePatchPayload.notes = selectedSchoolNotes;
    }
    let patchRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(data.user.id)}`, {
      method: "PATCH",
      headers: { ...getHeaders(true), "Prefer": "return=minimal" },
      body: JSON.stringify(profilePatchPayload)
    }).catch(() => null);
    if (patchRes && patchRes.status === 400) {
      await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(data.user.id)}`, {
        method: "PATCH",
        headers: { ...getHeaders(true), "Prefer": "return=minimal" },
        body: JSON.stringify({ full_name: fullName, email, birth_date: birthDate })
      }).catch(() => {});
    }
  }

  await loadSessionAndProfile();
  await loadPlatformState();

  if (isTeacherOnlyUser()) {
    toast("Conta de professor verificada. Acesso restrito ao Portal do Professor.");
    await navigateToRoute("/portal-do-professor");
    return;
  }

  toast("Conta criada com sucesso.");
  await navigateToRoute("/");
}

function syncEscolarRouteView() {
  const blockedNotice = document.getElementById("escolarBlockedLoggedNotice");
  const formBox = document.getElementById("escolarFormBox");
  if (authSession) {
    blockedNotice?.classList.remove("hidden");
    formBox?.classList.add("hidden");
  } else {
    blockedNotice?.classList.add("hidden");
    formBox?.classList.remove("hidden");
  }
}

function isTeacherCreatedSchoolRoom(roomRow) {
  if (!roomRow) return false;
  const pin = String(roomRow.pin || roomRow.state?.pin || "").trim().toUpperCase();
  const st = roomRow.state || {};
  const cat = String(roomRow.room_category || st.roomCategory || "").trim().toLowerCase();
  if (cat === "online" || cat === "offline_solo" || cat === "offline_bot") return false;
  if (st.isServerRoom || st.is24hOnline || /^BOT|^OFFLINE$|^SOLO|^A24H/i.test(pin)) return false;
  return cat === "school" || !!st.isTeacherRoom || !!roomRow.owner_id || String(st.createdByRole || "") === "teacher";
}

async function submitEscolarCodePage() {
  if (authSession) return toast("Saia da sua conta para entrar como estudante sem conta.");
  const nick = String(document.getElementById("escolarNomeInput")?.value || "").trim();
  const cls = String(document.getElementById("escolarTurmaInput")?.value || "Geral").trim() || "Geral";
  const pin = String(document.getElementById("escolarCodigoInput")?.value || "").trim().toUpperCase();
  if (!nick) return toast("Digite seu nome.");
  if (!/^[A-Z0-9]{4,12}$/.test(pin)) return toast("Digite o código da sala escolar.");

  const roomRow = ensureRoomRowHasGrid(await fetchLatestRoomSnapshot(pin).catch(() => null));
  if (!roomRow || !roomRow.state?.grid) return toast(`Sala ${pin} não encontrada.`);
  if (!isTeacherCreatedSchoolRoom(roomRow)) {
    return toast("Acesso bloqueado: este código não é de uma sala criada por professor.");
  }
  const pKey = makePlayerKey(nick, cls);
  const check = canPlayerEnterRoom(roomRow, pKey);
  if (!check.allowed) return toast(check.msg);

  await activatePlayerArena(pin, nick, cls, roomRow, false, `/salas/salas-escolares/${pin.toLowerCase()}`);
}

function slugifyNameSegment(str) {
  return String(str || "escola")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "escola";
}

function buildSchoolRouteSlug(room) {
  const pin = String(room?.pin || "").trim().toLowerCase();
  const nameSlug = slugifyNameSegment(room?.rawLabel || pin);
  return pin ? `${pin}-${nameSlug}` : nameSlug;
}

function findRoomBySchoolSlug(schoolSlug) {
  const target = slugifyNameSegment(schoolSlug);
  return cachedRoomsForAdmin.find(r => buildSchoolRouteSlug(r) === target)
    || cachedRoomsForAdmin.find(r => String(r.pin || "").toLowerCase() === target)
    || cachedRoomsForAdmin.find(r => slugifyNameSegment(r.rawLabel || r.pin) === target)
    || null;
}

function findSchoolItemBySlug(schoolSlug) {
  const target = slugifyNameSegment(schoolSlug);
  const dbMatch = cachedSchoolsFromDb.find(s =>
    slugifyNameSegment(s.cie_code || "") === target ||
    slugifyNameSegment(s.name || "") === target ||
    slugifyNameSegment(`${s.cie_code || ""}-${s.name || ""}`) === target
  );
  if (dbMatch) {
    return {
      source: "db",
      id: dbMatch.id,
      cieCode: String(dbMatch.cie_code || "").toUpperCase(),
      rawLabel: dbMatch.name || dbMatch.cie_code,
      pin: String(dbMatch.cie_code || "").toUpperCase(),
      address: dbMatch.address || "",
      city: dbMatch.city || "",
      phone: dbMatch.phone || "",
      notes: dbMatch.notes || "",
      ownerName: "",
      ownerId: null,
      assignedOwnerEmail: "",
      players: {}
    };
  }
  return findRoomBySchoolSlug(schoolSlug);
}

function getRoomsForSchoolItem(schoolItem) {
  if (!schoolItem) return [];
  const cie = String(schoolItem.cieCode || "").trim().toUpperCase();
  const sName = String(schoolItem.rawLabel || "").trim().toLowerCase();
  const matchedUsers = cachedUsersForAdmin.filter(u =>
    (cie && String(u.school_cie || "").trim().toUpperCase() === cie) ||
    (sName && String(u.school_name || "").trim().toLowerCase() === sName)
  );
  const teacherIds = new Set(matchedUsers.map(u => u.id).filter(Boolean));
  const teacherEmails = new Set(matchedUsers.map(u => String(u.email || "").toLowerCase()).filter(Boolean));

  return cachedRoomsForAdmin.filter(r => {
    if (schoolItem.source !== "db" && r.pin === schoolItem.pin) return true;
    if (cie && String(r.schoolCie || "").trim().toUpperCase() === cie) return true;
    if (r.ownerId && teacherIds.has(r.ownerId)) return true;
    const ownerEm = String(r.assignedOwnerEmail || "").trim().toLowerCase();
    if (ownerEm && teacherEmails.has(ownerEm)) return true;
    return false;
  });
}

function getTeachersForSchoolItem(schoolItem) {
  if (!schoolItem) return [];
  const cie = String(schoolItem.cieCode || "").trim().toUpperCase();
  const sName = String(schoolItem.rawLabel || "").trim().toLowerCase();
  const rooms = getRoomsForSchoolItem(schoolItem);
  const teachersMap = new Map();

  cachedUsersForAdmin.forEach(u => {
    const uCie = String(u.school_cie || "").trim().toUpperCase();
    const uSchool = String(u.school_name || "").trim().toLowerCase();
    const matchesSchool = (cie && uCie === cie) || (sName && uSchool === sName);
    const ownsRoom = rooms.some(r =>
      (u.id && r.ownerId === u.id) ||
      (u.email && String(r.assignedOwnerEmail || "").toLowerCase() === String(u.email).toLowerCase())
    );
    if (matchesSchool || ownsRoom || (u.role === "teacher" && !cie && uSchool === sName)) {
      const tKey = String(u.email || u.id || u.full_name).toLowerCase();
      teachersMap.set(tKey, {
        id: u.id || "",
        name: u.full_name || u.email || "Professor",
        email: u.email || "",
        phone: u.phone || "",
        roleLabel: ROLE_TITLES[u.role] || u.role || "Professor",
        cieCode: uCie || cie,
        schoolName: u.school_name || schoolItem.rawLabel || "",
        roomsCount: rooms.filter(r =>
          (u.id && r.ownerId === u.id) ||
          (u.email && String(r.assignedOwnerEmail || "").toLowerCase() === String(u.email).toLowerCase())
        ).length
      });
    }
  });

  rooms.forEach(r => {
    const ownerEm = String(r.assignedOwnerEmail || "").trim().toLowerCase();
    const tKey = ownerEm || String(r.ownerId || r.ownerName || "").toLowerCase();
    if (tKey && !teachersMap.has(tKey) && r.isTeacherRoom) {
      teachersMap.set(tKey, {
        id: r.ownerId || "",
        name: r.ownerName || ownerEm || "Professor",
        email: ownerEm,
        phone: "",
        roleLabel: "Professor",
        cieCode: cie || String(r.schoolCie || "").toUpperCase(),
        schoolName: schoolItem.rawLabel || "",
        roomsCount: rooms.filter(rm =>
          (r.ownerId && rm.ownerId === r.ownerId) ||
          (ownerEm && String(rm.assignedOwnerEmail || "").toLowerCase() === ownerEm)
        ).length
      });
    }
  });

  return Array.from(teachersMap.values());
}

function renderAdminSchoolRequestsTable() {
  const tbody = document.getElementById("ctrlSchoolRequestsBody");
  if (!tbody) return;
  const pendingFirst = [...cachedSchoolRequests].sort((a, b) => {
    if (a.status === "pending" && b.status !== "pending") return -1;
    if (a.status !== "pending" && b.status === "pending") return 1;
    return 0;
  });

  if (!pendingFirst.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Nenhuma solicitação cadastrada.</td></tr>`;
    return;
  }

  const canReview = isAdminUser();
  tbody.innerHTML = pendingFirst.map(req => {
    const safeId = escapeJsSingle(req.id || "");
    const statusBadge = req.status === "approved"
      ? `<span class="status-pill-active">✅ Aprovada</span>`
      : (req.status === "rejected"
        ? `<span class="status-pill-elim">❌ Recusada</span>`
        : `<span style="color:var(--gold); font-weight:800;">⏳ Pendente</span>`);
    const addrText = [req.address, req.city, req.phone].filter(Boolean).join(" • ");
    const actions = (req.status === "pending" && canReview)
      ? `<div class="mod-btn-row">
           <button type="button" class="btn-success btn-xs" onclick="reviewSchoolRequestById('${safeId}', 'approved')">✅ Aprovar</button>
           <button type="button" class="btn-danger btn-xs" onclick="reviewSchoolRequestById('${safeId}', 'rejected')">❌ Recusar</button>
         </div>`
      : `<span style="font-size:0.76rem; color:var(--text-muted);">Analisada</span>`;
    return `
      <tr>
        <td><strong>${escapeHtml(req.requester_name || "Usuário")}</strong><div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(req.requester_email || "")}</div></td>
        <td><strong>${escapeHtml(req.name || "")}</strong><div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(addrText || "Sem endereço informado")}</div></td>
        <td><strong style="color:var(--gold);">${escapeHtml(req.cie_code || "")}</strong></td>
        <td>${statusBadge}</td>
        <td>${actions}</td>
      </tr>
    `;
  }).join("");
}

async function loadAdminSchoolsAndRequests() {
  if (!authSession?.access_token) return;
  try {
    const sRes = await fetch(`${SUPABASE_URL}/rest/v1/schools?select=*&order=name.asc&limit=300`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (sRes.ok) {
      const sRows = await sRes.json().catch(() => []);
      cachedSchoolsFromDb = Array.isArray(sRows) ? sRows : [];
    }
  } catch (e) {}

  try {
    const reqRes = await fetch(`${SUPABASE_URL}/rest/v1/school_requests?select=*&order=created_at.desc&limit=100`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (reqRes.ok) {
      const reqRows = await reqRes.json().catch(() => []);
      cachedSchoolRequests = Array.isArray(reqRows) ? reqRows : [];
    }
  } catch (e) {}

  renderAdminSchoolRequestsTable();
  renderSchoolsListView();
}

function resetAdminSchoolForm() {
  if (document.getElementById("adminSchoolEditId")) document.getElementById("adminSchoolEditId").value = "";
  if (document.getElementById("adminSchoolCieInput")) document.getElementById("adminSchoolCieInput").value = "";
  if (document.getElementById("adminSchoolNameInput")) document.getElementById("adminSchoolNameInput").value = "";
  if (document.getElementById("adminSchoolAddressInput")) document.getElementById("adminSchoolAddressInput").value = "";
  if (document.getElementById("adminSchoolCityInput")) document.getElementById("adminSchoolCityInput").value = "";
  if (document.getElementById("adminSchoolPhoneInput")) document.getElementById("adminSchoolPhoneInput").value = "";
  if (document.getElementById("adminSchoolNotesInput")) document.getElementById("adminSchoolNotesInput").value = "";
}

function editAdminSchoolById(schoolId) {
  const sc = cachedSchoolsFromDb.find(s => String(s.id) === String(schoolId));
  if (!sc) return;
  if (document.getElementById("adminSchoolEditId")) document.getElementById("adminSchoolEditId").value = sc.id || "";
  if (document.getElementById("adminSchoolCieInput")) document.getElementById("adminSchoolCieInput").value = sc.cie_code || "";
  if (document.getElementById("adminSchoolNameInput")) document.getElementById("adminSchoolNameInput").value = sc.name || "";
  if (document.getElementById("adminSchoolAddressInput")) document.getElementById("adminSchoolAddressInput").value = sc.address || "";
  if (document.getElementById("adminSchoolCityInput")) document.getElementById("adminSchoolCityInput").value = sc.city || "";
  if (document.getElementById("adminSchoolPhoneInput")) document.getElementById("adminSchoolPhoneInput").value = sc.phone || "";
  if (document.getElementById("adminSchoolNotesInput")) document.getElementById("adminSchoolNotesInput").value = sc.notes || "";
  document.getElementById("adminSchoolCreateCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function submitAdminSchoolForm() {
  if (!isAdminUser()) return toast("Apenas administradores podem cadastrar ou editar escolas manualmente.");
  const id = String(document.getElementById("adminSchoolEditId")?.value || "").trim() || null;
  const cie = String(document.getElementById("adminSchoolCieInput")?.value || "").trim().toUpperCase();
  const name = String(document.getElementById("adminSchoolNameInput")?.value || "").trim();
  const address = String(document.getElementById("adminSchoolAddressInput")?.value || "").trim();
  const city = String(document.getElementById("adminSchoolCityInput")?.value || "").trim();
  const phone = String(document.getElementById("adminSchoolPhoneInput")?.value || "").trim();
  const notes = String(document.getElementById("adminSchoolNotesInput")?.value || "").trim();

  if (!cie || !name) return toast("Informe o Código CIE e o Nome da escola.");

  const rpcRes = await callSupabaseRpc("admin_upsert_school", {
    p_cie_code: cie,
    p_name: name,
    p_address: address,
    p_city: city,
    p_phone: phone,
    p_notes: notes,
    p_id: id
  });

  if (!rpcRes || rpcRes.ok === false) {
    return toast("Falha ao salvar escola no banco.");
  }

  resetAdminSchoolForm();
  recordAdminAuditAction(`${id ? "Editou" : "Cadastrou"} escola ${name} (CIE ${cie})`, address, null, "UPSERT_SCHOOL");
  await loadAdminSchoolsAndRequests();
  toast(`🏫 Escola "${name}" salva com sucesso!`);
}

async function deleteAdminSchoolById(schoolId, schoolName = "esta escola") {
  if (!isAdminUser()) return toast("Apenas administradores podem excluir escolas cadastradas.");
  if (!window.confirm(`Remover "${schoolName}" do cadastro de escolas?`)) return;
  const rpcRes = await callSupabaseRpc("admin_delete_school", { p_id: schoolId });
  if (!rpcRes || rpcRes.ok === false) return toast("Falha ao excluir escola.");
  recordAdminAuditAction(`Removeu escola ${schoolName}`, "", null, "DELETE_SCHOOL");
  await loadAdminSchoolsAndRequests();
  toast("🗑️ Escola removida.");
}

async function reviewSchoolRequestById(reqId, decision) {
  if (!isAdminUser() && !hasModPrivilege("can_review_schools", 3)) {
    return toast("Sem permissão para revisar solicitações de escolas.");
  }
  const rpcRes = await callSupabaseRpc("review_school_request", {
    p_request_id: reqId,
    p_decision: decision
  });
  if (!rpcRes || rpcRes.ok === false) return toast("Falha ao analisar solicitação.");
  recordAdminAuditAction(`${decision === "approved" ? "Aprovou" : "Recusou"} solicitação escolar`, "", null, "REVIEW_SCHOOL_REQUEST");
  await loadAdminSchoolsAndRequests();
  await refreshControlPanel();
  toast(decision === "approved" ? "✅ Escola aprovada e cadastrada!" : "❌ Solicitação recusada.");
}

function openSchoolRequestModal() {
  if (!authSession) {
    toast("Entre em sua conta para solicitar o cadastro da escola.");
    return navigateToRoute("/entrar");
  }
  if (document.getElementById("reqSchoolNameInput")) document.getElementById("reqSchoolNameInput").value = currentProfile?.school_name || "";
  if (document.getElementById("reqSchoolCieInput")) document.getElementById("reqSchoolCieInput").value = currentProfile?.school_cie || "";
  if (document.getElementById("reqSchoolAddressInput")) document.getElementById("reqSchoolAddressInput").value = "";
  if (document.getElementById("reqSchoolCityInput")) document.getElementById("reqSchoolCityInput").value = "";
  if (document.getElementById("reqSchoolPhoneInput")) document.getElementById("reqSchoolPhoneInput").value = currentProfile?.phone || "";
  if (document.getElementById("reqSchoolNotesInput")) document.getElementById("reqSchoolNotesInput").value = "";
  document.getElementById("schoolRequestModal")?.classList.remove("hidden");
}

function closeSchoolRequestModal() {
  document.getElementById("schoolRequestModal")?.classList.add("hidden");
}

async function submitMySchoolRequest() {
  if (!authSession) return toast("Faça login primeiro.");
  const name = String(document.getElementById("reqSchoolNameInput")?.value || "").trim();
  const cie = String(document.getElementById("reqSchoolCieInput")?.value || "").trim().toUpperCase();
  const address = String(document.getElementById("reqSchoolAddressInput")?.value || "").trim();
  const city = String(document.getElementById("reqSchoolCityInput")?.value || "").trim();
  const phone = String(document.getElementById("reqSchoolPhoneInput")?.value || "").trim();
  const notes = String(document.getElementById("reqSchoolNotesInput")?.value || "").trim();

  if (!name || !cie) return toast("Preencha o nome da escola e o Código CIE.");

  const rpcRes = await callSupabaseRpc("submit_school_request", {
    p_cie_code: cie,
    p_name: name,
    p_address: address,
    p_city: city,
    p_phone: phone,
    p_notes: notes
  });

  if (!rpcRes || rpcRes.ok === false) {
    return toast("Erro ao enviar solicitação da escola.");
  }

  closeSchoolRequestModal();
  if (canAccessControlPanel()) await loadAdminSchoolsAndRequests();
  toast("🏫 Solicitação enviada com sucesso para validação!");
}

function renderSchoolsListView() {
  const tbody = document.getElementById("ctrlSchoolsSearchBody");
  if (!tbody) return;
  const term = String(document.getElementById("adminSchoolSearchInput")?.value || "").trim().toLowerCase();

  const items = [];
  const usedCies = new Set();

  cachedSchoolsFromDb.forEach(s => {
    const cie = String(s.cie_code || "").trim().toUpperCase();
    if (cie) usedCies.add(cie);
    const schoolObj = {
      source: "db",
      id: s.id,
      cieCode: cie,
      rawLabel: s.name || cie,
      pin: cie,
      address: s.address || "",
      city: s.city || "",
      phone: s.phone || "",
      slug: slugifyNameSegment(cie || s.name)
    };
    const teachers = getTeachersForSchoolItem(schoolObj);
    const rooms = getRoomsForSchoolItem(schoolObj);
    const studentsTotal = rooms.reduce((acc, r) => acc + Number(r.playersCount || 0), 0);
    items.push({
      ...schoolObj,
      teachersCount: teachers.length,
      roomsCount: rooms.length,
      studentsTotal,
      ownerLabel: teachers.length ? `${teachers.length} professor(es)` : "Sem professor vinculado"
    });
  });

  const dbNamesLower = new Set(cachedSchoolsFromDb.map(s => String(s.name || "").trim().toLowerCase()).filter(Boolean));
  const seenUnregNames = new Set();

  cachedUsersForAdmin.forEach(u => {
    const uName = String(u.school_name || "").trim();
    const uCie = String(u.school_cie || "").trim().toUpperCase();
    const markedUnreg = String(u.notes || "").toLowerCase().includes("escola não cadastrada");
    if (!uName || (uCie && usedCies.has(uCie)) || dbNamesLower.has(uName.toLowerCase())) return;
    if (seenUnregNames.has(uName.toLowerCase()) && !markedUnreg) return;
    seenUnregNames.add(uName.toLowerCase());
    const unregObj = {
      source: "unregistered",
      id: null,
      cieCode: "NÃO CADASTRADA",
      rawLabel: uName,
      pin: slugifyNameSegment(uName).toUpperCase(),
      address: "⚠️ Escola não cadastrada (informada no cadastro do professor)",
      city: "",
      phone: "",
      slug: slugifyNameSegment(uName)
    };
    const teachers = getTeachersForSchoolItem(unregObj);
    const rooms = getRoomsForSchoolItem(unregObj);
    const studentsTotal = rooms.reduce((acc, r) => acc + Number(r.playersCount || 0), 0);
    items.push({
      ...unregObj,
      teachersCount: teachers.length || 1,
      roomsCount: rooms.length,
      studentsTotal,
      ownerLabel: `${teachers.length || 1} professor(es)`
    });
  });

  const filtered = term
    ? items.filter(it =>
        String(it.rawLabel || "").toLowerCase().includes(term) ||
        String(it.cieCode || "").toLowerCase().includes(term) ||
        String(it.address || "").toLowerCase().includes(term) ||
        String(it.city || "").toLowerCase().includes(term) ||
        String(it.ownerLabel || "").toLowerCase().includes(term)
      )
    : items;

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Nenhuma escola cadastrada ou encontrada.</td></tr>`;
    return;
  }

  const canDel = isAdminUser() || getEffectiveRole() === "moderator";
  const isMasterAdmin = isAdminUser();
  tbody.innerHTML = filtered.map(it => {
    const safeSlug = escapeJsSingle(it.slug);
    const addrFull = [it.address, it.city, it.phone].filter(Boolean).join(" • ");
    const unregBadge = it.source === "unregistered"
      ? `<span class="status-pill-elim" style="margin-left:6px;">Escola não cadastrada</span>`
      : "";
    return `
      <tr>
        <td><strong>${escapeHtml(it.rawLabel)}</strong>${unregBadge}<div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(addrFull || "Endereço não informado")}</div></td>
        <td><strong style="color:var(--gold);">${escapeHtml(it.cieCode || "---")}</strong></td>
        <td>${escapeHtml(it.ownerLabel)}</td>
        <td>${it.roomsCount} sala(s) • ${it.studentsTotal} aluno(s)</td>
        <td>
          <div class="mod-btn-row">
            <button type="button" class="btn-primary btn-xs" onclick="navigateAdminSubRoute('/painel-de-controle/escolas/${safeSlug}')">👁️ Abrir</button>
            <button type="button" class="btn-gold btn-xs" onclick="navigateAdminSubRoute('/painel-de-controle/escolas/${safeSlug}/professores')">🧑‍🏫 Professores</button>
            ${it.source === "unregistered" ? `<button type="button" class="btn-success btn-xs" onclick="prefillRegisterUnregisteredSchool('${escapeJsSingle(it.rawLabel)}')">➕ Cadastrar</button>` : ""}
            ${it.source === "db" && it.id ? `<button type="button" class="btn-ghost btn-xs" onclick="editAdminSchoolById('${escapeJsSingle(it.id)}')">✏️ Editar</button>` : ""}
            ${it.source === "db" && it.id && canDel ? `<button type="button" class="btn-danger btn-xs" onclick="deleteAdminSchoolById('${escapeJsSingle(it.id)}', '${escapeJsSingle(it.rawLabel)}')">🗑️ Excluir</button>` : ""}
            ${it.source === "room" && canDel ? `<button type="button" class="btn-danger btn-xs" onclick="adminDeleteSchoolEntry('room', '${escapeJsSingle(it.pin)}', '${escapeJsSingle(it.rawLabel)}')">🗑️ Excluir</button>` : ""}
            ${it.source === "room" && isMasterAdmin ? `<button type="button" class="btn-danger btn-xs" onclick="adminPermanentDeleteRoom('${escapeJsSingle(it.pin)}')">✕ Definitiva</button>` : ""}
            ${it.source === "unregistered" && canDel ? `<button type="button" class="btn-danger btn-xs" onclick="adminDeleteSchoolEntry('unregistered', '', '${escapeJsSingle(it.rawLabel)}')">🗑️ Excluir</button>` : ""}
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function prefillRegisterUnregisteredSchool(schoolName) {
  resetAdminSchoolForm();
  const nameInput = document.getElementById("adminSchoolNameInput");
  if (nameInput) {
    nameInput.value = String(schoolName || "").trim();
    nameInput.focus();
  }
  const cieInput = document.getElementById("adminSchoolCieInput");
  cieInput?.scrollIntoView({ behavior: "smooth", block: "center" });
  toast("🏫 Preencha o código CIE e salve para efetivar o cadastro da escola.");
}

async function adminDeleteSchoolEntry(source, refIdOrPin, label = "este registro") {
  if (!isAdminUser()) return toast("Apenas administradores podem excluir registros escolares.");
  await ensureFreshAuthSession(false).catch(() => null);

  if (source === "room") {
    const cleanPin = String(refIdOrPin || "").trim().toUpperCase();
    if (!cleanPin) return toast("Código inválido.");
    if (!window.confirm(`Mover a turma/escola "${label}" (${cleanPin}) para a lixeira? Ela sairá de Escolas e de Salas.`)) return;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
      method: "PATCH",
      headers: { ...getHeaders(true), "Prefer": "return=minimal" },
      body: JSON.stringify({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    }).catch(() => null);
    if (!res || !res.ok) return toast("Falha ao enviar registro para a lixeira.");
    recordAdminAuditAction(`Moveu "${label}" (${cleanPin}) de Escolas para a lixeira`, "", cleanPin, "DELETE_SCHOOL_ROOM");
    await refreshControlPanel();
    toast("🗑️ Removida de Escolas/Salas e enviada para a lixeira.");
    return;
  }

  if (source === "unregistered") {
    const cleanName = String(label || "").trim().toLowerCase();
    if (!cleanName) return toast("Escola inválida.");
    if (!window.confirm(`Remover a escola não cadastrada "${label}" dos perfis vinculados?`)) return;
    const matches = (cachedUsersForAdmin || []).filter(u => String(u.school_name || "").trim().toLowerCase() === cleanName);
    for (const u of matches) {
      if (!u?.id) continue;
      const rpcRes = await callSupabaseRpc("admin_update_member_profile", {
        p_user_id: u.id,
        p_school_cie: "",
        p_school_name: "",
        p_notes: ""
      });
      if (!rpcRes || rpcRes.ok === false) {
        await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(u.id)}`, {
          method: "PATCH",
          headers: { ...getHeaders(true), "Prefer": "return=minimal" },
          body: JSON.stringify({ school_cie: "", school_name: "", notes: "" })
        }).catch(() => {});
      }
    }
    recordAdminAuditAction(`Removeu escola não cadastrada "${label}"`, "", null, "DELETE_UNREGISTERED_SCHOOL");
    await refreshControlPanel();
    toast("🗑️ Escola não cadastrada removida.");
  }
}

function openCurrentSchoolTeachersRoute() {
  if (!activeSchoolContextSlug) return navigateAdminSubRoute("/painel-de-controle/escolas");
  navigateAdminSubRoute(`/painel-de-controle/escolas/${activeSchoolContextSlug}/professores`);
}

function openSchoolDetailRoute(schoolSlug) {
  const targetSlug = slugifyNameSegment(schoolSlug);
  activeSchoolContextSlug = targetSlug;
  const schoolItem = findSchoolItemBySlug(schoolSlug) || {
    source: "fallback",
    cieCode: schoolSlug.toUpperCase(),
    rawLabel: schoolSlug,
    pin: schoolSlug.toUpperCase(),
    address: "",
    city: "",
    phone: "",
    ownerName: "Professor",
    ownerId: null,
    assignedOwnerEmail: "",
    players: {}
  };

  document.getElementById("schoolDetailRouteLabel").textContent = `Escola: ${schoolItem.rawLabel || schoolItem.pin}`;
  document.getElementById("schoolDetailTitle").textContent = `🏫 ${schoolItem.rawLabel || schoolItem.pin}`;

  const metaBox = document.getElementById("schoolDetailMetaBox");
  if (metaBox) {
    metaBox.innerHTML = `
      <div><strong>Código CIE:</strong> ${escapeHtml(schoolItem.cieCode || schoolItem.pin || "---")}</div>
      <div><strong>Endereço:</strong> ${escapeHtml(schoolItem.address || "Não informado")}${schoolItem.city ? ` • ${escapeHtml(schoolItem.city)}` : ""}</div>
      <div><strong>Telefone:</strong> ${escapeHtml(schoolItem.phone || "Não informado")}</div>
    `;
  }

  const relatedUsers = [];
  const teachers = getTeachersForSchoolItem(schoolItem);
  teachers.forEach(t => {
    relatedUsers.push({
      key: t.email || t.id || t.name,
      full_name: t.name,
      email: t.email || t.phone || "",
      roleLabel: t.roleLabel,
      status: `${t.roomsCount || 0} sala(s)`
    });
  });

  const rooms = getRoomsForSchoolItem(schoolItem);
  rooms.forEach(r => {
    Object.values(r.players || {}).forEach(p => {
      if (!p || p.removedFromRoom) return;
      relatedUsers.push({
        key: p.key || p.name,
        full_name: p.name || "Participante",
        email: `Sala ${r.pin} • ${p.cls || "Geral"} • ${Number(p.score || 0)} pts`,
        roleLabel: "Jogador na sala",
        status: p.eliminatedPermanent ? "Eliminado" : "Ativo"
      });
    });
  });

  const tbody = document.getElementById("schoolDetailUsersBody");
  if (!tbody) return;
  if (!relatedUsers.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhum professor ou participante vinculado a esta escola.</td></tr>`;
    return;
  }

  tbody.innerHTML = relatedUsers.map(u => {
    const uSlug = slugifyNameSegment(u.key || u.email || u.full_name || "usuario");
    return `
      <tr>
        <td><strong>${escapeHtml(u.full_name)}</strong><div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(u.email)}</div></td>
        <td>${escapeHtml(u.roleLabel)}</td>
        <td><span class="${u.status === "Eliminado" ? "status-pill-elim" : "status-pill-active"}">${escapeHtml(u.status)}</span></td>
        <td><button type="button" class="btn-gold btn-xs" onclick="navigateAdminSubRoute('/painel-de-controle/escolas/${escapeJsSingle(targetSlug)}/${escapeJsSingle(uSlug)}')">👁️ Ver</button></td>
      </tr>
    `;
  }).join("");
}

function openSchoolTeachersRoute(schoolSlug) {
  const targetSlug = slugifyNameSegment(schoolSlug);
  activeSchoolContextSlug = targetSlug;
  const schoolItem = findSchoolItemBySlug(schoolSlug) || {
    cieCode: schoolSlug.toUpperCase(),
    rawLabel: schoolSlug,
    pin: schoolSlug.toUpperCase()
  };

  document.getElementById("schoolTeachersRouteLabel").textContent = `Escola: ${schoolItem.rawLabel || schoolItem.cieCode} • Professores`;
  document.getElementById("schoolTeachersTitle").textContent = `🧑‍🏫 Professores — ${schoolItem.rawLabel || schoolItem.cieCode}`;

  const backBtn = document.getElementById("btnBackToSchoolDetail");
  if (backBtn) backBtn.onclick = () => navigateAdminSubRoute(`/painel-de-controle/escolas/${targetSlug}`);

  const teachers = getTeachersForSchoolItem(schoolItem);
  const tbody = document.getElementById("schoolTeachersBody");
  if (!tbody) return;
  if (!teachers.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhum professor vinculado a esta escola.</td></tr>`;
    return;
  }

  tbody.innerHTML = teachers.map(t => {
    const tSlug = slugifyNameSegment(t.id || t.email || t.name || "professor");
    return `
      <tr>
        <td><strong>${escapeHtml(t.name)}</strong><div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(t.email || "")}${t.phone ? ` • ${escapeHtml(t.phone)}` : ""}</div></td>
        <td>${escapeHtml(t.schoolName || schoolItem.rawLabel || "")} (${escapeHtml(t.cieCode || schoolItem.cieCode || "---")})</td>
        <td><strong>${Number(t.roomsCount || 0)}</strong> sala(s)</td>
        <td><button type="button" class="btn-primary btn-xs" onclick="navigateAdminSubRoute('/painel-de-controle/escolas/${escapeJsSingle(targetSlug)}/professores/${escapeJsSingle(tSlug)}/salas')">🏫 Ver Salas</button></td>
      </tr>
    `;
  }).join("");
}

function openSchoolTeacherRoomsRoute(schoolSlug, teacherSlug) {
  const sSlug = slugifyNameSegment(schoolSlug);
  const tSlug = slugifyNameSegment(teacherSlug);
  activeSchoolContextSlug = sSlug;
  const schoolItem = findSchoolItemBySlug(schoolSlug) || {
    cieCode: schoolSlug.toUpperCase(),
    rawLabel: schoolSlug,
    pin: schoolSlug.toUpperCase()
  };

  const teachers = getTeachersForSchoolItem(schoolItem);
  const teacher = teachers.find(t =>
    slugifyNameSegment(t.id || "") === tSlug ||
    slugifyNameSegment(t.email || "") === tSlug ||
    slugifyNameSegment(t.name || "") === tSlug
  );

  const allSchoolRooms = getRoomsForSchoolItem(schoolItem);
  const teacherRooms = teacher
    ? allSchoolRooms.filter(r =>
        (teacher.id && r.ownerId === teacher.id) ||
        (teacher.email && String(r.assignedOwnerEmail || "").toLowerCase() === String(teacher.email).toLowerCase()) ||
        slugifyNameSegment(r.ownerName || "") === tSlug
      )
    : allSchoolRooms.filter(r =>
        slugifyNameSegment(r.ownerId || "") === tSlug ||
        slugifyNameSegment(r.assignedOwnerEmail || "") === tSlug ||
        slugifyNameSegment(r.ownerName || "") === tSlug
      );

  document.getElementById("schoolTeacherRoomsRouteLabel").textContent = `Escola ${schoolItem.rawLabel || schoolItem.cieCode} • ${teacher?.name || teacherSlug}`;
  document.getElementById("schoolTeacherRoomsTitle").textContent = `🏫 Salas de ${teacher?.name || teacherSlug}`;

  const backBtn = document.getElementById("btnBackToSchoolTeachers");
  if (backBtn) backBtn.onclick = () => navigateAdminSubRoute(`/painel-de-controle/escolas/${sSlug}/professores`);

  const tbody = document.getElementById("schoolTeacherRoomsBody");
  if (!tbody) return;
  if (!teacherRooms.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Nenhuma sala encontrada para este professor.</td></tr>`;
    return;
  }

  tbody.innerHTML = teacherRooms.map(r => {
    const safePin = escapeJsSingle(r.pin);
    return `
      <tr>
        <td><strong style="color:var(--gold);">${escapeHtml(r.pin)}</strong></td>
        <td>${escapeHtml(r.rawLabel || r.label)}</td>
        <td><strong>${Number(r.playersCount || 0)}</strong> / ${Number(r.maxStudents || 40)}</td>
        <td>${r.deleted ? "Excluída" : (r.locked ? "Bloqueada/Fechada" : "Aberta")}</td>
        <td><button type="button" class="btn-primary btn-xs" onclick="inspectRoomInConsole('${safePin}', true)">👁️ Abrir sala</button></td>
      </tr>
    `;
  }).join("");
}

function openSchoolUserDetailRoute(schoolSlug, userSlug) {
  const sSlug = slugifyNameSegment(schoolSlug);
  const uSlug = slugifyNameSegment(userSlug);
  activeSchoolContextSlug = sSlug;
  const schoolItem = findSchoolItemBySlug(schoolSlug);
  const matchedUser = cachedUsersForAdmin.find(u => slugifyNameSegment(u.email || u.full_name || u.id || "") === uSlug);
  const matchedPlayer = schoolItem?.players
    ? Object.values(schoolItem.players).find(p => slugifyNameSegment(p.key || p.name || "") === uSlug)
    : null;

  document.getElementById("schoolUserRouteLabel").textContent = `Perfil na escola (${schoolItem?.rawLabel || schoolSlug})`;
  if (matchedUser) {
    document.getElementById("schoolUserTitle").textContent = `👤 ${matchedUser.full_name || matchedUser.email || userSlug}`;
    document.getElementById("schoolUserDetailsText").textContent =
      `E-mail: ${matchedUser.email || userSlug} • Telefone: ${matchedUser.phone || "Não informado"} • Perfil: ${ROLE_TITLES[matchedUser.role] || matchedUser.role || "Usuário"} • Escola CIE: ${matchedUser.school_cie || "---"}`;
  } else if (matchedPlayer) {
    document.getElementById("schoolUserTitle").textContent = `👤 ${matchedPlayer.name}`;
    document.getElementById("schoolUserDetailsText").textContent =
      `Jogador: ${matchedPlayer.name} • Turma: ${matchedPlayer.cls || "Geral"} • Pontos: ${Number(matchedPlayer.score || 0)} • Palavras: ${(matchedPlayer.words || []).length}`;
  } else {
    document.getElementById("schoolUserTitle").textContent = `👤 ${userSlug}`;
    document.getElementById("schoolUserDetailsText").textContent = `Registro: ${userSlug}`;
  }

  const backBtn = document.getElementById("btnBackToSchoolFromUser");
  if (backBtn) backBtn.onclick = () => navigateAdminSubRoute(`/painel-de-controle/escolas/${sSlug}`);
}

function addUniqueFinding(targetList, finding) {
  if (!targetList.some(item => item.area === finding.area && item.title === finding.title)) targetList.push(finding);
}

function addWorkingCheck(checkName, detail = "") {
  if (!workingChecksList.some(item => item.area === checkName)) {
    workingChecksList.push({ area: checkName, detail });
  }
}

function recordSystemIssue(category, summary, detail = "", severity = "error") {
  const entry = { time: new Date().toLocaleTimeString("pt-BR"), actor: getActionActorLabel(), category, severity, summary, detail: detail ? String(detail).slice(0, 700) : "" };
  const last = systemIssuesLog[0];
  if (!last || last.summary !== entry.summary || last.detail !== entry.detail) {
    systemIssuesLog.unshift(entry);
    if (systemIssuesLog.length > 80) systemIssuesLog.length = 80;
  }
  if (severity === "error") updateSystemHealthIndicator("error", `🔴 ${summary}`);
  renderDiagnosticsBox();
  renderAdminHistoryView();
}

function recordAdminAuditAction(actionSummary, detail = "", targetPin = null, actionType = "ADMIN_ACTION") {
  const actorTag = getActionActorLabel();
  systemIssuesLog.unshift({ time: new Date().toLocaleTimeString("pt-BR"), actor: actorTag, category: "Registro", severity: "info", summary: actionSummary, detail: detail ? String(detail).slice(0, 500) : "" });
  if (systemIssuesLog.length > 80) systemIssuesLog.length = 80;
  renderAdminHistoryView();
  if (canAccessControlPanel()) {
    persistAuditLogToSupabase(actionType, targetPin, { summary: actionSummary, detail });
  }
}

let isDeviceActuallyOffline = typeof navigator !== "undefined" ? !navigator.onLine : false;

function updateSystemHealthIndicator(level, customLabel = "") {
  lastHealthLevel = level;
  const pill = document.getElementById("systemHealthPill");
  if (!pill) return;
  pill.classList.remove("status-slow", "status-error");
  const isStaff = canAccessControlPanel();

  if (!navigator.onLine || isDeviceActuallyOffline || String(customLabel || "").toLowerCase().includes("sem conexão")) {
    lastHealthLevel = "error"; lastHealthSummary = "Sem conexão com a internet.";
    pill.classList.add("status-error"); pill.textContent = "🔴 SEM REDE";
    renderDiagnosticsBox(); return;
  }
  if (level !== "online" && lastMeasuredLatencyMs >= VERY_SLOW_LATENCY_THRESHOLD_MS) {
    lastHealthLevel = "error"; lastHealthSummary = `Conexão lenta (${lastMeasuredLatencyMs} ms).`;
    pill.classList.add("status-error"); pill.textContent = "🔴 LENTA";
    renderDiagnosticsBox(); return;
  }
  if (level === "error") {
    if (isStaff) { lastHealthSummary = customLabel || "Falha detectada."; pill.classList.add("status-error"); pill.textContent = "🔴 PROBLEMA"; }
    else { lastHealthLevel = "slow"; lastHealthSummary = "Instabilidade de conexão."; pill.classList.add("status-slow"); pill.textContent = "🟡 LENTO"; }
  } else if (level === "slow" || lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS) {
    lastHealthLevel = "slow"; lastHealthSummary = customLabel || `Conexão lenta (${lastMeasuredLatencyMs} ms).`;
    pill.classList.add("status-slow"); pill.textContent = "🟡 LENTO";
  } else {
    lastHealthLevel = "online"; lastHealthSummary = customLabel || `Online (${lastMeasuredLatencyMs || 120} ms).`;
    pill.textContent = "🟢 ONLINE";
  }
  renderDiagnosticsBox();
}

function syncClosedRoomsAlertLight() {
  const btn = document.getElementById("btnClosedRoomsAlertLight");
  const cntEl = document.getElementById("closedRoomsAlertCount");
  if (!btn || !cntEl) return;
  const count = closedRoomsReportList.length;
  cntEl.textContent = String(count);
  btn.classList.toggle("has-closed", count > 0);
}

function openClosedRoomsAlertModal() {
  const bodyEl = document.getElementById("closedRoomsAlertBody");
  if (bodyEl) bodyEl.textContent = closedRoomsReportList.length ? closedRoomsReportList.join("\n• ") : "Nenhuma sala fechada no momento.";
  document.getElementById("closedRoomsAlertModal")?.classList.remove("hidden");
}

function closeClosedRoomsAlertModal() { document.getElementById("closedRoomsAlertModal")?.classList.add("hidden"); }

function openBeautifulPopup(title, body, badge = "✨ AVISO") {
  document.getElementById("beautifulPopupBadge").textContent = badge;
  document.getElementById("beautifulPopupTitle").textContent = title;
  document.getElementById("beautifulPopupBody").textContent = body;
  document.getElementById("beautifulPopupModal")?.classList.remove("hidden");
}

function closeBeautifulPopupModal() { document.getElementById("beautifulPopupModal")?.classList.add("hidden"); }

function getRoomPopupsMap() {
  try { return JSON.parse(localStorage.getItem(ROOM_POPUPS_STORAGE_KEY) || "{}"); } catch (e) { return {}; }
}

async function saveAdminRoomPopupMessage() {
  if (!isAdminUser() && !isComunicacaoUser() && !hasModPrivilege("can_create_lock_trash_rooms", 3)) {
    return toast("Acesso restrito.");
  }
  const pin = String(document.getElementById("adminRoomPopupPin")?.value || "").trim().toUpperCase();
  const freq = String(document.getElementById("adminRoomPopupFreq")?.value || "always");
  const message = String(document.getElementById("adminRoomPopupText")?.value || "").trim();
  if (!pin) return toast("Informe o código da sala.");
  if (!message) return toast("Escreva a mensagem.");

  const res = await fetch(`${SUPABASE_URL}/rest/v1/room_popups`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify({
      pin,
      freq,
      message,
      updated_by: authSession?.user?.id || null,
      updated_at: new Date().toISOString()
    })
  }).catch(() => null);

  if (!res || !res.ok) {
    return toast("Falha ao salvar aviso da sala no servidor.");
  }

  const map = getRoomPopupsMap();
  map[pin] = { pin, freq, message, updatedAt: Date.now() };
  try {
    localStorage.setItem(ROOM_POPUPS_STORAGE_KEY, JSON.stringify(map));
    const viewsMap = JSON.parse(localStorage.getItem(POPUP_VIEWS_STORAGE_KEY) || "{}");
    delete viewsMap[pin];
    localStorage.setItem(POPUP_VIEWS_STORAGE_KEY, JSON.stringify(viewsMap));
  } catch (e) {}

  recordAdminAuditAction(`Salvou aviso para a sala ${pin}`, message, pin, "SAVE_ROOM_POPUP");
  toast(`✨ Aviso salvo para a sala ${pin}.`);
}

async function maybeShowTeacherRoomPopup(pin, roomLabel = "") {
  if (!pin || !authSession) return;
  const cleanPin = String(pin).trim().toUpperCase();
  let cfg = null;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/room_popups?pin=eq.${encodeURIComponent(cleanPin)}&select=pin,freq,message,updated_at&limit=1`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      if (Array.isArray(rows) && rows[0]) cfg = rows[0];
    }
  } catch (e) {}

  if (!cfg) cfg = getRoomPopupsMap()[cleanPin] || null;
  if (!cfg || !cfg.message) return;

  if (cfg.freq !== "always") {
    const maxTimes = Math.max(1, Number(cfg.freq || 1));
    const versionKey = `${cleanPin}_${cfg.updated_at || cfg.updatedAt || ""}`;
    let viewsMap = {};
    try { viewsMap = JSON.parse(localStorage.getItem(POPUP_VIEWS_STORAGE_KEY) || "{}"); } catch (e) {}
    const currentCount = Number(viewsMap[versionKey] || 0);
    if (currentCount >= maxTimes) return;
    viewsMap[versionKey] = currentCount + 1;
    try { localStorage.setItem(POPUP_VIEWS_STORAGE_KEY, JSON.stringify(viewsMap)); } catch (e) {}
  }

  openBeautifulPopup(`Aviso da Sala ${cleanPin}${roomLabel ? ` • ${roomLabel}` : ""}`, cfg.message, "💬 MENSAGEM");
}

function openQuickMessageForCurrentInspectedRoom() {
  if (!activeRoomPin) return toast("Selecione uma sala primeiro.");
  const pinInput = document.getElementById("adminRoomPopupPin");
  if (pinInput) pinInput.value = activeRoomPin;
  navigateAdminSubRoute("/painel-de-controle/mensagens");
}

function toggleAdminNotifyTargetInput() {
  const type = String(document.getElementById("adminNotifyTargetType")?.value || "all_teachers");
  document.getElementById("adminNotifySpecificWrap")?.classList.toggle("hidden", type !== "specific_email");
}

async function sendAdminBroadcastNotification() {
  if (!isAdminUser() && !isComunicacaoUser()) return toast("Acesso restrito.");
  const targetType = String(document.getElementById("adminNotifyTargetType")?.value || "all_users");
  if (isComunicacaoUser() && targetType === "specific_email") {
    return toast("Contas de Comunicação enviam apenas comunicados gerais (LGPD).");
  }
  const specificValue = String(document.getElementById("adminNotifySpecificValue")?.value || "").trim().toLowerCase();
  const text = String(document.getElementById("adminNotifyMessageText")?.value || "").trim();
  if (!text) return toast("Digite a mensagem.");
  if (targetType === "specific_email" && !specificValue) return toast("Informe o e-mail.");

  const res = await fetch(`${SUPABASE_URL}/rest/v1/system_notifications`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "return=minimal" },
    body: JSON.stringify({
      target_type: targetType,
      specific_value: targetType === "specific_email" ? specificValue : "",
      message: text,
      created_by: authSession?.user?.id || null
    })
  }).catch(() => null);

  if (!res || !res.ok) {
    return toast("Falha ao enviar notificação no servidor.");
  }

  document.getElementById("adminNotifyMessageText").value = "";
  recordAdminAuditAction(`Enviou notificação (${targetType})`, text, null, "SEND_NOTIFICATION");
  toast("📨 Notificação enviada.");
  await checkAndDisplayPendingNotifications();
}

async function checkAndDisplayPendingNotifications() {
  if (!authSession?.access_token || !authSession?.user?.id) return;
  try {
    const [notifRes, readsRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/system_notifications?select=id,target_type,specific_value,message,created_at&order=created_at.desc&limit=20`, {
        cache: "no-store",
        headers: getHeaders(false)
      }),
      fetch(`${SUPABASE_URL}/rest/v1/system_notification_reads?user_id=eq.${encodeURIComponent(authSession.user.id)}&select=notification_id`, {
        cache: "no-store",
        headers: getHeaders(false)
      })
    ]);

    if (!notifRes.ok) return;
    const notifications = await notifRes.json().catch(() => []);
    const reads = readsRes.ok ? await readsRes.json().catch(() => []) : [];
    const readIds = new Set((Array.isArray(reads) ? reads : []).map(r => r.notification_id));
    const myEmail = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
    const myRole = getEffectiveRole();

    const unreadMatch = (Array.isArray(notifications) ? notifications : []).find(n => {
      if (!n || readIds.has(n.id)) return false;
      if (n.target_type === "all_users") return true;
      if (n.target_type === "all_teachers") return myRole === "teacher" || canAccessControlPanel();
      if (n.target_type === "specific_email") return !!(myEmail && myEmail === String(n.specific_value || "").trim().toLowerCase());
      return false;
    });

    if (unreadMatch) {
      openBeautifulPopup("Aviso", unreadMatch.message, "📢 NOTIFICAÇÃO");
      await fetch(`${SUPABASE_URL}/rest/v1/system_notification_reads`, {
        method: "POST",
        headers: { ...getHeaders(true), "Prefer": "resolution=ignore-duplicates" },
        body: JSON.stringify({ notification_id: unreadMatch.id, user_id: authSession.user.id })
      }).catch(() => {});
    }
  } catch (e) {}
}

function computeOnlineBreakdown() {
  const inArena = isStudentInActiveArena();
  const activeRoomPlayers = activeRoomState?.players
    ? Object.values(activeRoomState.players).filter(p => p && !p.removedFromRoom).length
    : 0;
  const cachedRoomPlayers = cachedRoomsForAdmin.reduce((acc, r) => acc + Number(r.playersCount || 0), 0);
  const playingCount = Math.max(inArena ? Math.max(1, activeRoomPlayers) : activeRoomPlayers, cachedRoomPlayers);
  const lobbyCount = !inArena ? 1 : 0;
  const supportCount = canAccessControlPanel() ? 1 : 0;
  return {
    totalOnline: Math.max(1, playingCount + (inArena ? 0 : 1)),
    lobbyCount,
    playingCount,
    supportCount
  };
}

function updateOnlineCounterUi() {
  const canSeeOnline = canAccessControlPanel();
  document.getElementById("headerOnlineCounterBtn")?.classList.toggle("hidden", !canSeeOnline);
  const stats = computeOnlineBreakdown();
  const headerNum = document.getElementById("headerOnlineCount");
  if (headerNum) headerNum.textContent = String(stats.totalOnline);
  const ctrlNum = document.getElementById("ctrlKpiOnlineTotal");
  if (ctrlNum) ctrlNum.textContent = String(stats.totalOnline);
}

function openOnlineBreakdownModal() {
  if (!canAccessControlPanel()) return;
  const stats = computeOnlineBreakdown();
  document.getElementById("bdOnlineTotal").textContent = String(stats.totalOnline);
  document.getElementById("bdOnlineLobby").textContent = String(stats.lobbyCount);
  document.getElementById("bdOnlinePlaying").textContent = String(stats.playingCount);
  document.getElementById("bdOnlineSupport").textContent = String(stats.supportCount);
  document.getElementById("onlineBreakdownModal")?.classList.remove("hidden");
}

function closeOnlineBreakdownModal() { document.getElementById("onlineBreakdownModal")?.classList.add("hidden"); }

async function renderAdminHistoryView() {
  const box = document.getElementById("adminHistoryBox");
  if (!box) return;

  const lines = [];
  if (authSession?.access_token && canAccessControlPanel()) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/admin_audit_logs?select=actor_label,actor_email,action_type,target_pin,details,created_at&order=created_at.desc&limit=80`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
      if (res.ok) {
        const rows = await res.json().catch(() => []);
        if (Array.isArray(rows) && rows.length) {
          rows.forEach((row, idx) => {
            const dt = row.created_at ? new Date(row.created_at).toLocaleString("pt-BR") : "";
            const summary = row.details?.summary || row.action_type || "Ação";
            const detail = row.details?.detail ? ` — ${row.details.detail}` : "";
            const pinTxt = row.target_pin ? ` [${row.target_pin}]` : "";
            lines.push(`[${idx + 1}] ${dt} • ${row.actor_label || row.actor_email || "Staff"}${pinTxt} • ${summary}${detail}`);
          });
        }
      }
    } catch (e) {}
  }

  if (!lines.length && systemIssuesLog.length) {
    systemIssuesLog.forEach((item, idx) => {
      lines.push(`[${idx + 1}] ${item.time} • ${item.actor || getActionActorLabel()} • ${item.summary}${item.detail ? ` — ${item.detail}` : ""}`);
    });
  }

  box.textContent = lines.length ? lines.join("\n") : "Nenhum registro no histórico ainda.";
}

function runSmartRoleAndMenuAudit() {
  const problems = [];
  const role = getEffectiveRole();
  const isLogged = !!authSession;

  if (isLogged) {
    if (!document.getElementById("navLoginBtn")?.parentElement?.classList.contains("hidden")) {
      problems.push({
        severity: "FALHA / MENU-SESSÃO",
        area: "Menu Superior",
        title: "Botão ENTRAR visível para usuário já logado",
        explanation: "Quando conectado com e-mail e senha, ENTRAR e CADASTRE-SE devem ficar ocultos."
      });
    }
    if (!document.getElementById("navGroupCodigoEscolar")?.classList.contains("hidden")) {
      problems.push({
        severity: "FALHA / REGRA-ACESSO",
        area: "Código Escolar",
        title: "Acesso com código visível para conta logada",
        explanation: "Entrar com código é exclusivo para aluno sem conta em sala de aula."
      });
    }
    if (role === "user") {
      if (!document.getElementById("navGroupTeacher")?.classList.contains("hidden") || !document.getElementById("navGroupAdmin")?.classList.contains("hidden")) {
        problems.push({
          severity: "FALHA / PERMISSÃO",
          area: "Usuário Comum",
          title: "Usuário comum com acesso visível a Portal do Professor ou Painel de Controle",
          explanation: "Usuário comum sem privilégio não pode acessar áreas de professor, moderador ou admin."
        });
      } else {
        addWorkingCheck("Isolamento de Usuário Comum", "Sem acesso a Portal do Professor, Painel de Controle ou Código Escolar.");
      }
    }
    if (role === "teacher") {
      const hasLobbyLeak = !document.getElementById("navGroupSalasOnline")?.classList.contains("hidden") || !document.getElementById("navGroupSalasOffline")?.classList.contains("hidden");
      if (hasLobbyLeak) {
        problems.push({
          severity: "FALHA / PROFESSOR",
          area: "Isolamento do Professor",
          title: "Professor com acesso visível a Salas Online/Offline de jogo",
          explanation: "Professor deve acessar apenas o Portal do Professor para gerar e administrar salas."
        });
      } else {
        addWorkingCheck("Isolamento do Professor", "Professor restrito ao Portal do Professor para gerenciar suas salas.");
      }
    }
  } else {
    const guestCodeHidden = document.getElementById("navGroupCodigoEscolar")?.classList.contains("hidden");
    const offlineHidden = document.getElementById("navGroupSalasOffline")?.classList.contains("hidden");
    if (guestCodeHidden || offlineHidden) {
      problems.push({
        severity: "FALHA / MENU-DESLOGADO",
        area: "Navegação Deslogada",
        title: "Menus de Salas Offline ou Entrar com Código ocultos quando deslogado",
        explanation: "Quando deslogado, ENTRAR, CADASTRE-SE, Início, Salas Offline e Entrar com Código devem ficar acessíveis."
      });
    } else {
      addWorkingCheck("Menus Deslogados", "ENTRAR, CADASTRE-SE, Início, Salas Offline e Código de Acesso disponíveis.");
    }
  }

  return problems;
}

function runDesignAndLayoutAudit() {
  const problems = [];
  const docEl = document.documentElement;
  if (docEl && docEl.scrollWidth > window.innerWidth + 2) {
    problems.push({
      severity: "FALHA / DESIGN",
      area: "Responsividade / Overflow",
      title: `Rolagem horizontal detectada (${docEl.scrollWidth}px > ${window.innerWidth}px)`,
      explanation: "Algum elemento está estourando a largura da tela e pode cortar botões no celular ou PC."
    });
  } else {
    addWorkingCheck("Layout sem Overflow", `Largura ajustada (${window.innerWidth}px).`);
  }

  const header = document.querySelector("header");
  if (header && header.getBoundingClientRect().height > 92) {
    problems.push({
      severity: "AVISO / DESIGN",
      area: "Cabeçalho",
      title: `Cabeçalho alto (${Math.round(header.getBoundingClientRect().height)}px)`,
      explanation: "Pode ocupar espaço vertical excessivo em telas menores."
    });
  } else if (header) {
    addWorkingCheck("Cabeçalho Compacto", `Altura de ${Math.round(header.getBoundingClientRect().height)}px.`);
  }

  const visibleRoutes = Array.from(document.querySelectorAll(".route-view")).filter(el => !el.classList.contains("hidden"));
  if (visibleRoutes.length > 1) {
    problems.push({
      severity: "FALHA / DESIGN-ROTAS",
      area: "Sobreposição de Telas",
      title: `${visibleRoutes.length} rotas visíveis ao mesmo tempo`,
      explanation: "As telas devem abrir de forma exclusiva sem sobrepor umas às outras."
    });
  } else if (visibleRoutes.length === 1) {
    addWorkingCheck("Exclusividade de Tela", `Apenas uma rota ativa (${visibleRoutes[0].id}).`);
  }

  return problems;
}

function runHtmlJsBindingAudit() {
  const problems = [];
  const allElements = Array.from(document.querySelectorAll("*"));

  const seenIds = new Set();
  allElements.forEach(el => {
    if (!el.id) return;
    if (seenIds.has(el.id)) {
      problems.push({
        severity: "FALHA / HTML",
        area: "ID Duplicado",
        title: `ID duplicado no HTML: #${el.id}`,
        explanation: "Elementos com o mesmo ID podem causar leitura ou atualização no lugar errado."
      });
    } else {
      seenIds.add(el.id);
    }
  });

  const fnRegex = /([a-zA-Z0-9_$]+)\s*\(/g;
  const missingHandlers = new Set();

  allElements.forEach(el => {
    const onclickCode = el.getAttribute("onclick");
    if (!onclickCode) return;
    const stripped = onclickCode.replace(/'[^']*'|"[^"]*"/g, "");
    let match;
    fnRegex.lastIndex = 0;
    while ((match = fnRegex.exec(stripped)) !== null) {
      const charBefore = match.index > 0 ? stripped[match.index - 1] : "";
      if (charBefore === ".") continue;
      const fnName = match[1];
      if (["event", "this", "if", "return"].includes(fnName)) continue;
      if (typeof window[fnName] !== "function") {
        missingHandlers.add(fnName);
      }
    }
  });

  if (missingHandlers.size > 0) {
    problems.push({
      severity: "FALHA / HTML-JS",
      area: "Ações de Botões",
      title: `Funções chamadas no HTML não encontradas no JS: ${Array.from(missingHandlers).join(", ")}`,
      explanation: "Clicar nesses botões não executará a ação esperada."
    });
  } else {
    addWorkingCheck("Vínculo HTML ↔ JS", "Todas as funções ligadas a cliques na interface existem na execução.");
  }

  return problems;
}

function runGameplayEngineAudit() {
  const problems = [];

  if (!Array.isArray(STORIES) || STORIES.length === 0) {
    problems.push({ severity: "FALHA / JOGO", area: "Contos e Palavras", title: "Lista de contos vazia ou inválida", explanation: "Sem contos não há palavras para jogar." });
    return problems;
  }

  let totalWordsChecked = 0;
  let invalidClassWords = 0;
  STORIES.forEach((st, sIdx) => {
    if (!Array.isArray(st.words) || st.words.length === 0) {
      problems.push({ severity: "FALHA / JOGO", area: "Conto", title: `Conto #${sIdx + 1} sem lista de palavras`, explanation: "O conto não possui palavras configuradas." });
    } else {
      st.words.forEach(w => {
        totalWordsChecked++;
        if (!GRAMMAR_CLASSES.includes(w.cls)) invalidClassWords++;
      });
    }
  });

  if (invalidClassWords > 0) {
    problems.push({ severity: "FALHA / JOGO", area: "Classes Gramaticais", title: `${invalidClassWords} palavra(s) com classificação fora da lista`, explanation: "A resposta correta pode não bater com as opções do quiz." });
  } else {
    addWorkingCheck("Base de Palavras e Quiz", `${STORIES.length} contos e ${totalWordsChecked} palavras validados.`);
  }

  try {
    const sample = buildWordSearchMatrix("audit_check_seed", STORIES[0].words);
    const validGrid = Array.isArray(sample?.grid) && sample.grid.length === GRID_SIZE && sample.grid.every(row => Array.isArray(row) && row.length === GRID_SIZE);
    const allPlaced = Array.isArray(sample?.placements) && sample.placements.length === STORIES[0].words.length;
    if (!validGrid) {
      problems.push({ severity: "FALHA / JOGO", area: "Grade 14×14", title: "Gerador da grade não produziu 14×14 células", explanation: "A grade do jogo fica incompleta." });
    } else if (!allPlaced) {
      problems.push({ severity: "AVISO / JOGO", area: "Posicionamento", title: `Apenas ${sample.placements.length}/${STORIES[0].words.length} palavras posicionadas na grade teste`, explanation: "Alguma palavra pode não ter encontrado espaço na grade 14×14." });
    } else {
      addWorkingCheck("Gerador de Grade 14×14", "Matriz 14×14 e todas as 16 coordenadas de palavras posicionadas.");
    }
  } catch (err) {
    problems.push({ severity: "FALHA / JOGO", area: "Gerador de Grade", title: err?.message || "Erro ao gerar grade", explanation: "Falha ao montar o tabuleiro." });
  }

  const prevState = activeRoomState;
  try {
    if (!activeRoomState) activeRoomState = { storyIdx: 0, claimedWords: {}, mathCycleStartMs: Date.now() };
    const mathTask = generateMathProblem();
    if (!mathTask || !mathTask.question || !Array.isArray(mathTask.options) || mathTask.options.length < 4 || !mathTask.options.includes(mathTask.correct)) {
      problems.push({ severity: "FALHA / JOGO", area: "Desafios Matemáticos", title: "Gerador de questões matemáticas inválido", explanation: "A pergunta ou opções da conta não foram geradas corretamente." });
    } else {
      addWorkingCheck("Desafio Matemático e Cronômetro", "Ciclo compartilhado e geração de perguntas validados.");
    }
  } catch (err) {
    problems.push({ severity: "FALHA / JOGO", area: "Desafio Matemático", title: err?.message || "Erro na questão matemática", explanation: "Falha ao gerar cálculo." });
  } finally {
    activeRoomState = prevState;
  }

  return problems;
}

function testFocusModeRuntimeCheck() {
  const problems = [];
  const btnFocus = document.getElementById("btnEnterFocusMode");
  const overlay = document.getElementById("matchFocusModeOverlay");
  const fGrid = document.getElementById("focusWsGrid");
  const fChips = document.getElementById("focusWordChips");
  const fClock = document.getElementById("focusMathClock");

  if (!btnFocus || !overlay || !fGrid || !fChips || !fClock) {
    problems.push({ severity: "FALHA", area: "Modo Foco", title: "Elementos do Modo Foco não encontrados", explanation: "Verifique os componentes do Modo Foco na tela." });
    return problems;
  }

  addWorkingCheck("Modo Foco (Estrutura)", "Botão, grade e cronômetro presentes na tela.");

  if (activeRoomState && Array.isArray(activeRoomState.grid) && activeRoomState.grid.length === GRID_SIZE && !overlay.classList.contains("hidden")) {
    if (fGrid.children.length !== GRID_SIZE * GRID_SIZE) {
      problems.push({ severity: "FALHA", area: "Grade", title: `Grade exibiu ${fGrid.children.length} células em vez de ${GRID_SIZE * GRID_SIZE}`, explanation: "Quantidade diferente do esperado." });
    } else {
      addWorkingCheck("Grade 14×14 do Modo Foco", `${fGrid.children.length} células renderizadas.`);
    }
  }
  return problems;
}

async function runFocusedBotSuite(suiteKey = "full") {
  auditFindings.length = 0;
  workingChecksList.length = 0;

  if (suiteKey === "routes_menus") {
    const requiredIds = ["btnMobileMenuToggle", "mainNavPills", "navLoginBtn", "navSignupBtn", "navHomeBtn", "navSalasOnlineBtn", "navSalasOfflineBtn", "navCodigoEscolarBtn", "navCreateClassBtn", "navControlPanelBtn", "navLogoutBtn"];
    const missing = requiredIds.filter(id => !document.getElementById(id));
    if (missing.length) {
      addUniqueFinding(auditFindings, { severity: "FALHA", area: "Menus", title: `Itens ausentes: ${missing.join(", ")}`, explanation: "Botões não encontrados no DOM." });
    } else {
      addWorkingCheck("Menus e Navegação", "Todos os botões principais, menu mobile e botão Sair estão presentes.");
    }
    const pageIds = ["routeEntrar", "routeCadastro", "routeHome", "routeSalasOnline24h", "routeSalasOffline", "routeSalasEscolares", "routePortalProfessor", "routeControlPanel"];
    const missingPages = pageIds.filter(id => !document.getElementById(id));
    if (missingPages.length) {
      addUniqueFinding(auditFindings, { severity: "FALHA", area: "Rotas", title: `Páginas ausentes: ${missingPages.join(", ")}`, explanation: "Uma ou mais rotas não possuem seção exclusiva." });
    } else {
      addWorkingCheck("Páginas Exclusivas PT-BR", "Todas as 8 rotas principais existem na interface.");
    }
    runSmartRoleAndMenuAudit().forEach(p => addUniqueFinding(auditFindings, p));
    runHtmlJsBindingAudit().forEach(p => addUniqueFinding(auditFindings, p));
    runDesignAndLayoutAudit().forEach(p => addUniqueFinding(auditFindings, p));
    renderDiagnosticsBox(); toast("🧭 Auditoria de menus, regras e layout concluída."); return;
  }

  if (suiteKey === "rooms_realtime") {
    await runFullSiteAuditBot();
    runGameplayEngineAudit().forEach(p => addUniqueFinding(auditFindings, p));
    renderDiagnosticsBox(); toast("📡 Auditoria de salas, destaque de palavras e tempo real concluída."); return;
  }

  if (suiteKey === "roles_security") {
    const hasSavedAuth = !!localStorage.getItem(AUTH_STORAGE_KEY);
    if (hasSavedAuth && !authSession) {
      addUniqueFinding(auditFindings, { severity: "FALHA / SESSÃO", area: "Reload / F5", title: "Sessão salva encontrada no armazenamento, mas não carregada em memória", explanation: "Ao atualizar a página (F5), a sessão deve ser mantida." });
    } else if (authSession) {
      addWorkingCheck("Persistência de Sessão no F5", `Sessão mantida para ${authSession.user?.email || "conta ativa"}.`);
    } else {
      addWorkingCheck("Sessão Deslogada", "Modo sem conta/estudante ativo.");
    }
    runSmartRoleAndMenuAudit().forEach(p => addUniqueFinding(auditFindings, p));
    runHtmlJsBindingAudit().forEach(p => addUniqueFinding(auditFindings, p));
    renderDiagnosticsBox(); toast("🛡️ Auditoria de permissões e reload concluída."); return;
  }

  await runSystemHealthCheck(true);
}

async function runFullSiteAuditBot() {
  const findings = [];
  workingChecksList.length = 0;
  closedRoomsReportList.length = 0;

  if (navigator.onLine) {
    addWorkingCheck("Rede do Dispositivo", "Navegador conectado à internet.");
  } else {
    addUniqueFinding(findings, { severity: "FALHA", area: "Rede", title: "Dispositivo sem conexão com a internet", explanation: "Verifique o Wi-Fi ou dados móveis." });
  }

  const requiredDomIds = [
    "routeEntrar", "routeCadastro", "routeHome", "routeSalasOnline24h", "routeSalasOffline",
    "routeSalasEscolares", "routePortalProfessor", "routeControlPanel", "activeArenaSection",
    "arenaWsGrid", "grammarQuizModal", "twoMinMathModal", "beautifulPopupModal",
    "onlineBreakdownModal", "matchFocusModeOverlay", "btnEnterFocusMode",
    "recompositionChoiceModal", "eliminatedPlayerModal", "toastStackContainer",
    "forgotPasswordModal", "btnForgotPasswordOpen", "orientationReviewModal",
    "permanentSpectatorBanner", "podiumClassificationModal"
  ];
  const missingDom = requiredDomIds.filter(id => !document.getElementById(id));
  if (missingDom.length) {
    addUniqueFinding(findings, { severity: "FALHA", area: "Interface", title: `Componentes ausentes: ${missingDom.join(", ")}`, explanation: "Elementos não localizados." });
  } else {
    addWorkingCheck("Interface e Modais", "Todos os componentes principais, orientação, pódio e notificações estão carregados.");
  }

  runSmartRoleAndMenuAudit().forEach(f => addUniqueFinding(findings, f));
  runDesignAndLayoutAudit().forEach(f => addUniqueFinding(findings, f));
  runHtmlJsBindingAudit().forEach(f => addUniqueFinding(findings, f));
  runGameplayEngineAudit().forEach(f => addUniqueFinding(findings, f));
  testFocusModeRuntimeCheck().forEach(f => addUniqueFinding(findings, f));

  if (window.supabase?.createClient) {
    addWorkingCheck("SDK Tempo Real", "Biblioteca Supabase Realtime carregada no navegador.");
  } else {
    addUniqueFinding(findings, { severity: "FALHA", area: "Tempo Real", title: "SDK de tempo real não carregado", explanation: "Atualizações ao vivo podem falhar." });
  }

  const t0 = performance.now();
  try {
    const cfgRes = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global&select=bot_test_enabled`, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    if (!cfgRes.ok) {
      const errTxt = await cfgRes.text().catch(() => "");
      addUniqueFinding(findings, { severity: "FALHA", area: "Banco / Config", title: `Falha ${cfgRes.status} em platform_config`, explanation: errTxt || "Não foi possível ler platform_config." });
    } else {
      addWorkingCheck("Conexão com Banco", `Resposta em ${lastMeasuredLatencyMs} ms.`);
    }
  } catch (err) {
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    addUniqueFinding(findings, { severity: "FALHA", area: "Rede", title: `Falha de conexão: ${err?.message || "sem rede"}`, explanation: "Sem comunicação com o servidor de dados." });
    return findings;
  }

  try {
    if (authSession?.access_token) {
      await ensureFreshAuthSession(false).catch(() => null);
    }
    let roomsRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,closed,deleted_at,admin_locked,admin_deleted&limit=25`, { cache: "no-store", headers: getHeaders(false) });
    if (roomsRes.status === 401 && authSession?.refresh_token) {
      await ensureFreshAuthSession(true).catch(() => null);
      roomsRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,closed,deleted_at,admin_locked,admin_deleted&limit=25`, { cache: "no-store", headers: getHeaders(false) });
    }
    if (!roomsRes.ok) {
      const errTxt = await roomsRes.text().catch(() => "");
      addUniqueFinding(findings, { severity: "FALHA", area: "Tabela Salas", title: `Erro ${roomsRes.status} ao consultar salas`, explanation: errTxt || "Falha ao ler salas." });
    } else {
      addWorkingCheck("Tabela de Salas", "Leitura de salas funcionando.");
      const rRows = await roomsRes.json().catch(() => []);
      if (Array.isArray(cachedRoomsForAdmin) && cachedRoomsForAdmin.length) {
        cachedRoomsForAdmin.forEach(r => {
          if (r.closed || r.locked) {
            closedRoomsReportList.push(`Sala ${r.pin} (${r.rawLabel || r.label || "Sem nome"})`);
          }
        });
      } else if (Array.isArray(rRows)) {
        rRows.forEach(r => {
          if (!r.deleted_at && !r.admin_deleted && (r.closed || r.admin_locked)) {
            closedRoomsReportList.push(`Sala ${r.pin}`);
          }
        });
      }
    }
  } catch (e) {
    addUniqueFinding(findings, { severity: "FALHA", area: "Tabela Salas", title: e?.message || "Erro ao consultar salas", explanation: "Falha de leitura nas salas." });
  }

  const sessionErrors = systemIssuesLog.filter(item => item.severity === "error");
  if (sessionErrors.length) {
    sessionErrors.slice(0, 12).forEach(errItem => {
      addUniqueFinding(findings, {
        severity: "ERRO CAPTURADO",
        area: errItem.category || "Sessão",
        title: errItem.summary,
        explanation: errItem.detail || `Registrado às ${errItem.time}.`
      });
    });
  } else {
    addWorkingCheck("Logs da Sessão", "Nenhum erro de script ou requisição capturado nesta sessão.");
  }

  syncClosedRoomsAlertLight();
  return findings;
}

function buildDiagnosticsText() {
  const isStaff = canAccessControlPanel();
  const combined = isStaff ? [...auditFindings] : [];
  const lines = [
    "=== DIAGNÓSTICO INTELIGENTE DO SISTEMA — CSI TORNEIO ===",
    `Data/Hora: ${new Date().toLocaleString("pt-BR")}`,
    `Área atual: ${window.location.pathname || "/"}`,
    `Status atual: ${lastHealthLevel.toUpperCase()} (${lastHealthSummary})`,
    `Tempo de resposta: ${lastMeasuredLatencyMs ? `${lastMeasuredLatencyMs} ms` : "não medido"}`,
    `Salas fechadas: ${closedRoomsReportList.length}`,
    `Conta: ${authSession?.user?.email || "Sem conta"} • Perfil: ${getActionActorLabel()}`,
    ""
  ];

  lines.push(`--- ❌ O QUE NÃO ESTÁ FUNCIONANDO / FALHAS (${combined.length}) ---`);
  if (!combined.length) {
    lines.push("Nenhuma falha encontrada nos testes ativos nem nos logs desta sessão.");
  } else {
    combined.forEach((f, idx) => {
      lines.push(`${idx + 1}. [${f.severity}] (${f.area}) ${f.title}`);
      lines.push(`   Detalhe / Causa: ${f.explanation}`);
    });
  }

  lines.push("", `--- ✅ O QUE ESTÁ FUNCIONANDO (${workingChecksList.length}) ---`);
  if (!workingChecksList.length) {
    lines.push("Execute 'Testar tudo' para gerar a lista completa de itens verificados.");
  } else {
    workingChecksList.forEach((w, idx) => {
      lines.push(`${idx + 1}. [OK] (${w.area}) ${w.detail || "Funcionando normalmente."}`);
    });
  }

  if (isStaff) {
    lines.push("", `--- 🕒 HISTÓRICO COMPLETO DA SESSÃO (${systemIssuesLog.length}) ---`);
    if (!systemIssuesLog.length) {
      lines.push("Nenhum registro na sessão.");
    } else {
      systemIssuesLog.forEach((iss, i) => {
        lines.push(`[${i + 1}] ${iss.time} | ${iss.actor || getActionActorLabel()} | ${iss.summary}`);
        if (iss.detail) lines.push(`    ${iss.detail}`);
      });
    }
  }

  return lines.join("\n");
}

function renderDiagnosticsBox() {
  const box = document.getElementById("adminDiagnosticsBox");
  if (box) box.textContent = buildDiagnosticsText();
}

async function runSystemHealthCheck(showFeedbackToast = false) {
  if (healthCheckInFlight) return;
  healthCheckInFlight = true;
  try {
    auditFindings.length = 0;
    if (navigator.onLine === false) {
      updateSystemHealthIndicator("error", "📡 Modo offline ativo.");
      renderDiagnosticsBox();
      if (showFeedbackToast) toast("📡 Sem internet — Modo Offline pronto para jogar com bots.");
      return;
    }
    const botFindings = await runFullSiteAuditBot();
    botFindings.forEach(item => addUniqueFinding(auditFindings, item));

    const hasError = auditFindings.some(f => f.severity.includes("FALHA") || f.severity.includes("ERRO"));
    const hasWarn = auditFindings.some(f => f.severity.includes("AVISO"));

    if (!navigator.onLine || lastMeasuredLatencyMs >= VERY_SLOW_LATENCY_THRESHOLD_MS) {
      updateSystemHealthIndicator("error", !navigator.onLine ? "Sem conexão com a internet." : `Conexão lenta (${lastMeasuredLatencyMs} ms).`);
      if (showFeedbackToast) toast("🔴 Sem rede ou conexão muito lenta.");
    } else if (hasError && canAccessControlPanel()) {
      updateSystemHealthIndicator("error", `${auditFindings.length} falha(s) encontrada(s) — veja o diagnóstico.`);
      if (showFeedbackToast) toast("🔴 Falha encontrada — relatório atualizado.");
    } else if (hasWarn || lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS) {
      updateSystemHealthIndicator("slow", lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? `Conexão lenta (${lastMeasuredLatencyMs} ms).` : "Aviso detectado.");
      if (showFeedbackToast) toast("🟡 Aviso ou conexão lenta detectada.");
    } else {
      updateSystemHealthIndicator("online", `Online (${lastMeasuredLatencyMs || 120} ms).`);
      if (showFeedbackToast) toast(`🟢 Tudo verificado (${lastMeasuredLatencyMs || 120} ms).`);
    }
  } finally {
    healthCheckInFlight = false;
  }
}

async function copyDiagnosticsReport() {
  const txt = buildDiagnosticsText();
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(txt); return toast("📋 Relatório copiado."); }
  } catch (e) {}
  const ta = document.createElement("textarea");
  ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
  toast("📋 Relatório copiado.");
}

function clearDiagnosticsHistory() {
  systemIssuesLog.length = 0; auditFindings.length = 0; workingChecksList.length = 0;
  renderDiagnosticsBox(); renderAdminHistoryView(); toast("Histórico limpo.");
}

window.addEventListener("error", (event) => recordSystemIssue("Erro", event?.message || "Erro inesperado", `${event?.filename || ""}:${event?.lineno || ""}`, "error"));
window.addEventListener("unhandledrejection", (event) => recordSystemIssue("Erro", event?.reason?.message || String(event?.reason || "Falha de operação"), "", "error"));
window.addEventListener("online", () => {
  ensureFreshAuthSession(false).catch(() => {}).finally(() => runSystemHealthCheck(false));
});
window.addEventListener("offline", () => { isDeviceActuallyOffline = true; updateSystemHealthIndicator("error", "Sem conexão com a internet."); });
window.addEventListener("online", () => { isDeviceActuallyOffline = false; loadPlatformState().catch(() => {}); });

let liveNetworkWatchdogTimer = null;
let lastWatchdogPingAtMs = 0;
function startLiveNetworkWatchdog() {
  if (liveNetworkWatchdogTimer) return;
  liveNetworkWatchdogTimer = setInterval(async () => {
    if (document.visibilityState !== "visible") return;
    if (navigator.onLine === false) {
      if (!isDeviceActuallyOffline) {
        isDeviceActuallyOffline = true;
        updateSystemHealthIndicator("error", "Sem conexão com a internet.");
      }
      return;
    }
    const minIntervalMs = isDeviceActuallyOffline ? 20000 : 60000;
    if ((Date.now() - lastWatchdogPingAtMs) < minIntervalMs) return;
    lastWatchdogPingAtMs = Date.now();
    try {
      const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
      const tid = ac ? setTimeout(() => { try { ac.abort(); } catch (e) {} }, 3500) : null;
      const t0 = performance.now();
      const res = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global&select=id`, {
        method: "HEAD",
        cache: "no-store",
        headers: { "apikey": SUPABASE_KEY },
        signal: ac ? ac.signal : undefined
      });
      if (tid) clearTimeout(tid);
      lastMeasuredLatencyMs = Math.round(performance.now() - t0);
      if (res.ok) {
        const wasOffline = isDeviceActuallyOffline;
        isDeviceActuallyOffline = false;
        updateSystemHealthIndicator(lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? "slow" : "online");
        if (wasOffline) flushPendingOfflineProgressSync().catch(() => {});
      } else {
        isDeviceActuallyOffline = true;
        updateSystemHealthIndicator("error", "Sem conexão com a internet.");
      }
    } catch (e) {
      isDeviceActuallyOffline = true;
      updateSystemHealthIndicator("error", "Sem conexão com a internet.");
    }
  }, 20000);
}
startLiveNetworkWatchdog();

function syncPseudoFullscreenExitButton() {
  const existing = document.getElementById("floatingExitPseudoFullscreenBtn");
  if (pseudoFullscreenActive) {
    if (!existing) {
      const btn = document.createElement("button");
      btn.id = "floatingExitPseudoFullscreenBtn";
      btn.type = "button";
      btn.className = "btn-ghost btn-xs";
      btn.textContent = "🗗 Sair tela cheia";
      btn.style.cssText = "position:fixed; top:10px; right:12px; z-index:240; backdrop-filter:blur(6px);";
      btn.onclick = () => toggleFullscreenMode();
      document.body.appendChild(btn);
    }
  } else if (existing) {
    existing.remove();
  }
}

function syncFullscreenButtonLabel() {
  const btn = document.getElementById("btnFullscreenToggle");
  if (!btn) return;
  const nativeActive = !!(document.fullscreenElement || document.webkitFullscreenElement);
  btn.textContent = (nativeActive || pseudoFullscreenActive) ? "🗗 SAIR" : "⛶ TELA CHEIA";
  syncPseudoFullscreenExitButton();
}

async function toggleFullscreenMode() {
  const nativeActive = !!(document.fullscreenElement || document.webkitFullscreenElement);
  if (nativeActive || pseudoFullscreenActive) {
    try {
      if (document.exitFullscreen) await document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) await document.webkitExitFullscreen().catch(() => {});
    } catch (e) {}
    pseudoFullscreenActive = false;
    document.body.classList.remove("pseudo-fullscreen-active");
    syncFullscreenButtonLabel(); return;
  }
  const root = document.documentElement;
  try {
    if (root.requestFullscreen) { await root.requestFullscreen(); syncFullscreenButtonLabel(); return; }
    if (root.webkitRequestFullscreen) { await root.webkitRequestFullscreen(); syncFullscreenButtonLabel(); return; }
  } catch (e) {}
  pseudoFullscreenActive = true;
  document.body.classList.add("pseudo-fullscreen-active");
  syncFullscreenButtonLabel();
}

document.addEventListener("fullscreenchange", syncFullscreenButtonLabel);
document.addEventListener("webkitfullscreenchange", syncFullscreenButtonLabel);

function syncFocusModeUi(rebuildGrid = false) {
  const overlay = document.getElementById("matchFocusModeOverlay");
  if (!overlay || overlay.classList.contains("hidden") || !activeRoomState) return;
  if (!Array.isArray(activeRoomState.grid) || activeRoomState.grid.length !== GRID_SIZE) return;

  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
  const stageInfo = getTournamentStageDisplayInfo(activeRoomState);
  document.getElementById("focusStorySub").textContent = `${story.title} • ${stageInfo.phaseLabel}`;
  const claimed = activeRoomState.claimedWords || {};
  document.getElementById("focusWordChips").innerHTML = story.words.map(item => {
    const info = claimed[item.word];
    if (info) return `<div class="chip claimed" style="background:${CLASS_COLORS[item.cls] || "#10b981"};">✅ ${escapeHtml(item.display)} (${escapeHtml(info.by)})</div>`;
    return `<div class="chip">🔍 ${escapeHtml(item.display)}</div>`;
  }).join("");

  const focusGrid = document.getElementById("focusWsGrid");
  if (!focusGrid) return;
  const focusGridSig = Array.isArray(activeRoomState.grid) ? activeRoomState.grid.map(row => row.join("")).join("|") : "";
  if (rebuildGrid || focusGrid.children.length !== GRID_SIZE * GRID_SIZE || focusGrid.dataset.gridSig !== focusGridSig) {
    focusGrid.dataset.gridSig = focusGridSig;
    focusGrid.innerHTML = "";
    for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) {
      const cell = document.createElement("div");
      cell.className = "cell"; cell.dataset.r = r; cell.dataset.c = c; cell.textContent = activeRoomState.grid[r][c];
      focusGrid.appendChild(cell);
    }
  }

  const wordClsMap = {};
  story.words.forEach(w => { wordClsMap[w.word] = w.cls; });
  Object.keys(claimed).forEach(wKey => ensureWordPlacementExists(wKey));
  const foundCoords = {};
  (activeRoomState.wordPlacements || []).forEach(pl => {
    const wUpper = String(pl.word || "").toUpperCase();
    if (claimed[wUpper] && Array.isArray(pl.coords) && pl.coords.length === wUpper.length) {
      const spelled = pl.coords.map(coord => {
        const [rr, cc] = String(coord).split(",").map(Number);
        return String(activeRoomState.grid?.[rr]?.[cc] || "").toUpperCase();
      }).join("");
      const spelledRev = spelled.split("").reverse().join("");
      if (spelled === wUpper || spelledRev === wUpper) {
        const col = CLASS_COLORS[wordClsMap[wUpper]] || "#10b981";
        pl.coords.forEach(coord => { foundCoords[coord] = col; });
      }
    }
  });

  for (let i = 0; i < focusGrid.children.length; i++) {
    const cell = focusGrid.children[i];
    const key = `${cell.dataset.r},${cell.dataset.c}`;
    if (foundCoords[key]) {
      cell.classList.add("found");
      cell.style.background = foundCoords[key];
      cell.style.backgroundColor = foundCoords[key];
      cell.style.color = "#020817";
    } else {
      cell.classList.remove("found");
      cell.style.background = "";
      cell.style.backgroundColor = "";
      cell.style.color = "";
    }
  }
}

function openMatchFocusMode() {
  if (focusVisualConfig?.disabled) {
    const msg = String(focusVisualConfig.disabledMessage || "O Modo Foco está temporariamente desativado pela equipe.").trim();
    if (typeof openBeautifulPopupModal === "function") {
      openBeautifulPopupModal("🎯 Modo Foco Desativado", msg);
    } else {
      toast(msg);
    }
    return;
  }
  if (!activeRoomState || !Array.isArray(activeRoomState.grid) || activeRoomState.grid.length !== GRID_SIZE) {
    return toast("Entre em uma partida para usar o Modo Foco.");
  }
  const overlay = document.getElementById("matchFocusModeOverlay");
  overlay?.classList.remove("hidden");
  syncFocusModeUi(true);
}

function closeMatchFocusMode() { document.getElementById("matchFocusModeOverlay")?.classList.add("hidden"); }

let mathSessionState = { active: false, mode: null, remainingCount: 0, totalCount: 0, attemptsLeft: MAX_MATH_ATTEMPTS_PER_QUESTION, task: null, subtitle: "", lastStageObserved: null };
let pendingMathAfterQuiz = null;
let activeQuizItem = null;
let quizWrongSet = new Set();
let quizTries = 0;
let isPointerDragging = false;
let activeDragGridId = "arenaWsGrid";
let dragStartCoord = null;
let selectedCoords = [];

function toast(msg) {
  let stack = document.getElementById("toastStackContainer");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "toastStackContainer"; stack.className = "toast-stack-container"; stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }
  while (stack.children.length >= 3) stack.firstElementChild.remove();
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

function savePendingMathSession() {
  if (isOfflineBotMode || !authSession) return;
  try {
    if (!activeRoomPin || !activePlayerNick || !mathSessionState.active || !mathSessionState.task) { localStorage.removeItem(PENDING_MATH_STORAGE_KEY); return; }
    localStorage.setItem(PENDING_MATH_STORAGE_KEY, JSON.stringify({
      pin: activeRoomPin, playerKey: makePlayerKey(activePlayerNick, activePlayerClass), stage: Number(activeRoomState?.stage || 1),
      mode: mathSessionState.mode, remainingCount: Number(mathSessionState.remainingCount || 1), totalCount: Number(mathSessionState.totalCount || 1),
      attemptsLeft: Number(mathSessionState.attemptsLeft ?? MAX_MATH_ATTEMPTS_PER_QUESTION), task: mathSessionState.task, subtitle: mathSessionState.subtitle || ""
    }));
  } catch (e) {}
}

function clearPendingMathSession() { try { localStorage.removeItem(PENDING_MATH_STORAGE_KEY); } catch (e) {} }

function restorePendingMathSessionIfAny() {
  if (isOfflineBotMode || !authSession || !activeRoomPin || !activePlayerNick) return false;
  if (activeRoomState && activeRoomState.started === false) return false;
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom) { clearPendingMathSession(); return false; }
  try {
    const raw = localStorage.getItem(PENDING_MATH_STORAGE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    const myKey = makePlayerKey(activePlayerNick, activePlayerClass);
    if (!saved || saved.pin !== activeRoomPin || (saved.playerKey && saved.playerKey !== myKey)) return false;
    if (!saved.task || !saved.task.question || !saved.task.correct) return false;
    mathSessionState = {
      active: true, mode: saved.mode || "timer", remainingCount: Math.max(1, Number(saved.remainingCount || 1)),
      totalCount: Math.max(1, Number(saved.totalCount || 1)), attemptsLeft: Math.max(1, Number(saved.attemptsLeft ?? MAX_MATH_ATTEMPTS_PER_QUESTION)),
      task: saved.task, subtitle: saved.subtitle || "", lastStageObserved: Number(activeRoomState?.stage || 1)
    };
    renderMathSessionModal(); return true;
  } catch (e) { return false; }
}

function slugifyRoomPath(pin, label = "") {
  const cleanPin = String(pin || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const cleanLabel = String(label || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (cleanLabel && cleanLabel.startsWith(cleanPin)) return `/salas/online-24h/${cleanLabel}`;
  return cleanLabel ? `/salas/online-24h/${cleanPin}-${cleanLabel}` : `/salas/online-24h/${cleanPin}`;
}

function extractRoomSlugInfo(pathname) {
  const info = extractSalasRouteInfo(pathname);
  return (info && (info.kind === "room_arena_escolar" || info.kind === "room_arena_24h") && info.pin)
    ? { slug: info.route, pin: info.pin, kind: info.kind }
    : null;
}

function generateSixDigitRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: ROOM_PIN_LENGTH }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

async function generateUniqueSixDigitRoomPin() {
  for (let attempt = 0; attempt < 15; attempt++) {
    const candidate = generateSixDigitRoomCode();
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(candidate)}&select=pin&limit=1`, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
      if (res.ok) { const rows = await res.json().catch(() => []); if (!Array.isArray(rows) || rows.length === 0) return candidate; }
      else return candidate;
    } catch (e) { return candidate; }
  }
  return generateSixDigitRoomCode();
}

function toggleMobileNavDrawer(forceClose = false) {
  const nav = document.getElementById("mainNavPills"), backdrop = document.getElementById("mobileNavBackdrop");
  const toggleBtn = document.getElementById("btnMobileMenuToggle");
  if (!nav) return;
  let open = false;
  if (forceClose) {
    nav.classList.remove("mobile-open");
    backdrop?.classList.remove("open");
  } else {
    open = nav.classList.toggle("mobile-open");
    backdrop?.classList.toggle("open", open);
  }
  if (!open && typeof closeAllNavDropdowns === "function") closeAllNavDropdowns();
  document.body.classList.toggle("nav-drawer-open", open);
  toggleBtn?.setAttribute("aria-expanded", open ? "true" : "false");
  if (toggleBtn) toggleBtn.textContent = open ? "✕" : "☰";
}

function saveActiveMatchContext(extra = {}) {
  if (isOfflineBotMode || !authSession) { localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY); return; }
  try {
    if (!activeRoomPin || !activePlayerNick) { localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY); return; }
    const existing = JSON.parse(localStorage.getItem(ACTIVE_MATCH_STORAGE_KEY) || "{}");
    localStorage.setItem(ACTIVE_MATCH_STORAGE_KEY, JSON.stringify({ ...existing, pin: activeRoomPin, nick: activePlayerNick, cls: activePlayerClass || "Geral", ...extra }));
  } catch (e) {}
}

function clearSavedMatchContext() { try { localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY); } catch (e) {} clearPendingMathSession(); }

function buildStarburstBadgeSvg(fillColor = "#ff0073", checkColor = "#ffffff") {
  const safeFill = /^#[0-9a-fA-F]{6}$/.test(String(fillColor || "").trim()) ? String(fillColor).trim() : "#ff0073";
  const safeCheck = /^#[0-9a-fA-F]{6}$/.test(String(checkColor || "").trim()) ? String(checkColor).trim() : "#ffffff";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3750 3750"><path fill="${safeFill}" d="M 2376.785156 0 L 2683.304688 473.929688 L 3247.054688 502.144531 L 3275.535156 1065.804688 L 3749.730469 1372.054688 L 3492.5 1874.554688 L 3750 2376.785156 L 3276.070312 2683.304688 L 3247.855469 3247.054688 L 2684.195312 3275.535156 L 2377.945312 3749.734375 L 1875.445312 3492.5 L 1373.214844 3750 L 1066.695312 3276.070312 L 502.945312 3247.855469 L 474.464844 2684.195312 L 0.269531 2377.945312 L 257.5 1875.445312 L 0 1373.214844 L 473.929688 1066.695312 L 502.144531 502.945312 L 1065.804688 474.464844 L 1372.054688 0.269531 L 1874.554688 257.5 Z"/><path fill="${safeCheck}" d="M 1642.5 2522.769531 L 1062.410156 1942.855469 L 1251.875 1753.480469 L 1645.355469 2146.964844 L 2499.644531 1318.929688 L 2686.070312 1511.25 Z"/></svg>`;
}

const VERIFIED_BADGE_SVG = `<svg class="csi-verified-badge" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3750 3750" width="16" height="16" preserveAspectRatio="xMidYMid meet" aria-label="Conta Verificada" style="display:inline-block; vertical-align:-3px; margin-left:5px; flex-shrink:0;"><path fill="#ff0073" d="M 2376.785156 0 L 2683.304688 473.929688 L 3247.054688 502.144531 L 3275.535156 1065.804688 L 3749.730469 1372.054688 L 3492.5 1874.554688 L 3750 2376.785156 L 3276.070312 2683.304688 L 3247.855469 3247.054688 L 2684.195312 3275.535156 L 2377.945312 3749.734375 L 1875.445312 3492.5 L 1373.214844 3750 L 1066.695312 3276.070312 L 502.945312 3247.855469 L 474.464844 2684.195312 L 0.269531 2377.945312 L 257.5 1875.445312 L 0 1373.214844 L 473.929688 1066.695312 L 502.144531 502.945312 L 1065.804688 474.464844 L 1372.054688 0.269531 L 1874.554688 257.5 Z"/><path fill="#ffffff" d="M 1642.5 2522.769531 L 1062.410156 1942.855469 L 1251.875 1753.480469 L 1645.355469 2146.964844 L 2499.644531 1318.929688 L 2686.070312 1511.25 Z"/></svg>`;

const ALLOWED_BADGE_SVG_TAGS = new Set([
  "svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon",
  "defs", "lineargradient", "radialgradient", "stop", "clippath", "mask"
]);

function isSafeBadgeImageSource(rawInput) {
  const s = String(rawInput || "").trim();
  if (!s || s.length > 262144) return "";
  if (/^data:image\/(png|webp|jpeg|jpg);base64,/i.test(s)) {
    const compact = s.replace(/\s+/g, "");
    if (/^data:image\/(png|webp|jpeg|jpg);base64,[A-Za-z0-9+/=]+$/i.test(compact)) {
      return compact;
    }
    return "";
  }
  if (/^(https:\/\/[a-zA-Z0-9._/-]+\.(png|webp|jpg|jpeg)(\?[a-zA-Z0-9=&_.-]+)?|\/(icons|logos)\/[a-zA-Z0-9._/-]+\.(png|webp|svg)(\?[a-zA-Z0-9=&_.-]+)?)$/i.test(s)) {
    return s;
  }
  return "";
}

function sanitizeVerificationBadgeSvg(rawSvg, options = {}) {
  const sizePx = Math.max(12, Math.min(64, Number(options.sizePx || 16) || 16));
  const tooltipText = String(options.tooltipText || "").trim();
  const forStorage = !!options.forStorage;
  let cleaned = String(rawSvg || "").trim();
  if (!cleaned) return "";

  const safeImgSrc = isSafeBadgeImageSource(cleaned);
  if (safeImgSrc) {
    if (forStorage) return safeImgSrc;
    const altTxt = tooltipText || "Conta Verificada";
    return `<img src="${escapeHtml(safeImgSrc)}" class="csi-verified-badge csi-verified-badge-img" data-badge-icon="1" width="${sizePx}" height="${sizePx}" alt="${escapeHtml(altTxt)}" draggable="false" style="width:${sizePx}px; height:${sizePx}px; object-fit:contain; display:inline-block; vertical-align:-3px; flex-shrink:0;">`;
  }

  if (cleaned.length > 262144) return "";

  cleaned = cleaned
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/gi, "")
    .replace(/<\s*(script|foreignObject|iframe|object|embed|audio|video|canvas|applet|link|meta|base|form|input|button|textarea|style)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*\/?\s*(script|foreignObject|iframe|object|embed|audio|video|canvas|applet|link|meta|base|form|input|button|textarea|style|image|use|a|animate|animateTransform|animateMotion|set)\b[^>]*>/gi, "")
    .replace(/\son[a-z0-9_]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(?:xlink:)?href\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\ssrc\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(javascript|vbscript)\s*:/gi, "blocked:")
    .replace(/data\s*:\s*text\/html/gi, "blocked:");

  const svgMatch = cleaned.match(/<svg\b[\s\S]*<\/svg>/i);
  if (!svgMatch) return "";
  cleaned = svgMatch[0];

  if (typeof DOMParser === "function" && typeof XMLSerializer === "function") {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(cleaned, "image/svg+xml");
      const root = doc.documentElement;
      if (!root || String(root.nodeName || "").toLowerCase() !== "svg" || doc.querySelector("parsererror")) {
        return "";
      }

      const sanitizeNode = (el) => {
        const children = Array.from(el.children || []);
        for (const child of children) {
          const tag = String(child.tagName || child.nodeName || "").toLowerCase();
          if (!ALLOWED_BADGE_SVG_TAGS.has(tag)) {
            child.remove();
            continue;
          }
          sanitizeNode(child);
        }
        const attrs = Array.from(el.attributes || []);
        for (const attr of attrs) {
          const name = String(attr.name || "").toLowerCase();
          const val = String(attr.value || "");
          if (
            name.startsWith("on") ||
            name === "href" ||
            name === "xlink:href" ||
            name === "src" ||
            name === "xmlns:xlink" ||
            name === "formaction" ||
            name === "action"
          ) {
            el.removeAttribute(attr.name);
            continue;
          }
          if (name === "style") {
            if (/url\s*\(|expression|javascript|vbscript|@import|-moz-binding|behavior/i.test(val)) {
              el.removeAttribute(attr.name);
            }
            continue;
          }
          if (/(javascript|vbscript)\s*:|data\s*:\s*text/i.test(val)) {
            el.removeAttribute(attr.name);
            continue;
          }
          if (name !== "xmlns" && /(https?:|\/\/)/i.test(val)) {
            el.removeAttribute(attr.name);
          }
        }
      };

      sanitizeNode(root);
      root.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      if (!root.getAttribute("viewBox")) {
        root.setAttribute("viewBox", "0 0 24 24");
      }
      root.setAttribute("preserveAspectRatio", "xMidYMid meet");
      if (forStorage) {
        root.removeAttribute("class");
        root.removeAttribute("style");
        root.removeAttribute("focusable");
        root.removeAttribute("aria-label");
        return new XMLSerializer().serializeToString(root);
      }
      root.setAttribute("width", String(sizePx));
      root.setAttribute("height", String(sizePx));
      root.setAttribute("class", "csi-verified-badge");
      root.setAttribute("focusable", "false");
      root.setAttribute("style", `width:${sizePx}px; height:${sizePx}px; display:inline-block; vertical-align:-3px; flex-shrink:0;`);
      if (tooltipText) {
        root.setAttribute("aria-label", tooltipText);
        const titleNode = doc.createElementNS("http://www.w3.org/2000/svg", "title");
        titleNode.textContent = tooltipText;
        root.insertBefore(titleNode, root.firstChild);
      }
      return new XMLSerializer().serializeToString(root);
    } catch (e) {
      return "";
    }
  }
  return cleaned;
}

const DEFAULT_VERIFICATION_BADGES_CATALOG = [
  {
    id: "verified_pink",
    label: "Conta Verificada",
    description: "Conta verificada oficialmente na plataforma Educação SP • CSI Torneio",
    color: "#ff0073",
    svg_markup: buildStarburstBadgeSvg("#ff0073", "#ffffff"),
    sort_order: 10,
    is_system_default: true
  },
  {
    id: "admin_gold",
    label: "Administração Oficial",
    description: "Fundador & Administração Geral da Plataforma CSI Torneio",
    color: "#facc15",
    svg_markup: buildStarburstBadgeSvg("#facc15", "#050f24"),
    sort_order: 20,
    is_system_default: false
  },
  {
    id: "comunicacao_oficial",
    label: "Comunicação Oficial",
    description: "Conta Oficial de Comunicação, Divulgação & Mascote CSI Torneio",
    color: "#fb923c",
    svg_markup: buildStarburstBadgeSvg("#fb923c", "#ffffff"),
    sort_order: 30,
    is_system_default: false
  },
  {
    id: "professor_verificado",
    label: "Docente Verificado",
    description: "Professor(a) Verificado(a) da Rede Escolar",
    color: "#38bdf8",
    svg_markup: buildStarburstBadgeSvg("#38bdf8", "#050f24"),
    sort_order: 40,
    is_system_default: false
  },
  {
    id: "destaque_esmeralda",
    label: "Destaque CSI",
    description: "Reconhecimento Especial de Mérito e Destaque na Comunidade CSI",
    color: "#10b981",
    svg_markup: buildStarburstBadgeSvg("#10b981", "#ffffff"),
    sort_order: 50,
    is_system_default: false
  }
];

let verificationBadgesCatalog = [...DEFAULT_VERIFICATION_BADGES_CATALOG];
let verificationBadgesById = new Map(DEFAULT_VERIFICATION_BADGES_CATALOG.map(b => [b.id, b]));
let lastBadgesCatalogFetchAtMs = 0;

let verifiedAccountNamesSet = new Set();
let verifiedAccountEmailsSet = new Set();
let verifiedBadgeByUserId = new Map();
let verifiedBadgeByEmail = new Map();
let verifiedBadgeByHandle = new Map();
let verifiedBadgeByName = new Map();

function rebuildVerificationBadgesIndex(rows) {
  const validRows = [];
  if (Array.isArray(rows)) {
    for (const r of rows) {
      if (!r || !r.id || !r.svg_markup) continue;
      const cleanSvg = sanitizeVerificationBadgeSvg(r.svg_markup, { sizePx: 16 });
      if (!cleanSvg) continue;
      validRows.push({
        id: String(r.id).trim().toLowerCase(),
        label: String(r.label || "Conta Verificada").trim(),
        description: String(r.description || "").trim(),
        color: /^#[0-9a-fA-F]{6}$/.test(String(r.color || "").trim()) ? String(r.color).trim() : "#ff0073",
        svg_markup: String(r.svg_markup).trim(),
        sort_order: Number(r.sort_order ?? 100),
        is_system_default: !!r.is_system_default,
        assigned_count: Number(r.assigned_count || 0)
      });
    }
  }
  if (!validRows.length) {
    verificationBadgesCatalog = [...DEFAULT_VERIFICATION_BADGES_CATALOG];
  } else {
    if (!validRows.some(b => b.id === "verified_pink")) {
      validRows.unshift(DEFAULT_VERIFICATION_BADGES_CATALOG[0]);
    }
    verificationBadgesCatalog = validRows.sort((a, b) => (a.sort_order - b.sort_order) || a.label.localeCompare(b.label));
  }
  verificationBadgesById = new Map(verificationBadgesCatalog.map(b => [b.id, b]));
}

async function loadVerificationBadgesCatalog(force = false) {
  if (!force && lastBadgesCatalogFetchAtMs && (Date.now() - lastBadgesCatalogFetchAtMs) < 25000 && verificationBadgesCatalog.length) {
    return verificationBadgesCatalog;
  }
  if (navigator.onLine === false) return verificationBadgesCatalog;
  try {
    let rows = await callSupabaseRpc("get_verification_badges_catalog", {});
    if (!Array.isArray(rows)) {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/verification_badges?select=*&order=sort_order.asc`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
      if (res.ok) rows = await res.json().catch(() => []);
    }
    if (Array.isArray(rows) && rows.length) {
      rebuildVerificationBadgesIndex(rows);
      lastBadgesCatalogFetchAtMs = Date.now();
    }
  } catch (e) {}
  if (typeof renderAdminBadgesCatalogGrid === "function") renderAdminBadgesCatalogGrid();
  if (typeof syncAllSelfBadgePickersUi === "function") syncAllSelfBadgePickersUi();
  if (typeof renderAdminBadgeUsersAssignTable === "function") renderAdminBadgeUsersAssignTable();
  if (typeof syncUniversalHeaderAndDrawerAvatars === "function") syncUniversalHeaderAndDrawerAvatars();
  return verificationBadgesCatalog;
}

function formatVerificationBadgeTooltip(badge) {
  if (!badge) return "Conta Verificada";
  const lbl = String(badge.label || "Conta Verificada").trim();
  const desc = String(badge.description || "").trim();
  return desc ? `${lbl} — ${desc}` : lbl;
}

function renderVerificationBadgeById(badgeId, fallbackToDefault = false, sizePx = 16) {
  const cleanId = String(badgeId || "").trim().toLowerCase();
  let badge = cleanId ? verificationBadgesById.get(cleanId) : null;
  if (!badge && fallbackToDefault) {
    badge = verificationBadgesById.get("verified_pink") || DEFAULT_VERIFICATION_BADGES_CATALOG[0];
  }
  if (!badge) return "";
  const tooltip = formatVerificationBadgeTooltip(badge);
  const safeSvg = sanitizeVerificationBadgeSvg(badge.svg_markup, { sizePx, tooltipText: tooltip });
  if (!safeSvg) return "";
  return `<span class="csi-verified-primary" title="${escapeHtml(tooltip)}" aria-label="${escapeHtml(tooltip)}">${safeSvg}</span>`;
}

const GLOBAL_MAX_VISIBLE_BADGES_CACHE_KEY = "csi_global_max_visible_badges";
let globalMaxVisibleBadges = (() => {
  try {
    const raw = localStorage.getItem(GLOBAL_MAX_VISIBLE_BADGES_CACHE_KEY);
    if (raw !== null && raw !== "") {
      const n = parseInt(raw, 10);
      if (Number.isFinite(n) && n >= 0) return Math.min(99, n);
    }
  } catch (e) {}
  return 3;
})();

let verifiedBadgeInfoByUserId = new Map();
let verifiedBadgeInfoByEmail = new Map();
let verifiedBadgeInfoByHandle = new Map();
let verifiedBadgeInfoByName = new Map();

function normalizeBadgeIdsList(rawList, fallbackSingle = "") {
  const seen = new Set();
  const out = [];
  const pushOne = (val) => {
    const clean = String(val || "").trim().toLowerCase();
    if (!clean || clean === "none" || clean === "null" || clean === "nenhum" || seen.has(clean)) return;
    if (verificationBadgesById.has(clean) || /^[a-z0-9][a-z0-9_-]{1,62}$/.test(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  };

  if (Array.isArray(rawList)) {
    rawList.forEach(pushOne);
  } else if (typeof rawList === "string" && rawList.trim()) {
    const trimmed = rawList.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) parsed.forEach(pushOne);
      } catch (e) {}
    } else {
      trimmed.split(",").forEach(pushOne);
    }
  }
  if (!out.length && fallbackSingle) {
    pushOne(fallbackSingle);
  }
  return out;
}

function normalizeMaxVisibleBadgesVal(rawVal) {
  if (rawVal === null || rawVal === undefined || rawVal === "") return null;
  const n = typeof rawVal === "number" ? rawVal : parseInt(String(rawVal), 10);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.min(99, Math.floor(n));
}

function getEffectiveMaxVisibleCount(maxVisibleOverride = null) {
  const norm = normalizeMaxVisibleBadgesVal(maxVisibleOverride);
  if (norm !== null) return Math.max(0, Math.min(99, norm));
  const gVal = (typeof globalMaxVisibleBadges !== "undefined" && Number.isFinite(Number(globalMaxVisibleBadges)))
    ? Number(globalMaxVisibleBadges)
    : 3;
  return Math.max(1, Math.min(99, gVal));
}

function extractObjectVerificationBadgesInfo(obj) {
  if (!obj || typeof obj !== "object") return { badgeIds: [], maxVisible: null };
  const privs = (obj.custom_privileges && typeof obj.custom_privileges === "object") ? obj.custom_privileges : null;
  const rawArr = obj.verified_badge_ids ?? obj.verifiedBadgeIds ?? obj.author_badge_ids ?? privs?.verified_badge_ids ?? null;
  const rawSingle = obj.verified_badge_id || obj.verifiedBadgeId || obj.author_badge_id || "";
  let badgeIds = normalizeBadgeIdsList(rawArr, rawSingle);
  if (!badgeIds.length && (obj.verified_account || obj.verifiedAccount || obj.is_verified || obj.author_verified)) {
    badgeIds = ["verified_pink"];
  }
  const rawMax = obj.max_visible_badges ?? obj.maxVisibleBadges ?? obj.author_max_badges ?? privs?.max_visible_badges ?? null;
  return {
    badgeIds,
    maxVisible: normalizeMaxVisibleBadgesVal(rawMax)
  };
}

function renderVerificationBadgesListHtml(badgeIds, maxVisible = null, sizePx = 16) {
  const list = normalizeBadgeIdsList(badgeIds);
  if (!list.length) return "";
  const limit = getEffectiveMaxVisibleCount(maxVisible);
  if (limit <= 0) return "";
  const visibleIds = list.slice(0, limit);
  const rendered = visibleIds
    .map((id, idx) => renderVerificationBadgeById(id, idx === 0, sizePx))
    .filter(Boolean);
  if (!rendered.length) return "";
  return `<span class="csi-verified-badges-group">${rendered.join("")}</span>`;
}

function getCurrentUserEffectiveBadgesInfo() {
  if (!authSession) return { badgeIds: [], maxVisible: null };
  const uid = String(authSession?.user?.id || "");
  const info = extractObjectVerificationBadgesInfo(currentProfile || {});
  if (info.badgeIds.length) {
    return info;
  }
  let hiddenByAdmin = false;
  try {
    if (uid && localStorage.getItem(`csi_hide_own_badge_${uid}`) === "1") hiddenByAdmin = true;
  } catch (e) {}
  if (hiddenByAdmin) return { badgeIds: [], maxVisible: info.maxVisible };
  if (typeof isAdminUser === "function" && isAdminUser()) return { badgeIds: ["admin_gold"], maxVisible: info.maxVisible };
  if (typeof isComunicacaoUser === "function" && isComunicacaoUser()) return { badgeIds: ["comunicacao_oficial"], maxVisible: info.maxVisible };
  return { badgeIds: [], maxVisible: info.maxVisible };
}

function getCurrentUserEffectiveBadgeId() {
  return getCurrentUserEffectiveBadgesInfo().badgeIds[0] || "";
}

function renderCurrentUserVerificationBadgeHtml(sizePx = 16) {
  const info = getCurrentUserEffectiveBadgesInfo();
  return renderVerificationBadgesListHtml(info.badgeIds, info.maxVisible, sizePx);
}

async function loadVerifiedAccountsDirectory() {
  try {
    await loadVerificationBadgesCatalog(false);
    const rows = await callSupabaseRpc("get_verified_account_directory", {});
    if (Array.isArray(rows)) {
      verifiedAccountNamesSet = new Set();
      verifiedAccountEmailsSet = new Set();
      verifiedBadgeByUserId = new Map();
      verifiedBadgeByEmail = new Map();
      verifiedBadgeByHandle = new Map();
      verifiedBadgeByName = new Map();
      verifiedBadgeInfoByUserId = new Map();
      verifiedBadgeInfoByEmail = new Map();
      verifiedBadgeInfoByHandle = new Map();
      verifiedBadgeInfoByName = new Map();

      if (rows[0] && rows[0].global_max_visible_badges !== undefined && rows[0].global_max_visible_badges !== null) {
        const gMax = normalizeMaxVisibleBadgesVal(rows[0].global_max_visible_badges);
        if (gMax !== null) {
          globalMaxVisibleBadges = gMax;
          try { localStorage.setItem(GLOBAL_MAX_VISIBLE_BADGES_CACHE_KEY, String(gMax)); } catch (e) {}
        }
      }

      rows.forEach(r => {
        if (!r) return;
        const info = extractObjectVerificationBadgesInfo(r);
        if (!info.badgeIds.length) info.badgeIds = ["verified_pink"];
        const primaryId = info.badgeIds[0] || "verified_pink";
        const uid = String(r.id || "").trim();
        const nm = String(r.full_name || "").trim().toLowerCase();
        const em = String(r.email || "").trim().toLowerCase();
        const hd = String(r.public_user_id || "").replace(/^@+/, "").trim().toLowerCase();
        if (uid) { verifiedBadgeByUserId.set(uid, primaryId); verifiedBadgeInfoByUserId.set(uid, info); }
        if (em) { verifiedAccountEmailsSet.add(em); verifiedBadgeByEmail.set(em, primaryId); verifiedBadgeInfoByEmail.set(em, info); }
        if (hd) { verifiedBadgeByHandle.set(hd, primaryId); verifiedBadgeInfoByHandle.set(hd, info); }
        if (nm) {
          verifiedAccountNamesSet.add(nm);
          if (!verifiedBadgeByName.has(nm)) verifiedBadgeByName.set(nm, primaryId);
          if (!verifiedBadgeInfoByName.has(nm)) verifiedBadgeInfoByName.set(nm, info);
        }
      });
    }
  } catch (e) {}
}

function resolveVerificationBadgesForTarget(nameOrObj, maybeEmail = "") {
  if (nameOrObj && typeof nameOrObj === "object") {
    const uid = String(nameOrObj.id || nameOrObj.user_id || nameOrObj.userId || nameOrObj.author_id || "").trim();
    if (uid && authSession?.user?.id && uid === String(authSession.user.id)) {
      const selfInfo = getCurrentUserEffectiveBadgesInfo();
      if (selfInfo.badgeIds.length) return selfInfo;
    }

    const directInfo = extractObjectVerificationBadgesInfo(nameOrObj);
    const hasExplicitArr = Array.isArray(nameOrObj.verified_badge_ids) || Array.isArray(nameOrObj.verifiedBadgeIds) || Array.isArray(nameOrObj.author_badge_ids);
    if (hasExplicitArr && directInfo.badgeIds.length) {
      return directInfo;
    }

    if (uid && verifiedBadgeInfoByUserId.has(uid)) return verifiedBadgeInfoByUserId.get(uid);

    const hd = String(nameOrObj.public_user_id || nameOrObj.publicUserId || nameOrObj.author_handle || "").replace(/^@+/, "").trim().toLowerCase();
    if (hd && verifiedBadgeInfoByHandle.has(hd)) return verifiedBadgeInfoByHandle.get(hd);

    const em = String(nameOrObj.email || maybeEmail || "").trim().toLowerCase();
    if (em && verifiedBadgeInfoByEmail.has(em)) return verifiedBadgeInfoByEmail.get(em);

    const nm = String(nameOrObj.name || nameOrObj.full_name || nameOrObj.player_name || nameOrObj.author_name || "").trim().toLowerCase();
    if (nm && currentProfile && nm === String(currentProfile.full_name || "").trim().toLowerCase()) {
      const selfInfo = getCurrentUserEffectiveBadgesInfo();
      if (selfInfo.badgeIds.length) return selfInfo;
    }
    if (nm && verifiedBadgeInfoByName.has(nm)) return verifiedBadgeInfoByName.get(nm);

    return directInfo;
  }

  const nm = String(nameOrObj || "").trim().toLowerCase();
  const em = String(maybeEmail || "").trim().toLowerCase();
  if (em && verifiedBadgeInfoByEmail.has(em)) return verifiedBadgeInfoByEmail.get(em);
  if (nm && currentProfile && nm === String(currentProfile.full_name || "").trim().toLowerCase()) {
    return getCurrentUserEffectiveBadgesInfo();
  }
  if (nm && verifiedBadgeInfoByName.has(nm)) return verifiedBadgeInfoByName.get(nm);
  return { badgeIds: [], maxVisible: null };
}

function resolveVerificationBadgeIdForTarget(nameOrObj, maybeEmail = "") {
  return resolveVerificationBadgesForTarget(nameOrObj, maybeEmail).badgeIds[0] || "";
}

function isVerifiedIdentity(nameOrObj, maybeEmail = "") {
  const info = resolveVerificationBadgesForTarget(nameOrObj, maybeEmail);
  return info.badgeIds.length > 0;
}

function renderVerifiedBadgeHtml(nameOrObj, maybeEmail = "", sizePx = 16) {
  const info = resolveVerificationBadgesForTarget(nameOrObj, maybeEmail);
  return renderVerificationBadgesListHtml(info.badgeIds, info.maxVisible, sizePx);
}

function getOfflineStoryProgressKey(pin = activeRoomPin) {
  const uid = authSession?.user?.id || "guest";
  return `csi_story_prog_${uid}_${String(pin || "SOLO01").trim().toUpperCase()}`;
}

let isAdminOfflineStagePreview = false;

function getActiveOrderedStoryIndices(rulesObj = null) {
  const hidden = typeof getHiddenBuiltinStoryTitles === "function" ? getHiddenBuiltinStoryTitles() : new Set();
  const validIndices = [];
  for (let i = 0; i < STORIES.length; i++) {
    const s = STORIES[i];
    if (!s || (!s.isDbStory && hidden.has(s.title))) continue;
    validIndices.push(i);
  }
  if (!validIndices.length) return [0];

  const customOrder = Array.isArray(rulesObj?.stageStoryOrder) ? rulesObj.stageStoryOrder : [];
  if (!customOrder.length) return validIndices;

  const ordered = [];
  const used = new Set();
  customOrder.forEach(token => {
    const key = String(token || "").trim();
    if (!key) return;
    const foundIdx = validIndices.find(idx =>
      !used.has(idx) && (String(STORIES[idx]?.id || "") === key || String(STORIES[idx]?.title || "") === key)
    );
    if (foundIdx !== undefined) {
      ordered.push(foundIdx);
      used.add(foundIdx);
    }
  });
  validIndices.forEach(idx => {
    if (!used.has(idx)) ordered.push(idx);
  });
  return ordered.length ? ordered : validIndices;
}

function resolveStoryIndexForStage(stageNum = 1, rulesObj = null) {
  const ordered = getActiveOrderedStoryIndices(rulesObj || activeRoomState?.rules || null);
  const pos = (Math.max(1, Math.floor(Number(stageNum || 1))) - 1) % ordered.length;
  return ordered[pos] ?? 0;
}

function saveOfflineStoryProgressLocal() {
  if (!isOfflineBotMode || !activeRoomState || isAdminOfflineStagePreview) return;
  try {
    const me = getCurrentPlayerRecord();
    localStorage.setItem(getOfflineStoryProgressKey(activeRoomPin), JSON.stringify({
      stage: Number(activeRoomState.stage || 1),
      storyIdx: Number(activeRoomState.storyIdx || 0),
      score: Number(me?.score || 0),
      claimedWords: activeRoomState.claimedWords || {},
      grid: activeRoomState.grid || null,
      wordPlacements: activeRoomState.wordPlacements || null,
      updatedAt: Date.now()
    }));
  } catch (e) {}
}

function loadOfflineStoryProgressLocal(pin) {
  try {
    const raw = localStorage.getItem(getOfflineStoryProgressKey(pin));
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

async function startOfflineLevelPreview(pin = "SOLO01", levelNum = 1) {
  const cleanPin = String(pin || "SOLO01").trim().toUpperCase();
  const stageNum = Math.max(1, Math.floor(Number(levelNum || 1) || 1));
  const cached = (cachedRoomsForAdmin || []).find(r => r.pin === cleanPin);
  const cat = cached?.roomCategory === "offline_bot" ? "offline_bot" : "offline_solo";
  const lbl = cached?.rawLabel || (cleanPin === "SOLO01" ? "Jornada Oficial Solo por Níveis" : `Sala ${cleanPin}`);
  const bots = cat === "offline_bot" ? Number(cached?.botCount || 3) : 0;
  await startOfflineBotSoloMatch(cleanPin, cat, lbl, bots, stageNum);
  toast(`🎯 Testando Nível / Fase ${stageNum} em ${cleanPin}.`);
}

async function startOfflineBotSoloMatch(customPin = "SOLO01", customCategory = "offline_bot", customLabel = "Modo Offline", customBotCount = 1, forcedPreviewStage = null) {
  if (isTeacherOnlyUser()) {
    toast("Conta de professor não entra em partidas de jogo.");
    return navigateToRoute("/portal-do-professor");
  }

  await ensurePublishedStoriesLoaded(false).catch(() => {});

  const cleanPin = String(customPin || "SOLO01").trim().toUpperCase();
  let effectiveCategory = customCategory || (cleanPin === "SOLO01" ? "offline_solo" : "offline_bot");
  let effectiveLabel = customLabel || (cleanPin === "SOLO01" ? "Jornada Oficial Solo por Níveis" : "Modo Offline");
  let effectiveBotCount = Number(customBotCount ?? (effectiveCategory === "offline_solo" ? 0 : 1));
  let roomRules = {};
  let roomDifficulty = "ef1_5";

  if (navigator.onLine !== false) {
    try {
      const snap = await fetchLatestRoomSnapshot(cleanPin).catch(() => null);
      if (snap) {
        const offlineBlocked = !!(snap.closed || snap.admin_locked || snap.state?.closed || snap.state?.adminLocked);
        if (offlineBlocked && !canLockOrTesterAccessRoom()) {
          return toast("Esta sala está fechada pela moderação no momento.");
        }
        effectiveCategory = snap.room_category || snap.state?.roomCategory || effectiveCategory;
        effectiveLabel = snap.state?.roomLabel || effectiveLabel;
        effectiveBotCount = effectiveCategory === "offline_solo" ? 0 : Number(snap.bot_count ?? snap.state?.botCount ?? effectiveBotCount);
        roomRules = snap.state?.rules || {};
        roomDifficulty = snap.difficulty || snap.state?.difficulty || roomDifficulty;
      }
    } catch (e) {}
  }

  teardownActiveRoomSession({ clearStorage: false, keepOffline: false });
  resetRecompState();
  isOfflineBotMode = true;
  const hasForcedStage = Number.isFinite(Number(forcedPreviewStage)) && Number(forcedPreviewStage) >= 1;
  isAdminOfflineStagePreview = hasForcedStage;

  const nick = authSession ? (currentProfile?.full_name || currentProfile?.email || "Jogador") : "Jogador sem conta";
  const cls = "Offline";

  const savedLocal = (!hasForcedStage && authSession) ? loadOfflineStoryProgressLocal(cleanPin) : null;
  const profileLevel = authSession ? Math.max(1, Number(currentProfile?.offline_level || 1)) : 1;
  const targetStage = hasForcedStage
    ? Math.max(1, Math.floor(Number(forcedPreviewStage)))
    : Math.max(profileLevel, Number(savedLocal?.stage || 1));
  const expectedStoryIdx = resolveStoryIndexForStage(targetStage, roomRules);
  const useSavedBoard = !!(
    !hasForcedStage &&
    savedLocal &&
    Number(savedLocal.stage) === targetStage &&
    Number(savedLocal.storyIdx) === expectedStoryIdx &&
    Array.isArray(savedLocal.grid) &&
    savedLocal.grid.length === GRID_SIZE
  );
  const storyIdx = useSavedBoard ? expectedStoryIdx : expectedStoryIdx;
  const story = STORIES[storyIdx] || STORIES[0];
  const built = useSavedBoard
    ? { grid: savedLocal.grid, placements: savedLocal.wordPlacements || [] }
    : buildWordSearchMatrix(`offline_${cleanPin}_st_${targetStage}_${Date.now()}`, story.words);

  const hasBots = effectiveCategory === "offline_bot" && effectiveBotCount > 0;
  const playersObj = {
    p_solo_player: {
      key: "p_solo_player",
      name: nick,
      cls,
      stageScore: 0,
      score: Number(savedLocal?.score || 0),
      words: Object.keys(useSavedBoard ? (savedLocal.claimedWords || {}) : {}),
      mathSolved: 0,
      eliminated: false,
      eliminatedPermanent: false,
      removedFromRoom: false,
      penaltyUntilMs: 0
    }
  };
  if (hasBots) {
    playersObj.p_bot_lulu = { key: "p_bot_lulu", name: "Bot Lulu", cls: "Bot", stageScore: 0, score: 0, words: [], mathSolved: 0, eliminated: false, eliminatedPermanent: false, removedFromRoom: false, penaltyUntilMs: 0 };
  }

  const localRoomState = {
    pin: cleanPin,
    roomLabel: effectiveLabel,
    roomCategory: effectiveCategory,
    difficulty: roomDifficulty,
    botCount: hasBots ? effectiveBotCount : 0,
    rules: roomRules,
    isOfflineSolo: true,
    started: true,
    ended: false,
    closed: false,
    entriesLocked: false,
    autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
    mathCycleStartMs: Date.now(),
    stage: targetStage,
    storyIdx,
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: useSavedBoard ? (savedLocal.claimedWords || {}) : {},
    players: playersObj
  };

  activeRoomPin = cleanPin; activeRoomState = localRoomState; activeRoomMeta = { pin: cleanPin, state: localRoomState };
  activePlayerNick = nick; activePlayerClass = cls; lastTriggeredRoomMathCycle = 0;

  if (authSession) {
    try {
      localStorage.setItem(ACTIVE_MATCH_STORAGE_KEY, JSON.stringify({
        isOffline: true,
        pin: cleanPin,
        category: effectiveCategory,
        label: effectiveLabel,
        botCount: hasBots ? effectiveBotCount : 0,
        nick,
        cls
      }));
    } catch (e) {}
  }

  mathSessionState = { active: false, mode: null, remainingCount: 0, totalCount: 0, attemptsLeft: MAX_MATH_ATTEMPTS_PER_QUESTION, task: null, subtitle: "", lastStageObserved: targetStage };
  document.getElementById("twoMinMathModal")?.classList.add("hidden");

  document.body.classList.remove("auth-standalone-active");
  document.querySelectorAll(".route-view").forEach(sec => sec.classList.add("hidden"));
  document.getElementById("activeArenaSection")?.classList.remove("hidden");
  document.getElementById("btnLeaveActiveRoom")?.classList.remove("hidden");
  document.getElementById("arenaPlayerTitle").innerHTML = `${escapeHtml(hasBots ? `${nick} • Bot Lulu` : nick)}${renderVerifiedBadgeHtml(nick, currentProfile?.email || "")}`;
  document.getElementById("arenaRoomSub").textContent = authSession ? `(Conta conectada • Nível ${targetStage})` : "(Sem conta)";

  updateOnlineCounterUi(); renderArenaBoard(true); startTwoMinMathLoop(); saveOfflineStoryProgressLocal();

  if (offlineBotInterval) { clearInterval(offlineBotInterval); offlineBotInterval = null; }
  if (hasBots) {
    offlineBotInterval = setInterval(() => {
      if (!isOfflineBotMode || !activeRoomState || activeRoomState.closed || Number(activeRoomState.botCount || 0) <= 0) {
        clearInterval(offlineBotInterval);
        offlineBotInterval = null;
        return;
      }
      const st = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
      const claimed = activeRoomState.claimedWords || {};
      const pending = (st?.words || []).filter(w => !claimed[w.word]);
      if (!pending.length) return;
      const pick = pending[Math.floor(Math.random() * pending.length)];
      claimed[pick.word] = { by: "Bot Lulu", points: 100 };
      const botPlayer = activeRoomState.players?.p_bot_lulu;
      if (botPlayer) { botPlayer.score = Number(botPlayer.score || 0) + 100; botPlayer.stageScore = Number(botPlayer.stageScore || 0) + 100; (botPlayer.words = botPlayer.words || []).push(pick.word); }
      checkAll16WordsCompletedAutoAdvance(); renderArenaBoard(false);
    }, 14000);
  }
}

function getHeaders(json = false) {
  const h = { "apikey": SUPABASE_KEY };
  const token = authSession?.access_token || "";
  if (token) {
    if (!isJwtExpired(token, 5)) {
      h["Authorization"] = `Bearer ${token}`;
    } else if (authSession?.refresh_token && navigator.onLine !== false) {
      ensureFreshAuthSession(true).catch(() => {});
    }
  }
  if (json) h["Content-Type"] = "application/json";
  return h;
}

function isMasterBlockedRoom(meta = activeRoomMeta, state = activeRoomState) {
  return !!(meta?.admin_deleted || meta?.admin_locked || state?.adminDeleted || state?.adminLocked);
}

function canTeacherManageRoom(row) {
  if (!authSession || !row) return false;
  if (isAdminUser() || canLockOrTesterAccessRoom()) return !(row.admin_deleted || row.state?.adminDeleted);
  const myId = authSession.user?.id, myEmail = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
  const isOwner = !!(myId && row.owner_id === myId) || !!(myEmail && String(row.state?.assignedOwnerEmail || "").toLowerCase() === myEmail);
  return !!(isOwner && !(row.admin_deleted || row.admin_locked || row.state?.adminDeleted || row.state?.adminLocked));
}

function isWithin30Days(deletedAtIso) {
  if (!deletedAtIso) return false;
  const ts = Date.parse(deletedAtIso);
  return !Number.isNaN(ts) && (Date.now() - ts) <= RESTORE_WINDOW_MS;
}

function getCurrentPlayerRecord() {
  if (!activeRoomState || !activePlayerNick) return null;
  if (isOfflineBotMode) return activeRoomState.players?.p_solo_player || null;
  return activeRoomState.players?.[makePlayerKey(activePlayerNick, activePlayerClass)] || null;
}

function isCurrentPlayerPermanentlyEliminated() {
  const me = getCurrentPlayerRecord();
  if (!me) return false;
  return !!(me.eliminatedPermanent || me.removedFromRoom);
}

function isCurrentPlayerEliminated() {
  const me = getCurrentPlayerRecord();
  if (!me) return false;
  if (me.removedFromRoom || me.eliminatedPermanent) return true;
  return !!me.eliminated;
}

function kickStudentToCodeLobby(reasonMsg = "A sala está encerrada no momento.") {
  const wasGuest = !authSession;
  if (wasGuest) purgeGuestDataCompletely("");
  teardownActiveRoomSession({ clearStorage: true, keepOffline: false });

  const nextRoute = authSession ? "/" : "/salas/salas-escolares";
  routeStack = [nextRoute];
  try { localStorage.setItem(LAST_ROUTE_KEY, nextRoute); } catch (e) {}
  recordRouteHistory(nextRoute, true); showRouteSection(nextRoute); updateOnlineCounterUi(); toast(reasonMsg);
}

function renderWaitingParticipantsList() {
  const listEl = document.getElementById("arenaWaitingParticipantsList");
  const titleEl = document.getElementById("arenaWaitingParticipantsTitle");
  const descEl = document.getElementById("arenaWaitingDesc");
  if (descEl && activeRoomPin) {
    descEl.innerHTML = `Você já está conectado na sala <strong style="color:var(--gold);">${escapeHtml(activeRoomPin)}</strong>! O jogo começará automaticamente assim que o professor apertar <strong>Iniciar Partida</strong>.`;
  }
  if (!listEl || !activeRoomState) return;
  const players = Object.values(activeRoomState.players || {}).filter(p => p && !p.removedFromRoom);
  const myKey = activePlayerNick ? makePlayerKey(activePlayerNick, activePlayerClass) : "";
  if (titleEl) titleEl.textContent = `PARTICIPANTES NA SALA (${players.length}):`;
  listEl.innerHTML = players.length
    ? players.map(p => {
        const avHtml = typeof renderUserAvatarHtml === "function"
          ? renderUserAvatarHtml(p.avatarUrl || "", p.name, "sz-xs", "margin-right:4px;")
          : (p.key === myKey ? "⭐ " : "🎓 ");
        const shopBadge = typeof renderShopAvatarBadgeHtml === "function" ? renderShopAvatarBadgeHtml(p.shopAvatarIcon || "") : "";
        return `<span class="waiting-chip ${p.key === myKey ? "me-chip" : ""}" style="display:inline-flex; align-items:center; gap:4px;">${avHtml}<span>${escapeHtml(p.name)}</span>${renderVerifiedBadgeHtml(p)}${shopBadge} <span style="opacity:0.8;">(${escapeHtml(p.cls || "Geral")})</span></span>`;
      }).join("")
    : `<span class="waiting-chip">Aguardando participantes...</span>`;
}

function syncEliminationPenaltyUi() {
  const playableEl = document.getElementById("arenaPlayableContent");
  const lockBannerEl = document.getElementById("arenaElimPenaltyBanner");
  const lockClockEl = document.getElementById("arenaElimClock");
  const lockDescEl = document.getElementById("arenaElimPenaltyDesc");
  const lockTitleEl = lockBannerEl?.querySelector("strong");
  const recompBtnEl = document.getElementById("btnOpenRecompChoice");

  const nowMs = Date.now();
  const isPowerupLocked = !window.__csiIsSelfRoundLocker && Number(powerupRoundLockUntilMs || 0) > nowMs;

  if (isPowerupLocked) {
    const remSec = Math.max(1, Math.ceil((powerupRoundLockUntilMs - nowMs) / 1000));
    const mm = String(Math.floor(remSec / 60)).padStart(2, "0");
    const ss = String(remSec % 60).padStart(2, "0");
    if (lockBannerEl) {
      lockBannerEl.classList.remove("hidden");
      lockBannerEl.style.filter = "grayscale(70%)";
    }
    if (lockTitleEl) lockTitleEl.textContent = "🔒 Poder de Bloqueio de Rodada ativado!";
    const lockerLabel = powerupRoundLockerName || "outro jogador";
    if (lockDescEl) lockDescEl.textContent = `Rodada bloqueada por ${lockerLabel}. Aguarde o cronômetro zerar para voltar a jogar.`;
    if (lockClockEl) lockClockEl.textContent = `${mm}:${ss}`;
    if (recompBtnEl) recompBtnEl.classList.add("hidden");
    if (playableEl) {
      playableEl.style.filter = "grayscale(90%)";
      playableEl.style.opacity = "0.45";
      playableEl.style.pointerEvents = "none";
    }
    return;
  } else if (playableEl) {
    playableEl.style.filter = "";
    playableEl.style.opacity = "";
    playableEl.style.pointerEvents = "";
    if (recompBtnEl) recompBtnEl.classList.remove("hidden");
    if (lockBannerEl) lockBannerEl.style.filter = "";
  }
  const banner = document.getElementById("arenaElimPenaltyBanner");
  const playable = document.getElementById("arenaPlayableContent");
  const waitingCard = document.getElementById("arenaWaitingStartCard");
  const spectatorBanner = document.getElementById("permanentSpectatorBanner");
  const clockEl = document.getElementById("arenaElimClock");
  const descEl = document.getElementById("arenaElimPenaltyDesc");

  const notStartedYet = !!(activeRoomState && !isOfflineBotMode && activeRoomState.started === false && !activeRoomState.ended);
  if (notStartedYet) {
    mathSessionState.active = false;
    mathSessionState.task = null;
    document.getElementById("twoMinMathModal")?.classList.add("hidden");
    document.getElementById("grammarQuizModal")?.classList.add("hidden");
    closeRecompositionChoiceModal();
    closeOrientationReviewModal();
    waitingCard?.classList.remove("hidden");
    playable?.classList.add("hidden");
    banner?.classList.add("hidden");
    spectatorBanner?.classList.add("hidden");
    playable?.classList.remove("spectator-dimmed-mode");
    renderWaitingParticipantsList();
    return;
  } else {
    waitingCard?.classList.add("hidden");
    playable?.classList.remove("hidden");
  }

  const me = getCurrentPlayerRecord();
  if (!me) {
    banner?.classList.add("hidden");
    spectatorBanner?.classList.add("hidden");
    playable?.classList.remove("arena-locked-overlay");
    playable?.classList.remove("spectator-dimmed-mode");
    return;
  }

  if (me.eliminatedPermanent) {
    mathSessionState.active = false;
    mathSessionState.task = null;
    clearPendingMathSession();
    document.getElementById("twoMinMathModal")?.classList.add("hidden");
    closeRecompositionChoiceModal();
    closeOrientationReviewModal();
    banner?.classList.add("hidden");
    spectatorBanner?.classList.remove("hidden");
    playable?.classList.remove("arena-locked-overlay");
    playable?.classList.add("spectator-dimmed-mode");
    return;
  }

  spectatorBanner?.classList.add("hidden");
  playable?.classList.remove("spectator-dimmed-mode");

  if ((me.eliminated || recompState.active) && !orientationState.active) {
    me.eliminated = true;
    banner?.classList.remove("hidden");
    playable?.classList.add("arena-locked-overlay");
    const remMs = recompState.waitEndsAtMs ? Math.max(0, recompState.waitEndsAtMs - Date.now()) : 0;
    if (clockEl) clockEl.textContent = recompState.waitEndsAtMs ? `ESPERA: ${formatRecompClock(remMs)}` : "ORIENTAÇÃO";
    if (descEl) {
      descEl.textContent = recompState.reason === "math"
        ? "Você errou 3 questões de matemática. Espere 2 min ou resolva 3 questões de matemática para voltar."
        : "Você errou 2 tentativas de classificação. Espere 2 min ou faça uma revisão de gramática para voltar.";
    }
    updateRecompChoiceCountdowns();
  } else {
    banner?.classList.add("hidden");
    playable?.classList.remove("arena-locked-overlay");
    closeRecompositionChoiceModal();
  }
}

function stopRecompWaitTimer() {
  if (recompState.waitInterval) {
    clearInterval(recompState.waitInterval);
    recompState.waitInterval = null;
  }
}

function resetRecompState() {
  stopRecompWaitTimer();
  recompState = {
    active: false,
    reason: "grammar",
    targetWordItem: null,
    wrongClasses: [],
    waitInterval: null,
    waitEndsAtMs: 0,
    grammarErrors: 0,
    mathErrors: 0
  };
}

function formatRecompClock(ms) {
  const secTotal = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
  const min = String(Math.floor(secTotal / 60)).padStart(2, "0");
  const sec = String(secTotal % 60).padStart(2, "0");
  return `${min}:${sec}`;
}

function updateRecompChoiceCountdowns() {
  const remMs = recompState.waitEndsAtMs ? Math.max(0, recompState.waitEndsAtMs - Date.now()) : 0;
  const formatted = formatRecompClock(remMs);
  const badgeClock = document.getElementById("recompChoiceBadgeClock");
  const countNum = document.getElementById("recompChoiceCountdownNum");
  const arenaClock = document.getElementById("arenaElimClock");
  if (badgeClock) badgeClock.textContent = `ESPERA: ${formatted}`;
  if (countNum) countNum.textContent = formatted;
  if (arenaClock && recompState.waitEndsAtMs) arenaClock.textContent = `ESPERA: ${formatted}`;
}

async function triggerPermanentEliminationFromRecomposition(reasonMsg = "Você errou 2 vezes na recomposição. Você pode acompanhar a partida sem participar.") {
  const me = getCurrentPlayerRecord();
  const playerKey = isOfflineBotMode ? "p_solo_player" : makePlayerKey(activePlayerNick, activePlayerClass);
  resetRecompState();
  mathSessionState.active = false;
  mathSessionState.task = null;
  clearPendingMathSession();
  document.getElementById("twoMinMathModal")?.classList.add("hidden");
  closeRecompositionChoiceModal();
  closeOrientationReviewModal();
  if (me) {
    me.eliminated = false;
    me.eliminatedPermanent = true;
    me.penaltyUntilMs = 0;
  }
  if (activeRoomPin && me) {
    await publishRoomEvent({
      room_pin: activeRoomPin,
      event_type: "RECOMP_FAILED_ELIMINATED",
      player_key: playerKey,
      player_name: activePlayerNick,
      player_class: activePlayerClass
    });
  }
  syncEliminationPenaltyUi();
  openEliminatedPlayerModal(reasonMsg);
}

function openRecompositionChoiceModal(reason = recompState.reason || "all", targetItem = recompState.targetWordItem || activeQuizItem, wrongClassesArr = recompState.wrongClasses || Array.from(quizWrongSet)) {
  if (activeRoomState && activeRoomState.started === false && !isOfflineBotMode) return;
  if (isCurrentPlayerPermanentlyEliminated()) return;
  pendingMathAfterQuiz = null;
  if (mathSessionState.active) {
    mathSessionState.active = false;
    mathSessionState.task = null;
    clearPendingMathSession();
    document.getElementById("twoMinMathModal")?.classList.add("hidden");
  }
  const normalizedReason = reason === "math" ? "math" : (reason === "grammar" ? "grammar" : "all");
  const me = getCurrentPlayerRecord();
  if (me) me.eliminated = true;

  const rules = getRoomGameplayRules();
  if (!rules.enableRecomp) {
    if (me) me.eliminated = false;
    return;
  }
  if (!recompState.active || recompState.reason !== normalizedReason || !recompState.waitEndsAtMs) {
    stopRecompWaitTimer();
    recompState = {
      active: true,
      reason: normalizedReason,
      targetWordItem: targetItem || null,
      wrongClasses: Array.isArray(wrongClassesArr) ? [...wrongClassesArr] : [],
      waitInterval: null,
      waitEndsAtMs: Date.now() + rules.recompWaitMs,
      grammarErrors: 0,
      mathErrors: 0
    };
  }

  const titleEl = document.getElementById("recompChoiceTitle");
  const descEl = document.getElementById("recompChoiceDesc");
  const waitBtn = document.getElementById("btnRecompWaitTwoMin");
  const mathBtn = document.getElementById("btnRecompActionChoice");
  const portBtn = document.getElementById("btnRecompPortChoice");

  if (normalizedReason === "math") {
    if (titleEl) titleEl.textContent = "Você atingiu o limite de 3 erros!";
    if (descEl) descEl.innerHTML = "Espere <strong>2 minutos</strong> ou acerte <strong>3 contas</strong> para voltar (errar 2 vezes na recomposição elimina você):";
    if (waitBtn) waitBtn.textContent = "⏳ Esperar 2 minutos";
    if (mathBtn) { mathBtn.classList.remove("hidden"); mathBtn.textContent = "🧮 Resolver 3 contas"; }
    if (portBtn) portBtn.classList.add("hidden");
  } else if (normalizedReason === "grammar") {
    if (titleEl) titleEl.textContent = "Você atingiu o limite de 2 erros!";
    if (descEl) descEl.innerHTML = "Espere <strong>2 minutos</strong> ou acerte <strong>2 questões</strong> para voltar (errar 2 vezes na revisão elimina você):";
    if (waitBtn) waitBtn.textContent = "⏳ Esperar 2 minutos";
    if (mathBtn) mathBtn.classList.add("hidden");
    if (portBtn) { portBtn.classList.remove("hidden"); portBtn.textContent = "📘 Resolver 2 questões"; }
  } else {
    if (titleEl) titleEl.textContent = "Recomposição Anti-Chute";
    if (descEl) descEl.innerHTML = "Espere <strong>2 minutos</strong> ou conclua uma atividade abaixo para voltar (errar 2 vezes na recomposição elimina você):";
    if (waitBtn) waitBtn.textContent = "⏳ Esperar 2 minutos";
    if (mathBtn) { mathBtn.classList.remove("hidden"); mathBtn.textContent = "🧮 Resolver 3 contas"; }
    if (portBtn) { portBtn.classList.remove("hidden"); portBtn.textContent = "📘 Resolver 2 questões de português"; }
  }

  stopRecompWaitTimer();
  const tickWait = async () => {
    const currentMe = getCurrentPlayerRecord();
    if (!recompState.active || !currentMe || currentMe.eliminatedPermanent || !currentMe.eliminated) {
      stopRecompWaitTimer();
      return;
    }
    updateRecompChoiceCountdowns();
    if (Date.now() >= recompState.waitEndsAtMs) {
      const savedWord = recompState.targetWordItem;
      const pKey = isOfflineBotMode ? "p_solo_player" : makePlayerKey(activePlayerNick, activePlayerClass);
      resetRecompState();
      currentMe.eliminated = false;
      currentMe.penaltyUntilMs = 0;
      closeRecompositionChoiceModal();
      closeOrientationReviewModal();
      if (activeRoomPin && !currentMe.eliminatedPermanent) {
        await publishRoomEvent({
          room_pin: activeRoomPin,
          event_type: "RECOMP_COMPLETED",
          player_key: pKey,
          player_name: activePlayerNick,
          player_class: activePlayerClass,
          points: 0
        });
      }
      syncEliminationPenaltyUi();
      toast("⏳ Tempo de espera concluído! Você voltou para a partida.");
      if (savedWord && activeRoomState && !activeRoomState.claimedWords?.[savedWord.word]) {
        openGrammarQuiz(savedWord);
      }
    }
  };
  tickWait();
  recompState.waitInterval = setInterval(tickWait, 1000);

  document.getElementById("recompositionChoiceModal")?.classList.remove("hidden");
  syncEliminationPenaltyUi();
}

function closeRecompositionChoiceModal() {
  document.getElementById("recompositionChoiceModal")?.classList.add("hidden");
}

function chooseRecompWaitTwoMinutes() {
  closeRecompositionChoiceModal();
  syncEliminationPenaltyUi();
  toast("⏳ Aguarde 2 minutos no cronômetro ou clique em Recomposição para fazer a atividade.");
}

function chooseRecompSolveThreeMath() {
  closeRecompositionChoiceModal();
  recompState.mathErrors = 0;
  startMathQueue("recomposition", RECOMP_MATH_COUNT, "Resolva 3 questões de matemática para voltar à partida.");
}

function chooseRecompSolveTwoPortuguese() {
  closeRecompositionChoiceModal();
  recompState.grammarErrors = 0;
  openOrientationReviewModal(
    recompState.targetWordItem || activeQuizItem,
    recompState.wrongClasses?.length ? recompState.wrongClasses : Array.from(quizWrongSet)
  );
}

function openEliminatedPlayerModal(subMsg = "Você foi eliminado da partida. Você está no modo de visualização e pode acompanhar os outros jogando, mas não pode participar até ser recolocado.") {
  const me = getCurrentPlayerRecord();
  document.getElementById("eliminatedModalSubtitle").textContent = subMsg;
  document.getElementById("eliminatedModalScore").textContent = `${Number(me?.score || 0)} pts`;
  document.getElementById("eliminatedPlayerModal")?.classList.remove("hidden");
}

function closeEliminatedPlayerModal() { document.getElementById("eliminatedPlayerModal")?.classList.add("hidden"); }

function openPodiumClassificationModal(entries, titleText = "3 Ganhadores da Partida") {
  const subEl = document.getElementById("podiumClassificationSub");
  const gridEl = document.getElementById("podiumModalCardsGrid");
  const h2El = document.querySelector("#podiumClassificationModal h2");
  if (h2El) h2El.textContent = titleText;
  if (subEl) subEl.textContent = `Sala ${activeRoomState?.pin || activeRoomPin || ""} • Classificação final dos 3 primeiros colocados.`;
  if (gridEl) gridEl.innerHTML = buildPodiumCardsHtml(entries || []);
  document.getElementById("podiumClassificationModal")?.classList.remove("hidden");
}

function closePodiumClassificationModal() {
  document.getElementById("podiumClassificationModal")?.classList.add("hidden");
}

function updateNavVisibility() { syncMenuRoleVisibility(); }

async function refreshAccessTokenIfNeeded(sessionObj, force = false) {
  if (!sessionObj?.access_token) return null;
  if (navigator.onLine === false) return sessionObj;
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = Number(sessionObj.expires_at || 0) || decodeJwtExpSec(sessionObj.access_token);
  if (!force && expSec && (expSec - nowSec) > 180) return sessionObj;
  if (!sessionObj.refresh_token) {
    if (expSec > 0 && expSec <= nowSec) return null;
    return sessionObj;
  }
  if (authRefreshPromise) return authRefreshPromise;
  authRefreshPromise = (async () => {
    let res = null;
    try {
      res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: sessionObj.refresh_token })
      });
      if (!res.ok) {
        if (expSec > 0 && expSec <= nowSec && (res.status === 400 || res.status === 401)) {
          return null;
        }
        return sessionObj;
      }
      const fresh = await res.json().catch(() => null);
      if (fresh?.access_token) {
        const nextExp = Number(fresh.expires_at || 0) || decodeJwtExpSec(fresh.access_token) || 0;
        const updated = {
          ...sessionObj,
          access_token: fresh.access_token,
          refresh_token: fresh.refresh_token || sessionObj.refresh_token,
          expires_at: nextExp,
          user: fresh.user || sessionObj.user
        };
        try { localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated)); } catch (e) {}
        return updated;
      }
    } catch (e) {
      if (expSec > 0 && expSec <= nowSec && res && (res.status === 400 || res.status === 401)) {
        return null;
      }
    }
    return sessionObj;
  })().finally(() => {
    authRefreshPromise = null;
  });
  return authRefreshPromise;
}

async function ensureFreshAuthSession(force = false) {
  if (!authSession?.access_token) return null;
  const next = await refreshAccessTokenIfNeeded(authSession, force);
  if (!next?.access_token) {
    authSession = null;
    currentProfile = null;
    try { localStorage.removeItem(AUTH_STORAGE_KEY); } catch (e) {}
    syncSupabaseClientAuth();
    syncMenuRoleVisibility();
    return null;
  }
  authSession = next;
  syncSupabaseClientAuth();
  return authSession;
}

function startAuthTokenRefreshLoop() {
  if (authRefreshInterval) {
    clearInterval(authRefreshInterval);
    authRefreshInterval = null;
  }
  authRefreshInterval = setInterval(() => {
    if (authSession?.access_token && navigator.onLine !== false) {
      ensureFreshAuthSession(false).catch(() => {});
    }
  }, 180000);
  if (!window.__csiAuthVisibilityHooked) {
    window.__csiAuthVisibilityHooked = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && authSession?.access_token && navigator.onLine !== false) {
        ensureFreshAuthSession(false).catch(() => {});
      }
    });
  }
}

async function loadSessionAndProfile() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      authSession = null;
      currentProfile = null;
      syncSupabaseClientAuth();
      return;
    }
    let parsed = JSON.parse(raw);
    if (!parsed?.access_token) {
      authSession = null;
      currentProfile = null;
      syncSupabaseClientAuth();
      return;
    }
    parsed = await refreshAccessTokenIfNeeded(parsed);
    if (!parsed?.access_token) {
      authSession = null;
      currentProfile = null;
      syncSupabaseClientAuth();
      return;
    }
    authSession = parsed;
    syncSupabaseClientAuth();

    const userId = authSession.user?.id || "";
    const emailLower = String(authSession.user?.email || "").trim().toLowerCase();
    const domainCheck = classifyRegistrationEmail(emailLower);

    currentProfile = {
      id: userId,
      email: emailLower,
      full_name: authSession.user?.user_metadata?.full_name || "",
      role: domainCheck.status === "verified_teacher" ? "teacher" : "user",
      verified_teacher: domainCheck.status === "verified_teacher",
      subscription_status: "active"
    };

    if (userId && navigator.onLine !== false) {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=*`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
      if (res.ok) {
        const rows = await res.json().catch(() => []);
        if (Array.isArray(rows) && rows[0]) {
          currentProfile = { ...currentProfile, ...rows[0] };
          if (currentProfile.is_blocked && !isSuperAdminMasterUser()) {
            const reasonTxt = currentProfile.blocked_reason ? `\nMotivo: ${currentProfile.blocked_reason}` : "";
            alert(`🚫 Sua conta está bloqueada pela administração.${reasonTxt}`);
            if (typeof logoutCurrentUser === "function") logoutCurrentUser();
            return;
          }
          if (typeof loadShopCatalogAndInventory === "function") {
            loadShopCatalogAndInventory(false).catch(() => {});
          }
          if (typeof subscribeGlobalPullRoomChannel === "function") {
            subscribeGlobalPullRoomChannel();
          }
          if (typeof checkDeletedAccountRecoveryOnSession === "function" && currentProfile.deleted_at) {
            setTimeout(() => checkDeletedAccountRecoveryOnSession(), 250);
          }
          const forcePin = String(currentProfile?.custom_privileges?.force_room_pin || "").trim().toUpperCase();
          if (forcePin && !isAdminUser()) {
            const targetRoute = `/salas/online-24h/${forcePin.toLowerCase()}`;
            setTimeout(() => {
              if (String(activeRoomPin || "").toUpperCase() !== forcePin) {
                if (typeof leaveCurrentRoom === "function" && activeRoomPin) {
                  try { leaveCurrentRoom(true); } catch (e) {}
                }
                navigateToRoute(targetRoute);
              }
            }, 450);
          }
          if (domainCheck.status === "verified_teacher" && currentProfile.role === "user") {
            currentProfile.role = "teacher";
            currentProfile.verified_teacher = true;
          }
          const meta = authSession.user?.user_metadata || {};
          if (meta.school_name && !currentProfile.school_name) {
            currentProfile.school_cie = meta.school_cie || "";
            currentProfile.school_name = meta.school_name || "";
            if (meta.school_unregistered) {
              currentProfile.notes = currentProfile.notes || "Escola não cadastrada";
            }
            fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
              method: "PATCH",
              headers: { ...getHeaders(true), "Prefer": "return=minimal" },
              body: JSON.stringify({
                school_cie: currentProfile.school_cie,
                school_name: currentProfile.school_name,
                notes: currentProfile.notes || ""
              })
            }).catch(() => {});
          }
        }
      }
    }
  } catch (e) {
    if (navigator.onLine !== false) {
      recordSystemIssue("Sessão", "Erro ao restaurar sessão na recarga", e?.message || "", "error");
    }
  }
}

async function reloadModeratorsEmailsList() {
  moderatorsEmails = [];
  moderatorsLevelsByEmail = {};
  try {
    if (authSession?.access_token && isAdminUser()) {
      let modRes = await fetch(`${SUPABASE_URL}/rest/v1/moderators?select=email,level`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
      if (modRes.status === 400) {
        modRes = await fetch(`${SUPABASE_URL}/rest/v1/moderators?select=email`, {
          cache: "no-store",
          headers: getHeaders(false)
        });
      }
      if (modRes.ok) {
        const rows = await modRes.json().catch(() => []);
        if (Array.isArray(rows)) {
          rows.forEach(r => {
            const em = String(r.email || "").trim().toLowerCase();
            if (!em) return;
            moderatorsEmails.push(em);
            moderatorsLevelsByEmail[em] = normalizeCanonicalRole(r.level || "mod_pleno");
          });
        }
      }
    }
  } catch (e) {}
  return moderatorsEmails;
}

async function loadPlatformState() {
  loadOperatorInvites();
  if (typeof applyCachedBrandingFromStorage === "function") applyCachedBrandingFromStorage();
  if (navigator.onLine === false) {
    isDeviceActuallyOffline = true;
    updateSystemHealthIndicator("error", "Sem conexão com a internet.");
    updateNavVisibility();
    updateOnlineCounterUi();
    return;
  }
  try {
    const t0 = performance.now();
    let cfgRes = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global&select=bot_test_enabled,focus_config,allow_custom_profile_photo,branding_config`, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
    if (cfgRes.status === 400) {
      cfgRes = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global&select=bot_test_enabled,focus_config`, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
    }
    if (cfgRes.status === 400) {
      cfgRes = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global&select=bot_test_enabled`, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
    }
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    if (cfgRes.ok) {
      isDeviceActuallyOffline = false;
      const rows = await cfgRes.json().catch(() => []);
      if (Array.isArray(rows) && rows[0]) {
        botTestAllowed = rows[0].bot_test_enabled !== false;
        if (rows[0].focus_config && typeof rows[0].focus_config === "object" && Object.keys(rows[0].focus_config).length) {
          focusVisualConfig = mergeFocusVisualDefaults(rows[0].focus_config);
          try { localStorage.setItem(FOCUS_VISUAL_CONFIG_KEY, JSON.stringify(focusVisualConfig)); } catch (e) {}
        }
        if (typeof syncPlatformBrandingAndPhotoState === "function") {
          syncPlatformBrandingAndPhotoState(rows[0]);
        }
      }
      updateSystemHealthIndicator(lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? "slow" : "online");
    } else {
      isDeviceActuallyOffline = true;
      updateSystemHealthIndicator("error", "Sem conexão com a internet.");
    }
  } catch (e) {
    isDeviceActuallyOffline = true;
    updateSystemHealthIndicator("error", "Sem conexão com a internet.");
  }
  applyFocusVisualConfigToDom();
  subscribePlatformConfigRealtime();
  loadVerifiedAccountsDirectory().catch(() => {});

  await reloadModeratorsEmailsList();

  updateNavVisibility();
  updateOnlineCounterUi();
}

function logoutAccountSession() {
  stopTeacherPortalHeartbeat();
  if (typeof clearOfflineSyncRetryTimer === "function") clearOfflineSyncRetryTimer();
  lastOfflineSyncSuccessAtMs = 0;
  authRefreshPromise = null;
  if (authSession?.access_token) {
    fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: "POST",
      headers: getHeaders(true)
    }).catch(() => {});
  }
  authSession = null;
  currentProfile = null;
  moderatorsEmails = [];
  recoveryTokenReady = false;
  recoveryAccessToken = "";
  teardownActiveRoomSession({ clearStorage: true, keepOffline: false });
  syncSupabaseClientAuth();
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(LAST_ROUTE_KEY);
  } catch (e) {}
  updateNavVisibility();
  updateOnlineCounterUi();
  toast("Você saiu da conta.");
  navigateToRoute("/entrar", true, false);
}

function buildSeedRng(seed) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return function() { h += 0x6D2B79F5; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const WORD_DIR_VECTORS = {
  h_fwd: [[0, 1]],
  h_rev: [[0, -1]],
  v_fwd: [[1, 0]],
  v_rev: [[-1, 0]],
  d_down: [[1, 1]],
  d_up: [[-1, 1]],
  d_rev: [[-1, -1], [1, -1]]
};

function getStageRuleConfig(levelNum = 1, phaseNum = 1) {
  const map = (focusVisualConfig && typeof focusVisualConfig.stageRules === "object" && focusVisualConfig.stageRules) || {};
  const lv = Math.max(1, Number(levelNum || 1));
  const ph = Math.max(1, Number(phaseNum || 1));
  return map[`N${lv}_F${ph}`] || map[`N${ph}_F${ph}`] || null;
}

function resolveWordDirsForStage(stageNum = 1) {
  const rule = getStageRuleConfig(stageNum, stageNum);
  const keys = Array.isArray(rule?.wordDirs) && rule.wordDirs.length ? rule.wordDirs : ["h_fwd", "v_fwd", "d_down", "d_up"];
  const dirs = [];
  keys.forEach(k => {
    (WORD_DIR_VECTORS[k] || []).forEach(v => dirs.push(v));
  });
  return dirs.length ? dirs : [[0, 1], [1, 0], [1, 1], [-1, 1]];
}

function buildWordSearchMatrix(seedStr, wordsList, customDirs = null) {
  const rng = buildSeedRng(seedStr);
  const grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(""));
  const placements = [];
  const stageNum = Number(activeRoomState?.stage || 1);
  const dirs = Array.isArray(customDirs) && customDirs.length ? customDirs : resolveWordDirsForStage(stageNum);
  const sorted = [...wordsList].sort((a, b) => b.word.length - a.word.length);

  for (const item of sorted) {
    let ok = false, attempts = 0;
    const isShortWord = item.word.length <= 2;
    while (!ok && attempts < 500) {
      attempts++;
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)], r0 = Math.floor(rng() * GRID_SIZE), c0 = Math.floor(rng() * GRID_SIZE);
      const r1 = r0 + dr * (item.word.length - 1), c1 = c0 + dc * (item.word.length - 1);
      if (r1 < 0 || r1 >= GRID_SIZE || c1 < 0 || c1 >= GRID_SIZE) continue;
      const requireEmptyOnly = isShortWord && attempts <= 350;
      let free = true; const coords = [];
      for (let i = 0; i < item.word.length; i++) {
        const r = r0 + dr * i, c = c0 + dc * i;
        if (requireEmptyOnly) {
          if (grid[r][c] !== "") { free = false; break; }
        } else if (grid[r][c] !== "" && grid[r][c] !== item.word[i]) {
          free = false;
          break;
        }
        coords.push(`${r},${c}`);
      }
      if (free) { coords.forEach((coord, idx) => { const [rr, cc] = coord.split(",").map(Number); grid[rr][cc] = item.word[idx]; }); placements.push({ word: item.word, coords }); ok = true; }
    }
  }
  const abc = "ABCDEFGHIJLMNOPQRSTUVXZ";
  for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) if (!grid[r][c]) grid[r][c] = abc[Math.floor(rng() * abc.length)];
  return { grid, placements };
}

function makePlayerKey(name, cls) {
  const n = (name || "jogador").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const c = (cls || "geral").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return `p_${n}_${c}`;
}

function ensurePlayerEntry(pk, name, cls) {
  if (!activeRoomState.players) activeRoomState.players = {};
  if (!activeRoomState.players[pk]) {
    activeRoomState.players[pk] = {
      key: pk, name: name || "Jogador", cls: cls || "Geral",
      stageScore: 0, score: 0, words: [], mathSolved: 0,
      eliminated: false, eliminatedPermanent: false, removedFromRoom: false, penaltyUntilMs: 0
    };
  }
  return activeRoomState.players[pk];
}

function ensureRoomSharedMathClock() {
  if (!activeRoomState) return Date.now();
  const parsed = Number(activeRoomState.mathCycleStartMs || 0);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    activeRoomState.mathCycleStartMs = Date.now();
  } else {
    activeRoomState.mathCycleStartMs = parsed;
  }
  return activeRoomState.mathCycleStartMs;
}

function getRoomGameplayRules(stateObj = activeRoomState) {
  const r = stateObj?.rules || {};
  return {
    mathIntervalMs: Math.max(15, Number(r.mathIntervalSec || 120)) * 1000,
    mathFinishCount: Math.max(1, Number(r.mathFinishCount || 3)),
    maxMathErrors: Math.max(1, Number(r.maxMathErrors || MAX_MATH_ATTEMPTS_PER_QUESTION)),
    maxGrammarErrors: Math.max(1, Number(r.maxGrammarErrors || 2)),
    recompWaitMs: Math.max(10, Number(r.recompWaitSec || 120)) * 1000,
    recompMathCount: Math.max(1, Number(r.recompMathCount || 3)),
    boardShuffleMs: Math.max(10, Number(r.boardShuffleSec || r.mathIntervalSec || 120)) * 1000,
    boardShuffleMinStage: Math.max(1, Number(r.boardShuffleMinStage || 4)),
    enableMath: r.enableMath !== false,
    enableRecomp: r.enableRecomp !== false,
    enableOrientation: r.enableOrientation !== false,
    enableBoardShuffle: r.enableBoardShuffle !== false
  };
}

function getSharedRoomBoardShuffleCycleInfo(nowMs = Date.now()) {
  const startMs = Number(activeRoomState?.boardShuffleStartMs || 0) > 0
    ? Number(activeRoomState.boardShuffleStartMs)
    : ensureRoomSharedMathClock();
  const intervalMs = getRoomGameplayRules().boardShuffleMs || MATH_INTERVAL_MS;
  const elapsed = Math.max(0, nowMs - startMs);
  const cycleIndex = Math.floor(elapsed / intervalMs);
  const cycleStartMs = startMs + cycleIndex * intervalMs;
  return { startMs, cycleIndex, cycleStartMs, leftMs: Math.max(0, cycleStartMs + intervalMs - nowMs) };
}

function getSharedRoomMathCycleInfo(nowMs = Date.now()) {
  const startMs = ensureRoomSharedMathClock();
  const intervalMs = getRoomGameplayRules().mathIntervalMs || MATH_INTERVAL_MS;
  const elapsed = Math.max(0, nowMs - startMs);
  const cycleIndex = Math.floor(elapsed / intervalMs);
  const cycleStartMs = startMs + cycleIndex * intervalMs;
  return { startMs, cycleIndex, cycleStartMs, leftMs: Math.max(0, cycleStartMs + intervalMs - nowMs) };
}

async function callSupabaseRpc(fnName, argsObj) {
  const cleanFn = String(fnName || "").trim();
  const allowDuringOfflineMode =
    cleanFn === "sync_offline_player_progress" ||
    cleanFn === "update_my_member_profile" ||
    cleanFn === "get_offline_leaderboard" ||
    cleanFn.startsWith("admin_");
  if (isOfflineBotMode && !allowDuringOfflineMode) return null;
  if (authSession?.access_token) {
    await ensureFreshAuthSession(false).catch(() => null);
  }
  const invokeRpc = () => fetch(`${SUPABASE_URL}/rest/v1/rpc/${encodeURIComponent(cleanFn)}`, {
    method: "POST",
    cache: "no-store",
    headers: getHeaders(true),
    body: JSON.stringify(argsObj || {})
  }).catch(() => null);
  let res = await invokeRpc();
  if (res && res.status === 401 && authSession?.refresh_token) {
    await ensureFreshAuthSession(true).catch(() => null);
    res = await invokeRpc();
  }
  if (!res || !res.ok) return null;
  return await res.json().catch(() => null);
}

async function fetchLatestRoomSnapshot(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return null;
  let res = await fetch(
    `${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}&select=pin,owner_id,state,closed,deleted_at,admin_locked,admin_deleted,updated_at&limit=1`,
    { cache: "no-store", headers: { "apikey": SUPABASE_KEY } }
  );
  if (res.status === 400) {
    res = await fetch(
      `${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}&select=pin,owner_id,state,closed,deleted_at,admin_locked,admin_deleted&limit=1`,
      { cache: "no-store", headers: { "apikey": SUPABASE_KEY } }
    );
  }
  if (!res.ok) return null;
  const rows = await res.json().catch(() => []);
  const row = Array.isArray(rows) && rows[0] ? rows[0] : null;
  if (row && cleanPin === activeRoomPin && row.updated_at) {
    lastRoomSnapshotUpdatedAt = String(row.updated_at);
  }
  return row;
}

async function fetchRoomSnapshotIfChanged(pin, forceFull = false) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return null;
  if (forceFull || !lastRoomSnapshotUpdatedAt || cleanPin !== activeRoomPin) {
    return fetchLatestRoomSnapshot(cleanPin);
  }
  const metaRes = await fetch(
    `${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}&select=pin,updated_at,closed,deleted_at,admin_locked,admin_deleted&limit=1`,
    { cache: "no-store", headers: { "apikey": SUPABASE_KEY } }
  );
  if (!metaRes.ok) return null;
  const metaRows = await metaRes.json().catch(() => []);
  const meta = Array.isArray(metaRows) && metaRows[0] ? metaRows[0] : null;
  if (!meta) return null;
  const sameTimestamp = Boolean(meta.updated_at) && String(meta.updated_at) === lastRoomSnapshotUpdatedAt;
  const sameFlags =
    Boolean(meta.closed) === Boolean(activeRoomMeta?.closed) &&
    Boolean(meta.deleted_at) === Boolean(activeRoomMeta?.deleted_at) &&
    Boolean(meta.admin_locked) === Boolean(activeRoomMeta?.admin_locked) &&
    Boolean(meta.admin_deleted) === Boolean(activeRoomMeta?.admin_deleted);
  if (sameTimestamp && sameFlags) {
    return null;
  }
  return fetchLatestRoomSnapshot(cleanPin);
}

function isServerManagedRoom(roomRow) {
  const cleanPin = String(roomRow?.pin || roomRow?.state?.pin || "").trim().toUpperCase();
  const st = roomRow?.state || {};
  return !!(
    roomRow?.is_server_room ||
    st.isServerRoom ||
    cleanPin === "A24H01" ||
    cleanPin === "OFFLINE" ||
    cleanPin === "SOLO01"
  );
}

function getActivePlayersCountInRoomState(stateObj) {
  const playersMap = stateObj?.players || {};
  const removedMap = stateObj?.removedPlayers || {};
  return Object.keys(playersMap).filter(k => {
    const p = playersMap[k];
    return p && !p.removedFromRoom && !removedMap[k];
  }).length;
}

function isRoomTimedOutByTeacherInactivity(roomRow) {
  if (!roomRow || isServerManagedRoom(roomRow)) return false;
  const st = roomRow?.state || {};
  const isTeacherOwned = !!(roomRow?.owner_id || st.isTeacherRoom || st.assignedOwnerEmail);
  if (!isTeacherOwned) return false;
  if (getActivePlayersCountInRoomState(st) > 0) return false;
  if (authSession?.user?.id && canTeacherManageRoom(roomRow)) {
    const myId = authSession.user.id;
    const myEmail = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
    const ownsDirectly = roomRow.owner_id === myId || (myEmail && String(st.assignedOwnerEmail || "").trim().toLowerCase() === myEmail);
    if (ownsDirectly) return false;
  }
  const lastActive = Number(st.teacherLastActiveMs || 0);
  return !!(lastActive && (Date.now() - lastActive) >= TEACHER_IDLE_LOCK_MS);
}

function ensureRoomRowHasGrid(roomRow) {
  if (!roomRow || !roomRow.state) return roomRow;
  const st = roomRow.state;
  if (Array.isArray(st.grid) && st.grid.length === GRID_SIZE) {
    if (!Number.isFinite(Number(st.mathCycleStartMs)) || Number(st.mathCycleStartMs) <= 0) {
      st.mathCycleStartMs = Date.now();
    }
    return roomRow;
  }
  const cleanPin = String(roomRow.pin || st.pin || "SALA").trim().toUpperCase();
  const storyIdx = Number.isInteger(st.storyIdx) && st.storyIdx >= 0 ? (st.storyIdx % STORIES.length) : 0;
  const story = STORIES[storyIdx] || STORIES[0];
  const built = buildWordSearchMatrix(`server_${cleanPin}_${storyIdx}`, story.words);
  st.storyIdx = storyIdx;
  st.grid = built.grid;
  st.wordPlacements = built.placements;
  if (!st.claimedWords || typeof st.claimedWords !== "object") st.claimedWords = {};
  if (!st.players || typeof st.players !== "object") st.players = {};
  if (!st.removedPlayers || typeof st.removedPlayers !== "object") st.removedPlayers = {};
  if (!Number.isFinite(Number(st.mathCycleStartMs)) || Number(st.mathCycleStartMs) <= 0) {
    st.mathCycleStartMs = Date.now();
  }
  return roomRow;
}

function canPlayerEnterRoom(roomRow, pKey) {
  const st = roomRow?.state || {};
  if (roomRow?.admin_deleted || st.adminDeleted || roomRow?.deleted_at) return { allowed: false, msg: "Sala indisponível." };
  if (isRoomLockedForNormalUsers(roomRow) && !canLockOrTesterAccessRoom()) {
    return { allowed: false, msg: "Sala bloqueada para manutenção e testes." };
  }
  if (roomRow?.closed || st.closed) return { allowed: false, msg: "A sala está encerrada no momento." };
  if (isRoomTimedOutByTeacherInactivity(roomRow)) return { allowed: false, msg: "Sala encerrada por inatividade." };

  const removedMap = st.removedPlayers || {};
  const playersMap = st.players || {};
  if (pKey && (removedMap[pKey] || playersMap[pKey]?.removedFromRoom)) {
    return { allowed: false, msg: "Você foi removido desta sala pelo responsável." };
  }

  const alreadyInside = !!(pKey && playersMap[pKey] && !playersMap[pKey].removedFromRoom);
  if (st.entriesLocked && !alreadyInside) return { allowed: false, msg: "Sala fechada para novas entradas." };
  const maxStudents = Number(st.maxStudents || 0);
  if (maxStudents > 0 && !alreadyInside && Object.values(playersMap).filter(p => p && !p.removedFromRoom).length >= maxStudents) {
    return { allowed: false, msg: "Limite da sala atingido." };
  }
  return { allowed: true };
}

async function persistRoomPlayerJoined(pin, pKey, nick, cls) {
  if (isOfflineBotMode || !pin) return { ok: false, reason: "offline" };
  const cleanPin = String(pin).trim().toUpperCase();
  const rpcRes = await callSupabaseRpc("join_room_player", {
    p_pin: cleanPin,
    p_player_key: pKey,
    p_player_name: nick,
    p_player_class: cls || "Geral"
  });

  if (rpcRes && typeof rpcRes.ok === "boolean") {
    if (rpcRes.ok) {
      if (rpcRes.state && activeRoomState) activeRoomState = { ...activeRoomState, ...rpcRes.state };
      if (rpcRes.event_id) {
        seenEventIds.add(`id_${rpcRes.event_id}`);
        if (rpcRes.event_id > lastProcessedEventId) lastProcessedEventId = rpcRes.event_id;
      }
    }
    return rpcRes;
  }

  return {
    ok: false,
    reason: "rpc_unavailable",
    message: "Não foi possível confirmar sua entrada no servidor. Verifique a conexão e tente novamente."
  };
}

window.restoreSavedRoundLockForRoom = function(pinOverride) {
  try {
    var _pin = String(pinOverride || (typeof activeRoomPin !== "undefined" ? activeRoomPin : "") || (typeof activeRoomState !== "undefined" && activeRoomState ? activeRoomState.pin : "") || "").trim().toUpperCase();
    if (!_pin) return;
    var _raw = localStorage.getItem("tocaia_lock_until_" + _pin);
    if (!_raw) return;
    var _obj = JSON.parse(_raw);
    var _until = Number(_obj && _obj.untilMs || 0);
    if (_until > Date.now()) {
      powerupRoundLockUntilMs = _until;
      if (_obj && _obj.lockerName) {
        powerupRoundLockerName = String(_obj.lockerName).trim() || powerupRoundLockerName;
      }
      if (typeof syncEliminationPenaltyUi === "function") syncEliminationPenaltyUi();
    } else {
      localStorage.removeItem("tocaia_lock_until_" + _pin);
      if (Number(powerupRoundLockUntilMs || 0) <= Date.now()) {
        powerupRoundLockUntilMs = 0;
      }
    }
  } catch (_) {}
};
async function activatePlayerArena(pin, nick, cls, roomRow, skipJoinEvent = false, targetSlugPath = "") {
  if (typeof window.restoreSavedRoundLockForRoom === "function") window.restoreSavedRoundLockForRoom(pin);
  setTimeout(function() { if (typeof window.restoreSavedRoundLockForRoom === "function") window.restoreSavedRoundLockForRoom(pin); }, 250);
  if (isTeacherOnlyUser()) {
    toast("Conta de professor não entra em partidas de jogo.");
    return navigateToRoute("/portal-do-professor");
  }
  const cleanPin = String(pin || "").trim().toUpperCase();
  const pKey = makePlayerKey(nick, cls);
  const entryCheck = canPlayerEnterRoom(roomRow, pKey);
  if (!entryCheck.allowed) return kickStudentToCodeLobby(entryCheck.msg);

  teardownActiveRoomSession({ clearStorage: false, keepOffline: false });

  const roomLabel = roomRow.state?.roomLabel || `Sala ${cleanPin}`;
  const isGuestMode = !authSession;
  const slugRoute = targetSlugPath || (isGuestMode
    ? `/salas/salas-escolares/${cleanPin.toLowerCase()}`
    : slugifyRoomPath(cleanPin, roomLabel));

  activeRoomPin = cleanPin;
  activeRoomState = roomRow.state;
  ensureRoomSharedMathClock();
  activeRoomMeta = roomRow;
  activePlayerNick = nick;
  activePlayerClass = cls || "Geral";
  lastProcessedEventId = 0;
  lastHandledBroadcastCmdId = Number(roomRow?.state?.lastBroadcastCmd?.id || 0);
  seenEventIds.clear();
  autoStageAdvanceInFlight = false;
  lastTriggeredRoomMathCycle = getSharedRoomMathCycleInfo().cycleIndex;

  const joinRes = await persistRoomPlayerJoined(cleanPin, pKey, nick, activePlayerClass);
  if (joinRes && joinRes.ok === false) {
    return kickStudentToCodeLobby(joinRes.message || "Não foi possível entrar na sala.");
  }

  if (isGuestMode) markGuestSessionActive(nick, activePlayerClass, cleanPin);

  mathSessionState = { active: false, mode: null, remainingCount: 0, totalCount: 0, attemptsLeft: MAX_MATH_ATTEMPTS_PER_QUESTION, task: null, subtitle: "", lastStageObserved: Number(activeRoomState?.stage || 1) };
  document.getElementById("twoMinMathModal")?.classList.add("hidden");

  saveActiveMatchContext({ pin: cleanPin, nick, cls: activePlayerClass, label: roomLabel, slugRoute });
  try { localStorage.setItem(LAST_ROUTE_KEY, slugRoute); } catch (e) {}
  if (window.location.pathname !== slugRoute) { try { window.history.pushState({ route: slugRoute, sentinel: true }, "", slugRoute); } catch (e) {} }
  showRouteSection(slugRoute);

  document.getElementById("activeArenaSection")?.classList.remove("hidden");
  document.getElementById("btnLeaveActiveRoom")?.classList.remove("hidden");
  document.getElementById("arenaPlayerTitle").textContent = nick;
  document.getElementById("arenaRoomSub").textContent = authSession
    ? `(${activePlayerClass}) • ${roomLabel} (${cleanPin})`
    : `(${activePlayerClass}) • ${roomLabel} (${cleanPin}) • Sem conta`;

  updateOnlineCounterUi();
  renderArenaBoard(true);
  startTwoMinMathLoop();
  await fetchRecentEventsAndSubscribe(cleanPin, null, null, null);
  restorePendingMathSessionIfAny();

  const me = getCurrentPlayerRecord();
  if (me && me.eliminatedPermanent) {
    openEliminatedPlayerModal("Você foi eliminado da partida. Você está no modo de visualização e pode acompanhar os outros jogando, mas não pode participar até ser recolocado.");
  }
}

async function openRoomBySlugRoute(pin, slugRoute, routeKind = "") {
  const cleanPin = String(pin || "").trim().toUpperCase();
  const is24hRoute = routeKind === "room_arena_24h" || String(slugRoute || "").startsWith("/salas/online-24h");

  if (is24hRoute && !authSession) return navigateToRoute("/", true);
  if (!is24hRoute && authSession) return navigateToRoute("/", true);
  if (!/^[A-Z0-9]{4,10}$/.test(cleanPin)) {
    return navigateToRoute(is24hRoute ? "/salas/online-24h" : "/salas/salas-escolares", true);
  }

  const roomRow = ensureRoomRowHasGrid(await fetchLatestRoomSnapshot(cleanPin).catch(() => null));
  if (!roomRow || !roomRow.state?.grid) {
    return navigateToRoute(is24hRoute ? "/salas/online-24h" : "/salas/salas-escolares", true);
  }

  let nick = "";
  let cls = "Geral";
  if (authSession) {
    let savedMatch = {};
    try { savedMatch = JSON.parse(localStorage.getItem(ACTIVE_MATCH_STORAGE_KEY) || "{}"); } catch (e) {}
    nick = String(savedMatch?.nick || currentProfile?.full_name || (currentProfile?.email || "").split("@")[0] || "Jogador").trim();
    cls = String(savedMatch?.cls || "Geral").trim() || "Geral";
  } else {
    let savedGuest = {};
    try { savedGuest = JSON.parse(sessionStorage.getItem(GUEST_SESSION_KEY) || "{}"); } catch (e) {}
    if (!savedGuest?.nick) {
      const codeInput = document.getElementById("escolarCodigoInput");
      if (codeInput && cleanPin) codeInput.value = cleanPin;
      return navigateToRoute("/salas/salas-escolares", true);
    }
    nick = String(savedGuest.nick).trim();
    cls = String(savedGuest.cls || "Geral").trim() || "Geral";
  }

  await activatePlayerArena(cleanPin, nick, cls, roomRow, true, slugRoute);
}

async function syncSalas24hView() {
  if (!authSession) return navigateToRoute("/", true);
  if (isTeacherOnlyUser()) return navigateToRoute("/portal-do-professor", true);
  const label = currentProfile?.full_name || currentProfile?.email || authSession?.user?.email || "Conta";
  document.getElementById("salas24hLoggedUser").textContent = label;
  const nickInput = document.getElementById("playerNick24h");
  if (nickInput && !nickInput.value) nickInput.value = (currentProfile?.full_name || (currentProfile?.email || "").split("@")[0] || "Jogador").slice(0, 22);

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,room_category,max_players,difficulty,bot_count,state,closed,deleted_at,admin_locked,admin_deleted&deleted_at=is.null&admin_deleted=is.false&order=updated_at.desc&limit=24`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      const purged = new Set(getAdminPurgedRooms());
      cachedPublic24hRooms = (Array.isArray(rows) ? rows : [])
        .filter(r => {
          const cleanPin = String(r.pin || "").trim().toUpperCase();
          if (!cleanPin || cleanPin === "OFFLINE" || cleanPin === "SOLO01" || purged.has(cleanPin)) return false;
          if (r.deleted_at || r.admin_deleted || r.state?.adminDeleted) return false;
          if (r.closed || r.state?.closed) return false;
          if ((r.admin_locked || r.state?.adminLocked) && !canLockOrTesterAccessRoom()) return false;
          if (r.state?.isTeacherRoom) return false;
          const cat = r.room_category || r.state?.roomCategory || "online";
          return cat === "online";
        })
        .map(r => {
          const maxCap = Math.min(10, Math.max(1, Number(r.max_players || r.state?.maxStudents || 10)));
          const activeCount = getActivePlayersCountInRoomState(r.state);
          return {
            pin: String(r.pin || "").trim().toUpperCase(),
            rawLabel: r.state?.roomLabel || `Sala ${r.pin}`,
            label: r.state?.roomLabel || `Sala ${r.pin}`,
            playersCount: activeCount,
            maxPlayers: maxCap
          };
        });
    }
  } catch (e) {}

  render24hRoomCards();
}

function render24hRoomCards() {
  const grid = document.getElementById("rooms24hCardsGrid");
  if (!grid) return;
  const purged = new Set(getAdminPurgedRooms());
  const sourceList = cachedPublic24hRooms.length
    ? cachedPublic24hRooms
    : cachedRoomsForAdmin.filter(r => r.roomCategory === "online" && !r.isTeacherRoom && !r.deleted && !r.trashed && !r.closed && !r.locked && !purged.has(r.pin));

  if (!sourceList.length) {
    grid.innerHTML = `<div class="room-24h-card"><div style="color:var(--text-muted);">Nenhuma sala online disponível no momento.</div></div>`;
    return;
  }
  grid.innerHTML = sourceList.map(rm => {
    const labelText = rm.rawLabel || rm.label || `Sala ${rm.pin}`;
    const maxCap = Math.min(10, Math.max(1, Number(rm.maxPlayers || rm.maxStudents || 10)));
    const pCount = Number(rm.playersCount || 0);
    return `
      <div class="room-24h-card">
        <div>
          <div style="font-size:0.76rem; color:var(--success); font-weight:800;">● ONLINE 24H • ${pCount}/${maxCap} JOGADORES</div>
          <div style="font-size:1.15rem; font-weight:900; color:var(--gold); margin-top:4px;">${escapeHtml(rm.pin)} — ${escapeHtml(labelText)}</div>
        </div>
        <button type="button" class="btn-primary btn-sm" ${pCount >= maxCap ? "disabled" : ""} onclick="enterRoom24h('${escapeJsSingle(rm.pin)}', '${escapeJsSingle(labelText)}', 0)">${pCount >= maxCap ? "🔒 Sala Lotada" : "🚪 Entrar na sala"}</button>
      </div>
    `;
  }).join("");
}

function joinRoom24hByCustomPin() {
  if (!authSession) return navigateToRoute("/entrar", true);
  if (isTeacherOnlyUser()) return navigateToRoute("/portal-do-professor", true);
  const pin = String(document.getElementById("customPinJoin24h")?.value || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4,12}$/.test(pin)) return toast("Digite um código válido.");
  enterRoom24h(pin, `Sala ${pin}`, 0);
}

async function enterRoom24h(pin, label, storyIdx = 0) {
  if (!authSession) return navigateToRoute("/entrar", true);
  if (isTeacherOnlyUser()) return navigateToRoute("/portal-do-professor", true);
  const cleanPin = String(pin || "").trim().toUpperCase();
  const nick = String(document.getElementById("playerNick24h")?.value || currentProfile?.full_name || "Jogador").trim();
  const cls = String(document.getElementById("playerClass24h")?.value || "Geral").trim() || "Geral";
  if (!nick) return toast("Digite seu nome para jogar.");

  const roomRow = ensureRoomRowHasGrid(await fetchLatestRoomSnapshot(cleanPin).catch(() => null));
  if (!roomRow || !roomRow.state?.grid) return toast("Sala não encontrada.");
  const cat = roomRow.room_category || roomRow.state?.roomCategory || "online";
  if (cat !== "online") return toast("Este código pertence a outra modalidade. Use a Central de Salas.");
  if (!roomRow.state.started || roomRow.state.ended) {
    roomRow.state.started = true;
    roomRow.state.ended = false;
    roomRow.state.autoCycle24h = true;
  }
  const check = canPlayerEnterRoom(roomRow, makePlayerKey(nick, cls));
  if (!check.allowed) return toast(check.msg);

  await activatePlayerArena(cleanPin, nick, cls, roomRow, false, `/salas/salas-online/${cleanPin.toLowerCase()}`);
}

const OFFLINE_SYNC_QUEUE_KEY = "csi_pending_offline_sync_v1";
const OFFLINE_SYNC_MAX_POINTS_PER_BATCH = 2500;
const OFFLINE_SYNC_MAX_COINS_PER_BATCH = 120;
const OFFLINE_SYNC_MAX_LEVEL_STEP = 5;
const OFFLINE_SYNC_MAX_ACHIEVEMENTS = 60;
const OFFLINE_SYNC_BATCH_COOLDOWN_MS = 5200;
const OFFLINE_SYNC_TRANSIENT_RETRY_MS = 8000;

let offlineSyncInFlightPromise = null;
let offlineSyncRetryTimer = null;
let lastOfflineSyncSuccessAtMs = 0;

function sanitizeOfflineAchievementIds(list) {
  if (!Array.isArray(list)) return [];
  const valid = [];
  const seen = new Set();
  for (const item of list) {
    const id = String(item || "").trim();
    if (!id || id.length > 64 || !/^[a-zA-Z0-9_.-]+$/.test(id) || seen.has(id)) continue;
    seen.add(id);
    valid.push(id);
    if (valid.length >= OFFLINE_SYNC_MAX_ACHIEVEMENTS) break;
  }
  return valid;
}

function normalizeOfflineSyncQueue(raw) {
  const base = raw && typeof raw === "object" ? raw : {};
  const level = Math.max(1, Math.floor(Number(base.level || 1) || 1));
  const pointsDelta = Math.max(0, Math.floor(Number(base.pointsDelta || 0) || 0));
  const coinsDelta = Math.max(0, Math.floor(Number(base.coinsDelta || 0) || 0));
  const achievements = sanitizeOfflineAchievementIds(base.achievements);
  return { level, pointsDelta, coinsDelta, achievements };
}

function loadOfflineSyncQueue() {
  try {
    const raw = localStorage.getItem(OFFLINE_SYNC_QUEUE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return normalizeOfflineSyncQueue(parsed);
  } catch (e) {
    return { level: 1, pointsDelta: 0, coinsDelta: 0, achievements: [] };
  }
}

function saveOfflineSyncQueue(queueObj) {
  const normalized = normalizeOfflineSyncQueue(queueObj);
  try {
    localStorage.setItem(OFFLINE_SYNC_QUEUE_KEY, JSON.stringify(normalized));
  } catch (e) {}
  return normalized;
}

function getUnsyncedOfflineAchievements(queueAchievements) {
  const profileSet = new Set(sanitizeOfflineAchievementIds(currentProfile?.achievements));
  return sanitizeOfflineAchievementIds(queueAchievements).filter(id => !profileSet.has(id));
}

function hasPendingOfflineSyncWork(queueObj = loadOfflineSyncQueue()) {
  const q = normalizeOfflineSyncQueue(queueObj);
  const serverLevel = Math.max(1, Math.floor(Number(currentProfile?.offline_level || 1) || 1));
  const unsyncedAch = getUnsyncedOfflineAchievements(q.achievements);
  return q.pointsDelta > 0 || q.coinsDelta > 0 || unsyncedAch.length > 0 || q.level > serverLevel;
}

function clearOfflineSyncRetryTimer() {
  if (offlineSyncRetryTimer) {
    clearTimeout(offlineSyncRetryTimer);
    offlineSyncRetryTimer = null;
  }
}

function scheduleOfflineSyncRetry(delayMs = OFFLINE_SYNC_BATCH_COOLDOWN_MS) {
  clearOfflineSyncRetryTimer();
  if (!authSession) return;
  const safeDelay = Math.max(1000, Number(delayMs) || OFFLINE_SYNC_BATCH_COOLDOWN_MS);
  offlineSyncRetryTimer = setTimeout(() => {
    offlineSyncRetryTimer = null;
    if (authSession && navigator.onLine !== false) {
      flushPendingOfflineProgressSync().catch(() => {});
    }
  }, safeDelay);
}

function refreshOfflineProgressUiIfVisible() {
  const q = loadOfflineSyncQueue();
  const pending = hasPendingOfflineSyncWork(q);
  const curLevel = authSession ? Math.max(Number(currentProfile?.offline_level || 1), Number(q.level || 1)) : 1;
  const curPts = authSession ? (Number(currentProfile?.offline_points || 0) + Number(q.pointsDelta || 0)) : 0;
  const curCoins = authSession ? (Number(currentProfile?.coins || 0) + Number(q.coinsDelta || 0)) : 0;

  const levelEl = document.getElementById("offlineMyLevelKpi");
  const ptsEl = document.getElementById("offlineMyPointsKpi");
  const syncEl = document.getElementById("offlineSyncStateKpi");
  if (levelEl) levelEl.textContent = String(curLevel);
  if (ptsEl) ptsEl.textContent = String(curPts);
  if (syncEl) {
    if (!authSession) syncEl.textContent = "Sem conta";
    else if (navigator.onLine === false) syncEl.textContent = "Aguardando rede";
    else if (pending) syncEl.textContent = "Sincronizando...";
    else syncEl.textContent = "Sincronizado ✅";
  }

  const memberPtsEl = document.getElementById("memberKpiPoints");
  const memberLvlEl = document.getElementById("memberKpiLevel");
  const memberCoinsEl = document.getElementById("memberKpiCoins");
  const memberAchEl = document.getElementById("memberKpiAchievements");
  if (memberPtsEl) memberPtsEl.textContent = String(curPts);
  if (memberLvlEl) memberLvlEl.textContent = String(curLevel);
  if (memberCoinsEl) memberCoinsEl.textContent = `🪙 ${curCoins}`;
  if (memberAchEl) {
    const unlocked = new Set([
      ...sanitizeOfflineAchievementIds(currentProfile?.achievements),
      ...sanitizeOfflineAchievementIds(q.achievements)
    ]);
    memberAchEl.textContent = String(unlocked.size);
  }
}

function waitOfflineSyncDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, Math.max(0, Number(ms) || 0)));
}

async function queueOfflineProgressSync(levelReached = 1, pointsDelta = 0, coinsDelta = 0, newAchievements = []) {
  if (!authSession) return;
  const q = loadOfflineSyncQueue();
  q.level = Math.max(Number(q.level || 1), Math.max(1, Math.floor(Number(levelReached || 1) || 1)));
  q.pointsDelta = Math.max(0, Number(q.pointsDelta || 0)) + Math.max(0, Math.floor(Number(pointsDelta || 0) || 0));
  q.coinsDelta = Math.max(0, Number(q.coinsDelta || 0)) + Math.max(0, Math.floor(Number(coinsDelta || 0) || 0));
  q.achievements = sanitizeOfflineAchievementIds([
    ...(Array.isArray(q.achievements) ? q.achievements : []),
    ...(Array.isArray(newAchievements) ? newAchievements : [])
  ]);
  saveOfflineSyncQueue(q);
  refreshOfflineProgressUiIfVisible();
  await flushPendingOfflineProgressSync();
}

async function flushPendingOfflineProgressSync() {
  if (!authSession) return;
  if (navigator.onLine === false) {
    refreshOfflineProgressUiIfVisible();
    return;
  }
  if (offlineSyncInFlightPromise) {
    return offlineSyncInFlightPromise;
  }

  offlineSyncInFlightPromise = (async () => {
    clearOfflineSyncRetryTimer();
    let knownServerLevel = Math.max(1, Math.floor(Number(currentProfile?.offline_level || 1) || 1));

    while (authSession && navigator.onLine !== false) {
      let q = loadOfflineSyncQueue();
      const unsyncedAch = getUnsyncedOfflineAchievements(q.achievements);
      const needsSync = q.pointsDelta > 0 || q.coinsDelta > 0 || unsyncedAch.length > 0 || q.level > knownServerLevel;

      if (!needsSync) {
        try { localStorage.removeItem(OFFLINE_SYNC_QUEUE_KEY); } catch (e) {}
        refreshOfflineProgressUiIfVisible();
        break;
      }

      if (lastOfflineSyncSuccessAtMs > 0) {
        const elapsedSinceLast = Date.now() - lastOfflineSyncSuccessAtMs;
        if (elapsedSinceLast < OFFLINE_SYNC_BATCH_COOLDOWN_MS) {
          refreshOfflineProgressUiIfVisible();
          await waitOfflineSyncDelay(OFFLINE_SYNC_BATCH_COOLDOWN_MS - elapsedSinceLast);
          if (!authSession || navigator.onLine === false) break;
          q = loadOfflineSyncQueue();
        }
      }

      const latestUnsyncedAch = getUnsyncedOfflineAchievements(q.achievements);
      const batchPoints = Math.min(OFFLINE_SYNC_MAX_POINTS_PER_BATCH, Math.max(0, q.pointsDelta));
      const batchCoins = Math.min(OFFLINE_SYNC_MAX_COINS_PER_BATCH, Math.max(0, q.coinsDelta));
      const targetLevel = Math.max(knownServerLevel, q.level);
      const batchLevel = Math.min(targetLevel, knownServerLevel + OFFLINE_SYNC_MAX_LEVEL_STEP);
      const batchAchievements = latestUnsyncedAch.slice(0, OFFLINE_SYNC_MAX_ACHIEVEMENTS);

      if (batchPoints <= 0 && batchCoins <= 0 && batchAchievements.length === 0 && batchLevel <= knownServerLevel) {
        try { localStorage.removeItem(OFFLINE_SYNC_QUEUE_KEY); } catch (e) {}
        refreshOfflineProgressUiIfVisible();
        break;
      }

      const res = await callSupabaseRpc("sync_offline_player_progress", {
        p_offline_level: batchLevel,
        p_points_delta: batchPoints,
        p_coins_delta: batchCoins,
        p_new_achievements: batchAchievements
      });

      if (res && res.ok === true) {
        lastOfflineSyncSuccessAtMs = Date.now();
        knownServerLevel = Math.max(1, Math.floor(Number(res.offline_level || batchLevel) || 1));

        if (currentProfile) {
          currentProfile.offline_level = knownServerLevel;
          currentProfile.offline_points = Number(res.offline_points ?? currentProfile.offline_points ?? 0);
          currentProfile.coins = Number(res.coins ?? currentProfile.coins ?? 0);
          currentProfile.achievements = Array.isArray(res.achievements)
            ? res.achievements
            : sanitizeOfflineAchievementIds([...(currentProfile.achievements || []), ...batchAchievements]);
        }

        const syncedAchSet = new Set([
          ...batchAchievements,
          ...sanitizeOfflineAchievementIds(res.achievements)
        ]);
        const updatedQueue = loadOfflineSyncQueue();
        updatedQueue.pointsDelta = Math.max(0, updatedQueue.pointsDelta - batchPoints);
        updatedQueue.coinsDelta = Math.max(0, updatedQueue.coinsDelta - batchCoins);
        updatedQueue.achievements = updatedQueue.achievements.filter(id => !syncedAchSet.has(id));
        updatedQueue.level = Math.max(knownServerLevel, updatedQueue.level);

        const stillPending =
          updatedQueue.pointsDelta > 0 ||
          updatedQueue.coinsDelta > 0 ||
          updatedQueue.achievements.length > 0 ||
          updatedQueue.level > knownServerLevel;

        if (!stillPending) {
          try { localStorage.removeItem(OFFLINE_SYNC_QUEUE_KEY); } catch (e) {}
          refreshOfflineProgressUiIfVisible();
          break;
        }

        saveOfflineSyncQueue(updatedQueue);
        refreshOfflineProgressUiIfVisible();
        continue;
      }

      if (res?.reason === "cooldown") {
        lastOfflineSyncSuccessAtMs = Date.now();
        refreshOfflineProgressUiIfVisible();
        scheduleOfflineSyncRetry(OFFLINE_SYNC_BATCH_COOLDOWN_MS);
        break;
      }

      if (res?.reason === "level_jump_exceeded") {
        knownServerLevel = 1;
        if (currentProfile) currentProfile.offline_level = 1;
        scheduleOfflineSyncRetry(OFFLINE_SYNC_BATCH_COOLDOWN_MS);
        break;
      }

      if (res?.reason === "unauthenticated") {
        refreshOfflineProgressUiIfVisible();
        break;
      }

      refreshOfflineProgressUiIfVisible();
      scheduleOfflineSyncRetry(OFFLINE_SYNC_TRANSIENT_RETRY_MS);
      break;
    }
  })().finally(() => {
    offlineSyncInFlightPromise = null;
  });

  return offlineSyncInFlightPromise;
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => { flushPendingOfflineProgressSync().catch(() => {}); });
}

async function loadPublicRoomsByCategory(targetCat = "online") {
  if (targetCat === "online") return loadPublic24hRooms();
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,room_category,difficulty,bot_count,max_players,state,closed,deleted_at,admin_locked,admin_deleted&limit=100`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (!res.ok) return [];
    const rows = await res.json().catch(() => []);
    const purged = new Set(getAdminPurgedRooms());
    return (Array.isArray(rows) ? rows : []).filter(r => {
      const cleanPin = String(r.pin || "").trim().toUpperCase();
      if (!cleanPin || purged.has(cleanPin) || r.deleted_at || r.admin_deleted || r.state?.adminDeleted) return false;
      if (r.closed || r.state?.closed || r.admin_locked || r.state?.adminLocked) return false;
      const cat = r.room_category || r.state?.roomCategory || "online";
      return cat === targetCat;
    });
  } catch (e) {
    return [];
  }
}

async function renderOfflineSoloRoute() {
  await ensurePublishedStoriesLoaded(false).catch(() => {});
  if (authSession && navigator.onLine !== false) {
    await flushPendingOfflineProgressSync().catch(() => {});
  }
  const q = loadOfflineSyncQueue();
  const levelEl = document.getElementById("offlineMyLevelKpi");
  const ptsEl = document.getElementById("offlineMyPointsKpi");
  const syncEl = document.getElementById("offlineSyncStateKpi");
  const statusEl = document.getElementById("offlineProgressStatusText");

  const curLevel = authSession ? Math.max(Number(currentProfile?.offline_level || 1), Number(q.level || 1)) : 1;
  const curPts = authSession ? (Number(currentProfile?.offline_points || 0) + Number(q.pointsDelta || 0)) : 0;
  if (levelEl) levelEl.textContent = String(curLevel);
  if (ptsEl) ptsEl.textContent = String(curPts);
  if (syncEl) {
    if (!authSession) syncEl.textContent = "Sem conta";
    else if (navigator.onLine === false) syncEl.textContent = "Aguardando rede";
    else if (hasPendingOfflineSyncWork(q)) syncEl.textContent = "Sincronizando...";
    else syncEl.textContent = "Sincronizado ✅";
  }
  if (statusEl) {
    statusEl.textContent = authSession
      ? "Progresso ligado à sua conta! Jogue os níveis e seus pontos serão salvos no Ranking Offline (mesmo se ficar sem internet)."
      : "Você está sem conta: pode jogar livremente, mas o progresso dos níveis não fica salvo ao sair.";
  }

  const grid = document.getElementById("roomsOfflineSoloGrid");
  if (grid) {
    const rooms = await loadPublicRoomsByCategory("offline_solo");
    const hasSolo01 = rooms.some(r => String(r.pin || "").trim().toUpperCase() === "SOLO01");
    const listToRender = hasSolo01
      ? rooms
      : [{ pin: "SOLO01", difficulty: "ef1_5", state: { roomLabel: "Jornada Oficial Solo por Níveis" } }, ...rooms];
    grid.innerHTML = listToRender.map(r => {
      const rawPin = String(r.pin || "SOLO01").trim().toUpperCase();
      const pin = escapeJsSingle(rawPin);
      const lbl = r.state?.roomLabel || (rawPin === "SOLO01" ? "Jornada Oficial Solo por Níveis" : `Sala ${rawPin}`);
      const diff = (r.difficulty || r.state?.difficulty || "ef1_5").toUpperCase();
      return `
        <div class="room-24h-card">
          <div>
            <div style="font-size:0.76rem; color:var(--success); font-weight:800;">🎯 SOLO POR NÍVEIS • ${escapeHtml(diff)}</div>
            <div style="font-size:1.12rem; font-weight:900; color:var(--gold); margin-top:4px;">${escapeHtml(rawPin)} — ${escapeHtml(lbl)} — Nível ${curLevel}</div>
          </div>
          <button type="button" class="btn-success btn-sm" onclick="startOfflineConfiguredMatch('${pin}', 'offline_solo', '${escapeJsSingle(lbl)}', 0)">▶️ Jogar Nível ${curLevel}</button>
        </div>
      `;
    }).join("");
  }

  const rankBody = document.getElementById("offlineRankingBody");
  if (rankBody) await renderOfflineRankingIntoTbody(rankBody);
}

async function loadOfflineGlobalRankingTable() {
  const tbody = document.getElementById("offlineGlobalRankingBody");
  if (tbody) await renderOfflineRankingIntoTbody(tbody);
}

async function renderOfflineRankingIntoTbody(rankBody) {
  if (!rankBody) return;
  try {
    let list = await callSupabaseRpc("get_offline_leaderboard", {});
    if (!Array.isArray(list)) {
      const rRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=full_name,public_user_id,offline_level,offline_points&offline_points=gt.0&order=offline_points.desc&limit=15`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
      list = rRes.ok ? await rRes.json().catch(() => []) : [];
    }
    rankBody.innerHTML = Array.isArray(list) && list.length
      ? list.map((u, idx) => {
          const dispName = u.player_name || u.full_name || u.public_user_id || "Jogador";
          const avHtml = typeof renderUserAvatarHtml === "function" ? renderUserAvatarHtml(u.avatar_url || "", dispName, "sz-sm") : "";
          const shopBadge = typeof renderShopAvatarBadgeHtml === "function" ? renderShopAvatarBadgeHtml(u.shop_avatar_icon || "") : "";
          const handle = String(u.public_user_id || "").trim();
          const nameHtml = handle
            ? `<a href="/${escapeHtml(handle)}" onclick="event.preventDefault(); navigateToRoute('/${escapeJsSingle(handle)}');" style="color:#f8fafc; font-weight:800; text-decoration:none;">${escapeHtml(dispName)}</a>`
            : `<strong>${escapeHtml(dispName)}</strong>`;
          return `<tr><td><strong>${idx + 1}º</strong></td><td><div class="csi-identity-inline">${avHtml}${nameHtml}${renderVerifiedBadgeHtml(u)}${shopBadge}</div></td><td>Nível ${Number(u.offline_level || 1)}</td><td><strong style="color:var(--gold);">${Number(u.offline_points || 0)}</strong></td></tr>`;
        }).join("")
      : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhum jogador pontuou no Ranking Offline ainda.</td></tr>`;
  } catch (e) {
    rankBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Ranking offline indisponível sem conexão.</td></tr>`;
  }
}

async function renderOfflineBotsRoute() {
  const grid = document.getElementById("roomsOfflineBotsGrid");
  if (!grid) return;
  const rooms = await loadPublicRoomsByCategory("offline_bot");
  if (!rooms.length) {
    grid.innerHTML = `<div class="room-24h-card"><div style="color:var(--text-muted);">Use "Partida Rápida com Bot" acima ou crie novas salas no Painel de Controle.</div></div>`;
    return;
  }
  grid.innerHTML = rooms.map(r => {
    const pin = escapeJsSingle(String(r.pin || "").toUpperCase());
    const lbl = r.state?.roomLabel || `Sala ${r.pin}`;
    const bots = Number(r.bot_count || r.state?.botCount || 3);
    const diff = (r.difficulty || r.state?.difficulty || "normal").toUpperCase();
    return `
      <div class="room-24h-card">
        <div>
          <div style="font-size:0.76rem; color:#e9d5ff; font-weight:800;">🤖 OFFLINE COM BOTS • ${escapeHtml(diff)} • ${bots} BOTS</div>
          <div style="font-size:1.12rem; font-weight:900; color:var(--gold); margin-top:4px;">${escapeHtml(r.pin)} — ${escapeHtml(lbl)}</div>
        </div>
        <button type="button" class="btn-purple btn-sm" onclick="startOfflineConfiguredMatch('${pin}', 'offline_bot', '${escapeJsSingle(lbl)}', ${bots})">▶️ Jogar contra ${bots} bots</button>
      </div>
    `;
  }).join("");
}

function startOfflineConfiguredMatch(pin, category, label, botCount = 0) {
  startOfflineBotSoloMatch(pin, category, label, botCount);
}

async function enterRoomByAccessCodeFromHub() {
  const code = String(document.getElementById("hubAccessCodeInput")?.value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!code || code.length < 3) return toast("Digite um código de acesso válido.");
  const roomRow = await fetchLatestRoomSnapshot(code).catch(() => null);
  if (!roomRow) return toast("Nenhuma sala encontrada com este código.");
  if (isTeacherCreatedSchoolRoom(roomRow)) {
    const codeInput = document.getElementById("escolarCodigoInput");
    if (codeInput) codeInput.value = roomRow.pin;
    return navigateToRoute("/salas/salas-escolares");
  }
  const cat = roomRow.room_category || roomRow.state?.roomCategory || "online";
  if (cat === "online") {
    if (!authSession) { toast("Esta sala é online e exige login."); return navigateToRoute("/entrar"); }
    return enterRoom24h(roomRow.pin, roomRow.state?.roomLabel || `Sala ${roomRow.pin}`, 0);
  }
  if (cat === "offline_solo") return startOfflineConfiguredMatch(roomRow.pin, "offline_solo", roomRow.state?.roomLabel || `Sala ${roomRow.pin}`, 0);
  if (cat === "offline_bot") return startOfflineConfiguredMatch(roomRow.pin, "offline_bot", roomRow.state?.roomLabel || `Sala ${roomRow.pin}`, Number(roomRow.bot_count || roomRow.state?.botCount || 3));
  return navigateToRoute("/salas/salas-escolares");
}

const MEMBER_ACHIEVEMENT_CATALOG = [
  { id: "nivel_1", title: "Primeiro Passo", desc: "Concluiu o Nível 1 no modo offline." },
  { id: "nivel_5", title: "Investigador Experiente", desc: "Alcançou o Nível 5 no modo offline." },
  { id: "online_24h", title: "Conexão 24h", desc: "Participou de uma Sala Online 24h." },
  { id: "coins_50", title: "Colecionador de Moedas", desc: "Acumulou 50 moedas para a loja." }
];

async function renderMemberProfileRoute() {
  const gate = document.getElementById("memberAuthGate");
  const content = document.getElementById("memberDashboardContent");
  if (!authSession) {
    gate?.classList.remove("hidden");
    content?.classList.add("hidden");
    return;
  }
  gate?.classList.add("hidden");
  content?.classList.remove("hidden");

  if (navigator.onLine !== false) {
    await flushPendingOfflineProgressSync().catch(() => {});
  }
  const q = loadOfflineSyncQueue();
  const unlocked = new Set(Array.isArray(currentProfile?.achievements) ? currentProfile.achievements : []);
  document.getElementById("memberKpiPoints").textContent = String(Number(currentProfile?.offline_points || 0) + Number(q.pointsDelta || 0));
  document.getElementById("memberKpiLevel").textContent = String(Math.max(Number(currentProfile?.offline_level || 1), Number(q.level || 1)));
  document.getElementById("memberKpiCoins").textContent = currentProfile?.infinite_coins
    ? "🪙 ∞"
    : `🪙 ${Number(currentProfile?.coins || 0) + Number(q.coinsDelta || 0)}`;
  document.getElementById("memberKpiAchievements").textContent = String(unlocked.size);

  const badgeEl = document.getElementById("memberProfileVerifiedBadge");
  if (badgeEl) badgeEl.innerHTML = renderCurrentUserVerificationBadgeHtml(18);
  if (typeof syncMemberProfilePhotoSectionUi === "function") syncMemberProfilePhotoSectionUi();
  const nameEl = document.getElementById("memberFullNameInput");
  const uidEl = document.getElementById("memberUserIdInput");
  const emailEl = document.getElementById("memberEmailDisplay");
  if (nameEl) nameEl.value = currentProfile?.full_name || "";
  if (uidEl) uidEl.value = currentProfile?.public_user_id || "";
  if (emailEl) emailEl.value = currentProfile?.email || authSession?.user?.email || "";
  const hintEl = document.getElementById("memberPublicLinkHint");
  if (hintEl) {
    const h = String(currentProfile?.public_user_id || "").trim();
    hintEl.innerHTML = h
      ? `🔗 Perfil público: <a href="/${escapeHtml(h)}" onclick="event.preventDefault(); navigateToRoute('/${escapeJsSingle(h)}');" style="color:var(--gold); font-weight:800;">educacaosp.org/${escapeHtml(h)}</a>`
      : `Defina um User ID para ativar seu link público (ex.: educacaosp.org/seu_id).`;
  }

  const achGrid = document.getElementById("memberAchievementsGrid");
  if (achGrid) {
    achGrid.innerHTML = MEMBER_ACHIEVEMENT_CATALOG.map(a => {
      const ok = unlocked.has(a.id);
      return `
        <div class="room-24h-card" style="opacity:${ok ? "1" : "0.55"}; border-color:${ok ? "var(--gold)" : "rgba(148,163,184,0.28)"};">
          <div>
            <div style="font-size:0.76rem; color:${ok ? "var(--gold)" : "#94a3b8"}; font-weight:800;">${ok ? "🏆 DESBLOQUEADA" : "🔒 BLOQUEADA"}</div>
            <div style="font-size:1.05rem; font-weight:900; color:#f8fafc; margin-top:4px;">${escapeHtml(a.title)}</div>
            <div style="font-size:0.82rem; color:#cbd5e1; margin-top:4px;">${escapeHtml(a.desc)}</div>
          </div>
        </div>
      `;
    }).join("");
  }
}

async function saveMemberProfileSettings() {
  if (!authSession) return toast("Faça login primeiro.");
  const fullName = String(document.getElementById("memberFullNameInput")?.value || "").trim();
  const publicUserId = String(document.getElementById("memberUserIdInput")?.value || "").trim();
  if (!fullName) return toast("Informe seu nome.");
  const res = await callSupabaseRpc("update_my_member_profile", {
    p_full_name: fullName,
    p_public_user_id: publicUserId
  });
  if (!res || !res.ok) return toast(res?.message || "Não foi possível salvar os dados.");
  if (currentProfile) {
    currentProfile.full_name = res.full_name || fullName;
    currentProfile.public_user_id = res.public_user_id || publicUserId;
  }
  syncMenuRoleVisibility();
  renderMemberProfileRoute();
  toast("✅ Dados da conta atualizados!");
}

async function updateMemberPassword() {
  if (!authSession?.access_token) return toast("Faça login primeiro.");
  const p1 = String(document.getElementById("memberNewPasswordInput")?.value || "");
  const p2 = String(document.getElementById("memberConfirmPasswordInput")?.value || "");
  if (p1.length < 6) return toast("A nova senha precisa ter pelo menos 6 caracteres.");
  if (p1 !== p2) return toast("As senhas não conferem.");

  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: getHeaders(true),
    body: JSON.stringify({ password: p1 })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return toast(data.msg || data.error_description || "Não foi possível atualizar a senha.");
  document.getElementById("memberNewPasswordInput").value = "";
  document.getElementById("memberConfirmPasswordInput").value = "";
  toast("🔐 Senha atualizada com sucesso!");
}

let activePublicMemberData = null;

async function openPublicMemberProfileRoute(handle) {
  const loadBox = document.getElementById("publicMemberLoadingBox");
  const notFoundBox = document.getElementById("publicMemberNotFoundBox");
  const contentBox = document.getElementById("publicMemberContentBox");
  loadBox?.classList.remove("hidden");
  notFoundBox?.classList.add("hidden");
  contentBox?.classList.add("hidden");

  const res = await callSupabaseRpc("get_public_member_profile", { p_handle: handle });
  loadBox?.classList.add("hidden");
  if (!res || !res.ok || !res.profile) {
    activePublicMemberData = null;
    notFoundBox?.classList.remove("hidden");
    return;
  }
  activePublicMemberData = res;
  contentBox?.classList.remove("hidden");
  renderPublicMemberProfileData();
}

function renderPublicMemberProfileData() {
  if (!activePublicMemberData?.profile) return;
  const p = activePublicMemberData.profile;
  const isSelf = !!(authSession?.user?.id && String(authSession.user.id) === String(p.id));
  const pubAvatarEl = document.getElementById("publicMemberAvatar");
  const shopBadgesArr = Array.isArray(p.shop_badges) ? p.shop_badges : [];
  const eqFrameObj = shopBadgesArr.find(b => b.category === "frame" && b.equipped);
  const eqAvatarObj = shopBadgesArr.find(b => b.category === "avatar" && b.equipped);
  const eqTitleObj = shopBadgesArr.find(b => b.category === "title" && b.equipped);
  if (pubAvatarEl) {
    if (typeof renderAvatarIntoElement === "function") {
      renderAvatarIntoElement(pubAvatarEl, p.avatar_url || "", p.full_name || p.public_user_id || "?", eqFrameObj?.payload?.border || "");
    } else {
      pubAvatarEl.textContent = String(p.full_name || p.public_user_id || "?").trim().slice(0, 2).toUpperCase();
    }
  }
  const verifiedPrimary = renderVerifiedBadgeHtml(p);
  const pubAllBadgesInfo = resolveVerificationBadgesForTarget(p);
  const pubGrantedVerPills = pubAllBadgesInfo.badgeIds.map(id => {
    const bMeta = verificationBadgesById.get(id);
    if (!bMeta) return "";
    const miniSvg = sanitizeVerificationBadgeSvg(bMeta.svg_markup, { sizePx: 13, tooltipText: formatVerificationBadgeTooltip(bMeta) });
    return `<span class="shop-avatar-badge" title="${escapeHtml(formatVerificationBadgeTooltip(bMeta))}" style="border-color:${escapeHtml(bMeta.color || "#38bdf8")}; color:#f8fafc;">${miniSvg}<span>${escapeHtml(bMeta.label)}</span></span>`;
  }).filter(Boolean).join("");
  const discreetShopAvatar = eqAvatarObj && typeof renderShopAvatarBadgeHtml === "function"
    ? renderShopAvatarBadgeHtml(eqAvatarObj.icon || eqAvatarObj.payload?.emoji || "", eqAvatarObj.name || "Selo da Loja")
    : "";
  const discreetTitlePill = eqTitleObj?.payload?.label
    ? `<span class="shop-avatar-badge" style="border-color:${escapeHtml(eqTitleObj.payload.color || "#38bdf8")}; color:${escapeHtml(eqTitleObj.payload.color || "#38bdf8")};">🏷️ ${escapeHtml(eqTitleObj.payload.label)}</span>`
    : "";
  document.getElementById("publicMemberName").innerHTML = `<span class="csi-identity-inline"><span>${escapeHtml(p.full_name || p.public_user_id)}</span>${verifiedPrimary}${discreetShopAvatar}${discreetTitlePill}</span>${pubGrantedVerPills ? `<div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:6px;">${pubGrantedVerPills}</div>` : ""}`;
  document.getElementById("publicMemberHandle").textContent = `@${p.public_user_id || ""}`;

  document.getElementById("publicMemberFollowersKpi").textContent = String(Number(activePublicMemberData.followers_count || 0));
  document.getElementById("publicMemberFollowingKpi").textContent = String(Number(activePublicMemberData.following_count || 0));
  document.getElementById("publicMemberFriendsKpi").textContent = String(Number(activePublicMemberData.friends_count || 0));
  document.getElementById("publicMemberLevelKpi").textContent = String(Number(p.offline_level || 1));
  document.getElementById("publicMemberPointsKpi").textContent = String(Number(p.offline_points || 0));

  const followBtn = document.getElementById("btnPublicMemberFollow");
  const friendBtn = document.getElementById("btnPublicMemberFriend");
  if (followBtn) {
    followBtn.classList.toggle("hidden", isSelf);
    followBtn.textContent = activePublicMemberData.is_following ? "✓ Seguindo" : "➕ Seguir";
  }
  if (friendBtn) {
    friendBtn.classList.toggle("hidden", isSelf);
    const st = activePublicMemberData.friendship_status || "none";
    const dir = activePublicMemberData.friendship_direction || "";
    if (st === "accepted") friendBtn.textContent = "✓ Amigos";
    else if (st === "pending" && dir === "incoming") friendBtn.textContent = "🤝 Aceitar Amizade";
    else if (st === "pending") friendBtn.textContent = "⏳ Solicitação Enviada";
    else friendBtn.textContent = "🤝 Adicionar Amigo";
  }

  const unlocked = new Set(Array.isArray(p.achievements) ? p.achievements : []);
  const achGrid = document.getElementById("publicMemberAchievementsGrid");
  if (achGrid) {
    achGrid.innerHTML = MEMBER_ACHIEVEMENT_CATALOG.map(a => {
      const ok = unlocked.has(a.id);
      return `
        <div class="room-24h-card" style="opacity:${ok ? "1" : "0.5"}; border-color:${ok ? "var(--gold)" : "rgba(148,163,184,0.28)"};">
          <div>
            <div style="font-size:0.76rem; color:${ok ? "var(--gold)" : "#94a3b8"}; font-weight:800;">${ok ? "🏆 DESBLOQUEADA" : "🔒 BLOQUEADA"}</div>
            <div style="font-size:1.05rem; font-weight:900; color:#f8fafc; margin-top:4px;">${escapeHtml(a.title)}</div>
            <div style="font-size:0.82rem; color:#cbd5e1; margin-top:4px;">${escapeHtml(a.desc)}</div>
          </div>
        </div>
      `;
    }).join("");
  }
}

async function handlePublicMemberFollowClick() {
  if (!authSession) { toast("Faça login para seguir este membro."); return navigateToRoute("/entrar"); }
  const targetId = activePublicMemberData?.profile?.id;
  if (!targetId) return;
  const res = await callSupabaseRpc("toggle_follow_member", { p_target_id: targetId });
  if (!res || !res.ok) return toast(res?.message || "Erro ao seguir membro.");
  activePublicMemberData.is_following = !!res.is_following;
  activePublicMemberData.followers_count = Number(res.followers_count || 0);
  renderPublicMemberProfileData();
  toast(res.is_following ? "✅ Agora você está seguindo este membro!" : "Você deixou de seguir este membro.");
}

async function handlePublicMemberFriendClick() {
  if (!authSession) { toast("Faça login para adicionar amigos."); return navigateToRoute("/entrar"); }
  const targetId = activePublicMemberData?.profile?.id;
  if (!targetId) return;
  const curStatus = activePublicMemberData.friendship_status || "none";
  const dir = activePublicMemberData.friendship_direction || "";
  let action = "request";
  if (curStatus === "accepted") action = "remove";
  else if (curStatus === "pending" && dir === "incoming") action = "accept";
  else if (curStatus === "pending") action = "remove";

  const res = await callSupabaseRpc("manage_member_friendship", { p_target_id: targetId, p_action: action });
  if (!res || !res.ok) return toast(res?.message || "Erro ao atualizar amizade.");
  await openPublicMemberProfileRoute(activePublicMemberData.profile.public_user_id);
  toast(res.status === "accepted" ? "🤝 Amizade aceita!" : (res.status === "pending" ? "📩 Solicitação de amizade enviada!" : "Amizade removida."));
}

function copyPublicMemberProfileUrl() {
  const handle = activePublicMemberData?.profile?.public_user_id;
  if (!handle) return;
  const url = `${window.location.origin}/${handle}`;
  try { navigator.clipboard.writeText(url); toast(`🔗 Link copiado: ${url}`); } catch (e) { toast(url); }
}

window.handleAndroidBackGesture = function handleAndroidBackGesture() {
  const focusOverlay = document.getElementById("matchFocusModeOverlay");
  if (focusOverlay && !focusOverlay.classList.contains("hidden")) {
    closeMatchFocusMode();
    return "handled";
  }
  const openModal = Array.from(document.querySelectorAll(".modal-backdrop")).find(m => !m.classList.contains("hidden"));
  if (openModal && openModal.id !== "twoMinMathModal" && openModal.id !== "recompositionChoiceModal" && openModal.id !== "orientationReviewModal") {
    openModal.classList.add("hidden");
    return "handled";
  }
  if (isStudentInActiveArena()) {
    leaveCurrentMatchToHub();
    return "handled";
  }
  const curPath = String(window.location.pathname || "/").replace(/\/+$/, "") || "/";
  if (curPath !== "/") {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigateToRoute("/", true);
    }
    return "handled";
  }
  return "exit";
};

async function restoreMatchIfSavedAfterReload() {
  if (!authSession || isTeacherOnlyUser()) return;
  if (extractRoomSlugInfo(window.location.pathname) || parseControlRoutePtBr(window.location.pathname)) return;
  try {
    const raw = localStorage.getItem(ACTIVE_MATCH_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved?.pin || !saved?.nick) return;
    if (saved.isOffline) {
      await startOfflineBotSoloMatch(saved.pin, saved.category || "offline_solo", saved.label || "Modo Offline", Number(saved.botCount || 0));
      return;
    }
    const row = ensureRoomRowHasGrid(await fetchLatestRoomSnapshot(saved.pin));
    if (!row || !row.state?.grid) { clearSavedMatchContext(); return; }
    const pKey = makePlayerKey(saved.nick, saved.cls || "Geral");
    const check = canPlayerEnterRoom(row, pKey);
    if (!check.allowed) { clearSavedMatchContext(); return; }
    await activatePlayerArena(saved.pin, saved.nick, saved.cls || "Geral", row, true, saved.slugRoute || slugifyRoomPath(saved.pin, row.state.roomLabel || ""));
  } catch (e) {}
}

function isStudentInActiveArena() { return !!(activeRoomState && activePlayerNick && !document.getElementById("activeArenaSection")?.classList.contains("hidden")); }

const SEEN_HINT_EVENTS_KEY = "csi_seen_hint_events_v1";

function hasHintEventBeenShown(ev) {
  const evId = ev?.id ? String(ev.id) : "";
  if (!evId) return false;
  try {
    const raw = localStorage.getItem(SEEN_HINT_EVENTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) && list.includes(evId);
  } catch (e) {
    return false;
  }
}

function markHintEventAsShown(ev) {
  const evId = ev?.id ? String(ev.id) : "";
  if (!evId) return;
  try {
    const raw = localStorage.getItem(SEEN_HINT_EVENTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list) ? list.filter(x => x !== evId) : [];
    next.push(evId);
    if (next.length > 80) next.splice(0, next.length - 80);
    localStorage.setItem(SEEN_HINT_EVENTS_KEY, JSON.stringify(next));
  } catch (e) {}
}

function resolveWordInitialCoord(wordUpper) {
  const cleanWord = String(wordUpper || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  if (!cleanWord || !Array.isArray(activeRoomState?.grid)) return null;
  const verifyPlacement = (pl) => {
    if (!pl || !Array.isArray(pl.coords) || pl.coords.length !== cleanWord.length) return null;
    const spelled = pl.coords.map(coord => {
      const [rr, cc] = String(coord).split(",").map(Number);
      return String(activeRoomState.grid?.[rr]?.[cc] || "").toUpperCase();
    }).join("");
    if (spelled === cleanWord) return String(pl.coords[0]);
    const spelledRev = spelled.split("").reverse().join("");
    if (spelledRev === cleanWord) return String(pl.coords[pl.coords.length - 1]);
    return null;
  };

  let matched = (activeRoomState?.wordPlacements || []).find(p => String(p.word || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase() === cleanWord);
  const valid1 = verifyPlacement(matched);
  if (valid1) return valid1;

  ensureWordPlacementExists(cleanWord, true);
  matched = (activeRoomState?.wordPlacements || []).find(p => String(p.word || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase() === cleanWord);
  const valid2 = verifyPlacement(matched);
  if (valid2) return valid2;

  return null;
}

function blinkWordInitialOnBoard(wordUpper, displayLabel = "") {
  const coordKey = resolveWordInitialCoord(wordUpper);
  if (!coordKey) return;
  const [r, c] = coordKey.split(",").map(Number);
  const targetCell = document.getElementById("arenaWsGrid")?.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  const focusTargetCell = document.getElementById("focusWsGrid")?.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  document.querySelectorAll(".cell.word-hint-blink").forEach(el => el.classList.remove("word-hint-blink"));
  if (wordHintClearTimeout) clearTimeout(wordHintClearTimeout);
  if (targetCell) targetCell.classList.add("word-hint-blink");
  if (focusTargetCell) focusTargetCell.classList.add("word-hint-blink");
  wordHintClearTimeout = setTimeout(() => document.querySelectorAll(".cell.word-hint-blink").forEach(el => el.classList.remove("word-hint-blink")), 6000);
  showStudentHintBanner(`Dica (${displayLabel || wordUpper}): letra inicial "${wordUpper[0] || ""}" piscando.`);
}

function ensureWordPlacementExists(wordUpper, forceRescan = false) {
  if (!activeRoomState) return;
  const cleanWord = String(wordUpper || "").trim().toUpperCase();
  if (!cleanWord) return;
  if (!Array.isArray(activeRoomState.wordPlacements)) activeRoomState.wordPlacements = [];
  if (forceRescan) {
    activeRoomState.wordPlacements = activeRoomState.wordPlacements.filter(p => String(p.word || "").toUpperCase() !== cleanWord);
  } else {
    const exists = activeRoomState.wordPlacements.some(p => String(p.word || "").toUpperCase() === cleanWord);
    if (exists) return;
  }

  const grid = activeRoomState.grid;
  if (!Array.isArray(grid) || grid.length !== GRID_SIZE) return;
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  for (let r0 = 0; r0 < GRID_SIZE; r0++) {
    for (let c0 = 0; c0 < GRID_SIZE; c0++) {
      for (const [dr, dc] of dirs) {
        const r1 = r0 + dr * (cleanWord.length - 1);
        const c1 = c0 + dc * (cleanWord.length - 1);
        if (r1 < 0 || r1 >= GRID_SIZE || c1 < 0 || c1 >= GRID_SIZE) continue;
        let match = true;
        const coords = [];
        for (let i = 0; i < cleanWord.length; i++) {
          const rr = r0 + dr * i;
          const cc = c0 + dc * i;
          if (String(grid[rr][cc] || "").toUpperCase() !== cleanWord[i]) {
            match = false;
            break;
          }
          coords.push(`${rr},${cc}`);
        }
        if (match) {
          activeRoomState.wordPlacements.push({ word: cleanWord, coords });
          return;
        }
      }
    }
  }
}

function isEventPriorToMatchBoundary(ev) {
  if (!ev?.created_at) return false;
  const evTime = Date.parse(ev.created_at);
  if (Number.isNaN(evTime)) return false;
  const CLOCK_SKEW_TOLERANCE_MS = 10000;
  const endedAt = Number(activeRoomState?.matchEndedAtMs || 0);
  const reopenedAt = Number(activeRoomState?.reopenedAtMs || 0);
  if (ev.event_type === "ADMIN_END_MATCH" && reopenedAt && evTime <= reopenedAt) return true;
  if (endedAt && evTime < (endedAt - CLOCK_SKEW_TOLERANCE_MS)) return true;
  if (reopenedAt && evTime < (reopenedAt - CLOCK_SKEW_TOLERANCE_MS)) return true;
  return false;
}

function applyEventToLocalRoom(ev, opts = {}) {
  if (!activeRoomState || !ev) return;
  const isReplay = !!opts.isReplay;
  const dedupKey = ev.id
    ? `id_${ev.id}`
    : (ev._clientNonce ? `local_${ev._clientNonce}` : `local_${++localNonceCounter}`);

  if (seenEventIds.has(dedupKey)) return;
  seenEventIds.add(dedupKey);
  if (ev.id && ev.id > lastProcessedEventId) lastProcessedEventId = ev.id;

  if (isEventPriorToMatchBoundary(ev)) {
    return;
  }

  if (ev.event_type === "ADMIN_END_MATCH") {
    if (isReplay && activeRoomState.closed === false) {
      return;
    }
    activeRoomState.started = false;
    activeRoomState.ended = true;
    activeRoomState.closed = true;
    activeRoomState.entriesLocked = true;
    activeRoomState.players = {};
    activeRoomState.claimedWords = {};
    if (isStudentInActiveArena()) kickStudentToCodeLobby("A partida foi encerrada.");
    return;
  }

  if (activeRoomState.closed) return;

  if (!activeRoomState.players) activeRoomState.players = {};
  if (!activeRoomState.claimedWords) activeRoomState.claimedWords = {};
  if (!activeRoomState.removedPlayers) activeRoomState.removedPlayers = {};

  const pk = ev.player_key || (ev.player_name ? makePlayerKey(ev.player_name, ev.player_class) : "");
  const myKey = activePlayerNick ? makePlayerKey(activePlayerNick, activePlayerClass) : null;
  const isAdminEvent = String(ev.event_type || "").startsWith("ADMIN_") || String(pk).startsWith("admin_");

  if (!isAdminEvent && pk && !activeRoomState.removedPlayers[pk]) {
    const pl = ensurePlayerEntry(pk, ev.player_name, ev.player_class);
    if (ev.event_type === "CLAIM_WORD" && ev.word) {
      const cleanWord = String(ev.word).trim().toUpperCase();
      if (!pl.eliminated && !pl.eliminatedPermanent && !pl.removedFromRoom && !activeRoomState.claimedWords[cleanWord]) {
        const pts = Number(ev.points || 100);
        activeRoomState.claimedWords[cleanWord] = { by: pl.name, points: pts };
        ensureWordPlacementExists(cleanWord);
        pl.score = Number(pl.score || 0) + pts;
        pl.stageScore = Number(pl.stageScore || 0) + pts;
        if (!Array.isArray(pl.words)) pl.words = [];
        if (!pl.words.includes(cleanWord)) pl.words.push(cleanWord);

        if (activeQuizItem && activeQuizItem.word === cleanWord && (!myKey || pk !== myKey)) {
          activeQuizItem = null;
          closeGrammarQuizModal();
          toast(`Palavra "${cleanWord}" conquistada por ${pl.name}!`);
        }
      }
    } else if (ev.event_type === "MATH_SOLVED" && !pl.eliminated && !pl.eliminatedPermanent && !pl.removedFromRoom) {
      const pts = Number(ev.points || 60);
      pl.score = Number(pl.score || 0) + pts;
      pl.stageScore = Number(pl.stageScore || 0) + pts;
      pl.mathSolved = Number(pl.mathSolved || 0) + 1;
    } else if (ev.event_type === "RECOMP_COMPLETED" && !pl.eliminatedPermanent) {
      pl.eliminated = false;
      pl.penaltyUntilMs = 0;
      const pts = Number(ev.points ?? 50);
      pl.score = Number(pl.score || 0) + pts;
      pl.stageScore = Number(pl.stageScore || 0) + pts;
      if (myKey && pk === myKey) {
        resetRecompState();
        closeRecompositionChoiceModal();
        closeOrientationReviewModal();
      }
    } else if (ev.event_type === "RECOMP_FAILED_ELIMINATED") {
      pl.eliminated = false;
      pl.eliminatedPermanent = true;
      pl.penaltyUntilMs = 0;
      if (myKey && pk === myKey && isStudentInActiveArena()) {
        resetRecompState();
        mathSessionState.active = false;
        mathSessionState.task = null;
        clearPendingMathSession();
        document.getElementById("twoMinMathModal")?.classList.add("hidden");
        closeRecompositionChoiceModal();
        closeOrientationReviewModal();
        if (document.getElementById("eliminatedPlayerModal")?.classList.contains("hidden")) {
          openEliminatedPlayerModal("Você errou 2 vezes na recomposição. Você pode acompanhar a partida sem participar.");
        }
      }
    }
  }

  if (ev.event_type === "ADMIN_START_MATCH") {
    if (!isReplay) {
      activeRoomState.started = true;
      activeRoomState.ended = false;
      activeRoomState.closed = false;
      activeRoomState.mathCycleStartMs = Date.now();
      lastTriggeredRoomMathCycle = 0;
      if (isStudentInActiveArena()) syncEliminationPenaltyUi();
    }
  } else if (ev.event_type === "ADMIN_NEW_MATCH") {
    const nextIdx = typeof ev.bonus_points === "number" && ev.bonus_points >= 0 ? Number(ev.bonus_points) : (((activeRoomState.storyIdx || 0) + 1) % STORIES.length);
    const stObj = STORIES[nextIdx % STORIES.length];
    const builtNext = buildWordSearchMatrix(`${activeRoomPin}_m_${nextIdx}_${ev.id || Date.now()}`, stObj.words);
    activeRoomState.started = false;
    activeRoomState.ended = false;
    activeRoomState.closed = false;
    activeRoomState.entriesLocked = false;
    activeRoomState.stage = 1;
    activeRoomState.storyIdx = nextIdx;
    activeRoomState.grid = builtNext.grid;
    activeRoomState.wordPlacements = builtNext.placements;
    activeRoomState.claimedWords = {};
    activeRoomState.removedPlayers = {};
    activeRoomState.mathCycleStartMs = Date.now();
    lastTriggeredRoomMathCycle = 0;
    autoStageAdvanceInFlight = false;
    Object.keys(activeRoomState.players || {}).forEach(k => {
      if (activeRoomState.players[k]) {
        activeRoomState.players[k].score = 0;
        activeRoomState.players[k].stageScore = 0;
        activeRoomState.players[k].words = [];
        activeRoomState.players[k].mathSolved = 0;
        activeRoomState.players[k].eliminated = false;
        activeRoomState.players[k].eliminatedPermanent = false;
        activeRoomState.players[k].penaltyUntilMs = 0;
      }
    });
    if (isStudentInActiveArena()) {
      resetRecompState();
      mathSessionState.active = false;
      mathSessionState.task = null;
      clearPendingMathSession();
      document.getElementById("twoMinMathModal")?.classList.add("hidden");
      closeOrientationReviewModal();
      closeRecompositionChoiceModal();
      closeEliminatedPlayerModal();
      closePodiumClassificationModal();
      renderArenaBoard(true);
      toast("🔄 Nova partida iniciada! Pontos e grade zerados.");
    }
  } else if (ev.event_type === "ADMIN_REVERT_STAGE") {
    if (isStudentInActiveArena()) {
      resetRecompState();
      mathSessionState.active = false;
      mathSessionState.task = null;
      clearPendingMathSession();
      document.getElementById("twoMinMathModal")?.classList.add("hidden");
      closeOrientationReviewModal();
      closeRecompositionChoiceModal();
      closeEliminatedPlayerModal();
      closePodiumClassificationModal();
      renderArenaBoard(true);
      syncEliminationPenaltyUi();
      toast(`⬅️ O professor retornou para a Fase ${activeRoomState?.stage || 1}. Pontos e progresso restaurados!`);
    }
  } else if (ev.event_type === "ADMIN_SHOW_PODIUM") {
    activeRoomState.started = false;
    activeRoomState.ended = true;
    const sortedList = getRankSortedPlayersForStage();
    if (isStudentInActiveArena()) {
      openPodiumClassificationModal(sortedList, "🏆 3 Ganhadores da Partida");
    }

var tocaiaLockCalloutTimer = (typeof tocaiaLockCalloutTimer !== "undefined") ? tocaiaLockCalloutTimer : null;
var powerupRoundLockerName = (typeof powerupRoundLockerName !== "undefined") ? powerupRoundLockerName : "";
var powerupRoundLockUntilMs = (typeof powerupRoundLockUntilMs !== "undefined") ? Number(powerupRoundLockUntilMs || 0) : 0;

function resolveCleanPlayerName(ev, fallbackPlayersObj) {
  const forbiddenLabels = new Set([
    "comunicação & divulgação",
    "comunicacao & divulgacao",
    "admin_system",
    "um jogador",
    "jogador"
  ]);

  const playersMap = (fallbackPlayersObj && typeof fallbackPlayersObj === "object")
    ? fallbackPlayersObj
    : (activeRoomState?.players && typeof activeRoomState.players === "object" ? activeRoomState.players : {});

  const pKey = String(ev?.player_key || "").trim();
  const matchedByKey = pKey
    ? (playersMap[pKey] || Object.values(playersMap).find(p => String(p?.key || p?.id || p?.user_id || "") === pKey))
    : null;

  const curRec = (typeof getCurrentPlayerRecord === "function") ? getCurrentPlayerRecord() : null;
  const isSelf = !!(pKey && curRec && (String(curRec.key || curRec.id || "") === pKey || String(authSession?.user?.id || "") === pKey));

  const candidates = [
    ev?.player_name,
    matchedByKey?.name,
    matchedByKey?.player_name,
    matchedByKey?.nick,
    isSelf ? (curRec?.name || curRec?.player_name || curRec?.nick) : "",
    isSelf ? (authSession?.user?.user_metadata?.full_name || authSession?.user?.user_metadata?.name) : ""
  ];

  for (const cand of candidates) {
    const txt = String(cand || "").trim();
    if (!txt) continue;
    if (forbiddenLabels.has(txt.toLowerCase())) continue;
    return txt;
  }

  return "Jogador";
}

function resolvePowerupLockerBadge(ev, lockerName) {
  const directBadge = String(
    ev?.player_badge || ev?.badge || ev?.seal || ev?.selo || ev?.title || ev?.role_badge || ""
  ).trim();
  if (directBadge) return directBadge;

  const playersList = Array.isArray(activeRoomState?.players)
    ? activeRoomState.players
    : (activeRoomState?.players && typeof activeRoomState.players === "object"
        ? Object.values(activeRoomState.players)
        : []);

  const matched = playersList.find(p => {
    const pName = String(p?.name || p?.player_name || p?.nick || "").trim();
    const sameId = (ev?.player_key && (p?.key === ev.player_key || p?.id === ev.player_key)) ||
                   (ev?.player_id && p?.id && String(p.id) === String(ev.player_id)) ||
                   (ev?.user_id && p?.user_id && String(p.user_id) === String(ev.user_id));
    return sameId || (lockerName && pName.toLowerCase() === lockerName.toLowerCase());
  });

  return String(matched?.badge || matched?.seal || matched?.selo || matched?.title || "").trim();
}

function computePersistentLockUntilMs(ev, secs) {
  const durationMs = Math.max(1, Number(secs || 30)) * 1000;
  const roomPin = String(ev?.room_pin || activeRoomPin || activeRoomState?.pin || "ROOM").trim().toUpperCase();
  const evId = String(ev?.id || ev?.event_id || "").trim();
  const storageKey = `tocaia_lock_until_${roomPin}`;

  let createdMs = 0;
  if (ev?.created_at) {
    const parsed = Date.parse(String(ev.created_at));
    if (!Number.isNaN(parsed)) createdMs = parsed;
  } else if (typeof ev?.timestamp === "number" && ev.timestamp > 0) {
    createdMs = ev.timestamp < 1e12 ? ev.timestamp * 1000 : ev.timestamp;
  }

  // Se o evento tiver timestamp de criação no banco, usa o tempo real restante a partir dele
  if (createdMs > 0) {
    return createdMs + durationMs;
  }

  // Caso não tenha timestamp, persiste o prazo inicial por sala no localStorage para não resetar no F5
  try {
    const rawSaved = localStorage.getItem(storageKey);
    if (rawSaved) {
      const savedObj = JSON.parse(rawSaved);
      if (savedObj && Number(savedObj.untilMs || 0) > Date.now() && (!evId || savedObj.evId === evId)) {
        return Number(savedObj.untilMs);
      }
    }
    const newUntil = Date.now() + durationMs;
    localStorage.setItem(storageKey, JSON.stringify({ evId, untilMs: newUntil, lockerName: String(powerupRoundLockerName || "Jogador").trim() }));
    return newUntil;
  } catch (_) {
    return Date.now() + durationMs;
  }
}

function showRoundLockCallout(playerName, badgeText, secs = 30) {
function resolveCleanPlayerName(ev, fallbackPlayersObj) {
  const forbiddenLabels = new Set([
    "comunicação & divulgação",
    "comunicacao & divulgacao",
    "admin_system",
    "um jogador",
    "jogador"
  ]);
  const playersMap = (fallbackPlayersObj && typeof fallbackPlayersObj === "object")
    ? fallbackPlayersObj
    : (typeof activeRoomState !== "undefined" && activeRoomState?.players && typeof activeRoomState.players === "object"
        ? activeRoomState.players
        : {});
  const pKey = String(ev?.player_key || "").trim();
  const matchedByKey = pKey
    ? (playersMap[pKey] || Object.values(playersMap).find(p => String(p?.key || p?.id || p?.user_id || "") === pKey))
    : null;
  const curRec = (typeof getCurrentPlayerRecord === "function") ? getCurrentPlayerRecord() : null;
  const isSelf = !!(pKey && curRec && (String(curRec.key || curRec.id || "") === pKey || (typeof authSession !== "undefined" && String(authSession?.user?.id || "") === pKey)));
  const candidates = [
    ev?.player_name,
    matchedByKey?.name,
    matchedByKey?.player_name,
    matchedByKey?.nick,
    isSelf ? (curRec?.name || curRec?.player_name || curRec?.nick) : "",
    isSelf && typeof authSession !== "undefined" ? (authSession?.user?.user_metadata?.full_name || authSession?.user?.user_metadata?.name) : ""
  ];
  for (const cand of candidates) {
    const txt = String(cand || "").trim();
    if (!txt) continue;
    if (forbiddenLabels.has(txt.toLowerCase())) continue;
    return txt;
  }
  return "Jogador";
}
window.resolveCleanPlayerName = resolveCleanPlayerName;
  const cleanName = (function(_ev,_players){ const _bad = new Set(["comunicação & divulgação","comunicacao & divulgacao","admin_system","um jogador","jogador"]); const _map = (_players && typeof _players === "object") ? _players : ((typeof activeRoomState !== "undefined" && activeRoomState?.players && typeof activeRoomState.players === "object") ? activeRoomState.players : {}); const _k = String(_ev?.player_key || "").trim(); const _m = _k ? (_map[_k] || Object.values(_map).find(p => String(p?.key || p?.id || p?.user_id || "") === _k)) : null; const _cands = [_ev?.player_name, _m?.name, _m?.player_name, _m?.nick]; for (const _c of _cands) { const _t = String(_c || "").trim(); if (_t && !_bad.has(_t.toLowerCase())) return _t; } return "Jogador"; })({ player_name: playerName });
  const cleanBadge = String(badgeText || "").trim();
  const durationSec = Math.max(1, Number(secs || 30));

  let el = document.getElementById("tocaiaLockCallout");
  if (!el) {
    el = document.createElement("div");
    el.id = "tocaiaLockCallout";
    el.className = "tocaia-lock-callout";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "assertive");
    document.body.appendChild(el);
  }

  if (tocaiaLockCalloutTimer) {
    clearTimeout(tocaiaLockCalloutTimer);
    tocaiaLockCalloutTimer = null;
  }

  el.classList.remove("is-leaving");

  const badgeHtml = cleanBadge
    ? `<span class="tocaia-lock-callout__badge">${cleanBadge}</span>`
    : "";

  el.innerHTML = `<div class="tocaia-lock-callout__header"><span class="tocaia-lock-callout__name">${cleanName}</span>${badgeHtml}</div><div class="tocaia-lock-callout__sub">Ativou bloqueio do game ${durationSec}s</div>`;

  el.style.animation = "none";
  void el.offsetWidth;
  el.style.animation = "";

  const hideAfterMs = Math.min(durationSec * 1000, 3600);
  tocaiaLockCalloutTimer = setTimeout(() => {
    const target = document.getElementById("tocaiaLockCallout");
    if (!target) return;
    target.classList.add("is-leaving");
    setTimeout(() => {
      target.remove();
    }, 300);
  }, hideAfterMs);
}

window.resolveCleanPlayerName = resolveCleanPlayerName;
window.resolvePowerupLockerBadge = resolvePowerupLockerBadge;
window.computePersistentLockUntilMs = computePersistentLockUntilMs;
window.showRoundLockCallout = showRoundLockCallout;
  } else if (ev.event_type === "POWERUP_LOCK_ROUND") {
    const secs = Number(ev.bonus_points || ev.duration_seconds || 30);
    powerupRoundLockerName = (function(_ev,_players){ const _bad = new Set(["comunicação & divulgação","comunicacao & divulgacao","admin_system","um jogador","jogador"]); const _map = (_players && typeof _players === "object") ? _players : ((typeof activeRoomState !== "undefined" && activeRoomState?.players && typeof activeRoomState.players === "object") ? activeRoomState.players : {}); const _k = String(_ev?.player_key || "").trim(); const _m = _k ? (_map[_k] || Object.values(_map).find(p => String(p?.key || p?.id || p?.user_id || "") === _k)) : null; const _cands = [_ev?.player_name, _m?.name, _m?.player_name, _m?.nick]; for (const _c of _cands) { const _t = String(_c || "").trim(); if (_t && !_bad.has(_t.toLowerCase())) return _t; } return "Jogador"; })(ev, activeRoomState?.players);
function computePersistentLockUntilMs(ev, secs) {
  const durationMs = Math.max(1, Number(secs || 30)) * 1000;
  const roomPin = String(ev?.room_pin || (typeof activeRoomPin !== "undefined" ? activeRoomPin : "") || (typeof activeRoomState !== "undefined" ? activeRoomState?.pin : "") || "ROOM").trim().toUpperCase();
  const evId = String(ev?.id || ev?.event_id || "").trim();
  const storageKey = `tocaia_lock_until_${roomPin}`;

  let createdMs = 0;
  if (ev?.created_at) {
    const parsed = Date.parse(String(ev.created_at));
    if (!Number.isNaN(parsed)) createdMs = parsed;
  } else if (typeof ev?.timestamp === "number" && ev.timestamp > 0) {
    createdMs = ev.timestamp < 1e12 ? ev.timestamp * 1000 : ev.timestamp;
  }

  if (createdMs > 0) {
    return createdMs + durationMs;
  }

  try {
    const rawSaved = localStorage.getItem(storageKey);
    if (rawSaved) {
      const savedObj = JSON.parse(rawSaved);
      if (savedObj && Number(savedObj.untilMs || 0) > Date.now() && (!evId || savedObj.evId === evId)) {
        return Number(savedObj.untilMs);
      }
    }
    const newUntil = Date.now() + durationMs;
    localStorage.setItem(storageKey, JSON.stringify({ evId, untilMs: newUntil }));
    return newUntil;
  } catch (_) {
    return Date.now() + durationMs;
  }
}
window.computePersistentLockUntilMs = computePersistentLockUntilMs;
    const _isSelfLock = isCurrentPlayerRoundLocker(ev, powerupRoundLockerName);
    window.__csiIsSelfRoundLocker = !!_isSelfLock;
    if (_isSelfLock) {
          powerupRoundLockUntilMs = 0;
          try {
            const _rPin = String((ev && ev.room_pin) || (typeof activeRoomPin !== "undefined" ? activeRoomPin : "") || (typeof activeRoomState !== "undefined" && activeRoomState ? activeRoomState.pin : "") || "ROOM").trim().toUpperCase();
            localStorage.removeItem("tocaia_lock_until_" + _rPin);
          } catch (_) {}
          if (typeof syncEliminationPenaltyUi === "function") syncEliminationPenaltyUi();
        } else {
          powerupRoundLockUntilMs = computePersistentLockUntilMs(ev, secs);
          if (typeof syncEliminationPenaltyUi === "function") syncEliminationPenaltyUi();
        }
    const remNowSec = Math.max(1, Math.ceil((powerupRoundLockUntilMs - Date.now()) / 1000));
    const lockerBadge = (function(){
      var _e = (typeof ev !== "undefined") ? ev : null;
      var _l = String((typeof powerupRoundLockerName !== "undefined" ? powerupRoundLockerName : "") || "").trim();
      var _d = String((_e && (_e.player_badge || _e.badge || _e.seal || _e.selo || _e.title || _e.role_badge)) || "").trim();
      var _badgeId = "";
      if (!_d) {
        var _keysToCheck = [_l.toLowerCase(), String((_e && _e.player_name) || "").trim().toLowerCase(), String((_e && _e.player_key) || "").trim().toLowerCase()].filter(Boolean);
        if (typeof verifiedBadgeByName !== "undefined" && verifiedBadgeByName && typeof verifiedBadgeByName.get === "function") {
          for (var _i = 0; _i < _keysToCheck.length; _i++) {
            var _hitName = verifiedBadgeByName.get(_keysToCheck[_i]);
            if (_hitName) { _badgeId = String(_hitName).toLowerCase(); break; }
          }
        }
        if (!_badgeId && typeof verifiedBadgeByHandle !== "undefined" && verifiedBadgeByHandle && typeof verifiedBadgeByHandle.get === "function") {
          for (var _j = 0; _j < _keysToCheck.length; _j++) {
            var _hKey = _keysToCheck[_j].replace(/^@+/, "");
            var _hitHandle = verifiedBadgeByHandle.get(_hKey) || verifiedBadgeByHandle.get("@" + _hKey);
            if (_hitHandle) { _badgeId = String(_hitHandle).toLowerCase(); break; }
          }
        }
        if (_badgeId) {
          var _meta = (typeof verificationBadgesById !== "undefined" && verificationBadgesById && typeof verificationBadgesById.get === "function")
            ? verificationBadgesById.get(_badgeId)
            : (Array.isArray(typeof verificationBadgesCatalog !== "undefined" ? verificationBadgesCatalog : null)
                ? verificationBadgesCatalog.find(function(b){ return String(b && b.id || "").toLowerCase() === _badgeId; })
                : null);
          if (_meta) {
            if (_meta.label || _meta.name) {
              var _lbl = String(_meta.label || _meta.name).trim();
              if (_lbl.length <= 80 && !/data:image|base64,/i.test(_lbl)) return _lbl;
            }
            if (_meta.svg_markup && typeof sanitizeVerificationBadgeSvg === "function") {
              var _svg = sanitizeVerificationBadgeSvg(_meta.svg_markup, { sizePx: 18, tooltipText: _meta.label || _meta.name || "Selo" });
              if (_svg && _svg.length <= 2500) return _svg;
            }
          }
        }
      }
      if (_d) {
        if (_d.length <= 80 && !/data:image|base64,/i.test(_d)) return _d;
        var _altMatch = _d.match(/alt=["']([^"']{1,80})["']/i);
        if (_altMatch && _altMatch[1] && !/data:image|base64,/i.test(_altMatch[1])) return _altMatch[1].trim();
      }
      var _st = (typeof activeRoomState !== "undefined") ? activeRoomState : null;
      var _po = (_st && _st.players && typeof _st.players === "object") ? _st.players : {};
      var _arr = Array.isArray(_po) ? _po : Object.values(_po);
      for (var _k = 0; _k < _arr.length; _k++) {
        var _p = _arr[_k];
        if (!_p) continue;
        var _pn = String(_p.name || _p.player_name || _p.nick || "").trim();
        var _sameId = (_e && _e.player_key && (_p.key === _e.player_key || _p.id === _e.player_key)) || (_e && _e.player_id && _p.id && String(_p.id) === String(_e.player_id)) || (_e && _e.user_id && _p.user_id && String(_p.user_id) === String(_e.user_id));
        if (_sameId || (_l && _pn.toLowerCase() === _l.toLowerCase())) {
          var _b = String(_p.badge || _p.seal || _p.selo || _p.title || "").trim();
          if (_b && _b.length <= 80 && !/data:image|base64,/i.test(_b)) return _b;
        }
      }
      return "";
    })();
    const _plainBadgeText = String(lockerBadge || "").replace(/<[^>]*>/g, "").trim(); const badgeSuffixText = (_plainBadgeText && _plainBadgeText.length <= 80 && !/data:image|base64,/i.test(_plainBadgeText)) ? ` (${""}{_plainBadgeText})` : "";
    if (!window.__csiIsSelfRoundLocker && Date.now() < powerupRoundLockUntilMs) {
      (function(_n,_b,_s){ var _fn = (typeof showRoundLockCallout === "function") ? showRoundLockCallout : ((typeof window !== "undefined" && typeof window.showRoundLockCallout === "function") ? window.showRoundLockCallout : null); if (_fn) return _fn(_n,_b,_s); var _name = String(_n || "Jogador").trim() || "Jogador"; var _badge = String(_b || "").trim(); var _sec = Math.max(1, Number(_s || 30)); var _el = document.getElementById("tocaiaLockCallout"); if (!_el) { _el = document.createElement("div"); _el.id = "tocaiaLockCallout"; _el.className = "tocaia-lock-callout"; _el.setAttribute("role", "status"); _el.setAttribute("aria-live", "assertive"); document.body.appendChild(_el); } if (window.__tocaiaLockTimer) { clearTimeout(window.__tocaiaLockTimer); window.__tocaiaLockTimer = null; } _el.classList.remove("is-leaving"); var _bh = (typeof buildLockPlayerBadgesHtml === "function") ? buildLockPlayerBadgesHtml(_name, _badge) : (_badge ? "<span class=\"tocaia-lock-callout__badge\">" + _badge + "</span>" : ""); _el.innerHTML = `<div class="tocaia-lock-callout__header"><span class="tocaia-lock-callout__name">${_name}</span>${_bh}</div><div class="tocaia-lock-callout__sub">Ativou bloqueio do game ${_sec}s</div>`; _el.style.animation = "none"; void _el.offsetWidth; _el.style.animation = ""; var _ms = Math.min(_sec * 1000, 3600); window.__tocaiaLockTimer = setTimeout(function(){ var _t = document.getElementById("tocaiaLockCallout"); if (!_t) return; _t.classList.add("is-leaving"); setTimeout(function(){ _t.remove(); }, 300); }, _ms); })(powerupRoundLockerName, lockerBadge, remNowSec);
      toast(`🔒 ${powerupRoundLockerName}${badgeSuffixText} ativou Bloqueio de Rodada por ${remNowSec}s!`);
    }
  } else if (ev.event_type === "POWERUP_MATH_DOUBT") {
    const secs = Number(ev.bonus_points || ev.duration_seconds || 12);
    toast(`🧮 ${ev.player_name || "Um jogador"} ativou Matemática da Dúvida (${secs}s)!`);
  } else if (ev.event_type === "POWERUP_STEAL_WORD") {
    toast(`🕵️ ${ev.player_name || "Um jogador"} ativou Rouba Palavra!`);
  } else if (ev.event_type === "ADMIN_BONUS_POINTS") {
    const tKey = ev.target_player_key || pk;
    const targetPlayer = activeRoomState.players[tKey];
    if (targetPlayer) {
      const addPts = Number(ev.bonus_points ?? ev.points ?? 50);
      targetPlayer.score = Number(targetPlayer.score || 0) + addPts;
      targetPlayer.stageScore = Number(targetPlayer.stageScore || 0) + addPts;
    }
  } else if (ev.event_type === "ADMIN_REVIVE_PLAYER") {
    const tKey = ev.target_player_key || pk;
    if (activeRoomState.removedPlayers?.[tKey]) delete activeRoomState.removedPlayers[tKey];
    if (activeRoomState.players[tKey]) {
      activeRoomState.players[tKey].eliminated = false;
      activeRoomState.players[tKey].eliminatedPermanent = false;
      activeRoomState.players[tKey].removedFromRoom = false;
      activeRoomState.players[tKey].penaltyUntilMs = 0;
      if (myKey && tKey === myKey) {
        resetRecompState();
        mathSessionState.active = false;
        clearPendingMathSession();
        document.getElementById("twoMinMathModal")?.classList.add("hidden");
        closeRecompositionChoiceModal();
        closeEliminatedPlayerModal();
        closeOrientationReviewModal();
        toast("🎉 Você foi recolocado e já pode voltar a jogar.");
      }
    }
  } else if (ev.event_type === "ADMIN_ELIMINATE_PLAYER") {
    const tKey = ev.target_player_key || pk;
    if (activeRoomState.players[tKey]) {
      activeRoomState.players[tKey].eliminated = false;
      activeRoomState.players[tKey].eliminatedPermanent = true;
      activeRoomState.players[tKey].penaltyUntilMs = 0;
      if (myKey && tKey === myKey && isStudentInActiveArena()) {
        resetRecompState();
        mathSessionState.active = false;
        mathSessionState.task = null;
        clearPendingMathSession();
        document.getElementById("twoMinMathModal")?.classList.add("hidden");
        closeRecompositionChoiceModal();
        closeOrientationReviewModal();
        openEliminatedPlayerModal("Você foi eliminado da partida. Você está no modo de visualização e pode acompanhar os outros jogando, mas não pode participar até ser recolocado.");
      }
    }
  } else if (ev.event_type === "ADMIN_REMOVE_PLAYER") {
    const tKey = ev.target_player_key || pk;
    if (tKey) {
      if (activeRoomState.players[tKey]) delete activeRoomState.players[tKey];
      activeRoomState.removedPlayers[tKey] = Date.now();
    }
    if (myKey && tKey === myKey && isStudentInActiveArena()) kickStudentToCodeLobby("Você foi removido da sala.");
  } else if (ev.event_type === "ADMIN_SPIN_BOARD" && isStudentInActiveArena() && !isReplay) {
    const spinCycle = Number(ev.bonus_points ?? activeRoomState?.boardShuffleCycleOffset ?? 1);
    const stageNum = Number(activeRoomState?.stage || 1);
    const models = ensureStageBoardModelsPool(stageNum);
    if (models.length) {
      const nextBoard = models[Math.abs(spinCycle) % models.length];
      if (nextBoard) {
        activeRoomState.grid = nextBoard.grid;
        activeRoomState.wordPlacements = nextBoard.wordPlacements;
        activeRoomState.boardShuffleCycleOffset = spinCycle;
        activeRoomState.boardShuffleStartMs = Date.now();
        activeBoardShuffleCycle = 0;
        lastTriggeredBoardShuffleCycle = 0;
        tapStartCoord = null;
        document.querySelectorAll("#arenaWsGrid .cell.selected, #focusWsGrid .cell.selected, .cell.word-hint-blink").forEach(c => {
          c.classList.remove("selected");
          c.classList.remove("word-hint-blink");
        });
        renderArenaBoard(true);
        toast("🌀 O professor girou o tabuleiro! Cronômetro reiniciado.");
      }
    }
  } else if (ev.event_type === "ADMIN_SEND_HINT_WORD" && ev.word && isStudentInActiveArena() && !isReplay) {
    const evAgeMs = ev.created_at ? (Date.now() - new Date(ev.created_at).getTime()) : 0;
    if (evAgeMs <= 20000 && !hasHintEventBeenShown(ev)) {
      markHintEventAsShown(ev);
      blinkWordInitialOnBoard(String(ev.word).trim().toUpperCase(), ev.target_player_key || "");
    }
  } else if (ev.event_type === "ADMIN_SEND_HINT" && isStudentInActiveArena()) {
    const tKey = ev.target_player_key || pk;
    if (!tKey || (myKey && tKey === myKey)) showStudentHintBanner(String(ev.word || "Atenção à frase.").trim());
  } else if ((ev.event_type === "ADMIN_TRIGGER_RECOMP" || ev.event_type === "ADMIN_TRIGGER_MATH" || ev.event_type === "ADMIN_TRIGGER_ORIENTATION") && isStudentInActiveArena() && !isReplay) {
    const tKey = ev.target_player_key || "";
    if (!tKey || (myKey && tKey === myKey)) {
      const cmdType = ev.event_type === "ADMIN_TRIGGER_MATH"
        ? "math"
        : (ev.event_type === "ADMIN_TRIGGER_ORIENTATION" ? "orientation" : "recomp");
      const nowId = Date.now();
      if (nowId - lastHandledBroadcastCmdId > 3000) {
        lastHandledBroadcastCmdId = nowId;
        executeBroadcastModalCommand(cmdType);
      }
    }
  } else if (ev.event_type === "ADMIN_ROOM_RULES_UPDATED" && ev.word) {
    try {
      const cfg = JSON.parse(ev.word);
      if (cfg && typeof cfg === "object" && activeRoomState) {
        if (cfg.rules) activeRoomState.rules = { ...(activeRoomState.rules || {}), ...cfg.rules };
        if (cfg.difficulty) activeRoomState.difficulty = cfg.difficulty;
        if (cfg.roomLabel) activeRoomState.roomLabel = cfg.roomLabel;
        if (cfg.maxStudents) activeRoomState.maxStudents = Number(cfg.maxStudents);
        if (typeof cfg.botCount !== "undefined") activeRoomState.botCount = Number(cfg.botCount);
        if (cfg.roomCategory) activeRoomState.roomCategory = cfg.roomCategory;
        if (Number(activeRoomState.botCount || 0) <= 0 || activeRoomState.roomCategory === "offline_solo") {
          if (offlineBotInterval) { clearInterval(offlineBotInterval); offlineBotInterval = null; }
          if (activeRoomState.players?.p_bot_lulu) delete activeRoomState.players.p_bot_lulu;
          renderArenaBoard(false);
        }
        activeRoomState.mathCycleStartMs = Date.now();
        lastTriggeredRoomMathCycle = 0;
        const bannerEl = document.getElementById("arenaMathBanner");
        if (bannerEl) {
          const sec = Math.max(15, Number(activeRoomState.rules?.mathIntervalSec || 120));
          const fin = Math.max(1, Number(activeRoomState.rules?.mathFinishCount || 3));
          bannerEl.innerHTML = activeRoomState.rules?.enableMath === false
            ? `<span>🧮 Desafios matemáticos temporariamente desativados nesta sala.</span>`
            : `<span>🧮 Matemática a cada <strong>${sec}s</strong> e <strong>${fin} questões</strong> ao concluir as <strong>16 palavras</strong>.</span><span>Próxima questão em: <strong class="math-timer-clock" id="arenaMathClock">00:00</strong></span>`;
        }
        if (!isReplay && isStudentInActiveArena()) {
          toast("⚙️ Regras da sala atualizadas em tempo real!");
        }
      }
    } catch (e) {}
  }
}

function showStudentHintBanner(hintText) {
  const banner = document.getElementById("arenaTeacherHintBanner"), txtEl = document.getElementById("arenaTeacherHintText");
  if (!banner || !txtEl) return; txtEl.textContent = hintText; banner.classList.remove("hidden"); toast(`💡 ${hintText}`);
}

function hideStudentHintBanner() { document.getElementById("arenaTeacherHintBanner")?.classList.add("hidden"); }

function getTournamentStageDisplayInfo(stateObj = activeRoomState) {
  const stageNum = Math.max(1, Number(stateObj?.stage || 1));
  const activePlayersCount = Object.values(stateObj?.players || {}).filter(p => p && !p.removedFromRoom && !p.eliminatedPermanent).length;
  let roundTag = "";
  if (activePlayersCount > 0 && !isOfflineBotMode) {
    if (activePlayersCount <= 5) {
      roundTag = "Final";
    } else {
      const excess = activePlayersCount - 5;
      const elimCount = Math.max(1, Math.min(excess, Math.ceil(excess / 2)));
      if ((activePlayersCount - elimCount) <= 5) {
        roundTag = "Semifinal";
      }
    }
  }
  const phaseLabel = roundTag ? `Fase ${stageNum} - ${roundTag}` : `Fase ${stageNum}`;
  return { stageNum, roundTag, phaseLabel };
}

function getRankSortedPlayersForStage() {
  return Object.entries(activeRoomState?.players || {}).map(([k, v]) => ({ key: k, ...v })).filter(p => p && !p.removedFromRoom).sort((a, b) => Number(b.score || 0) - Number(a.score || 0));
}

async function advanceTournamentStageOrFinishPodium() {
  if (!activeRoomState || !activeRoomPin || activeRoomState.closed || activeRoomState.ended) return;
  const activePlayers = Object.entries(activeRoomState.players || {})
    .map(([k, v]) => ({ key: k, ...v }))
    .filter(p => p && !p.removedFromRoom && !p.eliminatedPermanent)
    .sort((a, b) => Number(b.stageScore ?? b.score ?? 0) - Number(a.stageScore ?? a.score ?? 0) || Number(b.score || 0) - Number(a.score || 0));

  const currentStage = Number(activeRoomState.stage || 1);

  if (activePlayers.length <= 5) {
    const podiumList = getRankSortedPlayersForStage();
    activeRoomState.started = false;
    activeRoomState.ended = true;
    autoStageAdvanceInFlight = false;
    if (!isOfflineBotMode) {
      const rpcPodium = await callSupabaseRpc("advance_room_stage_atomic", {
        p_pin: activeRoomPin,
        p_expected_stage: currentStage,
        p_next_state: { started: false, ended: true },
        p_event_type: "ADMIN_SHOW_PODIUM",
        p_bonus_points: 0
      });
      if (rpcPodium && rpcPodium.ok && rpcPodium.state) {
        activeRoomState = { ...activeRoomState, ...rpcPodium.state };
        if (rpcPodium.event_id) {
          seenEventIds.add(`id_${rpcPodium.event_id}`);
          if (rpcPodium.event_id > lastProcessedEventId) lastProcessedEventId = rpcPodium.event_id;
        }
      } else if (canAccessControlPanel() || canAccessTeacherGenerator()) {
        await persistRoomStatePatch({ started: false, ended: true });
        await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_SHOW_PODIUM", player_key: "admin_system" });
      }
    }
    openPodiumClassificationModal(podiumList, "🏆 3 Ganhadores da Partida");
    renderTeacherConsole();
    renderAdminRoomInspector();
    toast("🏆 Fase final concluída! Confira os 3 ganhadores no pódio.");
    return;
  }

  const excess = activePlayers.length - 5;
  const elimCount = Math.max(1, Math.min(excess, Math.ceil(excess / 2)));
  const recompTarget = Math.max(1, Number(activeRoomState.autoRecompCount || AUTO_RECOMP_DEFAULT_COUNT));
  const recompCount = Math.min(recompTarget, Math.max(0, activePlayers.length - elimCount - 3));

  const eliminatedKeys = activePlayers.slice(activePlayers.length - elimCount).map(p => p.key);
  const recompKeys = activePlayers.slice(activePlayers.length - elimCount - recompCount, activePlayers.length - elimCount).map(p => p.key);

  const nextStoryIdx = ((activeRoomState.storyIdx || 0) + 1) % STORIES.length;
  const nextStory = STORIES[nextStoryIdx];
  const nextStage = currentStage + 1;
  const builtNext = buildWordSearchMatrix(`${activeRoomPin}_st_${nextStage}_${Date.now()}`, nextStory.words);

  const stageHistoryList = Array.isArray(activeRoomState.stageHistory) ? [...activeRoomState.stageHistory] : [];
  stageHistoryList.push({
    stage: currentStage,
    storyIdx: activeRoomState.storyIdx || 0,
    grid: activeRoomState.grid,
    wordPlacements: activeRoomState.wordPlacements,
    claimedWords: JSON.parse(JSON.stringify(activeRoomState.claimedWords || {})),
    players: JSON.parse(JSON.stringify(activeRoomState.players || {}))
  });
  if (stageHistoryList.length > 10) stageHistoryList.splice(0, stageHistoryList.length - 10);

  const updatedPlayers = { ...(activeRoomState.players || {}) };
  Object.keys(updatedPlayers).forEach(k => {
    const p = updatedPlayers[k];
    if (!p || p.removedFromRoom) return;
    p.stageScore = 0;
    if (eliminatedKeys.includes(k)) {
      p.eliminatedPermanent = true;
      p.eliminated = false;
    } else if (recompKeys.includes(k)) {
      p.eliminated = true;
    }
  });

  const nextPatch = {
    started: true,
    ended: false,
    closed: false,
    stage: nextStage,
    storyIdx: nextStoryIdx,
    grid: builtNext.grid,
    wordPlacements: builtNext.placements,
    claimedWords: {},
    players: updatedPlayers,
    stageHistory: stageHistoryList,
    mathCycleStartMs: Date.now()
  };

  if (!isOfflineBotMode) {
    const rpcAdv = await callSupabaseRpc("advance_room_stage_atomic", {
      p_pin: activeRoomPin,
      p_expected_stage: currentStage,
      p_next_state: nextPatch,
      p_event_type: "ADMIN_ADVANCE_STAGE",
      p_bonus_points: nextStoryIdx
    });
    if (rpcAdv && rpcAdv.ok && rpcAdv.state) {
      activeRoomState = { ...activeRoomState, ...rpcAdv.state };
      if (rpcAdv.event_id) {
        seenEventIds.add(`id_${rpcAdv.event_id}`);
        if (rpcAdv.event_id > lastProcessedEventId) lastProcessedEventId = rpcAdv.event_id;
      }
      lastTriggeredRoomMathCycle = 0;
      autoStageAdvanceInFlight = false;
      if (rpcAdv.already_advanced) {
        renderArenaBoard(true);
        renderTeacherConsole();
        renderAdminRoomInspector();
        syncEliminationPenaltyUi();
        return;
      }
    } else if (canAccessControlPanel() || canAccessTeacherGenerator()) {
      activeRoomState = { ...activeRoomState, ...nextPatch };
      lastTriggeredRoomMathCycle = 0;
      autoStageAdvanceInFlight = false;
      await persistRoomStatePatch(nextPatch);
      await publishRoomEvent({
        room_pin: activeRoomPin,
        stage: nextStage,
        event_type: "ADMIN_ADVANCE_STAGE",
        player_key: "admin_system",
        bonus_points: nextStoryIdx
      });
    } else {
      autoStageAdvanceInFlight = false;
      const snap = await fetchLatestRoomSnapshot(activeRoomPin).catch(() => null);
      if (snap?.state) reconcileRoomStateFromServer(snap);
      renderArenaBoard(true);
      return;
    }
  } else {
    activeRoomState = { ...activeRoomState, ...nextPatch };
    lastTriggeredRoomMathCycle = 0;
    autoStageAdvanceInFlight = false;
  }

  const myKey = activePlayerNick ? makePlayerKey(activePlayerNick, activePlayerClass) : "";
  if (isStudentInActiveArena() && myKey) {
    if (eliminatedKeys.includes(myKey)) {
      openEliminatedPlayerModal("Você ficou entre os últimos desta fase e foi eliminado. Acompanhe os finalistas no modo de visualização.");
    } else if (recompKeys.includes(myKey)) {
      openRecompositionChoiceModal("grammar", null, []);
    } else {
      toast(`🚀 Fase ${nextStage} iniciada! ${elimCount} eliminado(s), ${recompCount} em recomposição.`);
    }
  } else {
    toast(`🚀 Fase ${nextStage} iniciada automaticamente! ${elimCount} eliminado(s), ${recompCount} em recomposição.`);
  }

  renderArenaBoard(true);
  renderTeacherConsole();
  renderAdminRoomInspector();
  syncEliminationPenaltyUi();
}

function checkAll16WordsCompletedAutoAdvance() {
  if (!activeRoomState || !activeRoomPin || autoStageAdvanceInFlight || activeRoomState.closed || activeRoomState.ended) return;
  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
  if (Object.keys(activeRoomState.claimedWords || {}).length >= (story?.words?.length || 16)) {
    const me = getCurrentPlayerRecord();
    if (isStudentInActiveArena()) {
      if (isCurrentPlayerPermanentlyEliminated()) return;
      if (me && !me.eliminatedPermanent && !me.removedFromRoom && !mathSessionState.active) {
        autoStageAdvanceInFlight = true;
        const finishCount = getRoomGameplayRules().mathFinishCount;
        startMathQueue("all_words_16", finishCount, `16 palavras encontradas! Resolva ${finishCount} questão(ões) para avançar.`);
      }
    } else if (canAccessControlPanel() || canAccessTeacherGenerator()) {
      autoStageAdvanceInFlight = true;
      setTimeout(() => {
        if (activeRoomState && !activeRoomState.closed && !activeRoomState.ended) {
          advanceTournamentStageOrFinishPodium();
        }
      }, 4000);
    }
  }
}

function scheduleArenaUiUpdate() {
  if (uiRenderDebounce) clearTimeout(uiRenderDebounce);
  uiRenderDebounce = setTimeout(() => {
    uiRenderDebounce = null;
    updateOnlineCounterUi();
    if (activeRoomState && activeRoomState.closed && isStudentInActiveArena()) {
      kickStudentToCodeLobby("A sala está encerrada no momento.");
      return;
    }
    checkAll16WordsCompletedAutoAdvance();
    renderArenaBoard(false);
    renderTeacherConsole();
    renderAdminRoomInspector();
    syncEliminationPenaltyUi();
  }, 80);
}

function reconcileRoomStateFromServer(snapRow) {
  if (!snapRow?.state || !activeRoomState) return false;
  activeRoomMeta = snapRow;
  const s = snapRow.state;
  const isClosedNow = !!(snapRow.closed || s.closed);

  if (isClosedNow || snapRow.deleted_at || snapRow.admin_deleted || s.adminDeleted || (isRoomLockedForNormalUsers(snapRow) && !canLockOrTesterAccessRoom())) {
    if (isStudentInActiveArena()) {
      kickStudentToCodeLobby("A sala está encerrada no momento.");
      return false;
    }
  }

  const prevStoryIdx = activeRoomState.storyIdx;
  const prevStage = activeRoomState.stage;
  const prevReopenedAtMs = Number(activeRoomState.reopenedAtMs || 0);
  const nextReopenedAtMs = Number(s.reopenedAtMs || 0);
  const sameMatchBoard = !isClosedNow && !s.ended && prevStage === s.stage && prevStoryIdx === s.storyIdx && prevReopenedAtMs === nextReopenedAtMs;
  const prevClock = ensureRoomSharedMathClock();
  const nextClock = Number(s.mathCycleStartMs || 0) > 0 ? Number(s.mathCycleStartMs) : prevClock;
  const prevShuffleStart = Number(activeRoomState.boardShuffleStartMs || 0);
  const nextShuffleStart = Number(s.boardShuffleStartMs || 0);
  const prevShuffleOffset = Number(activeRoomState.boardShuffleCycleOffset || 0);
  const nextShuffleOffset = Number(s.boardShuffleCycleOffset || 0);
  const serverClaimed = isClosedNow
    ? {}
    : (sameMatchBoard ? { ...(activeRoomState.claimedWords || {}), ...(s.claimedWords || {}) } : { ...(s.claimedWords || {}) });
  const serverPlayers = isClosedNow ? {} : { ...(s.players || {}) };
  const serverRemoved = isClosedNow ? {} : { ...(s.removedPlayers || {}) };

  if (isStudentInActiveArena() && (recompState.active || orientationState.active)) {
    const myKeyPreserve = makePlayerKey(activePlayerNick, activePlayerClass);
    if (serverPlayers[myKeyPreserve] && !serverPlayers[myKeyPreserve].eliminatedPermanent) {
      serverPlayers[myKeyPreserve] = { ...serverPlayers[myKeyPreserve], eliminated: true };
    }
  }

  if (activeQuizItem && serverClaimed[activeQuizItem.word]) {
    const claimedBy = serverClaimed[activeQuizItem.word].by || "Outro jogador";
    const w = activeQuizItem.word;
    activeQuizItem = null;
    closeGrammarQuizModal();
    toast(`Palavra "${w}" conquistada por ${claimedBy}!`);
  }

  const preserveShuffledBoard = sameMatchBoard && activeBoardShuffleCycle > 0 && nextShuffleOffset === prevShuffleOffset && nextShuffleStart === prevShuffleStart && Array.isArray(activeRoomState.grid) && Array.isArray(activeRoomState.wordPlacements);
  const preservedGrid = preserveShuffledBoard ? activeRoomState.grid : s.grid;
  const preservedPlacements = preserveShuffledBoard ? activeRoomState.wordPlacements : s.wordPlacements;

  activeRoomState = {
    ...activeRoomState,
    ...s,
    grid: preservedGrid,
    wordPlacements: preservedPlacements,
    mathCycleStartMs: nextClock,
    closed: isClosedNow,
    claimedWords: serverClaimed,
    players: serverPlayers,
    removedPlayers: serverRemoved
  };

  if (!sameMatchBoard) {
    activeBoardShuffleCycle = 0;
    lastTriggeredBoardShuffleCycle = getSharedRoomBoardShuffleCycleInfo(Date.now()).cycleIndex;
    syncActiveBoardToCurrentCycle(true);
  } else if (nextShuffleOffset !== prevShuffleOffset || nextShuffleStart !== prevShuffleStart) {
    lastTriggeredBoardShuffleCycle = getSharedRoomBoardShuffleCycleInfo(Date.now()).cycleIndex;
    activeBoardShuffleCycle = lastTriggeredBoardShuffleCycle;
    renderArenaBoard(true);
  } else if (nextClock !== prevClock) {
    lastTriggeredBoardShuffleCycle = getSharedRoomBoardShuffleCycleInfo(Date.now()).cycleIndex;
    syncActiveBoardToCurrentCycle(true);
  }

  if (isStudentInActiveArena()) {
    const myKey = makePlayerKey(activePlayerNick, activePlayerClass);
    if (serverRemoved[myKey] || serverPlayers[myKey]?.removedFromRoom) {
      kickStudentToCodeLobby("Você foi removido da sala.");
      return false;
    }
    if (!serverPlayers[myKey] && !activeRoomState.ended && !isClosedNow) {
      activeRoomState.players = {
        ...(activeRoomState.players || {}),
        [myKey]: {
          key: myKey,
          name: activePlayerNick || "Jogador",
          cls: activePlayerClass || "Geral",
          stageScore: 0,
          score: 0,
          words: [],
          mathSolved: 0,
          eliminated: false,
          eliminatedPermanent: false,
          removedFromRoom: false,
          penaltyUntilMs: 0
        }
      };
      persistRoomPlayerJoined(activeRoomPin, myKey, activePlayerNick, activePlayerClass).catch(() => {});
    }
    if (serverPlayers[myKey]?.eliminatedPermanent) {
      const modalOpen = !document.getElementById("eliminatedPlayerModal")?.classList.contains("hidden");
      if (!modalOpen && document.getElementById("permanentSpectatorBanner")?.classList.contains("hidden")) {
        openEliminatedPlayerModal("Você foi eliminado da partida. Você está no modo de visualização e pode acompanhar os outros jogando, mas não pode participar até ser recolocado.");
      }
    }
  }

  if (isStudentInActiveArena() && s.lastBroadcastCmd && s.lastBroadcastCmd.id) {
    const cmdId = Number(s.lastBroadcastCmd.id || 0);
    const cmdTs = Number(s.lastBroadcastCmd.ts || cmdId || 0);
    const isFreshCmd = (Date.now() - cmdTs) <= 45000;
    if (cmdId > lastHandledBroadcastCmdId && isFreshCmd) {
      lastHandledBroadcastCmdId = cmdId;
      executeBroadcastModalCommand(String(s.lastBroadcastCmd.type || "recomp"));
    }
  }

  if (prevStoryIdx !== activeRoomState.storyIdx || prevStage !== activeRoomState.stage) {
    autoStageAdvanceInFlight = false;
    if (Number(activeRoomState.stage || 1) < Number(prevStage || 1) && isStudentInActiveArena()) {
      resetRecompState();
      closeOrientationReviewModal();
      closeRecompositionChoiceModal();
      closeEliminatedPlayerModal();
      closePodiumClassificationModal();
    }
    renderArenaBoard(true);
    syncFocusModeUi(true);
  }
  return true;
}

function executeBroadcastModalCommand(cmdType) {
  if (!isStudentInActiveArena()) return;
  if (activeRoomState && activeRoomState.started === false && !isOfflineBotMode) return;
  const me = getCurrentPlayerRecord();
  if (me && (me.eliminatedPermanent || me.removedFromRoom)) return;
  const kind = String(cmdType || "recomp").toLowerCase();

  if (kind === "math") {
    startMathQueue("timer", 1, "Desafio Matemático enviado pelo professor!");
    return;
  }

  if (kind === "orientation" || kind === "grammar") {
    const story = STORIES[(activeRoomState?.storyIdx || 0) % STORIES.length];
    const sampleWord = (story?.words || [])[0] || { word: "CABANA", cls: "Substantivo" };
    openOrientationReviewModal(sampleWord, ["Substantivo", "Adjetivo", "Verbo"]);
    return;
  }

  if (me) me.eliminated = true;
  openRecompositionChoiceModal("all", null, []);
}

const SALA_EVENTOS_LIGHT_COLS = "id,room_pin,stage,event_type,player_key,player_name,player_class,word,target_player_key,bonus_points,points";

async function pollRoomEventsIncremental(cleanPin, forceFullSnapshot = false) {
  if (isOfflineBotMode || !cleanPin || !activeRoomState) return;
  if (document.hidden && !forceFullSnapshot && lastProcessedEventId > 0) return;
  try {
    const snap = await fetchRoomSnapshotIfChanged(cleanPin, forceFullSnapshot).catch(() => null);
    if (snap?.state) {
      const stillInside = reconcileRoomStateFromServer(snap);
      if (!stillInside) return;
    }

    const url = lastProcessedEventId > 0
      ? `${SUPABASE_URL}/rest/v1/sala_eventos?select=${SALA_EVENTOS_LIGHT_COLS}&room_pin=ilike.${encodeURIComponent(cleanPin)}&id=gt.${lastProcessedEventId}&order=id.asc&limit=120`
      : `${SUPABASE_URL}/rest/v1/sala_eventos?select=${SALA_EVENTOS_LIGHT_COLS}&room_pin=ilike.${encodeURIComponent(cleanPin)}&order=id.desc&limit=180`;
    const res = await fetch(url, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
    if (res.ok) {
      let rows = await res.json().catch(() => []);
      if (Array.isArray(rows) && rows.length) {
        if (lastProcessedEventId <= 0) rows = rows.reverse();
        rows.forEach(ev => applyEventToLocalRoom(ev, { isReplay: lastProcessedEventId <= 0 }));
      }
    }
    scheduleArenaUiUpdate();
  } catch (e) {}
}

let realtimeReconnectTimer = null;
let realtimeReconnectInFlight = false;

function scheduleRealtimeReconnect(cleanPin) {
  if (!cleanPin || activeRoomPin !== cleanPin || isOfflineBotMode || navigator.onLine === false) return;
  if (realtimeReconnectTimer || realtimeReconnectInFlight) return;
  realtimeReconnectTimer = setTimeout(async () => {
    realtimeReconnectTimer = null;
    if (activeRoomPin !== cleanPin || isOfflineBotMode || navigator.onLine === false) return;
    if (realtimeChannelsHealthy.events && realtimeChannelsHealthy.room) return;
    realtimeReconnectInFlight = true;
    try {
      await pollRoomEventsIncremental(cleanPin, false);
      subscribeRoomRealtimeChannels(cleanPin);
    } finally {
      realtimeReconnectInFlight = false;
    }
  }, 3500);
}

function subscribeRoomRealtimeChannels(cleanPin) {
  removeRealtimeChannels();
  const client = getSupabaseClient();
  if (!client || !cleanPin || activeRoomPin !== cleanPin || isOfflineBotMode) return;
  syncSupabaseClientAuth();
  eventStreamChannel = client.channel(`events-${cleanPin}`).on(
    "postgres_changes",
    { event: "INSERT", schema: "public", table: "sala_eventos", filter: `room_pin=eq.${cleanPin}` },
    (payload) => {
      if (activeRoomPin !== cleanPin) return;
      const ev = payload?.new;
      if (!ev || String(ev.room_pin || "").trim().toUpperCase() !== cleanPin) return;
      applyEventToLocalRoom(ev, { isReplay: false });
      scheduleArenaUiUpdate();
    }
  ).subscribe((status) => {
    if (status === "SUBSCRIBED") {
      realtimeChannelsHealthy.events = true;
    } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
      realtimeChannelsHealthy.events = false;
      if (status !== "CLOSED") recordSystemIssue("Realtime", `Canal de eventos (${cleanPin}): ${status}`, "", "warn");
      scheduleRealtimeReconnect(cleanPin);
    }
  });

  roomStateChannel = client.channel(`room-state-${cleanPin}`).on(
    "postgres_changes",
    { event: "UPDATE", schema: "public", table: "salas", filter: `pin=eq.${cleanPin}` },
    (payload) => {
      if (activeRoomPin !== cleanPin) return;
      const nextRow = payload?.new;
      if (!nextRow) return;
      if (nextRow.updated_at) lastRoomSnapshotUpdatedAt = String(nextRow.updated_at);
      if (reconcileRoomStateFromServer(nextRow)) {
        scheduleArenaUiUpdate();
      }
    }
  ).subscribe((status) => {
    if (status === "SUBSCRIBED") {
      realtimeChannelsHealthy.room = true;
    } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
      realtimeChannelsHealthy.room = false;
      if (status !== "CLOSED") recordSystemIssue("Realtime", `Canal de sala (${cleanPin}): ${status}`, "", "warn");
      scheduleRealtimeReconnect(cleanPin);
    }
  });
}

if (!window.__csiStabilityListenersBound) {
  window.__csiStabilityListenersBound = true;
  const triggerRoomRecovery = () => {
    if (!activeRoomPin || isOfflineBotMode || navigator.onLine === false) return;
    pollRoomEventsIncremental(activeRoomPin, false).catch(() => {});
    if (!realtimeChannelsHealthy.events || !realtimeChannelsHealthy.room) {
      scheduleRealtimeReconnect(activeRoomPin);
    }
  };
  window.addEventListener("online", triggerRoomRecovery);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) triggerRoomRecovery();
  });
}

async function fetchRecentEventsAndSubscribe(pin, pKey, nick, cls) {
  if (isOfflineBotMode) return;
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return;

  if (activeRoomMeta?.updated_at) {
    lastRoomSnapshotUpdatedAt = String(activeRoomMeta.updated_at);
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/sala_eventos?select=${SALA_EVENTOS_LIGHT_COLS}&room_pin=ilike.${encodeURIComponent(cleanPin)}&order=id.desc&limit=180`,
      { cache: "no-store", headers: { "apikey": SUPABASE_KEY } }
    );
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      if (Array.isArray(rows) && rows.length) {
        rows.reverse().forEach(ev => applyEventToLocalRoom(ev, { isReplay: true }));
      }
    }
  } catch (e) {}

  if (pKey && nick) {
    await persistRoomPlayerJoined(cleanPin, pKey, nick, cls);
  }
  scheduleArenaUiUpdate();

  subscribeRoomRealtimeChannels(cleanPin);

  if (liveSyncFallbackInterval) clearInterval(liveSyncFallbackInterval);
  lastFallbackPollAtMs = Date.now();
  liveSyncFallbackInterval = setInterval(() => {
    if (activeRoomPin !== cleanPin || isOfflineBotMode || navigator.onLine === false || document.hidden) return;
    const bothHealthy = realtimeChannelsHealthy.events && realtimeChannelsHealthy.room;
    const minIntervalMs = bothHealthy ? 45000 : 4000;
    if ((Date.now() - lastFallbackPollAtMs) < minIntervalMs) return;
    lastFallbackPollAtMs = Date.now();
    pollRoomEventsIncremental(cleanPin, false);
  }, 4000);
}

async function persistPlayerStatusInRoomState(pin, playerKey, patchPlayerObj) {
  if (isOfflineBotMode || !pin || !playerKey || !activeRoomState) return;
  const cleanPin = String(pin).trim().toUpperCase();
  const snap = await fetchLatestRoomSnapshot(cleanPin).catch(() => null);
  const baseState = snap?.state || activeRoomState;
  const players = { ...(baseState.players || {}) };
  if (players[playerKey]) {
    players[playerKey] = { ...players[playerKey], ...patchPlayerObj };
  }
  const nextState = { ...baseState, players };
  activeRoomState = { ...activeRoomState, ...nextState };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
      method: "PATCH",
      headers: { ...getHeaders(true), "Prefer": "return=minimal" },
      body: JSON.stringify({ state: nextState, updated_at: new Date().toISOString() })
    });
    if (!res.ok) recordSystemIssue("Sala", `Falha ao atualizar status do jogador (${res.status})`, cleanPin, "warn");
  } catch (e) {
    recordSystemIssue("Sala", "Erro de rede ao atualizar status do jogador", e?.message || "", "warn");
  }
}

async function publishRoomEvent(payload) {
  const cleanPin = String(payload.room_pin || activeRoomPin || "").trim().toUpperCase();
  const isAdminEv = String(payload.event_type || "").startsWith("ADMIN_");
  const fullPayload = {
    room_pin: cleanPin,
    stage: payload.stage ?? (activeRoomState?.stage || 1),
    event_type: payload.event_type,
    player_key: payload.player_key || (isAdminEv ? "admin_system" : "admin_system"),
    player_name: payload.player_name || getActionActorLabel(),
    player_class: payload.player_class || "Geral",
    word: payload.word ? String(payload.word).trim().toUpperCase() : null,
    target_player_key: payload.target_player_key ?? null,
    bonus_points: payload.bonus_points ?? 0,
    points: payload.points ?? 0
  };

  if (isOfflineBotMode) {
    applyEventToLocalRoom({ ...fullPayload, _clientNonce: ++localNonceCounter }, { isReplay: false });
    scheduleArenaUiUpdate();
    return;
  }

  if (fullPayload.event_type === "CLAIM_WORD" && fullPayload.word && fullPayload.room_pin) {
    const rpcClaim = await callSupabaseRpc("claim_word_atomic", {
      p_pin: fullPayload.room_pin,
      p_player_key: fullPayload.player_key,
      p_player_name: fullPayload.player_name,
      p_player_class: fullPayload.player_class,
      p_word: fullPayload.word,
      p_points: Math.round(Number(fullPayload.points || 100))
    });

    if (rpcClaim && rpcClaim.ok === false) {
      if (rpcClaim.reason === "already_claimed") {
        toast(`Palavra já reivindicada por ${rpcClaim.claimed_by || "outro jogador"}.`);
      } else if (rpcClaim.reason === "player_removed" || rpcClaim.reason === "room_closed" || rpcClaim.reason === "room_deleted" || rpcClaim.reason === "room_locked") {
        kickStudentToCodeLobby("Você não pode mais pontuar nesta sala.");
        return;
      }
      const snap = await fetchLatestRoomSnapshot(fullPayload.room_pin).catch(() => null);
      if (snap?.state) reconcileRoomStateFromServer(snap);
      scheduleArenaUiUpdate();
      return;
    }

    if (rpcClaim && rpcClaim.ok === true) {
      applyEventToLocalRoom({ ...fullPayload, id: rpcClaim.event_id || undefined, _clientNonce: ++localNonceCounter }, { isReplay: false });
      scheduleArenaUiUpdate();
      return;
    }

    toast("⚠️ Não foi possível confirmar a palavra no servidor. Tente novamente.");
    const snap = await fetchLatestRoomSnapshot(fullPayload.room_pin).catch(() => null);
    if (snap?.state) reconcileRoomStateFromServer(snap);
    scheduleArenaUiUpdate();
    return;
  }

  if (["MATH_SOLVED", "RECOMP_COMPLETED", "RECOMP_FAILED_ELIMINATED"].includes(fullPayload.event_type) && fullPayload.room_pin) {
    const rpcPlayerEv = await callSupabaseRpc("submit_room_player_event", {
      p_pin: fullPayload.room_pin,
      p_event_type: fullPayload.event_type,
      p_player_key: fullPayload.player_key,
      p_player_name: fullPayload.player_name,
      p_player_class: fullPayload.player_class,
      p_points: Math.round(Number(fullPayload.points || 0))
    });
    if (rpcPlayerEv && rpcPlayerEv.ok === true) {
      applyEventToLocalRoom({ ...fullPayload, id: rpcPlayerEv.event_id || undefined, _clientNonce: ++localNonceCounter }, { isReplay: false });
      scheduleArenaUiUpdate();
      return;
    }
    if (rpcPlayerEv && rpcPlayerEv.ok === false) {
      if (rpcPlayerEv.reason === "player_removed" || rpcPlayerEv.reason === "room_closed") {
        kickStudentToCodeLobby("Você não pode mais participar desta sala.");
      }
      return;
    }
  }

  if (["ADMIN_ELIMINATE_PLAYER", "ADMIN_REVIVE_PLAYER", "ADMIN_BONUS_POINTS"].includes(fullPayload.event_type) && fullPayload.room_pin) {
    const actionMap = {
      ADMIN_ELIMINATE_PLAYER: "eliminate",
      ADMIN_REVIVE_PLAYER: "revive",
      ADMIN_BONUS_POINTS: "bonus"
    };
    const rpcMod = await callSupabaseRpc("admin_moderate_room_player", {
      p_pin: fullPayload.room_pin,
      p_player_key: fullPayload.target_player_key || fullPayload.player_key,
      p_action: actionMap[fullPayload.event_type],
      p_bonus_points: Math.round(Number(fullPayload.bonus_points ?? fullPayload.points ?? 50))
    });
    if (rpcMod && rpcMod.ok === true) {
      if (rpcMod.state && activeRoomState) activeRoomState = { ...activeRoomState, ...rpcMod.state };
      if (rpcMod.event_id) {
        seenEventIds.add(`id_${rpcMod.event_id}`);
        if (rpcMod.event_id > lastProcessedEventId) lastProcessedEventId = rpcMod.event_id;
      }
      scheduleArenaUiUpdate();
      return;
    }
  }

  applyEventToLocalRoom({ ...fullPayload, _clientNonce: ++localNonceCounter }, { isReplay: false });
  scheduleArenaUiUpdate();

  if (authSession) {
    eventWriteChain = eventWriteChain.then(async () => {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos`, {
          method: "POST",
          headers: { ...getHeaders(true), "Prefer": "return=minimal" },
          body: JSON.stringify(fullPayload)
        });
      } catch (e) {}
    });
    await eventWriteChain;
  }
}

function renderArenaBoard(rebuildGrid = false) {
  if (!activeRoomState) return;
  attachArenaPointerSelection();
  syncEliminationPenaltyUi();
  const storyIdx = (activeRoomState.storyIdx || 0) % STORIES.length;
  const story = STORIES[storyIdx];
  const chNum = Number(story.chapterNumber || Math.ceil((storyIdx + 1) / 2));
  const epNum = Number(story.episodeOrder || (storyIdx + 1));
  const stageInfo = getTournamentStageDisplayInfo(activeRoomState);
  document.getElementById("arenaStoryTitle").textContent = `📖 Nível (${stageInfo.phaseLabel}) — "${story.title}"`;
  const storyBoxEl = document.getElementById("arenaStoryBox");
  if (storyBoxEl && (rebuildGrid || storyBoxEl.dataset.storyIdx !== String(storyIdx))) {
    storyBoxEl.innerHTML = story.html;
    storyBoxEl.dataset.storyIdx = String(storyIdx);
  }

  const me = getCurrentPlayerRecord();
  document.getElementById("arenaScore").textContent = String(me?.score || 0);

  const claimed = activeRoomState.claimedWords || {};
  document.getElementById("arenaRemaining").textContent = String(Math.max(0, story.words.length - Object.keys(claimed).length));

  const wordClsMap = {};
  story.words.forEach(w => { wordClsMap[w.word] = w.cls; });

  document.querySelectorAll("#arenaStoryBox .word-tag").forEach(tag => {
    const w = String(tag.getAttribute("data-w") || "").trim().toUpperCase();
    if (claimed[w]) {
      tag.classList.add("solved");
      tag.style.backgroundColor = CLASS_COLORS[wordClsMap[w]] || "#10b981";
    } else {
      tag.classList.remove("solved");
      tag.style.backgroundColor = "";
    }
  });

  const claimedSig = `${storyIdx}:${Object.keys(claimed).sort().map(k => `${k}=${claimed[k]?.by || ""}`).join("|")}`;
  const chipsEl = document.getElementById("arenaWordChips");
  if (chipsEl && (rebuildGrid || chipsEl.dataset.sig !== claimedSig)) {
    chipsEl.dataset.sig = claimedSig;
    chipsEl.innerHTML = story.words.map(item => {
      const info = claimed[item.word];
      return info
        ? `<div class="chip claimed" style="background:${CLASS_COLORS[item.cls] || "#10b981"};">✅ ${escapeHtml(item.display)} (${escapeHtml(info.by)}${renderVerifiedBadgeHtml(info.by)})</div>`
        : `<div class="chip">${escapeHtml(item.display)}</div>`;
    }).join("");
  }

  const gridEl = document.getElementById("arenaWsGrid");
  if (!gridEl) return;
  if (!Array.isArray(activeRoomState.grid) || activeRoomState.grid.length < GRID_SIZE) return;
  const gridSig = activeRoomState.grid.map(row => (Array.isArray(row) ? row.join("") : "")).join("|");
  if (rebuildGrid || gridEl.children.length !== GRID_SIZE * GRID_SIZE || gridEl.dataset.gridSig !== gridSig) {
    gridEl.dataset.gridSig = gridSig;
    gridEl.innerHTML = "";
    for (let r = 0; r < GRID_SIZE; r++) for (let c = 0; c < GRID_SIZE; c++) {
      const cell = document.createElement("div");
      cell.className = "cell"; cell.dataset.r = r; cell.dataset.c = c; cell.textContent = activeRoomState.grid?.[r]?.[c] || "";
      gridEl.appendChild(cell);
    }
  }

  Object.keys(claimed).forEach(wKey => ensureWordPlacementExists(wKey));

  const foundCoords = {};
  (activeRoomState.wordPlacements || []).forEach(pl => {
    const wUpper = String(pl.word || "").toUpperCase();
    if (claimed[wUpper] && Array.isArray(pl.coords) && pl.coords.length === wUpper.length) {
      const spelled = pl.coords.map(coord => {
        const [rr, cc] = String(coord).split(",").map(Number);
        return String(activeRoomState.grid?.[rr]?.[cc] || "").toUpperCase();
      }).join("");
      const spelledRev = spelled.split("").reverse().join("");
      if (spelled === wUpper || spelledRev === wUpper) {
        const col = CLASS_COLORS[wordClsMap[wUpper]] || "#10b981";
        pl.coords.forEach(coord => { foundCoords[coord] = col; });
      }
    }
  });

  for (let i = 0; i < gridEl.children.length; i++) {
    const cell = gridEl.children[i];
    const key = `${cell.dataset.r},${cell.dataset.c}`;
    if (foundCoords[key]) {
      cell.classList.add("found");
      cell.style.background = foundCoords[key];
      cell.style.backgroundColor = foundCoords[key];
      cell.style.color = "#020817";
    } else {
      cell.classList.remove("found");
      cell.style.background = "";
      cell.style.backgroundColor = "";
      cell.style.color = "";
    }
  }

  syncFocusModeUi(rebuildGrid);
}

const STAGE_SHUFFLE_MODEL_COUNT = 10;
let lastTriggeredBoardShuffleCycle = 0;
let activeBoardShuffleCycle = 0;
let stageBoardModelsCache = {}; // { [stageKey]: Array<{ grid, wordPlacements }> }

function ensureStageBoardModelsPool(stageNum) {
  if (!activeRoomState || !activeRoomPin) return [];
  const storyIdx = (activeRoomState.storyIdx || 0) % STORIES.length;
  const story = STORIES[storyIdx];
  if (!story?.words?.length) return [];
  const cacheKey = `${activeRoomPin}_${stageNum}_${storyIdx}`;
  if (Array.isArray(stageBoardModelsCache[cacheKey]) && stageBoardModelsCache[cacheKey].length === STAGE_SHUFFLE_MODEL_COUNT) {
    return stageBoardModelsCache[cacheKey];
  }
  const models = [];
  for (let i = 0; i < STAGE_SHUFFLE_MODEL_COUNT; i++) {
    const built = buildWordSearchMatrix(`${activeRoomPin}_st${stageNum}_story${storyIdx}_model${i}`, story.words);
    models.push({ grid: built.grid, wordPlacements: built.placements });
  }
  stageBoardModelsCache[cacheKey] = models;
  return models;
}

function precomputeNextBoardIfNeeded(stageNum) {
  ensureStageBoardModelsPool(stageNum);
}

function syncActiveBoardToCurrentCycle(forceRender = false) {
  if (!activeRoomState || !activeRoomState.started || activeRoomState.ended || activeRoomState.closed) return;
  const rules = getRoomGameplayRules();
  const stageNum = Number(activeRoomState.stage || 1);
  if (!rules.enableBoardShuffle || stageNum < rules.boardShuffleMinStage) return;
  const shuffleInfo = getSharedRoomBoardShuffleCycleInfo(Date.now());
  const models = ensureStageBoardModelsPool(stageNum);
  if (!models.length) return;
  const modelIdx = Math.abs(Number(shuffleInfo.cycleIndex || 0)) % models.length;
  const targetBoard = models[modelIdx];
  if (!targetBoard) return;
  if (activeBoardShuffleCycle === shuffleInfo.cycleIndex && activeRoomState.currentModelCycle === shuffleInfo.cycleIndex) return;
  activeBoardShuffleCycle = shuffleInfo.cycleIndex;
  lastTriggeredBoardShuffleCycle = shuffleInfo.cycleIndex;
  activeRoomState.grid = targetBoard.grid;
  activeRoomState.wordPlacements = targetBoard.wordPlacements;
  activeRoomState.currentModelCycle = shuffleInfo.cycleIndex;
  if (forceRender) renderArenaBoard(true);
}

function reshuffleStage4PlusBoardForCycle(cycleIndex = 0) {
  if (!activeRoomState || !activeRoomState.started || activeRoomState.ended || activeRoomState.closed) return;
  const rules = getRoomGameplayRules();
  const stageNum = Number(activeRoomState.stage || 1);
  if (!rules.enableBoardShuffle || stageNum < rules.boardShuffleMinStage) return;

  const models = ensureStageBoardModelsPool(stageNum);
  if (!models.length) return;
  const offset = Number(activeRoomState?.boardShuffleCycleOffset || 0);
  const modelIdx = Math.abs(Number(cycleIndex || 0) + offset) % models.length;
  const nextBoard = models[modelIdx];
  if (!nextBoard) return;

  activeBoardShuffleCycle = cycleIndex;
  activeRoomState.grid = nextBoard.grid;
  activeRoomState.wordPlacements = nextBoard.wordPlacements;
  activeRoomState.currentModelCycle = cycleIndex;
  tapStartCoord = null;
  document.querySelectorAll("#arenaWsGrid .cell.selected, #focusWsGrid .cell.selected, .cell.word-hint-blink").forEach(c => {
    c.classList.remove("selected");
    c.classList.remove("word-hint-blink");
  });
  renderArenaBoard(true);
  if (canAccessControlPanel() || canAccessTeacherGenerator()) {
    persistRoomStatePatch({
      grid: nextBoard.grid,
      wordPlacements: nextBoard.wordPlacements,
      currentModelCycle: cycleIndex
    }).catch(() => {});
  }
  toast(`🌀 Fase ${stageNum}: Modelo ${modelIdx + 1}/${models.length} ativado! Palavras encontradas continuam marcadas.`);
}

function startTwoMinMathLoop() {
  if (twoMinTimerInterval) clearInterval(twoMinTimerInterval);
  ensureRoomSharedMathClock();
  activeBoardShuffleCycle = 0;
  syncActiveBoardToCurrentCycle(true);
  lastTriggeredRoomMathCycle = getSharedRoomMathCycleInfo(Date.now()).cycleIndex;
  lastTriggeredBoardShuffleCycle = getSharedRoomBoardShuffleCycleInfo(Date.now()).cycleIndex;

  const tickTimer = () => {
    syncEliminationPenaltyUi();
    updateOnlineCounterUi();
    if (!activeRoomState) return;
    if (!activeRoomState.started || activeRoomState.ended || activeRoomState.closed) {
      const clockEl = document.getElementById("arenaMathClock");
      const focusClockEl = document.getElementById("focusMathClock");
      const indEl = document.getElementById("arenaMathIndicator");
      if (clockEl) clockEl.textContent = "02:00";
      if (focusClockEl) focusClockEl.textContent = "02:00";
      if (indEl) indEl.textContent = "⏳ Aguardando início";
      document.getElementById("arenaShuffleClockWrap")?.classList.add("hidden");
      document.getElementById("focusShuffleClockWrap")?.classList.add("hidden");
      return;
    }
    try {
      const { leftMs, cycleIndex } = getSharedRoomMathCycleInfo(Date.now());
      const shuffleInfo = getSharedRoomBoardShuffleCycleInfo(Date.now());
      const leftSec = Math.max(0, Math.ceil(leftMs / 1000));
      const formatted = `${String(Math.floor(leftSec / 60)).padStart(2, "0")}:${String(leftSec % 60).padStart(2, "0")}`;

      const clockEl = document.getElementById("arenaMathClock");
      const focusClockEl = document.getElementById("focusMathClock");
      const indEl = document.getElementById("arenaMathIndicator");
      if (clockEl) clockEl.textContent = formatted;
      if (focusClockEl) focusClockEl.textContent = formatted;
      if (indEl) indEl.textContent = `⏱️ Questão em ${formatted}`;

      const rules = getRoomGameplayRules();
      const stageNum = Number(activeRoomState.stage || 1);
      const showShuffleClock = !!(rules.enableBoardShuffle && stageNum >= rules.boardShuffleMinStage);
      document.getElementById("arenaShuffleClockWrap")?.classList.toggle("hidden", !showShuffleClock);
      document.getElementById("focusShuffleClockWrap")?.classList.toggle("hidden", !showShuffleClock);
      if (showShuffleClock) {
        const shufSec = Math.max(0, Math.ceil(shuffleInfo.leftMs / 1000));
        const shufFormatted = `${String(Math.floor(shufSec / 60)).padStart(2, "0")}:${String(shufSec % 60).padStart(2, "0")}`;
        const shufEl = document.getElementById("arenaShuffleClock");
        const focusShufEl = document.getElementById("focusShuffleClock");
        if (shufEl) shufEl.textContent = shufFormatted;
        if (focusShufEl) focusShufEl.textContent = shufFormatted;
        if (shufSec <= 15) {
          precomputeNextBoardIfNeeded(stageNum, shuffleInfo.cycleIndex + 1);
        }
      }
      if (shuffleInfo.cycleIndex > lastTriggeredBoardShuffleCycle) {
        lastTriggeredBoardShuffleCycle = shuffleInfo.cycleIndex;
        if (showShuffleClock) {
          reshuffleStage4PlusBoardForCycle(shuffleInfo.cycleIndex);
        }
      }

      if (cycleIndex > lastTriggeredRoomMathCycle) {
        lastTriggeredRoomMathCycle = cycleIndex;
        const me = getCurrentPlayerRecord();
        if (me && !me.eliminatedPermanent && !me.removedFromRoom && !me.eliminated && !recompState.active && !orientationState.active && !mathSessionState.active && isStudentInActiveArena()) {
          startMathQueue("timer", 1, "Tempo encerrado! Resolva 1 questão de matemática.");
        }
      }
    } catch (e) {
      ensureRoomSharedMathClock();
    }
  };

  tickTimer();
  twoMinTimerInterval = setInterval(tickTimer, 1000);
}

function generateMathProblem() {
  const story = STORIES[(activeRoomState?.storyIdx || 0) % STORIES.length];
  const setting = story?.mathSetting || "no laboratório";
  const item = (story?.mathItems || ["itens"])[Math.floor(Math.random() * (story?.mathItems?.length || 1))];
  const stageNum = Number(activeRoomState?.stage || 1);
  const stageRule = getStageRuleConfig(stageNum, stageNum);
  const diff = String(stageRule?.difficulty || activeRoomState?.difficulty || activeRoomState?.rules?.difficulty || "ef1_5").toLowerCase();
  const allowedOps = Array.isArray(stageRule?.mathOps) && stageRule.mathOps.length
    ? stageRule.mathOps
    : (Array.isArray(activeRoomState?.rules?.mathOps) && activeRoomState.rules.mathOps.length
      ? activeRoomState.rules.mathOps
      : ["add", "sub", "mul", "div"]);

  const gradeTierMap = {
    ef1_1: 1, facil: 2, ef1_2: 2, ef1_3: 3, ef1_4: 4, ef1_5: 5, normal: 5,
    ef2_6: 6, ef2_7: 7, dificil: 7, ef2_8: 8, ef2_9: 9, extremo: 9,
    em_1: 10, em_2: 11, em_3: 12
  };
  const baseTier = gradeTierMap[diff] || 5;
  const stageBoost = Math.max(0, Number(activeRoomState?.stage || 1) - 1);
  const tier = Math.min(12, baseTier + Math.floor(stageBoost / 2));
  const opKey = allowedOps[Math.floor(Math.random() * allowedOps.length)];
  let op = "ADICAO (+)";
  let question = "";
  let ans = 0;

  if (opKey === "potencia") {
    op = "POTENCIA / RAIZ";
    if (Math.random() < 0.5) {
      const base = Math.floor(Math.random() * (tier <= 5 ? 6 : 11)) + 2;
      const exp = tier <= 6 ? 2 : (Math.random() < 0.7 ? 2 : 3);
      ans = Math.pow(base, exp);
      question = `Para abrir o cofre ${setting}, calcule o valor da potência: ${base}^${exp}`;
    } else {
      const root = Math.floor(Math.random() * (tier <= 5 ? 8 : 14)) + 2;
      ans = root;
      question = `Qual é a raiz quadrada exata de ${root * root} encontrada nas pistas ${setting}?`;
    }
  } else if (opKey === "alg_func" || (tier >= 10 && !allowedOps.includes("add") && opKey === "alg_func")) {
    op = "ALGEBRA / FUNCOES";
    if (tier >= 12) {
      const n = Math.floor(Math.random() * 4) + 4;
      ans = n * (n - 1);
      question = `[3º EM] Em uma investigação com ${n} pistas distintas, de quantas maneiras podemos ordenar 2 pistas diferentes (arranjo A(${n},2))?`;
    } else if (tier === 11) {
      const a1 = Math.floor(Math.random() * 6) + 2;
      const r = Math.floor(Math.random() * 5) + 2;
      const n = 5;
      ans = a1 + (n - 1) * r;
      question = `[2º EM] Em uma P.A. de evidências com primeiro termo ${a1} e razão ${r}, qual é o 5º termo?`;
    } else if (tier >= 9) {
      const a = Math.floor(Math.random() * 4) + 2;
      const b = Math.floor(Math.random() * 8) + 1;
      const x = Math.floor(Math.random() * 5) + 2;
      ans = a * x + b;
      question = `[${tier === 10 ? "1º EM" : "9º EF"}] Dada a função f(x) = ${a}x + ${b}, qual o valor de f(${x})?`;
    } else {
      const a = Math.floor(Math.random() * 5) + 2;
      const x = Math.floor(Math.random() * 8) + 2;
      const b = Math.floor(Math.random() * 9) + 1;
      const resVal = a * x + b;
      ans = x;
      question = `[${tier}º EF] Resolva a equação para liberar o cofre: ${a}x + ${b} = ${resVal}. Qual o valor de x?`;
    }
  } else if (opKey === "frac_pct") {
    op = "PORCENTAGEM (%)";
    const pctList = tier <= 5 ? [10, 25, 50] : [10, 15, 20, 25, 30, 50];
    const pct = pctList[Math.floor(Math.random() * pctList.length)];
    const base = (Math.floor(Math.random() * 9) + 2) * (pct === 15 ? 20 : 20);
    ans = Math.round((base * pct) / 100);
    question = `De ${base} ${item} ${setting}, exatamente ${pct}% são pistas verdadeiras. Quantas são verdadeiras?`;
  } else if (opKey === "div") {
    op = "DIVISAO (/)";
    const divisor = tier <= 3 ? (Math.floor(Math.random() * 3) + 2) : (Math.floor(Math.random() * 7) + 2);
    const quotient = tier <= 3 ? (Math.floor(Math.random() * 5) + 2) : (Math.floor(Math.random() * 12) + 4);
    const total = divisor * quotient;
    ans = quotient;
    question = `Você precisa repartir ${total} ${item} ${setting} igualmente entre ${divisor} investigadores. Quantas unidades cada um recebe?`;
  } else if (opKey === "mul") {
    op = "MULTIPLICACAO (x)";
    const maxF = tier <= 3 ? 5 : (tier <= 6 ? 9 : 14);
    const groups = Math.floor(Math.random() * (maxF - 1)) + 2;
    const each = Math.floor(Math.random() * (maxF - 1)) + 2;
    ans = groups * each;
    question = `Existem ${groups} compartimentos ${setting} e cada um guarda exatamente ${each} ${item}. Qual o total de ${item}?`;
  } else if (opKey === "sub") {
    op = "SUBTRACAO (-)";
    const maxN = tier === 1 ? 10 : (tier === 2 ? 25 : (tier <= 5 ? 80 : 250));
    const b = Math.floor(Math.random() * Math.max(3, Math.floor(maxN / 2))) + 2;
    const a = b + Math.floor(Math.random() * Math.max(3, Math.floor(maxN / 2))) + 1;
    ans = a - b;
    question = `Havia ${a} ${item} ${setting}, mas ${b} foram arquivados. Quantos restaram?`;
  } else {
    op = "ADICAO (+)";
    const maxN = tier === 1 ? 6 : (tier === 2 ? 15 : (tier <= 5 ? 45 : 140));
    const a = Math.floor(Math.random() * maxN) + 2;
    const b = Math.floor(Math.random() * maxN) + 2;
    ans = a + b;
    question = `Havia ${a} ${item} ${setting} e chegaram mais ${b}. Qual o total?`;
  }

  const choices = new Set([ans]);
  while (choices.size < 4) {
    const delta = (Math.floor(Math.random() * 7) + 1) * (Math.random() < 0.5 ? 1 : -1);
    const cand = ans + delta;
    if (cand >= 0) choices.add(cand);
  }
  return {
    op,
    question,
    correct: String(ans),
    options: shuffleArray(Array.from(choices).map(String))
  };
}

function isGrammarQuizOpen() {
  const modal = document.getElementById("grammarQuizModal");
  return !!(activeQuizItem && modal && !modal.classList.contains("hidden"));
}

function flushPendingMathAfterQuiz() {
  if (!pendingMathAfterQuiz) return;
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom || me.eliminated || recompState.active || orientationState.active) {
    pendingMathAfterQuiz = null;
    return;
  }
  const queued = pendingMathAfterQuiz;
  pendingMathAfterQuiz = null;
  startMathQueue(queued.mode, queued.count, queued.subtitle);
}

function advanceOfflineSoloNextStage() {
  if (!isOfflineBotMode || !activeRoomState) return;
  const nextStage = Number(activeRoomState.stage || 1) + 1;
  const nextIdx = resolveStoryIndexForStage(nextStage, activeRoomState.rules);
  const nextStory = STORIES[nextIdx] || STORIES[0];
  const builtNext = buildWordSearchMatrix(`offline_${activeRoomPin}_st_${nextStage}_${Date.now()}`, nextStory.words);
  activeRoomState.stage = nextStage;
  activeRoomState.storyIdx = nextIdx;
  activeRoomState.grid = builtNext.grid;
  activeRoomState.wordPlacements = builtNext.placements;
  activeRoomState.claimedWords = {};
  activeRoomState.mathCycleStartMs = Date.now();
  lastTriggeredRoomMathCycle = 0;
  autoStageAdvanceInFlight = false;
  if (authSession && !isAdminOfflineStagePreview) {
    queueOfflineProgressSync(nextStage, 0, 10, [`nivel_${nextStage - 1}`]).catch(() => {});
  }
  saveOfflineStoryProgressLocal();
  const subEl = document.getElementById("arenaRoomSub");
  if (subEl && authSession) {
    subEl.textContent = `(Conta conectada • Nível ${nextStage})`;
  }
  renderArenaBoard(true);
}

function startMathQueue(mode, count, customSubtitle = "") {
  if (activeRoomState && activeRoomState.started === false && !isOfflineBotMode) return;
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom) return;
  const rules = getRoomGameplayRules();
  if (mode !== "recomposition" && !rules.enableMath) {
    if (mode === "all_words_16") {
      if (isOfflineBotMode) {
        toast("🎉 Todas as 16 palavras concluídas! Avançando para o próximo nível...");
        advanceOfflineSoloNextStage();
      } else {
        advanceTournamentStageOrFinishPodium().catch(() => {});
      }
    }
    return;
  }
  const effectiveCount = mode === "all_words_16" ? rules.mathFinishCount : (mode === "recomposition" ? rules.recompMathCount : count);
  if (mode !== "recomposition" && (me.eliminated || recompState.active || orientationState.active)) return;
  if (mode !== "recomposition" && isGrammarQuizOpen()) {
    if (!pendingMathAfterQuiz || mode === "all_words_16") {
      pendingMathAfterQuiz = { mode, count: effectiveCount, subtitle: customSubtitle };
    }
    return;
  }
  mathSessionState = {
    active: true,
    mode,
    remainingCount: effectiveCount,
    totalCount: effectiveCount,
    attemptsLeft: rules.maxMathErrors,
    task: generateMathProblem(),
    subtitle: customSubtitle,
    lastStageObserved: Number(activeRoomState?.stage || 1)
  };
  savePendingMathSession();
  renderMathSessionModal();
}

function triggerRecompositionQueue(reasonMsg = "Orientação e revisão") {
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom) return;
  me.eliminated = true;
  openOrientationReviewModal(activeQuizItem, Array.from(quizWrongSet));
}

function renderMathSessionModal() {
  const modal = document.getElementById("twoMinMathModal");
  if (!mathSessionState.active || !mathSessionState.task) return modal?.classList.add("hidden");
  document.getElementById("twoMinMathOp").textContent = mathSessionState.task.op;
  document.getElementById("twoMinMathQuestion").textContent = mathSessionState.task.question;
  const subEl = document.getElementById("twoMinMathSubtitle");
  if (subEl) {
    subEl.textContent = mathSessionState.subtitle || "Resolva a operação abaixo (máximo 3 tentativas antes da recomposição):";
  }
  const mathAttemptsEl = document.getElementById("twoMinMathAttemptsBadge");
  if (mathAttemptsEl) {
    const maxAllowed = mathSessionState.mode === "recomposition" ? MAX_RECOMP_ERRORS : MAX_MATH_ATTEMPTS_PER_QUESTION;
    const errorsSoFar = mathSessionState.mode === "recomposition"
      ? Number(recompState.mathErrors || 0)
      : Math.max(0, maxAllowed - Number(mathSessionState.attemptsLeft ?? maxAllowed));
    const remAttempts = Math.max(0, maxAllowed - errorsSoFar);
    const suffix = mathSessionState.mode === "recomposition"
      ? `Se errar, a questão será trocada! (${MAX_RECOMP_ERRORS} erros eliminam da partida).`
      : `Se errar, a questão será trocada! (${MAX_MATH_ATTEMPTS_PER_QUESTION} erros levam à recomposição).`;
    mathAttemptsEl.textContent = `Tentativas restantes: ${remAttempts} de ${maxAllowed} • (Erros: ${errorsSoFar}/${maxAllowed}) • ${suffix}`;
  }
  const fbEl = document.getElementById("twoMinMathFeedbackBox");
  if (fbEl) {
    if (mathSessionState.lastErrorMsg) {
      fbEl.textContent = mathSessionState.lastErrorMsg;
      fbEl.classList.remove("hidden");
    } else {
      fbEl.textContent = "";
      fbEl.classList.add("hidden");
    }
  }
  const optsBox = document.getElementById("twoMinMathOptions"); optsBox.innerHTML = "";
  mathSessionState.task.options.forEach(opt => {
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "math-btn"; btn.textContent = opt;
    btn.onclick = () => resolveTwoMinMath(opt); optsBox.appendChild(btn);
  });
  modal?.classList.remove("hidden");
}

async function resolveTwoMinMath(choice) {
  if (!mathSessionState.active || !mathSessionState.task) return;
  resetGuestInactivityTimer();
  const me = getCurrentPlayerRecord();
  const playerKey = isOfflineBotMode ? "p_solo_player" : makePlayerKey(activePlayerNick, activePlayerClass);

  if (String(choice) === mathSessionState.task.correct) {
    mathSessionState.lastErrorMsg = "";
    mathSessionState.remainingCount = Math.max(0, mathSessionState.remainingCount - 1);
    if (mathSessionState.remainingCount > 0) {
      mathSessionState.task = generateMathProblem();
      savePendingMathSession();
      renderMathSessionModal();
      return;
    }

    const finishedMode = mathSessionState.mode;
    mathSessionState.active = false;
    mathSessionState.task = null;
    clearPendingMathSession();
    document.getElementById("twoMinMathModal")?.classList.add("hidden");

    if (finishedMode === "recomposition" && me && !me.eliminatedPermanent) {
      resetRecompState();
      me.eliminated = false;
      me.penaltyUntilMs = 0;
      await publishRoomEvent({ room_pin: activeRoomPin, event_type: "RECOMP_COMPLETED", player_key: playerKey, player_name: activePlayerNick, player_class: activePlayerClass, points: 50 });
      if (authSession) queueOfflineProgressSync(Number(activeRoomState?.stage || 1), 50, 2, []).catch(() => {});
      toast("🎉 Recomposição concluída! Você voltou para a partida.");
    } else {
      await publishRoomEvent({ room_pin: activeRoomPin, event_type: "MATH_SOLVED", player_key: playerKey, player_name: activePlayerNick, player_class: activePlayerClass, points: 60 });
      if (authSession) queueOfflineProgressSync(Number(activeRoomState?.stage || 1), 60, 3, []).catch(() => {});
      if (finishedMode === "all_words_16") {
        toast(`🎉 Todas as 16 palavras e as contas concluídas! +60 pts`);
        if (isOfflineBotMode && activeRoomState) {
          advanceOfflineSoloNextStage();
        } else {
          await advanceTournamentStageOrFinishPodium();
        }
      } else {
        toast("🧮 Resposta correta! +60 pts");
      }
    }
    syncEliminationPenaltyUi();
    return;
  }

  if (mathSessionState.mode === "recomposition") {
    recompState.mathErrors = Number(recompState.mathErrors || 0) + 1;
    mathSessionState.attemptsLeft = Math.max(0, MAX_RECOMP_ERRORS - recompState.mathErrors);
    if (recompState.mathErrors >= MAX_RECOMP_ERRORS || mathSessionState.attemptsLeft <= 0) {
      await triggerPermanentEliminationFromRecomposition(
        "Você errou 2 vezes nas questões de matemática da recomposição. Você foi eliminado e está no modo de visualização."
      );
      return;
    }
    mathSessionState.task = generateMathProblem();
    mathSessionState.lastErrorMsg = `❌ Resposta incorreta! Nova pergunta gerada (${mathSessionState.attemptsLeft} tentativa(s) restante(s)):`;
    savePendingMathSession();
    toast(`❌ Incorreto (${recompState.mathErrors}/${MAX_RECOMP_ERRORS} erros na recomposição). Restam ${mathSessionState.attemptsLeft} tentativa(s).`);
    renderMathSessionModal();
    return;
  }

  mathSessionState.attemptsLeft = Math.max(0, Number(mathSessionState.attemptsLeft || 1) - 1);
  if (mathSessionState.attemptsLeft <= 0) {
    mathSessionState.active = false;
    mathSessionState.task = null;
    clearPendingMathSession();
    document.getElementById("twoMinMathModal")?.classList.add("hidden");
    if (me && !me.eliminatedPermanent) {
      me.eliminated = true;
      openRecompositionChoiceModal("math", activeQuizItem, Array.from(quizWrongSet));
    }
    syncEliminationPenaltyUi();
    return;
  }
  mathSessionState.task = generateMathProblem();
  mathSessionState.lastErrorMsg = `❌ Resposta incorreta! Nova pergunta gerada (${mathSessionState.attemptsLeft} tentativa(s) restante(s)):`;
  savePendingMathSession();
  toast(`❌ Incorreto (${MAX_MATH_ATTEMPTS_PER_QUESTION - mathSessionState.attemptsLeft}/3 erros). Restam ${mathSessionState.attemptsLeft} tentativa(s).`);
  renderMathSessionModal();
}

let tapStartCoord = null;

window.sanitizeStaleMathLock = window.sanitizeStaleMathLock || function() {
  try {
    if (typeof mathSessionState !== "undefined" && mathSessionState && mathSessionState.active) {
      var _modal = document.getElementById("twoMinMathModal");
      var _isVisible = !!(_modal && !_modal.classList.contains("hidden"));
      var _hasTask = !!(mathSessionState.task && (mathSessionState.task.prompt || mathSessionState.task.question || mathSessionState.task.a !== undefined));
      if (!_isVisible && !_hasTask) {
        mathSessionState.active = false;
        mathSessionState.task = null;
        if (typeof clearPendingMathSession === "function") clearPendingMathSession();
      }
    }
  } catch (_) {}
};
function isWordGridInteractionBlocked() {
  if (typeof window.sanitizeStaleMathLock === "function") window.sanitizeStaleMathLock();
  if (!window.__csiIsSelfRoundLocker && Number(powerupRoundLockUntilMs || 0) > Date.now()) return true;
  if (!activeRoomState) return true;
  if (activeRoomState.started === false && !isOfflineBotMode) return true;
  return isCurrentPlayerPermanentlyEliminated() || isCurrentPlayerEliminated() || orientationState.active || mathSessionState.active;
}

function attachPointerSelectionToGrid(gridId) {
  const gridEl = document.getElementById(gridId);
  if (!gridEl || gridEl.dataset.pointerBound === "1") return;
  gridEl.dataset.pointerBound = "1";

  gridEl.addEventListener("pointerdown", (e) => {
    if (!window.__csiIsSelfRoundLocker && Date.now() < powerupRoundLockUntilMs) {
      const rem = Math.max(1, Math.ceil((powerupRoundLockUntilMs - Date.now()) / 1000));
      toast(`🔒 Rodada bloqueada por ${powerupRoundLockerName || "outro jogador"} (${rem}s restantes).`);
      e.preventDefault();
      return;
    }
    if (isWordGridInteractionBlocked()) return;
    e.preventDefault();
    resetGuestInactivityTimer();
    const cell = e.target.closest(".cell");
    if (!cell || !activeRoomState) return;
    const coord = { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
    isPointerDragging = true;
    activeDragGridId = gridId;
    dragStartCoord = coord;
    highlightLine(gridEl, coord);
  });

  gridEl.addEventListener("pointermove", (e) => {
    if (!isPointerDragging || activeDragGridId !== gridId || !dragStartCoord || isWordGridInteractionBlocked()) return;
    e.preventDefault();
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest(`#${gridId} .cell`);
    if (target) highlightLine(gridEl, { r: Number(target.dataset.r), c: Number(target.dataset.c) });
  });
}

function isSingleCellOneLetterWordPlacement(coord) {
  if (!coord || !activeRoomState?.grid) return false;
  const letter = String(activeRoomState.grid?.[coord.r]?.[coord.c] || "").toUpperCase();
  if (!letter || letter.length !== 1) return false;
  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
  return (story?.words || []).some(w => w.word === letter && !activeRoomState.claimedWords?.[w.word]);
}

function finishPointerSelection() {
  if (!isPointerDragging) return;
  isPointerDragging = false;
  const gridEl = activeDragGridId ? document.getElementById(activeDragGridId) : null;

  if (!isWordGridInteractionBlocked()) {
    if (selectedCoords.length >= 2) {
      tapStartCoord = null;
      evaluateArenaWordSelection();
      document.querySelectorAll("#arenaWsGrid .cell.selected, #focusWsGrid .cell.selected").forEach(c => c.classList.remove("selected"));
      return;
    }
    if (selectedCoords.length === 1 && gridEl) {
      const clicked = selectedCoords[0];
      if (isSingleCellOneLetterWordPlacement(clicked)) {
        tapStartCoord = null;
        evaluateArenaWordSelection();
        document.querySelectorAll("#arenaWsGrid .cell.selected, #focusWsGrid .cell.selected").forEach(c => c.classList.remove("selected"));
        return;
      }
      if (!tapStartCoord) {
        tapStartCoord = clicked;
        return;
      }
      if (tapStartCoord.r === clicked.r && tapStartCoord.c === clicked.c) {
        tapStartCoord = null;
        document.querySelectorAll("#arenaWsGrid .cell.selected, #focusWsGrid .cell.selected").forEach(c => c.classList.remove("selected"));
        return;
      }
      dragStartCoord = tapStartCoord;
      highlightLine(gridEl, clicked);
      tapStartCoord = null;
      if (selectedCoords.length >= 2) {
        evaluateArenaWordSelection();
      }
      document.querySelectorAll("#arenaWsGrid .cell.selected, #focusWsGrid .cell.selected").forEach(c => c.classList.remove("selected"));
      return;
    }
  }
  tapStartCoord = null;
  document.querySelectorAll("#arenaWsGrid .cell.selected, #focusWsGrid .cell.selected").forEach(c => c.classList.remove("selected"));
}

function attachArenaPointerSelection() {
  attachPointerSelectionToGrid("arenaWsGrid");
  attachPointerSelectionToGrid("focusWsGrid");

  if (!window.__csiPointerUpBound) {
    window.__csiPointerUpBound = true;
    window.addEventListener("pointerup", finishPointerSelection);
    window.addEventListener("pointercancel", () => {
      isPointerDragging = false;
      tapStartCoord = null;
      document.querySelectorAll("#arenaWsGrid .cell.selected, #focusWsGrid .cell.selected").forEach(c => c.classList.remove("selected"));
    });
  }
}

function highlightLine(gridEl, endCoord) {
  gridEl.querySelectorAll(".cell.selected").forEach(c => c.classList.remove("selected"));
  const dr = endCoord.r - dragStartCoord.r, dc = endCoord.c - dragStartCoord.c, steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) selectedCoords = [dragStartCoord];
  else if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) {
    const sr = dr === 0 ? 0 : dr / steps, sc = dc === 0 ? 0 : dc / steps; selectedCoords = [];
    for (let i = 0; i <= steps; i++) selectedCoords.push({ r: dragStartCoord.r + sr * i, c: dragStartCoord.c + sc * i });
  } else selectedCoords = [dragStartCoord];
  selectedCoords.forEach(p => gridEl.querySelector(`.cell[data-r="${p.r}"][data-c="${p.c}"]`)?.classList.add("selected"));
}

function evaluateArenaWordSelection() {
  if (isCurrentPlayerPermanentlyEliminated() || isCurrentPlayerEliminated() || orientationState.active || mathSessionState.active || !selectedCoords.length || !activeRoomState) return;
  resetGuestInactivityTimer();
  const wordStr = selectedCoords.map(p => activeRoomState.grid[p.r][p.c]).join("");
  const revStr = wordStr.split("").reverse().join("");
  const storyWords = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length]?.words || [];
  const found =
    storyWords.find(w => (w.word === wordStr || w.word === revStr) && !activeRoomState.claimedWords?.[w.word]) ||
    storyWords.find(w => w.word === wordStr || w.word === revStr);
  if (!found) return;

  if (activeRoomState.claimedWords?.[found.word]) return toast(`Palavra já encontrada por ${activeRoomState.claimedWords[found.word].by}.`);

  if (!Array.isArray(activeRoomState.wordPlacements)) activeRoomState.wordPlacements = [];
  const selKeys = selectedCoords.map(p => `${p.r},${p.c}`);
  const orderedKeys = found.word === wordStr ? selKeys : [...selKeys].reverse();
  const existingIdx = activeRoomState.wordPlacements.findIndex(
    pl => String(pl.word || "").toUpperCase() === found.word
  );
  if (existingIdx >= 0) {
    activeRoomState.wordPlacements[existingIdx] = { word: found.word, coords: orderedKeys };
  } else {
    activeRoomState.wordPlacements.push({ word: found.word, coords: orderedKeys });
  }

  openGrammarQuiz(found);
}

const INDICATIVE_TENSES = [
  "Presente do Indicativo",
  "Pretérito Perfeito do Indicativo",
  "Pretérito Imperfeito do Indicativo",
  "Futuro do Presente do Indicativo",
  "Pretérito Mais-que-Perfeito",
  "Futuro do Pretérito"
];

function detectIndicativeVerbTense(wordStr) {
  const w = String(wordStr || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/(ava|avam|ia|iam)$/.test(w)) return "Pretérito Imperfeito do Indicativo";
  if (/(ara|era|ira)$/.test(w)) return "Pretérito Mais-que-Perfeito";
  if (/(ria|riam)$/.test(w)) return "Futuro do Pretérito";
  if (/(ra|rao|ei|emos)$/.test(w)) return "Futuro do Presente do Indicativo";
  if (/(ou|aram|eram|iram|ei|eu|iu)$/.test(w)) return "Pretérito Perfeito do Indicativo";
  return "Presente do Indicativo";
}

let activeQuizQuestionMode = "class";
let activeQuizExpectedAnswer = "";

function openGrammarQuiz(item) {
  if (!window.__csiIsSelfRoundLocker && Date.now() < powerupRoundLockUntilMs) {
    const rem = Math.max(1, Math.ceil((powerupRoundLockUntilMs - Date.now()) / 1000));
    toast(`🔒 Rodada bloqueada por poder (${rem}s restantes).`);
    return;
  }
  if (isCurrentPlayerPermanentlyEliminated() || mathSessionState.active || orientationState.active || recompState.active) return;
  const me = getCurrentPlayerRecord();
  if (me) me.eliminated = false;
  activeQuizItem = item; quizWrongSet = new Set(); quizTries = 0;
  const story = STORIES[(activeRoomState?.storyIdx || 0) % STORIES.length];
  const stageNum = Number(activeRoomState?.stage || 1);
  const qMode = String(story?.quizMode || "misto").toLowerCase();
  const useIndicative = item.cls === "Verbo" && (qMode === "indicativo" || (qMode === "misto" && stageNum >= 2));

  activeQuizQuestionMode = useIndicative ? "indicativo" : "class";
  activeQuizExpectedAnswer = useIndicative ? (item.tense || detectIndicativeVerbTense(item.word)) : item.cls;

  document.getElementById("quizWordLabel").textContent = item.display;
  document.getElementById("quizContextBox").textContent = `Na investigação "${story?.title || "Atual"}", observe o uso de [${String(item.word || "").toUpperCase()}] no trecho: ${item.sentence}`;
  const promptEl = document.getElementById("quizQuestionPrompt");
  if (promptEl) {
    promptEl.innerHTML = useIndicative
      ? `Selecione o <strong>tempo verbal (Modo Indicativo)</strong> desse verbo no contexto acima:`
      : `Selecione a <strong>classe gramatical</strong> dessa palavra no contexto acima:`;
  }
  const quizAttemptsEl = document.getElementById("quizAttemptsBadge");
  if (quizAttemptsEl) {
    quizAttemptsEl.textContent = "⚠️ Tentativas: 0/2 • Você tem apenas 2 tentativas (2 erros levam à recomposição).";
  }
  document.getElementById("quizFeedbackBox")?.classList.add("hidden");
  renderGrammarChoiceButtons(); document.getElementById("grammarQuizModal")?.classList.remove("hidden");
  syncEliminationPenaltyUi();
}

function closeGrammarQuizModal() {
  document.getElementById("grammarQuizModal")?.classList.add("hidden");
  activeQuizItem = null;
  flushPendingMathAfterQuiz();
}

function renderGrammarChoiceButtons() {
  const box = document.getElementById("quizClassOptions"); if (!box) return; box.innerHTML = "";
  const opts = activeQuizQuestionMode === "indicativo" ? INDICATIVE_TENSES : GRAMMAR_CLASSES;
  opts.forEach(cls => {
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "class-btn"; btn.disabled = quizWrongSet.has(cls);
    const dotCol = activeQuizQuestionMode === "indicativo" ? "#facc15" : (CLASS_COLORS[cls] || "#38bdf8");
    btn.innerHTML = `<span class="color-dot" style="background:${dotCol};"></span> ${escapeHtml(cls)}`;
    btn.onclick = () => checkGrammarChoice(cls); box.appendChild(btn);
  });
  syncInGamePowerupButtons();
}

function getSafeGrammarQuizHint(item, expectedAnswer, mode) {
  if (mode === "indicativo") {
    return "Observe a terminação do verbo no trecho para identificar se a ação acontece agora, já terminou, era habitual ou ainda vai acontecer.";
  }
  const safeMap = {
    "Substantivo": "Observe se esta palavra dá nome a um ser, objeto, lugar ou sentimento na frase.",
    "Adjetivo": "Veja se esta palavra dá uma característica, qualidade ou estado a um ser ou objeto ao lado.",
    "Artigo": "Repare se ela vem antes de um nome para defini-lo ou indefiní-lo.",
    "Numeral": "Pense se esta palavra indica quantidade exata, contagem ou ordem.",
    "Pronome": "Observe se ela substitui ou acompanha um nome indicando pessoa, posse ou indefinição.",
    "Verbo": "Verifique se esta palavra indica uma ação, estado ou acontecimento no tempo.",
    "Advérbio": "Note se ela modifica uma ação ou característica indicando modo, tempo, lugar ou intensidade.",
    "Preposição": "Repare se ela funciona apenas como palavra de ligação entre dois termos da frase.",
    "Conjunção": "Observe se ela está conectando duas ideias ou orações diferentes na frase.",
    "Interjeição": "Note se ela expressa uma emoção, chamado ou exclamação repentina."
  };
  return safeMap[expectedAnswer] || "Releia o trecho com atenção e observe o papel da palavra na frase.";
}

async function checkGrammarChoice(cls) {
  if (!activeQuizItem) return;
  resetGuestInactivityTimer();
  const expected = activeQuizExpectedAnswer || activeQuizItem.cls;
  if (cls === expected) {
    const pts = quizTries === 0 ? 100 : 70;
    const word = activeQuizItem.word;
    const itemToClaim = activeQuizItem;
    const playerKey = isOfflineBotMode ? "p_solo_player" : makePlayerKey(activePlayerNick, activePlayerClass);
    activeQuizItem = null;
    closeGrammarQuizModal();
    if (activeRoomState?.claimedWords?.[word]) {
      toast(`Palavra já reivindicada por ${activeRoomState.claimedWords[word].by}.`);
      return;
    }
    await publishRoomEvent({
      room_pin: activeRoomPin,
      stage: activeRoomState?.stage || 1,
      event_type: "CLAIM_WORD",
      player_key: playerKey,
      player_name: activePlayerNick,
      player_class: activePlayerClass,
      word,
      points: pts
    });
    if (activeRoomState?.claimedWords?.[word]?.by === activePlayerNick || isOfflineBotMode) {
      toast(`✅ Correto! +${pts} pts (${itemToClaim.cls})`);
      if (authSession) {
        queueOfflineProgressSync(Number(activeRoomState?.stage || 1), pts, Math.max(1, Math.floor(pts / 20)), []).catch(() => {});
      }
      saveOfflineStoryProgressLocal();
    }
    flushPendingMathAfterQuiz();
  } else {
    if (typeof shopShieldActive !== "undefined" && shopShieldActive) {
      shopShieldActive = false;
      quizWrongSet.add(cls);
      renderGrammarChoiceButtons();
      syncInGamePowerupButtons();
      toast("🛡️ Escudo de Erro ativado! Esse erro foi bloqueado sem perder tentativa.");
      return;
    }
    quizTries++; quizWrongSet.add(cls); renderGrammarChoiceButtons();
    const quizAttemptsEl = document.getElementById("quizAttemptsBadge");
    if (quizAttemptsEl) {
      quizAttemptsEl.textContent = `⚠️ Tentativas: ${quizTries}/2 • Você tem apenas 2 tentativas (2 erros levam à recomposição).`;
    }
    const fb = document.getElementById("quizFeedbackBox");
    if (fb) { fb.textContent = `Incorreto (${quizTries}/2). Dica: ${getSafeGrammarQuizHint(activeQuizItem, expected, activeQuizQuestionMode)}`; fb.classList.remove("hidden"); }
    if (quizTries >= 2) {
      const failedItem = activeQuizItem;
      const wrongList = Array.from(quizWrongSet);
      pendingMathAfterQuiz = null;
      activeQuizItem = null;
      document.getElementById("grammarQuizModal")?.classList.add("hidden");
      const me = getCurrentPlayerRecord();
      if (me) me.eliminated = true;
      openRecompositionChoiceModal("grammar", failedItem, wrongList);
    }
  }
}

function leaveCurrentMatchToHub() {
  if (!authSession) purgeGuestDataCompletely("Partida encerrada. Dados removidos.");
  teardownActiveRoomSession({ clearStorage: true, keepOffline: false });
  updateOnlineCounterUi();
  navigateToRoute(authSession ? "/salas/online-24h" : "/");
}

function syncTeacherGeneratorView() {
  const loginCard = document.getElementById("teacherLoginCard"), genBox = document.getElementById("teacherGeneratorBox");
  if (!authSession || !canAccessTeacherGenerator()) { loginCard?.classList.remove("hidden"); genBox?.classList.add("hidden"); return; }
  loginCard?.classList.add("hidden"); genBox?.classList.remove("hidden");
  document.getElementById("teacherActiveName").textContent = currentProfile?.full_name || currentProfile?.email || "Professor";
  const schoolLine = document.getElementById("teacherSchoolBadgeLine");
  if (schoolLine) {
    const sCie = String(currentProfile?.school_cie || "").trim();
    const sName = String(currentProfile?.school_name || "").trim();
    const isUnreg = String(currentProfile?.notes || "").toLowerCase().includes("escola não cadastrada") || (!!sName && !sCie);
    if (sName) {
      schoolLine.style.color = isUnreg ? "#fde047" : "#7dd3fc";
      schoolLine.textContent = isUnreg
        ? `⚠️ Escola: ${sName} (Escola não cadastrada)`
        : `🏫 Escola: ${sCie ? `${sCie} — ` : ""}${sName}`;
    } else if (sCie) {
      schoolLine.style.color = "#7dd3fc";
      schoolLine.textContent = `🏫 Escola CIE: ${sCie}`;
    } else {
      schoolLine.textContent = "";
    }
  }
}

function closeTeacherLiveConsole() {
  stopTeacherHeartbeat();
  removeRealtimeChannels();
  if (liveSyncFallbackInterval) { clearInterval(liveSyncFallbackInterval); liveSyncFallbackInterval = null; }
  document.getElementById("teacherLiveConsole")?.classList.add("hidden");
}

async function loginFromTeacherRoute() {
  const email = String(document.getElementById("teacherLoginEmail")?.value || "").trim().toLowerCase();
  const password = String(document.getElementById("teacherLoginPassword")?.value || "");
  const authRes = await authenticateEmailPasswordUnified(email, password);
  if (!authRes.ok) return toast(authRes.message);
  authSession = {
    access_token: authRes.session.access_token,
    refresh_token: authRes.session.refresh_token || "",
    expires_at: authRes.session.expires_at || 0,
    user: authRes.session.user
  };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authSession));
  syncSupabaseClientAuth();
  await loadSessionAndProfile(); await loadPlatformState(); await checkPendingOperatorInviteForCurrentUser();
  if (isAdminUser()) return navigateToRoute("/painel-de-controle");
  if (!canAccessTeacherGenerator()) return navigateToRoute("/");
  syncTeacherGeneratorView(); await loadTeacherOwnRooms(); await checkAndDisplayPendingNotifications();
}

async function loadTeacherOwnRooms() {
  const tbody = document.getElementById("teacherOwnRoomsBody");
  const softTrashBody = document.getElementById("teacherSoftTrashBody");
  const permTrashBody = document.getElementById("teacherPermTrashBody");
  const promptBanner = document.getElementById("teacherCreateClassPrompt");
  if (!tbody || !authSession?.user?.id) return;
  await ensureFreshAuthSession(false).catch(() => null);
  if (!authSession?.user?.id) return;
  const myId = authSession.user.id, myEmail = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase(), master = isAdminUser();
  try {
    let res = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,school_cie,state,closed,deleted_at,admin_locked,admin_deleted&limit=200`, { cache: "no-store", headers: getHeaders(false) });
    if (res.status === 401 && authSession?.refresh_token) {
      await ensureFreshAuthSession(true).catch(() => null);
      res = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,school_cie,state,closed,deleted_at,admin_locked,admin_deleted&limit=200`, { cache: "no-store", headers: getHeaders(false) });
    }
    if (res.status === 400) {
      res = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,state,closed,deleted_at,admin_locked,admin_deleted&limit=200`, { cache: "no-store", headers: getHeaders(false) });
    }
    if (!res.ok) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#fda4af;">Não foi possível carregar suas turmas agora (${res.status}).</td></tr>`;
      if (softTrashBody) softTrashBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#fda4af;">Erro ao carregar lixeira (${res.status}).</td></tr>`;
      if (permTrashBody) permTrashBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#fda4af;">Erro ao carregar lixeira definitiva (${res.status}).</td></tr>`;
      return;
    }
    const rows = await res.json().catch(() => []);
    const list = (Array.isArray(rows) ? rows : []).filter(r => master || r.owner_id === myId || (myEmail && String(r.state?.assignedOwnerEmail || "").toLowerCase() === myEmail));

    const activeList = list.filter(r => !r.deleted_at && !(r.admin_deleted || r.state?.adminDeleted));
    const softTrashList = list.filter(r => !!r.deleted_at && !(r.admin_deleted || r.state?.adminDeleted));
    const permTrashList = list.filter(r => !!(r.admin_deleted || r.state?.adminDeleted));

    const ownedActivePins = activeList
      .filter(r => (r.owner_id === myId || (myEmail && String(r.state?.assignedOwnerEmail || "").toLowerCase() === myEmail)) && !r.closed && !r.state?.closed)
      .map(r => r.pin);
    if (ownedActivePins.length) startTeacherPortalHeartbeat(ownedActivePins);
    else stopTeacherPortalHeartbeat();

    if (!activeList.length) {
      promptBanner?.classList.remove("hidden");
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Nenhuma turma ativa encontrada.</td></tr>`;
    } else {
      promptBanner?.classList.add("hidden");
      tbody.innerHTML = activeList.map(r => {
        const pCount = Object.keys(r.state?.players || {}).filter(k => r.state.players[k] && !r.state.players[k].removedFromRoom).length, maxStudents = Number(r.state?.maxStudents || 40);
        const isMasterBlocked = !!(r.admin_locked || r.state?.adminLocked);
        const isClosed = !!(r.closed || r.state?.closed);
        const estadoHtml = isMasterBlocked
          ? '<span class="status-pill-elim">Bloqueada</span>'
          : (isClosed ? '<span class="status-pill-elim">Fechada</span>' : (r.state?.entriesLocked ? '<span style="color:var(--gold); font-weight:800;">Entradas fechadas</span>' : '<span class="status-pill-active">Aberta</span>'));
        const safePin = escapeJsSingle(r.pin);
        const acoesHtml = (isMasterBlocked && !master)
          ? `<span style="font-size:0.78rem; color:#fda4af;">Bloqueada</span>`
          : `<div class="mod-btn-row"><button type="button" class="btn-primary btn-xs" onclick="teacherOpenOwnRoom('${safePin}')">👁️ Abrir</button><button type="button" class="btn-danger btn-xs" onclick="teacherSoftDeleteRoom('${safePin}')">🗑️ Lixeira</button></div>`;
        return `<tr><td><strong style="color:var(--gold);">${escapeHtml(r.pin)}</strong></td><td><strong>${escapeHtml(r.state?.roomLabel || `Sala ${r.pin}`)}</strong></td><td>${pCount} / ${maxStudents}</td><td>${estadoHtml}</td><td>${acoesHtml}</td></tr>`;
      }).join("");
    }

    if (softTrashBody) {
      softTrashBody.innerHTML = softTrashList.length ? softTrashList.map(r => {
        const safePin = escapeJsSingle(r.pin);
        const dateStr = r.deleted_at ? new Date(r.deleted_at).toLocaleString("pt-BR") : "---";
        return `<tr><td><strong style="color:var(--gold);">${escapeHtml(r.pin)}</strong></td><td><strong>${escapeHtml(r.state?.roomLabel || `Sala ${r.pin}`)}</strong></td><td>${escapeHtml(dateStr)}</td><td><button type="button" class="btn-success btn-xs" onclick="teacherRestoreRoom('${safePin}')">♻️ Restaurar</button></td></tr>`;
      }).join("") : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhuma sala excluída na lixeira.</td></tr>`;
    }

    if (permTrashBody) {
      permTrashBody.innerHTML = permTrashList.length ? permTrashList.map(r => {
        const safePin = escapeJsSingle(r.pin);
        return `
          <tr>
            <td><strong style="color:var(--gold);">${escapeHtml(r.pin)}</strong></td>
            <td><strong>${escapeHtml(r.state?.roomLabel || `Sala ${r.pin}`)}</strong></td>
            <td><span class="status-pill-elim">⛔ Contate o suporte</span><div style="font-size:0.74rem; color:#fda4af;">Sala excluída definitivamente — contate o suporte para mais informações.</div></td>
            <td>
              ${master
                ? `<button type="button" class="btn-success btn-xs" onclick="teacherRestoreRoom('${safePin}')">♻️ Restaurar</button>`
                : `<button type="button" class="btn-ghost btn-xs" disabled title="Indisponível — contate o suporte">🔒 Restaurar</button>`}
            </td>
          </tr>
        `;
      }).join("") : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhuma sala excluída definitivamente.</td></tr>`;
    }
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#fda4af;">Erro de conexão ao carregar turmas.</td></tr>`;
    if (softTrashBody) softTrashBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#fda4af;">Erro de conexão ao carregar lixeira.</td></tr>`;
    if (permTrashBody) permTrashBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#fda4af;">Erro de conexão ao carregar lixeira definitiva.</td></tr>`;
  }
}

async function teacherOpenOwnRoom(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase(), row = await fetchLatestRoomSnapshot(cleanPin);
  if (!row) return toast("Sala não encontrada.");
  if (row.admin_deleted || row.state?.adminDeleted) {
    return toast("Sala excluída definitivamente — contate o suporte para mais informações.");
  }
  if ((row.admin_locked || row.state?.adminLocked) && !canLockOrTesterAccessRoom()) {
    return toast("Sala bloqueada para manutenção e testes.");
  }
  if (!canTeacherManageRoom(row)) return toast("Acesso negado.");
  if (row.deleted_at) return toast("Esta sala está na lixeira.");

  activeRoomPin = cleanPin;
  activeRoomMeta = row;
  activeRoomState = row.state;
  ensureRoomSharedMathClock();
  lastProcessedEventId = 0;
  seenEventIds.clear();

  const openRes = await callSupabaseRpc("set_room_access_state", { p_pin: cleanPin, p_action: "open" });
  if (openRes && openRes.ok && openRes.state) {
    activeRoomState = openRes.state;
  } else {
    activeRoomState.teacherLastActiveMs = Date.now();
    activeRoomState.closed = false;
    activeRoomState.ended = false;
    activeRoomState.entriesLocked = false;
    activeRoomState.reopenedAtMs = Date.now();
    await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
      method: "PATCH",
      headers: { ...getHeaders(true), "Prefer": "return=minimal" },
      body: JSON.stringify({ closed: false, state: activeRoomState, updated_at: new Date().toISOString() })
    }).catch(() => {});
  }

  document.getElementById("teacherLiveConsole")?.classList.remove("hidden");
  await fetchRecentEventsAndSubscribe(cleanPin, null, null, null);
  startTeacherHeartbeat(cleanPin);
  renderTeacherConsole();
  await loadTeacherOwnRooms();
  await maybeShowTeacherRoomPopup(cleanPin, activeRoomState.roomLabel || "");
  toast(`Sala ${cleanPin} aberta.`);
}

async function teacherSoftDeleteRoom(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase(), row = await fetchLatestRoomSnapshot(cleanPin);
  if (!row || !canTeacherManageRoom(row)) return toast("Sem permissão.");
  if (!window.confirm(`Mover sala ${cleanPin} para a lixeira? Pode ser restaurada em até 30 dias.`)) return;
  await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, { method: "PATCH", headers: { ...getHeaders(true), "Prefer": "return=minimal" }, body: JSON.stringify({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() }) });
  if (canAccessControlPanel()) recordAdminAuditAction(`Moveu sala ${cleanPin} para a lixeira`, "", cleanPin, "SOFT_DELETE_ROOM");
  await loadTeacherOwnRooms(); toast(`Sala ${cleanPin} movida para a lixeira.`);
}

async function teacherRestoreRoom(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase(), row = await fetchLatestRoomSnapshot(cleanPin);
  if (!row) return;
  const isPermDeleted = !!(row.admin_deleted || row.state?.adminDeleted);
  if (isPermDeleted && !isAdminUser()) {
    return toast("Sala excluída definitivamente — apenas o Administrador pode restaurar.");
  }
  if (!isPermDeleted && (isAdminUser() || hasModPrivilege("can_create_lock_trash_rooms", 3))) {
    const rpcRes = await callSupabaseRpc("admin_set_room_trash_state", { p_pin: cleanPin, p_trashed: false });
    if (rpcRes && rpcRes.ok) {
      clearRoomPurgedMark(cleanPin);
      recordAdminAuditAction(`Restaurou sala ${cleanPin}`, "", cleanPin, "RESTORE_ROOM");
      await loadTeacherOwnRooms(); await refreshControlPanel(); toast(`Sala ${cleanPin} restaurada.`);
      return;
    }
    if (rpcRes && rpcRes.reason === "school_room_protected") {
      return toast("🔒 Sala escolar de professor protegida.");
    }
  }
  await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
    method: "PATCH",
    headers: { ...getHeaders(true), "Prefer": "return=minimal" },
    body: JSON.stringify({
      deleted_at: null,
      admin_deleted: false,
      admin_locked: false,
      closed: false,
      state: { ...(row.state || {}), adminDeleted: false, adminLocked: false, closed: false, ended: false, entriesLocked: false, reopenedAtMs: Date.now(), teacherLastActiveMs: Date.now() },
      updated_at: new Date().toISOString()
    })
  });
  clearRoomPurgedMark(cleanPin);
  recordAdminAuditAction(`Restaurou sala ${cleanPin}`, "", cleanPin, "RESTORE_ROOM");
  await loadTeacherOwnRooms(); await refreshControlPanel(); toast(`Sala ${cleanPin} restaurada.`);
}

async function createManagedClassRoom() {
  if (!canAccessTeacherGenerator()) return toast("Acesso negado.");
  const label = String(document.getElementById("newClassLabelInput")?.value || "").trim(), maxStudents = Math.max(1, Math.min(200, Number(document.getElementById("newClassMaxStudentsInput")?.value || 0)));
  if (!label) return toast("Informe o nome da turma.");
  if (!maxStudents) return toast("Informe o nº de alunos.");
  const pin = await generateUniqueSixDigitRoomPin(), story = STORIES[Math.floor(Math.random() * STORIES.length)], built = buildWordSearchMatrix(`${pin}_${Date.now()}`, story.words);

  activeRoomPin = pin;
  const teacherSchoolCie = String(currentProfile?.school_cie || "").trim().toUpperCase();
  const teacherSchoolName = String(currentProfile?.school_name || "").trim();
  activeRoomState = { pin, roomLabel: label, maxStudents, roomCategory: "school", isTeacherRoom: true, schoolCie: teacherSchoolCie, schoolName: teacherSchoolName, createdByRole: getEffectiveRole(), started: false, ended: false, closed: false, entriesLocked: false, autoRecompCount: Math.max(1, Number(document.getElementById("newClassAutoRecompInput")?.value || 2)), teacherLastActiveMs: Date.now(), mathCycleStartMs: Date.now(), stage: 1, storyIdx: STORIES.indexOf(story), grid: built.grid, wordPlacements: built.placements, claimedWords: {}, players: {}, removedPlayers: {} };
  activeRoomMeta = { pin, owner_id: authSession.user.id, school_cie: teacherSchoolCie || null, room_category: "school", closed: false, state: activeRoomState };

  const baseCreatePayload = { pin, owner_id: authSession.user.id, closed: false, state: activeRoomState, updated_at: new Date().toISOString() };
  let createRes = await fetch(`${SUPABASE_URL}/rest/v1/salas`, { method: "POST", headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" }, body: JSON.stringify({ ...baseCreatePayload, room_category: "school", school_cie: teacherSchoolCie || null }) });
  if (createRes.status === 400) {
    await fetch(`${SUPABASE_URL}/rest/v1/salas`, { method: "POST", headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" }, body: JSON.stringify(baseCreatePayload) });
  }
  document.getElementById("teacherLiveConsole")?.classList.remove("hidden");
  await fetchRecentEventsAndSubscribe(pin, null, null, null);
  startTeacherHeartbeat(pin);
  renderTeacherConsole(); await loadTeacherOwnRooms(); toast(`Turma "${label}" criada com código ${pin}.`);
}

async function adminCreateAndAssignCustomRoom() {
  if (!isAdminUser()) return toast("Acesso negado.");
  const rawPin = String(document.getElementById("adminCustomRoomPinInput")?.value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const label = String(document.getElementById("adminCustomRoomLabelInput")?.value || "").trim() || `Sala ${rawPin}`;
  const maxStudents = Math.max(1, Math.min(200, Number(document.getElementById("adminCustomRoomMaxInput")?.value || 40)));
  const ownerEmail = String(document.getElementById("adminAssignOwnerEmailInput")?.value || "").trim().toLowerCase();
  const schoolCie = String(document.getElementById("adminCustomRoomSchoolCieInput")?.value || "").trim().toUpperCase();
  if (!rawPin || rawPin.length < 3) return toast("Informe um código válido.");

  const story = STORIES[Math.floor(Math.random() * STORIES.length)], built = buildWordSearchMatrix(`adm_${rawPin}_${Date.now()}`, story.words);
  const newState = { pin: rawPin, roomLabel: label, maxStudents, isTeacherRoom: !!ownerEmail, schoolCie, createdByRole: "admin", assignedOwnerEmail: ownerEmail || "", started: false, ended: false, closed: false, entriesLocked: false, adminLocked: false, adminDeleted: false, autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT, teacherLastActiveMs: Date.now(), mathCycleStartMs: Date.now(), stage: 1, storyIdx: STORIES.indexOf(story), grid: built.grid, wordPlacements: built.placements, claimedWords: {}, players: {}, removedPlayers: {} };

  const baseRoomPayload = {
    pin: rawPin,
    owner_id: null,
    closed: false,
    admin_locked: false,
    admin_deleted: false,
    state: newState,
    updated_at: new Date().toISOString()
  };
  let res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify({ ...baseRoomPayload, school_cie: schoolCie || null })
  });
  if (res.status === 400) {
    res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify(baseRoomPayload)
    });
  }
  if (!res.ok) return toast("Falha ao salvar sala no banco.");

  clearRoomPurgedMark(rawPin);
  recordAdminAuditAction(`Criou sala ${rawPin} ("${label}")`, ownerEmail ? `Atribuída a ${ownerEmail}` : "", rawPin, "CREATE_ROOM");
  await refreshControlPanel();
  toast(`✅ Sala ${rawPin} criada.`);
}

let adminOfflineFilterMode = "all";

function setAdminOfflineFilter(mode = "all") {
  adminOfflineFilterMode = mode;
  document.getElementById("btnFilterAdminOfflineAll")?.classList.toggle("active", mode === "all");
  document.getElementById("btnFilterAdminOfflineSolo")?.classList.toggle("active", mode === "offline_solo");
  document.getElementById("btnFilterAdminOfflineBot")?.classList.toggle("active", mode === "offline_bot");
  renderFilteredAdminRoomsTables(isAdminUser());
}

function renderFilteredAdminRoomsTables(isMaster = isAdminUser()) {
  const canEditOnline = isMaster || hasModPrivilege("can_moderate_online_rooms", 2);
  const canTrashOnline = isMaster || hasModPrivilege("can_create_lock_trash_rooms", 3);
  const onlineBody = document.getElementById("ctrlRoomsOnlineBody");
  if (onlineBody) {
    const onlineRooms = cachedRoomsForAdmin.filter(r => r.roomCategory === "online");
    onlineBody.innerHTML = onlineRooms.map(r => {
      const safePin = escapeJsSingle(r.pin);
      const maxCap = Math.min(10, Math.max(1, Number(r.maxStudents || 10)));
      return `
        <tr>
          <td><strong style="color:var(--gold);">${escapeHtml(r.pin)}</strong></td>
          <td>${escapeHtml(r.rawLabel || r.label)}</td>
          <td><strong>${Number(r.playersCount || 0)}/${maxCap}</strong></td>
          <td><span class="status-tag st-active">24h Automática</span></td>
          <td>${r.locked ? "Bloqueada/Fechada" : "Aberta"}</td>
          <td>
            <div class="mod-btn-row">
              <button type="button" class="btn-primary btn-xs" onclick="inspectRoomInConsole('${safePin}', true)">👁️ Abrir</button>
              ${canEditOnline ? `<button type="button" class="btn-ghost btn-xs" onclick="openEditRoomRulesModal('${safePin}')">✏️ Editar</button>` : ""}
              ${canLockOrTesterAccessRoom() ? `<button type="button" class="btn-gold btn-xs" onclick="adminToggleLockRoom('${safePin}')">${r.locked ? "🔓 Liberar" : "🔐 Bloquear"}</button>` : ""}
              ${canTrashOnline ? `<button type="button" class="btn-danger btn-xs" onclick="adminSoftDeleteRoomMaster('${safePin}')">🗑️ Lixeira</button>` : ""}
              ${isMaster ? `<button type="button" class="btn-danger btn-xs" onclick="adminPermanentDeleteRoom('${safePin}')">✕ Definitiva</button>` : ""}
            </div>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Nenhuma sala online criada.</td></tr>`;
  }

  const offlineBody = document.getElementById("ctrlRoomsOfflineBody");
  if (offlineBody) {
    const offlineRooms = cachedRoomsForAdmin.filter(r => {
      if (r.roomCategory !== "offline_solo" && r.roomCategory !== "offline_bot") return false;
      return adminOfflineFilterMode === "all" || r.roomCategory === adminOfflineFilterMode;
    });
    offlineBody.innerHTML = offlineRooms.map(r => {
      const safePin = escapeJsSingle(r.pin);
      const isBot = r.roomCategory === "offline_bot";
      const mathSec = Number(r.rules?.mathIntervalSec || 120);
      const shufSec = Number(r.rules?.boardShuffleSec || mathSec);
      const mathEnabled = r.rules?.enableMath !== false;
      const timerInfo = mathEnabled ? `⏱️ ${mathSec}s • 🌀 ${shufSec}s` : "⏱️ Mat. Desativada";
      return `
        <tr>
          <td><strong style="color:var(--gold);">${escapeHtml(r.pin)}</strong></td>
          <td><strong>${escapeHtml(r.rawLabel || r.label)}</strong></td>
          <td>${isBot ? "🤖 Com Bots" : "🎯 Solo (Níveis)"}</td>
          <td>${escapeHtml((r.difficulty || "ef1_5").toUpperCase())}${isBot ? ` • ${Number(r.botCount || 3)} bots` : ""} <div style="font-size:0.74rem; color:#7dd3fc;">${escapeHtml(timerInfo)}</div></td>
          <td>${r.locked ? "Bloqueada/Fechada" : "Aberta"}</td>
          <td>
            <div class="mod-btn-row">
              <button type="button" class="btn-primary btn-xs" onclick="inspectRoomInConsole('${safePin}', true)">👁️ Abrir</button>
              ${canEditOnline ? `<button type="button" class="btn-gold btn-xs" onclick="openEditRoomRulesModal('${safePin}')">⚙️ Regras &amp; Cronômetro</button>` : ""}
              <button type="button" class="btn-success btn-xs" onclick="startOfflineLevelPreview('${safePin}', 1)">▶️ Testar</button>
              ${canLockOrTesterAccessRoom() ? `<button type="button" class="btn-purple btn-xs" onclick="adminToggleLockRoom('${safePin}')">${r.locked ? "🔓 Liberar" : "🔐 Bloquear"}</button>` : ""}
              ${canTrashOnline ? `<button type="button" class="btn-danger btn-xs" onclick="adminSoftDeleteRoomMaster('${safePin}')">🗑️ Lixeira</button>` : ""}
              ${isMaster ? `<button type="button" class="btn-danger btn-xs" onclick="adminPermanentDeleteRoom('${safePin}')">✕ Definitiva</button>` : ""}
            </div>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Nenhuma sala offline cadastrada neste filtro.</td></tr>`;
  }
}

function randomizeCreatorRoomName() {
  const type = document.getElementById("creatorRoomTypeSelect")?.value || "online";
  const prefix = type === "online" ? "Arena Online" : (type === "offline_bot" ? "Desafio Bots" : "Jornada Solo");
  const tags = ["Alpha", "Relâmpago", "Estrela", "Aurora", "Vértice", "Prisma", "Nébula", "Solar"];
  const pick = tags[Math.floor(Math.random() * tags.length)];
  const num = Math.floor(10 + Math.random() * 89);
  const el = document.getElementById("creatorRoomLabelInput");
  if (el) el.value = `${prefix} ${pick} ${num}`;
}

function randomizeCreatorRoomPin() {
  const type = document.getElementById("creatorRoomTypeSelect")?.value || "online";
  const pfx = type === "online" ? "ON" : (type === "offline_bot" ? "BOT" : "SOLO");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = pfx;
  for (let i = 0; i < 3; i++) code += chars[Math.floor(Math.random() * chars.length)];
  const el = document.getElementById("creatorRoomPinInput");
  if (el) el.value = code;
}

function syncRoomCreatorFormMode() {
  const type = document.getElementById("creatorRoomTypeSelect")?.value || "online";
  const maxEl = document.getElementById("creatorRoomMaxInput");
  const hintEl = document.getElementById("creatorRoomMaxHint");
  const botGroup = document.getElementById("creatorRoomBotGroup");
  if (type === "online") {
    if (maxEl) { maxEl.value = "10"; maxEl.max = "10"; maxEl.readOnly = true; }
    if (hintEl) hintEl.textContent = "Salas online 24h têm limite fixo de até 10 pessoas e operação automática.";
    botGroup?.classList.add("hidden");
  } else if (type === "offline_bot") {
    if (maxEl) { maxEl.readOnly = false; maxEl.max = "200"; if (Number(maxEl.value) === 10) maxEl.value = "1"; }
    if (hintEl) hintEl.textContent = "Defina quantas pessoas podem acessar esta sala com bots.";
    botGroup?.classList.remove("hidden");
  } else {
    if (maxEl) { maxEl.readOnly = false; maxEl.max = "200"; if (Number(maxEl.value) === 10) maxEl.value = "1"; }
    if (hintEl) hintEl.textContent = "Salas offline solo avançam nível a nível e contam no Ranking Offline.";
    botGroup?.classList.add("hidden");
  }
}

async function openRoomCreatorPreset(presetType = "online") {
  await navigateAdminSubRoute("/painel-de-controle/gerar-salas/criador-de-salas");
  const sel = document.getElementById("creatorRoomTypeSelect");
  if (sel) sel.value = presetType;
  syncRoomCreatorFormMode();
  randomizeCreatorRoomName();
  randomizeCreatorRoomPin();
}

async function submitUnifiedRoomCreator() {
  if (!isAdminUser() && !hasModPrivilege("can_create_lock_trash_rooms", 3)) {
    return toast("Apenas Administradores ou Moderadores Seniores podem criar salas online/offline.");
  }
  const roomCategory = document.getElementById("creatorRoomTypeSelect")?.value || "online";
  if (roomCategory === "school" && !isAdminUser()) {
    return toast("Moderadores não podem criar salas escolares.");
  }
  const difficulty = document.getElementById("creatorRoomDifficultySelect")?.value || "normal";
  const rawPin = String(document.getElementById("creatorRoomPinInput")?.value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const label = String(document.getElementById("creatorRoomLabelInput")?.value || "").trim() || `Sala ${rawPin}`;
  const rawMax = Number(document.getElementById("creatorRoomMaxInput")?.value || 10);
  const maxPlayers = roomCategory === "online" ? Math.min(10, Math.max(1, rawMax || 10)) : Math.min(200, Math.max(1, rawMax || 1));
  const botCount = roomCategory === "offline_bot" ? Math.min(15, Math.max(1, Number(document.getElementById("creatorRoomBotCountInput")?.value || 3))) : 0;
  const schoolCie = String(document.getElementById("creatorRoomSchoolCieInput")?.value || "").trim().toUpperCase();
  if (!rawPin || rawPin.length < 3) return toast("Informe um código de acesso válido (mínimo 3 caracteres).");

  const story = STORIES[Math.floor(Math.random() * STORIES.length)];
  const built = buildWordSearchMatrix(`adm_${rawPin}_${Date.now()}`, story.words);
  const isOnline = roomCategory === "online";
  const newState = {
    pin: rawPin,
    accessCode: rawPin,
    roomLabel: label,
    roomCategory,
    difficulty,
    botCount,
    maxStudents: maxPlayers,
    autoCycle24h: isOnline,
    is24hOnline: isOnline,
    isServerRoom: isOnline,
    isTeacherRoom: false,
    schoolCie,
    createdByRole: getEffectiveRole(),
    started: isOnline,
    ended: false,
    closed: false,
    entriesLocked: false,
    adminLocked: false,
    adminDeleted: false,
    autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
    teacherLastActiveMs: Date.now(),
    mathCycleStartMs: Date.now(),
    stage: 1,
    storyIdx: STORIES.indexOf(story),
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: {},
    players: {},
    removedPlayers: {}
  };

  const fullPayload = {
    pin: rawPin,
    owner_id: null,
    school_cie: schoolCie || "",
    room_category: roomCategory,
    access_code: rawPin,
    difficulty,
    bot_count: botCount,
    max_players: maxPlayers,
    closed: false,
    admin_locked: false,
    admin_deleted: false,
    state: newState,
    updated_at: new Date().toISOString()
  };

  let res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify(fullPayload)
  });
  if (res.status === 400) {
    const fallbackPayload = {
      pin: rawPin,
      owner_id: null,
      school_cie: schoolCie || "",
      closed: false,
      admin_locked: false,
      admin_deleted: false,
      state: newState,
      updated_at: new Date().toISOString()
    };
    res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify(fallbackPayload)
    });
  }
  if (!res.ok) return toast("Falha ao criar sala no banco de dados.");

  clearRoomPurgedMark(rawPin);
  recordAdminAuditAction(`Criou sala ${rawPin} (${roomCategory})`, label, rawPin, "CREATE_ROOM");
  toast(`✅ Sala ${rawPin} criada e direcionada!`);
  await navigateAdminSubRoute(isOnline ? "/painel-de-controle/salas/salas-online" : "/painel-de-controle/salas/salas-offiline");
}

async function openEditRoomRulesModal(pin) {
  if (!canAccessControlPanel()) return toast("Acesso negado.");
  const cleanPin = String(pin || "").trim().toUpperCase();
  const cached = (cachedRoomsForAdmin || []).find(r => r.pin === cleanPin);
  const snap = await fetchLatestRoomSnapshot(cleanPin).catch(() => null);
  const st = snap?.state || cached?.rawState || {};
  const rules = st.rules || {};
  const cat = snap?.room_category || st.roomCategory || cached?.roomCategory || "online";

  document.getElementById("editRoomOriginalPinInput").value = cleanPin;
  document.getElementById("editRoomLabelInput").value = st.roomLabel || cached?.rawLabel || `Sala ${cleanPin}`;
  document.getElementById("editRoomPinInput").value = cleanPin;
  document.getElementById("editRoomCategorySelect").value = cat;
  document.getElementById("editRoomDifficultySelect").value = snap?.difficulty || st.difficulty || cached?.difficulty || "normal";
  document.getElementById("editRoomMaxPlayersInput").value = String(Number(snap?.max_players || st.maxStudents || cached?.maxStudents || (cat === "online" ? 10 : 40)));
  document.getElementById("editRoomBotCountInput").value = String(Number(snap?.bot_count || st.botCount || cached?.botCount || 0));

  document.getElementById("editRuleMathIntervalInput").value = String(Number(rules.mathIntervalSec || 120));
  document.getElementById("editRuleMathFinishCountInput").value = String(Number(rules.mathFinishCount || 3));
  document.getElementById("editRuleMaxMathErrorsInput").value = String(Number(rules.maxMathErrors || 3));
  document.getElementById("editRuleMaxGrammarErrorsInput").value = String(Number(rules.maxGrammarErrors || 2));
  document.getElementById("editRuleRecompWaitSecInput").value = String(Number(rules.recompWaitSec || 120));
  document.getElementById("editRuleRecompMathCountInput").value = String(Number(rules.recompMathCount || 3));
  document.getElementById("editRuleBoardShuffleSecInput").value = String(Number(rules.boardShuffleSec || rules.mathIntervalSec || 120));
  document.getElementById("editRuleBoardShuffleMinStageInput").value = String(Number(rules.boardShuffleMinStage || 4));
  document.getElementById("editRuleEnableMathChk").checked = rules.enableMath !== false;
  document.getElementById("editRuleEnableRecompChk").checked = rules.enableRecomp !== false;
  document.getElementById("editRuleEnableOrientationChk").checked = rules.enableOrientation !== false;
  document.getElementById("editRuleEnableBoardShuffleChk").checked = rules.enableBoardShuffle !== false;

  const ops = new Set(Array.isArray(rules.mathOps) && rules.mathOps.length ? rules.mathOps : ["add", "sub", "mul", "div"]);
  document.getElementById("editMathOpAdd").checked = ops.has("add");
  document.getElementById("editMathOpSub").checked = ops.has("sub");
  document.getElementById("editMathOpMul").checked = ops.has("mul");
  document.getElementById("editMathOpDiv").checked = ops.has("div");
  document.getElementById("editMathOpFracPct").checked = ops.has("frac_pct");
  document.getElementById("editMathOpAlgFunc").checked = ops.has("alg_func");

  document.getElementById("editRoomRulesModal")?.classList.remove("hidden");
}

function closeEditRoomRulesModal() {
  document.getElementById("editRoomRulesModal")?.classList.add("hidden");
}

async function saveEditRoomRulesModal() {
  if (!canAccessControlPanel()) return toast("Acesso negado.");
  const origPin = String(document.getElementById("editRoomOriginalPinInput")?.value || "").trim().toUpperCase();
  const newPin = String(document.getElementById("editRoomPinInput")?.value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const label = String(document.getElementById("editRoomLabelInput")?.value || "").trim() || `Sala ${newPin}`;
  const roomCategory = document.getElementById("editRoomCategorySelect")?.value || "online";
  const difficulty = document.getElementById("editRoomDifficultySelect")?.value || "normal";
  const rawMax = Number(document.getElementById("editRoomMaxPlayersInput")?.value || 10);
  const maxPlayers = roomCategory === "online" ? Math.min(10, Math.max(1, rawMax || 10)) : Math.min(200, Math.max(1, rawMax || 40));
  const botCount = roomCategory === "offline_bot" ? Math.min(15, Math.max(1, Number(document.getElementById("editRoomBotCountInput")?.value || 3))) : Number(document.getElementById("editRoomBotCountInput")?.value || 0);
  if (!newPin || newPin.length < 3) return toast("Informe um código válido (mín. 3 caracteres).");

  const mathOps = [];
  if (document.getElementById("editMathOpAdd")?.checked) mathOps.push("add");
  if (document.getElementById("editMathOpSub")?.checked) mathOps.push("sub");
  if (document.getElementById("editMathOpMul")?.checked) mathOps.push("mul");
  if (document.getElementById("editMathOpDiv")?.checked) mathOps.push("div");
  if (document.getElementById("editMathOpFracPct")?.checked) mathOps.push("frac_pct");
  if (document.getElementById("editMathOpAlgFunc")?.checked) mathOps.push("alg_func");
  if (!mathOps.length) mathOps.push("add");

  const rules = {
    mathIntervalSec: Math.max(15, Number(document.getElementById("editRuleMathIntervalInput")?.value || 120)),
    mathFinishCount: Math.max(1, Number(document.getElementById("editRuleMathFinishCountInput")?.value || 3)),
    maxMathErrors: Math.max(1, Number(document.getElementById("editRuleMaxMathErrorsInput")?.value || 3)),
    maxGrammarErrors: Math.max(1, Number(document.getElementById("editRuleMaxGrammarErrorsInput")?.value || 2)),
    recompWaitSec: Math.max(10, Number(document.getElementById("editRuleRecompWaitSecInput")?.value || 120)),
    recompMathCount: Math.max(1, Number(document.getElementById("editRuleRecompMathCountInput")?.value || 3)),
    boardShuffleSec: Math.max(10, Number(document.getElementById("editRuleBoardShuffleSecInput")?.value || 120)),
    boardShuffleMinStage: Math.max(1, Number(document.getElementById("editRuleBoardShuffleMinStageInput")?.value || 4)),
    enableMath: !!document.getElementById("editRuleEnableMathChk")?.checked,
    enableRecomp: !!document.getElementById("editRuleEnableRecompChk")?.checked,
    enableOrientation: !!document.getElementById("editRuleEnableOrientationChk")?.checked,
    enableBoardShuffle: !!document.getElementById("editRuleEnableBoardShuffleChk")?.checked,
    mathOps,
    difficulty
  };

  const snap = await fetchLatestRoomSnapshot(origPin).catch(() => null);
  const story = STORIES[0];
  const baseState = snap?.state && Array.isArray(snap.state.grid)
    ? { ...snap.state }
    : (() => {
        const built = buildWordSearchMatrix(`edit_${newPin}_${Date.now()}`, story.words);
        return { stage: 1, storyIdx: 0, grid: built.grid, wordPlacements: built.placements, claimedWords: {}, players: {}, removedPlayers: {}, mathCycleStartMs: Date.now() };
      })();

  const updatedState = {
    ...baseState,
    pin: newPin,
    accessCode: newPin,
    roomLabel: label,
    roomCategory,
    difficulty,
    botCount,
    maxStudents: maxPlayers,
    autoCycle24h: roomCategory === "online",
    is24hOnline: roomCategory === "online",
    isServerRoom: roomCategory === "online",
    isTeacherRoom: roomCategory === "school",
    rules
  };

  const fullPayload = {
    pin: newPin,
    owner_id: snap?.owner_id || null,
    school_cie: snap?.school_cie || "",
    room_category: roomCategory,
    access_code: newPin,
    difficulty,
    bot_count: botCount,
    max_players: maxPlayers,
    closed: !!(snap?.closed),
    admin_locked: !!(snap?.admin_locked),
    admin_deleted: false,
    state: updatedState,
    updated_at: new Date().toISOString()
  };

  let res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify(fullPayload)
  });
  if (res.status === 400) {
    res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({
        pin: newPin,
        owner_id: snap?.owner_id || null,
        school_cie: snap?.school_cie || "",
        closed: !!(snap?.closed),
        admin_locked: !!(snap?.admin_locked),
        admin_deleted: false,
        state: updatedState,
        updated_at: new Date().toISOString()
      })
    });
  }
  if (!res.ok) return toast("Não foi possível salvar as alterações da sala.");

  if (origPin && origPin !== newPin) {
    await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(origPin)}`, {
      method: "DELETE",
      headers: getHeaders(true)
    }).catch(() => {});
  }

  await publishRoomEvent({
    room_pin: newPin,
    event_type: "ADMIN_ROOM_RULES_UPDATED",
    player_key: "admin_system",
    player_name: getActionActorLabel(),
    word: JSON.stringify({ rules, difficulty, roomLabel: label, maxStudents: maxPlayers, botCount })
  }).catch(() => {});

  if (activeRoomPin === newPin && activeRoomState) {
    activeRoomState.rules = rules;
    activeRoomState.difficulty = difficulty;
    activeRoomState.roomLabel = label;
    activeRoomState.maxStudents = maxPlayers;
    activeRoomState.botCount = botCount;
    activeRoomState.mathCycleStartMs = Date.now();
    lastTriggeredRoomMathCycle = 0;
  }

  recordAdminAuditAction(`Editou/moveu sala ${origPin} -> ${newPin} (${roomCategory})`, label, newPin, "EDIT_ROOM");
  closeEditRoomRulesModal();
  toast(`✅ Sala ${newPin} atualizada e movida!`);
  if (roomCategory === "online") await navigateAdminSubRoute("/painel-de-controle/salas/salas-online");
  else if (roomCategory === "offline_solo" || roomCategory === "offline_bot") await navigateAdminSubRoute("/painel-de-controle/salas/salas-offiline");
  else await navigateAdminSubRoute("/painel-de-controle/salas");
}

let draftExtractedStoryWords = [];
let draftExtractedStoryHtml = "";
const HIDDEN_BUILTIN_STORIES_KEY = "csi_hidden_builtin_stories_v1";

function getHiddenBuiltinStoryTitles() {
  try {
    const arr = JSON.parse(localStorage.getItem(HIDDEN_BUILTIN_STORIES_KEY) || "[]");
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (e) { return new Set(); }
}

function toggleCustomGenreInput() {
  const sel = document.getElementById("storyEditorGenreSelect")?.value || "Conto";
  document.getElementById("storyEditorCustomGenreGroup")?.classList.toggle("hidden", sel !== "__custom__");
}

function getSelectedStoryGenre() {
  const sel = document.getElementById("storyEditorGenreSelect")?.value || "Conto";
  if (sel === "__custom__") return String(document.getElementById("storyEditorCustomGenreInput")?.value || "").trim() || "Texto Personalizado";
  return sel;
}

function onStoryLevelAllToggle() {
  const allChk = document.getElementById("storyLvlAll");
  if (allChk?.checked) {
    document.querySelectorAll(".story-lvl-chk").forEach(c => { c.checked = false; });
  }
}

function getSelectedStoryLevels() {
  const allChk = document.getElementById("storyLvlAll");
  const picked = [...document.querySelectorAll(".story-lvl-chk:checked")].map(c => c.value);
  if (allChk?.checked || !picked.length) return ["all"];
  return picked;
}

function pickStoryIdxForRoomDifficulty(difficulty = "ef1_5") {
  const hidden = getHiddenBuiltinStoryTitles();
  const candidates = [];
  STORIES.forEach((s, idx) => {
    if (hidden.has(s.title)) return;
    const lvls = Array.isArray(s.allowedLevels) && s.allowedLevels.length ? s.allowedLevels : ["all"];
    if (lvls.includes("all") || lvls.includes(difficulty)) candidates.push(idx);
  });
  if (candidates.length) return candidates[Math.floor(Math.random() * candidates.length)];
  return Math.floor(Math.random() * STORIES.length);
}

function guessPortugueseGrammarClass(rawWord) {
  const w = String(rawWord || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (["o", "a", "os", "as", "um", "uma", "uns", "umas"].includes(w)) return "Artigo";
  if (["e", "mas", "porem", "quando", "porque", "contudo", "entretanto", "ou"].includes(w)) return "Conjunção";
  if (["de", "do", "da", "em", "no", "na", "para", "com", "sem", "por", "sobre", "entre", "ate"].includes(w)) return "Preposição";
  if (["ele", "ela", "eles", "elas", "nos", "meu", "minha", "seu", "sua", "nosso", "nossa", "este", "esta", "isso", "aquilo"].includes(w)) return "Pronome";
  if (["um", "dois", "tres", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "doze", "vinte", "cem", "primeiro", "segundo"].includes(w)) return "Numeral";
  if (w.endsWith("mente") || ["ontem", "hoje", "amanha", "sempre", "nunca", "aqui", "ali", "muito", "pouco", "agora"].includes(w)) return "Advérbio";
  if (w.endsWith("ar") || w.endsWith("er") || w.endsWith("ir") || w.endsWith("ou") || w.endsWith("ava") || w.endsWith("iam") || w.endsWith("ram")) return "Verbo";
  if (w.endsWith("oso") || w.endsWith("osa") || w.endsWith("ado") || w.endsWith("ada") || w.endsWith("vel") || w.endsWith("ivo") || w.endsWith("iva")) return "Adjetivo";
  return "Substantivo";
}

function autoExtractStoryWords() {
  const title = String(document.getElementById("storyEditorTitleInput")?.value || "").trim();
  const body = String(document.getElementById("storyEditorBodyInput")?.value || "").trim();
  if (!title || body.length < 30) return toast("Escreva o título e o texto completo do conto antes de filtrar.");

  const tokenMatches = [...body.matchAll(/[A-Za-zÀ-ÖØ-öø-ÿ]{3,12}/g)];
  const chosen = [];
  const seen = new Set();
  for (const m of tokenMatches) {
    const raw = m[0];
    const cleanUpper = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]/g, "");
    if (cleanUpper.length < 3 || cleanUpper.length > 12 || seen.has(cleanUpper)) continue;
    seen.add(cleanUpper);
    const startIdx = Math.max(0, m.index - 35);
    const endIdx = Math.min(body.length, m.index + raw.length + 35);
    const snippet = body.slice(startIdx, endIdx).replace(/\s+/g, " ").trim();
    chosen.push({
      word: cleanUpper,
      raw,
      display: `(${chosen.length + 1}) ${raw}`,
      cls: guessPortugueseGrammarClass(raw),
      sentence: snippet,
      hint: `Observe o papel da palavra "${raw}" no trecho do conto.`,
      matchIndex: m.index
    });
    if (chosen.length >= 16) break;
  }

  const badge = document.getElementById("storyFilterStatusBadge");
  if (chosen.length < 16) {
    if (badge) badge.textContent = `⚠️ Encontradas apenas ${chosen.length}/16 palavras válidas (3 a 12 letras). Escreva um texto um pouco maior.`;
    return toast(`Precisamos de 16 palavras distintas entre 3 e 12 letras (encontradas ${chosen.length}).`);
  }

  let htmlOut = "";
  let cursor = 0;
  chosen.sort((a, b) => a.matchIndex - b.matchIndex).forEach((item, idx) => {
    item.display = `(${idx + 1}) ${item.raw}`;
    htmlOut += escapeHtml(body.slice(cursor, item.matchIndex));
    htmlOut += `<span class="word-tag" data-w="${escapeHtml(item.word)}">${escapeHtml(item.display)}</span>`;
    cursor = item.matchIndex + item.raw.length;
  });
  htmlOut += escapeHtml(body.slice(cursor));

  draftExtractedStoryWords = chosen;
  draftExtractedStoryHtml = `<p>${htmlOut.replace(/\n+/g, "</p><p>")}</p>`;

  const tbody = document.getElementById("storyExtractedWordsBody");
  if (tbody) {
    tbody.innerHTML = chosen.map((w, i) => `
      <tr>
        <td><strong>${i + 1}</strong></td>
        <td><strong style="color:var(--accent);">${escapeHtml(w.raw)}</strong> <span style="font-size:0.74rem; color:#94a3b8;">(${escapeHtml(w.word)})</span></td>
        <td>
          <select onchange="updateDraftStoryWordClass(${i}, this.value)" style="padding:4px 8px; border-radius:6px; background:#0b1c3d; color:#f8fafc;">
            ${GRAMMAR_CLASSES.map(c => `<option value="${escapeHtml(c)}" ${w.cls === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
          </select>
        </td>
        <td style="font-size:0.78rem; color:#cbd5e1;">...${escapeHtml(w.sentence)}...</td>
      </tr>
    `).join("");
  }
  document.getElementById("storyExtractedPreviewWrap")?.classList.remove("hidden");
  if (badge) badge.textContent = "✅ 16 palavras filtradas e validadas para a grade 14×14!";
  toast("✅ 16 palavras filtradas automaticamente! Revise se desejar e clique em Publicar.");
}

function updateDraftStoryWordClass(idx, newCls) {
  if (draftExtractedStoryWords[idx]) draftExtractedStoryWords[idx].cls = newCls;
}

function resetStoryEditorForm() {
  document.getElementById("storyEditorDbIdInput").value = "";
  document.getElementById("storyEditorBuiltinKeyInput").value = "";
  document.getElementById("storyEditorTitleInput").value = "";
  document.getElementById("storyEditorSagaInput").value = "A Jornada da Princesa Aurora";
  document.getElementById("storyEditorChapterInput").value = "1";
  document.getElementById("storyEditorEpisodeInput").value = String(STORIES.length + 1);
  document.getElementById("storyEditorQuizModeSelect").value = "misto";
  document.getElementById("storyEditorBodyInput").value = "";
  document.getElementById("storyExtractedPreviewWrap")?.classList.add("hidden");
  draftExtractedStoryWords = [];
  draftExtractedStoryHtml = "";
  const badge = document.getElementById("storyFilterStatusBadge");
  if (badge) badge.textContent = "Aguardando texto para filtrar.";
}

function openEditStoryInStudio(storyIdx, dbId = "", isBuiltIn = false) {
  const s = STORIES[storyIdx];
  if (!s) return;
  document.getElementById("storyEditorDbIdInput").value = dbId || "";
  document.getElementById("storyEditorBuiltinKeyInput").value = isBuiltIn ? (s.builtinKey || `builtin_${storyIdx}`) : "";
  document.getElementById("storyEditorTitleInput").value = s.title || "";
  document.getElementById("storyEditorSagaInput").value = s.sagaName || "A Jornada da Princesa Aurora";
  document.getElementById("storyEditorChapterInput").value = String(Number(s.chapterNumber || Math.ceil((storyIdx + 1) / 2)));
  document.getElementById("storyEditorEpisodeInput").value = String(Number(s.episodeOrder || (storyIdx + 1)));
  document.getElementById("storyEditorQuizModeSelect").value = s.quizMode || "misto";
  const genreSel = document.getElementById("storyEditorGenreSelect");
  if (genreSel) {
    const known = [...genreSel.options].some(o => o.value === (s.genre || "Conto"));
    genreSel.value = known ? (s.genre || "Conto") : "__custom__";
    toggleCustomGenreInput();
    if (!known) document.getElementById("storyEditorCustomGenreInput").value = s.genre || "";
  }
  const plainBody = String(s.bodyText || s.html || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/\(\d+\)\s*/g, "");
  document.getElementById("storyEditorBodyInput").value = plainBody;
  draftExtractedStoryWords = (s.words || []).map(w => ({ ...w, raw: w.display?.replace(/^\(\d+\)\s*/, "") || w.word }));
  draftExtractedStoryHtml = s.html || "";
  const tbody = document.getElementById("storyExtractedWordsBody");
  if (tbody && draftExtractedStoryWords.length) {
    tbody.innerHTML = draftExtractedStoryWords.map((w, i) => `
      <tr>
        <td><strong>${i + 1}</strong></td>
        <td><strong style="color:var(--accent);">${escapeHtml(w.raw || w.word)}</strong></td>
        <td>
          <select onchange="updateDraftStoryWordClass(${i}, this.value)" style="padding:4px 8px; border-radius:6px; background:#0b1c3d; color:#f8fafc;">
            ${GRAMMAR_CLASSES.map(c => `<option value="${escapeHtml(c)}" ${w.cls === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
          </select>
        </td>
        <td style="font-size:0.78rem; color:#cbd5e1;">${escapeHtml(w.sentence || "")}</td>
      </tr>
    `).join("");
    document.getElementById("storyExtractedPreviewWrap")?.classList.remove("hidden");
  }
  const badge = document.getElementById("storyFilterStatusBadge");
  if (badge) badge.textContent = `✏️ Editando "${s.title}" — altere o texto ou palavras e clique em Salvar.`;
  document.getElementById("storyEditorTitleInput")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function publishStoryToDatabase() {
  if (!authSession) return toast("Faça login primeiro.");
  if (!isAdminOrModeratorUser() && !(canAccessTeacherGenerator() && currentProfile?.can_publish_stories !== false)) {
    return toast("Você não tem permissão para publicar contos.");
  }
  const dbId = String(document.getElementById("storyEditorDbIdInput")?.value || "").trim();
  const builtinKey = String(document.getElementById("storyEditorBuiltinKeyInput")?.value || "").trim();
  const title = String(document.getElementById("storyEditorTitleInput")?.value || "").trim();
  const body = String(document.getElementById("storyEditorBodyInput")?.value || "").trim();
  const sagaName = String(document.getElementById("storyEditorSagaInput")?.value || "A Jornada da Princesa Aurora").trim();
  const chapterNumber = Math.max(1, Number(document.getElementById("storyEditorChapterInput")?.value || 1));
  const episodeOrder = Math.max(1, Number(document.getElementById("storyEditorEpisodeInput")?.value || 1));
  const quizMode = document.getElementById("storyEditorQuizModeSelect")?.value || "misto";
  if (!title || !body) return toast("Informe título e texto.");
  if (draftExtractedStoryWords.length !== 16) {
    autoExtractStoryWords();
    if (draftExtractedStoryWords.length !== 16) return;
  }

  const wordsPayload = draftExtractedStoryWords.map(({ word, display, cls, sentence, hint }) => ({ word, display, cls, sentence, hint }));
  const builtCheck = buildWordSearchMatrix(`chk_${Date.now()}`, wordsPayload);
  if (!builtCheck || !Array.isArray(builtCheck.grid)) return toast("Erro ao montar grade 14×14 com essas palavras.");

  const genre = getSelectedStoryGenre();
  const allowedLevels = getSelectedStoryLevels();
  const payload = {
    title,
    genre,
    saga_name: sagaName,
    chapter_number: chapterNumber,
    episode_order: episodeOrder,
    quiz_mode: quizMode,
    builtin_key: builtinKey,
    body_text: body,
    html: draftExtractedStoryHtml,
    words: wordsPayload,
    difficulty: allowedLevels.includes("all") ? "ef1_5" : allowedLevels[0],
    allowed_levels: allowedLevels,
    author_id: authSession?.user?.id || null,
    author_name: currentProfile?.full_name || currentProfile?.email || "Autor",
    published: !!(isAdminUser() || isTeacherOnlyUser())
  };

  const url = dbId
    ? `${SUPABASE_URL}/rest/v1/contos?id=eq.${encodeURIComponent(dbId)}`
    : `${SUPABASE_URL}/rest/v1/contos`;
  const res = await fetch(url, {
    method: dbId ? "PATCH" : "POST",
    headers: { ...getHeaders(true), "Prefer": "return=representation" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) return toast("Erro ao salvar texto no banco de dados. Verifique se rodou o SQL atualizado.");
  const rows = await res.json().catch(() => []);
  const saved = Array.isArray(rows) ? rows[0] : null;

  const updatedStoryObj = {
    id: saved?.id || dbId || `db_${Date.now()}`,
    isDbStory: true,
    builtinKey,
    title,
    genre,
    sagaName,
    chapterNumber,
    episodeOrder,
    quizMode,
    allowedLevels,
    bodyText: body,
    mathSetting: "na história",
    mathItems: ["evidências", "pistas", "registros"],
    html: draftExtractedStoryHtml,
    words: wordsPayload
  };

  const existingIdx = STORIES.findIndex(s =>
    (dbId && String(s.id) === dbId) ||
    (builtinKey && (s.builtinKey === builtinKey || `builtin_${STORIES.indexOf(s)}` === builtinKey)) ||
    s.title === title
  );
  if (existingIdx >= 0) STORIES[existingIdx] = updatedStoryObj;
  else STORIES.push(updatedStoryObj);

  resetStoryEditorForm();
  toast(`📚 ${genre} "${title}" salvo no Capítulo ${chapterNumber} • Nível ${episodeOrder}!`);
  await loadPublishedStoriesFromDb();
}

function openViewStoryModal(storyIdx) {
  const s = STORIES[storyIdx];
  if (!s) return;
  document.getElementById("viewStoryGenreBadge").textContent = `📖 ${String(s.genre || "Conto").toUpperCase()}`;
  document.getElementById("viewStoryTitle").textContent = s.title || "Texto";
  const lvls = Array.isArray(s.allowedLevels) && s.allowedLevels.length ? s.allowedLevels : ["all"];
  document.getElementById("viewStoryLevelsLine").textContent = `Níveis permitidos: ${lvls.includes("all") ? "Todos os níveis" : lvls.join(", ").toUpperCase()}`;
  document.getElementById("viewStoryHtmlBox").innerHTML = s.html || "";
  document.getElementById("viewStoryModal")?.classList.remove("hidden");
}

function closeViewStoryModal() {
  document.getElementById("viewStoryModal")?.classList.add("hidden");
}

const PUBLISHED_STORIES_CACHE_KEY = "csi_published_stories_cache_v1";
let lastPublishedStoriesLoadAtMs = 0;

function mergeDbStoryRowsIntoStoriesArray(dbRows) {
  if (!Array.isArray(dbRows)) return;
  dbRows.forEach(r => {
    if (!r || !r.published || !r.title || !Array.isArray(r.words) || r.words.length !== 16) return;
    const obj = {
      id: r.id,
      isDbStory: true,
      builtinKey: r.builtin_key || "",
      title: r.title,
      genre: r.genre || "Conto",
      sagaName: r.saga_name || "A Jornada da Princesa Aurora",
      chapterNumber: Number(r.chapter_number || 1),
      episodeOrder: Number(r.episode_order || 1),
      quizMode: r.quiz_mode || "misto",
      allowedLevels: Array.isArray(r.allowed_levels) && r.allowed_levels.length ? r.allowed_levels : ["all"],
      bodyText: r.body_text || "",
      mathSetting: "na história",
      mathItems: ["evidências", "pistas", "registros"],
      html: r.html,
      words: r.words
    };
    const matchIdx = STORIES.findIndex(s =>
      (r.id && String(s.id || "") === String(r.id)) ||
      (r.builtin_key && (s.builtinKey === r.builtin_key || `builtin_${STORIES.indexOf(s)}` === r.builtin_key)) ||
      s.title === r.title
    );
    if (matchIdx >= 0) STORIES[matchIdx] = obj;
    else STORIES.push(obj);
  });
  STORIES.sort((a, b) => (Number(a.chapterNumber || 1) - Number(b.chapterNumber || 1)) || (Number(a.episodeOrder || 1) - Number(b.episodeOrder || 1)));
}

async function ensurePublishedStoriesLoaded(force = false) {
  if (!force && lastPublishedStoriesLoadAtMs > 0 && (Date.now() - lastPublishedStoriesLoadAtMs) < 60000) {
    return;
  }
  if (navigator.onLine === false) {
    try {
      const cached = JSON.parse(localStorage.getItem(PUBLISHED_STORIES_CACHE_KEY) || "[]");
      if (Array.isArray(cached) && cached.length) mergeDbStoryRowsIntoStoriesArray(cached);
    } catch (e) {}
    return;
  }
  await loadPublishedStoriesFromDb();
}

async function loadPublishedStoriesFromDb() {
  let dbRows = [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/contos?select=id,title,genre,saga_name,chapter_number,episode_order,quiz_mode,builtin_key,body_text,html,words,allowed_levels,author_name,published,created_at&order=chapter_number.asc,episode_order.asc,created_at.desc&limit=80`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      if (Array.isArray(rows)) {
        dbRows = rows;
        lastPublishedStoriesLoadAtMs = Date.now();
        try { localStorage.setItem(PUBLISHED_STORIES_CACHE_KEY, JSON.stringify(rows)); } catch (e) {}
      }
    }
  } catch (e) {}

  if (!dbRows.length) {
    try {
      const cached = JSON.parse(localStorage.getItem(PUBLISHED_STORIES_CACHE_KEY) || "[]");
      if (Array.isArray(cached) && cached.length) dbRows = cached;
    } catch (e) {}
  }

  mergeDbStoryRowsIntoStoriesArray(dbRows);

  const hiddenBuiltins = getHiddenBuiltinStoryTitles();
  const dbMapByTitle = new Map(dbRows.map(r => [r.title, r]));
  const combinedRows = STORIES.map((s, idx) => {
    const dbMatch = dbMapByTitle.get(s.title);
    const isBuiltIn = !dbMatch && !s.isDbStory;
    if (isBuiltIn && hiddenBuiltins.has(s.title)) return null;
    const lvls = dbMatch?.allowed_levels || s.allowedLevels || ["all"];
    return {
      idx,
      dbId: dbMatch?.id || "",
      isBuiltIn,
      title: s.title,
      genre: dbMatch?.genre || s.genre || "Conto",
      levelsText: lvls.includes("all") ? "Todos os níveis" : lvls.join(", ").toUpperCase(),
      author: dbMatch?.author_name || "Sistema (Padrão)"
    };
  }).filter(Boolean);

  const countEl = document.getElementById("publishedStoriesCountBadge");
  if (countEl) countEl.textContent = `${combinedRows.length} textos ativos`;

  const tbody = document.getElementById("publishedStoriesListBody");
  if (tbody) {
    tbody.innerHTML = combinedRows.length
      ? combinedRows.map(r => `
        <tr>
          <td>
            <strong style="color:var(--gold);">${escapeHtml(r.title)}</strong>
            <div style="font-size:0.75rem; color:var(--accent);">📖 ${escapeHtml(r.genre)}</div>
          </td>
          <td style="font-size:0.78rem;">${escapeHtml(r.levelsText)}</td>
          <td style="font-size:0.78rem;">${escapeHtml(r.author)}</td>
          <td>
            <div class="mod-btn-row">
              <button type="button" class="btn-primary btn-xs" onclick="openViewStoryModal(${r.idx})">👁️ Ver</button>
              ${isAdminOrModeratorUser() ? `<button type="button" class="btn-gold btn-xs" onclick="openEditStoryInStudio(${r.idx}, '${escapeJsSingle(r.dbId)}', ${r.isBuiltIn ? "true" : "false"})">✏️ Editar</button>` : ""}
              ${isAdminOrModeratorUser() ? `<button type="button" class="btn-danger btn-xs" onclick="deletePublishedStoryFromDb('${escapeJsSingle(r.dbId)}', '${escapeJsSingle(r.title)}', ${r.isBuiltIn ? "true" : "false"})">🗑️ Excluir</button>` : ""}
            </div>
          </td>
        </tr>
      `).join("")
      : `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhum texto cadastrado.</td></tr>`;
  }
  renderOfflineLevelsSequenceTable();
}

let activeOfflineStudioRulesDraft = {};

async function initAdminOfflineLevelsStudio() {
  if (!canAccessControlPanel()) return;
  await ensurePublishedStoriesLoaded(false).catch(() => {});
  const sel = document.getElementById("offlineStudioTargetPinSelect");
  if (!sel) return;

  const offlineRooms = (cachedRoomsForAdmin || []).filter(
    r => r.roomCategory === "offline_solo" || r.roomCategory === "offline_bot"
  );
  const currentVal = String(sel.value || "SOLO01").trim().toUpperCase();
  const seen = new Set();
  const opts = [];

  const pushOpt = (pin, label, cat) => {
    const clean = String(pin || "").trim().toUpperCase();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    const tag = cat === "offline_bot" ? "🤖 Bots" : "🎯 Níveis";
    opts.push(`<option value="${escapeHtml(clean)}">${escapeHtml(clean)} — ${escapeHtml(label)} (${tag})</option>`);
  };

  const soloMain = offlineRooms.find(r => r.pin === "SOLO01");
  pushOpt("SOLO01", soloMain?.rawLabel || "Jornada Oficial Solo por Níveis", "offline_solo");
  offlineRooms.forEach(r => pushOpt(r.pin, r.rawLabel || r.label, r.roomCategory));

  sel.innerHTML = opts.join("");
  sel.value = seen.has(currentVal) ? currentVal : "SOLO01";
  await loadOfflineStudioRoomConfig(sel.value);
}

async function loadOfflineStudioRoomConfig(pin = "SOLO01") {
  const cleanPin = String(pin || "SOLO01").trim().toUpperCase();
  const cached = (cachedRoomsForAdmin || []).find(r => r.pin === cleanPin);
  const snap = await fetchLatestRoomSnapshot(cleanPin).catch(() => null);
  const st = snap?.state || cached?.rawState || {};
  const rules = st.rules || cached?.rules || {};
  activeOfflineStudioRulesDraft = { ...rules };

  const diff = snap?.difficulty || st.difficulty || cached?.difficulty || "ef1_5";
  const label = st.roomLabel || cached?.rawLabel || (cleanPin === "SOLO01" ? "Jornada Oficial Solo por Níveis" : `Sala ${cleanPin}`);

  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = String(val); };
  const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };

  setVal("offCfgLabelInput", label);
  setVal("offCfgDifficultySelect", diff === "normal" ? "ef1_5" : diff);
  setVal("offCfgMathIntervalInput", Number(rules.mathIntervalSec || 120));
  setVal("offCfgMathFinishCountInput", Number(rules.mathFinishCount || 3));
  setVal("offCfgShuffleSecInput", Number(rules.boardShuffleSec || rules.mathIntervalSec || 120));
  setVal("offCfgShuffleMinStageInput", Number(rules.boardShuffleMinStage || 4));
  setVal("offCfgMaxMathErrorsInput", Number(rules.maxMathErrors || 3));
  setVal("offCfgMaxGrammarErrorsInput", Number(rules.maxGrammarErrors || 2));
  setVal("offCfgRecompWaitInput", Number(rules.recompWaitSec || 120));
  setVal("offCfgRecompMathCountInput", Number(rules.recompMathCount || 3));

  setChk("offCfgEnableMathChk", rules.enableMath !== false);
  setChk("offCfgEnableShuffleChk", rules.enableBoardShuffle !== false);
  setChk("offCfgEnableRecompChk", rules.enableRecomp !== false);
  setChk("offCfgEnableOrientationChk", rules.enableOrientation !== false);

  const ops = new Set(Array.isArray(rules.mathOps) && rules.mathOps.length ? rules.mathOps : ["add", "sub", "mul", "div"]);
  setChk("offCfgOpAdd", ops.has("add"));
  setChk("offCfgOpSub", ops.has("sub"));
  setChk("offCfgOpMul", ops.has("mul"));
  setChk("offCfgOpDiv", ops.has("div"));
  setChk("offCfgOpFracPct", ops.has("frac_pct"));
  setChk("offCfgOpAlgFunc", ops.has("alg_func"));

  renderOfflineLevelsSequenceTable();
}

async function saveOfflineStudioRoomConfig(silentToast = false) {
  if (!canAccessControlPanel()) return toast("Acesso negado.");
  const targetPin = String(document.getElementById("offlineStudioTargetPinSelect")?.value || "SOLO01").trim().toUpperCase();
  const label = String(document.getElementById("offCfgLabelInput")?.value || "").trim() || "Jornada Oficial Solo por Níveis";
  const difficulty = document.getElementById("offCfgDifficultySelect")?.value || "ef1_5";

  const mathOps = [];
  if (document.getElementById("offCfgOpAdd")?.checked) mathOps.push("add");
  if (document.getElementById("offCfgOpSub")?.checked) mathOps.push("sub");
  if (document.getElementById("offCfgOpMul")?.checked) mathOps.push("mul");
  if (document.getElementById("offCfgOpDiv")?.checked) mathOps.push("div");
  if (document.getElementById("offCfgOpFracPct")?.checked) mathOps.push("frac_pct");
  if (document.getElementById("offCfgOpAlgFunc")?.checked) mathOps.push("alg_func");
  if (!mathOps.length) mathOps.push("add");

  const orderedIndices = getActiveOrderedStoryIndices(activeOfflineStudioRulesDraft);
  const stageStoryOrder = orderedIndices.map(idx => String(STORIES[idx]?.id || STORIES[idx]?.title || "")).filter(Boolean);

  const rules = {
    ...activeOfflineStudioRulesDraft,
    mathIntervalSec: Math.max(15, Number(document.getElementById("offCfgMathIntervalInput")?.value || 120)),
    mathFinishCount: Math.max(1, Number(document.getElementById("offCfgMathFinishCountInput")?.value || 3)),
    boardShuffleSec: Math.max(10, Number(document.getElementById("offCfgShuffleSecInput")?.value || 120)),
    boardShuffleMinStage: Math.max(1, Number(document.getElementById("offCfgShuffleMinStageInput")?.value || 4)),
    maxMathErrors: Math.max(1, Number(document.getElementById("offCfgMaxMathErrorsInput")?.value || 3)),
    maxGrammarErrors: Math.max(1, Number(document.getElementById("offCfgMaxGrammarErrorsInput")?.value || 2)),
    recompWaitSec: Math.max(10, Number(document.getElementById("offCfgRecompWaitInput")?.value || 120)),
    recompMathCount: Math.max(1, Number(document.getElementById("offCfgRecompMathCountInput")?.value || 3)),
    enableMath: !!document.getElementById("offCfgEnableMathChk")?.checked,
    enableBoardShuffle: !!document.getElementById("offCfgEnableShuffleChk")?.checked,
    enableRecomp: !!document.getElementById("offCfgEnableRecompChk")?.checked,
    enableOrientation: !!document.getElementById("offCfgEnableOrientationChk")?.checked,
    mathOps,
    difficulty,
    stageStoryOrder
  };
  activeOfflineStudioRulesDraft = rules;

  const cached = (cachedRoomsForAdmin || []).find(r => r.pin === targetPin);
  const snap = await fetchLatestRoomSnapshot(targetPin).catch(() => null);
  const roomCategory = snap?.room_category || snap?.state?.roomCategory || cached?.roomCategory || (targetPin === "OFFLINE" ? "offline_bot" : "offline_solo");
  const botCount = roomCategory === "offline_bot" ? Number(snap?.bot_count ?? snap?.state?.botCount ?? cached?.botCount ?? 3) : 0;
  const firstStoryIdx = orderedIndices[0] ?? 0;
  const firstStory = STORIES[firstStoryIdx] || STORIES[0];
  const baseState = snap?.state && Array.isArray(snap.state.grid)
    ? { ...snap.state }
    : (() => {
        const built = buildWordSearchMatrix(`solo_${targetPin}_${Date.now()}`, firstStory.words);
        return { stage: 1, storyIdx: firstStoryIdx, grid: built.grid, wordPlacements: built.placements, claimedWords: {}, players: {}, removedPlayers: {}, mathCycleStartMs: Date.now() };
      })();

  const updatedState = {
    ...baseState,
    pin: targetPin,
    accessCode: targetPin,
    roomLabel: label,
    roomCategory,
    difficulty,
    botCount,
    maxStudents: 200,
    isServerRoom: true,
    isTeacherRoom: false,
    createdByRole: "admin",
    rules
  };

  const fullPayload = {
    pin: targetPin,
    owner_id: snap?.owner_id || authSession?.user?.id || null,
    school_cie: "",
    room_category: roomCategory,
    access_code: targetPin,
    difficulty,
    bot_count: botCount,
    max_players: 200,
    closed: !!(snap?.closed),
    admin_locked: !!(snap?.admin_locked),
    admin_deleted: false,
    state: updatedState,
    updated_at: new Date().toISOString()
  };

  let res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify(fullPayload)
  });
  if (res.status === 400) {
    res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({
        pin: targetPin,
        owner_id: fullPayload.owner_id,
        school_cie: "",
        closed: fullPayload.closed,
        admin_locked: fullPayload.admin_locked,
        admin_deleted: false,
        state: updatedState,
        updated_at: new Date().toISOString()
      })
    });
  }
  if (!res || !res.ok) {
    toast("⚠️ Não foi possível salvar as configurações da sala offline no servidor.");
    return false;
  }

  if (activeRoomPin === targetPin && activeRoomState) {
    activeRoomState.rules = rules;
    activeRoomState.difficulty = difficulty;
    activeRoomState.roomLabel = label;
  }

  recordAdminAuditAction(`Configurou cronômetros/níveis da sala offline ${targetPin}`, `Mat: ${rules.mathIntervalSec}s | Giro: ${rules.boardShuffleSec}s (Fase ${rules.boardShuffleMinStage}+)`, targetPin, "CONFIG_OFFLINE_LEVELS");
  await refreshControlPanel(true);
  if (!silentToast) {
    toast(`✅ Cronômetros, regras e níveis de ${targetPin} salvos e ativos!`);
  }
  return true;
}

function renderOfflineLevelsSequenceTable() {
  const tbody = document.getElementById("offlineLevelsSequenceBody");
  const badge = document.getElementById("offlineLevelsTotalBadge");
  if (!tbody) return;

  const orderedIndices = getActiveOrderedStoryIndices(activeOfflineStudioRulesDraft);
  if (badge) badge.textContent = `${orderedIndices.length} fase(s) ativa(s)`;

  const targetPin = escapeJsSingle(String(document.getElementById("offlineStudioTargetPinSelect")?.value || "SOLO01").trim().toUpperCase());
  const quizModeLabels = {
    class: "Classes Gramaticais",
    indicativo: "Tempos Verbais (Indicativo)",
    misto: "Misto (Fase 1 Classes / Fase 2+ Verbos)"
  };

  tbody.innerHTML = orderedIndices.map((storyIdx, pos) => {
    const s = STORIES[storyIdx];
    if (!s) return "";
    const levelNum = pos + 1;
    const qLabel = quizModeLabels[String(s.quizMode || "misto").toLowerCase()] || "Misto";
    const dbId = escapeJsSingle(String(s.id || ""));
    const isBuiltIn = !s.isDbStory && !s.id;
    return `
      <tr>
        <td><strong style="color:var(--gold); font-size:0.95rem;">🎯 Nível ${levelNum} (Fase ${levelNum})</strong></td>
        <td>
          <strong>${escapeHtml(s.title || `Capítulo ${levelNum}`)}</strong>
          <div style="font-size:0.74rem; color:#94a3b8;">16 palavras • ${s.isDbStory ? "Salvo no Banco" : "Padrão do Sistema"}</div>
        </td>
        <td>
          <span style="color:#7dd3fc; font-weight:800;">📖 ${escapeHtml(s.genre || "Conto")}</span>
          <div style="font-size:0.74rem; color:#cbd5e1;">${escapeHtml(qLabel)}</div>
        </td>
        <td>
          <div class="mod-btn-row">
            <button type="button" class="btn-ghost btn-xs" ${pos === 0 ? "disabled" : ""} onclick="moveOfflineLevelStoryOrder(${pos}, -1)" title="Mover para nível anterior">⬆️</button>
            <button type="button" class="btn-ghost btn-xs" ${pos === orderedIndices.length - 1 ? "disabled" : ""} onclick="moveOfflineLevelStoryOrder(${pos}, 1)" title="Mover para próximo nível">⬇️</button>
            <button type="button" class="btn-success btn-xs" onclick="startOfflineLevelPreview('${targetPin}', ${levelNum})">▶️ Testar Nível ${levelNum}</button>
            <button type="button" class="btn-gold btn-xs" onclick="editOfflineLevelStoryFromMap(${storyIdx}, '${dbId}', ${isBuiltIn ? "true" : "false"})">✏️ Editar Fase</button>
          </div>
        </td>
      </tr>
    `;
  }).join("") || `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhuma fase cadastrada. Clique em "Criar Próximo Nível / Fase".</td></tr>`;
}

async function moveOfflineLevelStoryOrder(pos, delta) {
  if (!canAccessControlPanel()) return;
  const orderedIndices = getActiveOrderedStoryIndices(activeOfflineStudioRulesDraft);
  const nextPos = pos + delta;
  if (pos < 0 || pos >= orderedIndices.length || nextPos < 0 || nextPos >= orderedIndices.length) return;
  const swapped = [...orderedIndices];
  const tmp = swapped[pos];
  swapped[pos] = swapped[nextPos];
  swapped[nextPos] = tmp;
  activeOfflineStudioRulesDraft = {
    ...activeOfflineStudioRulesDraft,
    stageStoryOrder: swapped.map(idx => String(STORIES[idx]?.id || STORIES[idx]?.title || "")).filter(Boolean)
  };
  renderOfflineLevelsSequenceTable();
  const ok = await saveOfflineStudioRoomConfig(true);
  if (ok) toast(`✅ Ordem atualizada: Nível ${nextPos + 1} agora é "${STORIES[tmp]?.title || "Fase"}".`);
}

async function editOfflineLevelStoryFromMap(storyIdx, dbId, isBuiltIn) {
  await navigateAdminSubRoute("/painel-de-controle/contos");
  openEditStoryInStudio(storyIdx, dbId, isBuiltIn);
}

async function createNextOfflineLevelStory() {
  if (!canAccessControlPanel()) return;
  await ensurePublishedStoriesLoaded(false).catch(() => {});
  const ordered = getActiveOrderedStoryIndices(activeOfflineStudioRulesDraft);
  const nextLevelNum = ordered.length + 1;
  await navigateAdminSubRoute("/painel-de-controle/contos");
  if (typeof resetStoryEditorForm === "function") resetStoryEditorForm();
  const epInput = document.getElementById("storyEditorEpisodeInput");
  const chInput = document.getElementById("storyEditorChapterInput");
  const titleInput = document.getElementById("storyEditorTitleInput");
  if (chInput) chInput.value = String(Math.ceil(nextLevelNum / 2));
  if (epInput) epInput.value = String(nextLevelNum);
  if (titleInput) {
    titleInput.placeholder = `Ex: Nível ${nextLevelNum} — O Mistério da Biblioteca`;
    titleInput.focus();
  }
  toast(`📚 Pronto para criar o Nível / Fase ${nextLevelNum}! Digite o texto com 16 palavras e publique.`);
}

async function deletePublishedStoryFromDb(storyId, title = "", isBuiltIn = false) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode excluir contos definitivamente.");
  if (isBuiltIn || !storyId) {
    const hidden = getHiddenBuiltinStoryTitles();
    if (title) hidden.add(title);
    try { localStorage.setItem(HIDDEN_BUILTIN_STORIES_KEY, JSON.stringify(Array.from(hidden))); } catch (e) {}
    toast(`Texto "${title}" removido da rotação.`);
    await loadPublishedStoriesFromDb();
    return;
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/contos?id=eq.${encodeURIComponent(storyId)}`, {
    method: "DELETE",
    headers: getHeaders(true)
  });
  if (!res.ok) return toast("Não foi possível excluir o texto do banco.");
  const idx = STORIES.findIndex(s => String(s.id) === String(storyId) || s.title === title);
  if (idx >= 0 && STORIES.length > 1) STORIES.splice(idx, 1);
  toast(`Texto "${title}" excluído definitivamente!`);
  await loadPublishedStoriesFromDb();
}

const FOCUS_VISUAL_CONFIG_KEY = "csi_focus_visual_config_v1";

function getDefaultFocusVisualConfig() {
  return {
    disabled: false,
    disabledMessage: "O Modo Foco está temporariamente desativado para ajustes visuais.",
    profiles: {
      mobile_portrait: { arenaWidth: 100, gridSize: 98, gridHeight: 62, cellFont: 15, cellGap: 2, storyFont: 15, storyAlign: "left", chipFont: 12, wordsPos: "top" },
      mobile_landscape: { arenaWidth: 100, gridSize: 56, gridHeight: 86, cellFont: 14, cellGap: 2, storyFont: 14, storyAlign: "left", chipFont: 11, wordsPos: "left" },
      tablet: { arenaWidth: 100, gridSize: 78, gridHeight: 74, cellFont: 17, cellGap: 3, storyFont: 16, storyAlign: "left", chipFont: 13, wordsPos: "left" },
      desktop: { arenaWidth: 100, gridSize: 72, gridHeight: 76, cellFont: 20, cellGap: 4, storyFont: 16, storyAlign: "left", chipFont: 13, wordsPos: "left" }
    }
  };
}

function mergeFocusVisualDefaults(raw) {
  const def = getDefaultFocusVisualConfig();
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    disabled: !!src.disabled,
    disabledMessage: String(src.disabledMessage || def.disabledMessage),
    stageRules: (src.stageRules && typeof src.stageRules === "object") ? { ...src.stageRules } : {},
    profiles: {
      mobile_portrait: { ...def.profiles.mobile_portrait, ...(src.profiles?.mobile_portrait || {}) },
      mobile_landscape: { ...def.profiles.mobile_landscape, ...(src.profiles?.mobile_landscape || {}) },
      tablet: { ...def.profiles.tablet, ...(src.profiles?.tablet || {}) },
      desktop: { ...def.profiles.desktop, ...(src.profiles?.desktop || {}) }
    }
  };
}

function loadSelectedStageRuleIntoEditor() {
  const lv = Math.max(1, parseInt(document.getElementById("stageRuleLevelInput")?.value || "1", 10) || 1);
  const ph = Math.max(1, parseInt(document.getElementById("stageRulePhaseInput")?.value || "1", 10) || 1);
  const rule = getStageRuleConfig(lv, ph);
  const diffSel = document.getElementById("stageRuleDifficultySelect");
  if (diffSel) diffSel.value = rule?.difficulty || "normal";
  const mathSet = new Set(Array.isArray(rule?.mathOps) && rule.mathOps.length ? rule.mathOps : ["add", "sub", "mul", "div"]);
  document.querySelectorAll(".stage-rule-math-chk").forEach(chk => { chk.checked = mathSet.has(chk.value); });
  const genreSet = new Set(Array.isArray(rule?.textGenres) && rule.textGenres.length ? rule.textGenres : ["Todos"]);
  document.querySelectorAll(".stage-rule-genre-chk").forEach(chk => { chk.checked = genreSet.has(chk.value); });
  const dirSet = new Set(Array.isArray(rule?.wordDirs) && rule.wordDirs.length ? rule.wordDirs : ["h_fwd", "v_fwd", "d_down", "d_up"]);
  document.querySelectorAll(".stage-rule-dir-chk").forEach(chk => { chk.checked = dirSet.has(chk.value); });
}

function renderAdminStageRulesTable() {
  const tbody = document.getElementById("adminStageRulesTableBody");
  if (!tbody) return;
  const map = (focusVisualConfig && typeof focusVisualConfig.stageRules === "object" && focusVisualConfig.stageRules) || {};
  const entries = Object.entries(map).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
  if (!entries.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Nenhuma regra personalizada configurada ainda.</td></tr>`;
    return;
  }
  tbody.innerHTML = entries.map(([key, r]) => `
    <tr>
      <td><strong style="color:var(--gold);">Nível ${Number(r.level || 1)} • Fase ${Number(r.phase || 1)}</strong></td>
      <td>${escapeHtml(r.difficulty || "normal")}</td>
      <td style="font-size:0.78rem;">${escapeHtml((r.mathOps || []).join(", "))}</td>
      <td style="font-size:0.78rem;">${escapeHtml((r.textGenres || ["Todos"]).join(", "))}</td>
      <td style="font-size:0.78rem;">${escapeHtml((r.wordDirs || []).join(", "))}</td>
      <td>
        <div class="mod-btn-row">
          <button type="button" class="btn-primary btn-xs" onclick="editStageRuleKey('${escapeJsSingle(key)}')">✏️ Editar</button>
          <button type="button" class="btn-danger btn-xs" onclick="deleteStageRuleByKey('${escapeJsSingle(key)}')">🗑️</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function editStageRuleKey(key) {
  const r = focusVisualConfig?.stageRules?.[key];
  if (!r) return;
  const lvEl = document.getElementById("stageRuleLevelInput");
  const phEl = document.getElementById("stageRulePhaseInput");
  if (lvEl) lvEl.value = String(Number(r.level || 1));
  if (phEl) phEl.value = String(Number(r.phase || 1));
  loadSelectedStageRuleIntoEditor();
}

async function saveStageRuleFromEditor() {
  if (!isAdminUser()) return toast("Apenas o administrador pode salvar regras de níveis e fases.");
  const level = Math.max(1, parseInt(document.getElementById("stageRuleLevelInput")?.value || "1", 10) || 1);
  const phase = Math.max(1, parseInt(document.getElementById("stageRulePhaseInput")?.value || "1", 10) || 1);
  const difficulty = String(document.getElementById("stageRuleDifficultySelect")?.value || "normal");
  const mathOps = Array.from(document.querySelectorAll(".stage-rule-math-chk:checked")).map(el => el.value);
  const textGenres = Array.from(document.querySelectorAll(".stage-rule-genre-chk:checked")).map(el => el.value);
  const wordDirs = Array.from(document.querySelectorAll(".stage-rule-dir-chk:checked")).map(el => el.value);
  if (!mathOps.length) return toast("Selecione pelo menos 1 tipo de questão matemática.");
  if (!wordDirs.length) return toast("Selecione pelo menos 1 direção para as palavras no tabuleiro.");

  if (!focusVisualConfig.stageRules || typeof focusVisualConfig.stageRules !== "object") {
    focusVisualConfig.stageRules = {};
  }
  const key = `N${level}_F${phase}`;
  focusVisualConfig.stageRules[key] = {
    level,
    phase,
    difficulty,
    mathOps,
    textGenres: textGenres.length ? textGenres : ["Todos"],
    wordDirs
  };
  const ok = await persistFocusVisualConfigToServer();
  renderAdminStageRulesTable();
  toast(ok ? `✅ Regra salva para Nível ${level} • Fase ${phase}!` : "⚠️ Salvo localmente (verifique conexão com servidor).");
}

async function deleteSelectedStageRule() {
  const lv = Math.max(1, parseInt(document.getElementById("stageRuleLevelInput")?.value || "1", 10) || 1);
  const ph = Math.max(1, parseInt(document.getElementById("stageRulePhaseInput")?.value || "1", 10) || 1);
  await deleteStageRuleByKey(`N${lv}_F${ph}`);
}

async function deleteStageRuleByKey(key) {
  if (!isAdminUser()) return toast("Acesso negado.");
  if (focusVisualConfig?.stageRules?.[key]) {
    delete focusVisualConfig.stageRules[key];
    await persistFocusVisualConfigToServer();
    renderAdminStageRulesTable();
    loadSelectedStageRuleIntoEditor();
    toast("🗑️ Regra removida.");
  }
}

let focusVisualConfig = (() => {
  try {
    const raw = localStorage.getItem(FOCUS_VISUAL_CONFIG_KEY);
    return raw ? mergeFocusVisualDefaults(JSON.parse(raw)) : getDefaultFocusVisualConfig();
  } catch (e) {
    return getDefaultFocusVisualConfig();
  }
})();

function applyFocusVisualConfigToDom() {
  const btn = document.getElementById("btnEnterFocusMode");
  if (btn) {
    if (focusVisualConfig.disabled) {
      btn.style.background = "#475569";
      btn.style.borderColor = "#64748b";
      btn.style.color = "#cbd5e1";
      btn.style.opacity = "0.65";
      btn.style.filter = "grayscale(1)";
      btn.title = focusVisualConfig.disabledMessage || "Modo Foco desativado";
    } else {
      btn.style.background = "";
      btn.style.borderColor = "";
      btn.style.color = "";
      btn.style.opacity = "";
      btn.style.filter = "";
      btn.title = "";
    }
  }

  let styleEl = document.getElementById("csiDynamicFocusVisualStyle");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "csiDynamicFocusVisualStyle";
    document.head.appendChild(styleEl);
  }
  const p = focusVisualConfig.profiles || getDefaultFocusVisualConfig().profiles;
  const cssForWordsPos = (pos) => pos === "bottom"
    ? "flex-direction: column-reverse !important; display: flex !important;"
    : (pos === "top" ? "grid-template-columns: 1fr !important; display: grid !important;" : "grid-template-columns: minmax(190px, 0.72fr) 1fr !important; display: grid !important;");

  styleEl.textContent = `
    #activeArenaSection { width: ${p.desktop.arenaWidth || 100}% !important; max-width: ${p.desktop.arenaWidth === 100 ? "100%" : `${p.desktop.arenaWidth}vw`} !important; margin-left: auto !important; margin-right: auto !important; }
    #arenaStoryBox { font-size: ${p.desktop.storyFont || 16}px !important; text-align: ${p.desktop.storyAlign || "left"} !important; }
    #matchFocusModeOverlay .focus-mode-grid-wrap { ${cssForWordsPos(p.desktop.wordsPos)} }
    #focusWsGrid { width: min(${p.desktop.gridSize}vw, ${p.desktop.gridHeight || 76}dvh, 820px) !important; height: min(${p.desktop.gridSize}vw, ${p.desktop.gridHeight || 76}dvh, 820px) !important; max-width: 100% !important; gap: ${p.desktop.cellGap}px !important; }
    #focusWsGrid .cell { font-size: ${p.desktop.cellFont}px !important; }
    #focusWordChips .chip { font-size: ${p.desktop.chipFont}px !important; }
    @media (max-width: 1024px) and (min-width: 721px) {
      #activeArenaSection { width: ${p.tablet.arenaWidth || 100}% !important; }
      #arenaStoryBox { font-size: ${p.tablet.storyFont || 16}px !important; text-align: ${p.tablet.storyAlign || "left"} !important; }
      #matchFocusModeOverlay .focus-mode-grid-wrap { ${cssForWordsPos(p.tablet.wordsPos)} }
      #focusWsGrid { width: min(${p.tablet.gridSize}vw, ${p.tablet.gridHeight || 74}dvh) !important; height: min(${p.tablet.gridSize}vw, ${p.tablet.gridHeight || 74}dvh) !important; gap: ${p.tablet.cellGap}px !important; }
      #focusWsGrid .cell { font-size: ${p.tablet.cellFont}px !important; }
      #focusWordChips .chip { font-size: ${p.tablet.chipFont}px !important; }
    }
    @media (max-width: 720px) and (orientation: portrait) {
      #activeArenaSection { width: ${p.mobile_portrait.arenaWidth || 100}% !important; }
      #arenaStoryBox { font-size: ${p.mobile_portrait.storyFont || 15}px !important; text-align: ${p.mobile_portrait.storyAlign || "left"} !important; }
      #matchFocusModeOverlay .focus-mode-grid-wrap { ${cssForWordsPos(p.mobile_portrait.wordsPos)} }
      #focusWsGrid, #arenaWsGrid { width: ${p.mobile_portrait.gridSize}% !important; max-width: 100% !important; height: auto !important; gap: ${p.mobile_portrait.cellGap}px !important; }
      #focusWsGrid .cell, #arenaWsGrid .cell { font-size: ${p.mobile_portrait.cellFont}px !important; }
      #focusWordChips .chip, #arenaWordChips .chip { font-size: ${p.mobile_portrait.chipFont}px !important; }
    }
    @media (max-height: 560px) and (orientation: landscape) {
      #activeArenaSection { width: ${p.mobile_landscape.arenaWidth || 100}% !important; }
      #arenaStoryBox { font-size: ${p.mobile_landscape.storyFont || 14}px !important; text-align: ${p.mobile_landscape.storyAlign || "left"} !important; }
      #arenaPlayableContent { grid-template-columns: minmax(180px, 1fr) min(${p.mobile_landscape.gridHeight || 84}dvh, ${p.mobile_landscape.gridSize || 56}vw) !important; }
      #matchFocusModeOverlay .focus-mode-grid-wrap { ${cssForWordsPos(p.mobile_landscape.wordsPos)} }
      #focusWsGrid, #arenaWsGrid { width: min(${p.mobile_landscape.gridHeight || 84}dvh, ${p.mobile_landscape.gridSize || 56}vw) !important; height: min(${p.mobile_landscape.gridHeight || 84}dvh, ${p.mobile_landscape.gridSize || 56}vw) !important; gap: ${p.mobile_landscape.cellGap}px !important; }
      #focusWsGrid .cell, #arenaWsGrid .cell { font-size: ${p.mobile_landscape.cellFont}px !important; }
      #focusWordChips .chip, #arenaWordChips .chip { font-size: ${p.mobile_landscape.chipFont}px !important; }
    }
  `;
}

function isDesktopComputerForFocusStudio() {
  const isTouchMobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || "");
  return !isTouchMobileUa && window.innerWidth >= 700;
}

function openFocusVisualStudio() {
  const isMaster = isAdminUser();
  const chk = document.getElementById("focusDisableToggleChk");
  const msgEl = document.getElementById("focusDisabledMessageInput");
  if (chk) {
    chk.checked = !!focusVisualConfig.disabled;
    chk.disabled = !isMaster;
  }
  if (msgEl) {
    msgEl.value = focusVisualConfig.disabledMessage || "";
    msgEl.disabled = !isMaster;
  }

  document.querySelectorAll(
    '#adminPageFocusVisual button[onclick="saveFocusDisableToggleOnly()"], #adminPageFocusVisual button[onclick="saveFocusVisualSettingsToPlatform()"], #adminPageFocusVisual button[onclick="resetFocusVisualSettings()"]'
  ).forEach(btn => {
    btn.disabled = !isMaster;
    btn.classList.toggle("hidden", !isMaster);
  });

  if (!isMaster) {
    document.getElementById("focusStudioDesktopOnlyError")?.classList.add("hidden");
    document.getElementById("focusStudioEditorBox")?.classList.add("hidden");
    return;
  }

  const errBox = document.getElementById("focusStudioDesktopOnlyError");
  const editorBox = document.getElementById("focusStudioEditorBox");
  if (!isDesktopComputerForFocusStudio()) {
    errBox?.classList.remove("hidden");
    editorBox?.classList.add("hidden");
    return;
  }
  errBox?.classList.add("hidden");
  editorBox?.classList.remove("hidden");
  loadFocusStudioProfileInputs();
}

function loadFocusStudioProfileInputs() {
  const devKey = document.getElementById("focusStudioDeviceSelect")?.value || "mobile_portrait";
  const prof = focusVisualConfig.profiles?.[devKey] || getDefaultFocusVisualConfig().profiles[devKey];
  document.getElementById("focusStudioArenaWidthRange").value = String(prof.arenaWidth || 100);
  document.getElementById("focusStudioGridSizeRange").value = String(prof.gridSize);
  document.getElementById("focusStudioGridHeightRange").value = String(prof.gridHeight || 82);
  document.getElementById("focusStudioCellFontRange").value = String(prof.cellFont);
  document.getElementById("focusStudioCellGapRange").value = String(prof.cellGap);
  document.getElementById("focusStudioStoryFontRange").value = String(prof.storyFont || 16);
  document.getElementById("focusStudioStoryAlignSelect").value = prof.storyAlign || "left";
  document.getElementById("focusStudioChipFontRange").value = String(prof.chipFont);
  document.getElementById("focusStudioWordsPosSelect").value = prof.wordsPos || "top";
  renderFocusStudioPreview();
}

function onFocusStudioControlChange() {
  const devKey = document.getElementById("focusStudioDeviceSelect")?.value || "mobile_portrait";
  focusVisualConfig.profiles[devKey] = {
    arenaWidth: Number(document.getElementById("focusStudioArenaWidthRange")?.value || 100),
    gridSize: Number(document.getElementById("focusStudioGridSizeRange")?.value || 86),
    gridHeight: Number(document.getElementById("focusStudioGridHeightRange")?.value || 82),
    cellFont: Number(document.getElementById("focusStudioCellFontRange")?.value || 16),
    cellGap: Number(document.getElementById("focusStudioCellGapRange")?.value || 2),
    storyFont: Number(document.getElementById("focusStudioStoryFontRange")?.value || 16),
    storyAlign: document.getElementById("focusStudioStoryAlignSelect")?.value || "left",
    chipFont: Number(document.getElementById("focusStudioChipFontRange")?.value || 12),
    wordsPos: document.getElementById("focusStudioWordsPosSelect")?.value || "top"
  };
  renderFocusStudioPreview();
}

function renderFocusStudioPreview() {
  const devKey = document.getElementById("focusStudioDeviceSelect")?.value || "mobile_portrait";
  const previewMode = document.getElementById("focusStudioPreviewTargetSelect")?.value || "normal";
  const prof = focusVisualConfig.profiles[devKey];
  document.getElementById("focusStudioArenaWidthVal").textContent = `${prof.arenaWidth || 100}%`;
  document.getElementById("focusStudioGridSizeVal").textContent = `${prof.gridSize}%`;
  document.getElementById("focusStudioGridHeightVal").textContent = `${prof.gridHeight || 82}dvh`;
  document.getElementById("focusStudioCellFontVal").textContent = `${prof.cellFont}px`;
  document.getElementById("focusStudioCellGapVal").textContent = `${prof.cellGap}px`;
  document.getElementById("focusStudioStoryFontVal").textContent = `${prof.storyFont || 16}px`;
  document.getElementById("focusStudioChipFontVal").textContent = `${prof.chipFont}px`;

  const dims = {
    mobile_portrait: { w: 260, h: 430, label: "PRÉVIA EM TEMPO REAL — CELULAR VERTICAL" },
    mobile_landscape: { w: 480, h: 250, label: "PRÉVIA EM TEMPO REAL — CELULAR HORIZONTAL" },
    tablet: { w: 500, h: 350, label: "PRÉVIA EM TEMPO REAL — TABLET" },
    desktop: { w: 560, h: 340, label: "PRÉVIA EM TEMPO REAL — COMPUTADOR" }
  }[devKey];

  const lbl = document.getElementById("focusStudioPreviewLabel");
  if (lbl) lbl.textContent = `${dims.label} (${previewMode === "focus" ? "MODO FOCO" : "TELA NORMAL"})`;

  const stage = document.getElementById("focusVisualPreviewStage");
  if (!stage) return;
  stage.style.width = `${dims.w}px`;
  stage.style.height = `${dims.h}px`;

  const chipsHtml = ["(1) Doze", "(2) torre", "(3) relógio", "(4) sino", "(5) ouro", "(6) guarda"].map(w =>
    `<span style="display:inline-block; padding:2px 6px; border-radius:6px; background:#0f244c; border:1px solid rgba(56,189,248,0.3); font-size:${Math.max(8, Math.round(prof.chipFont * 0.85))}px; font-weight:700; color:#e2e8f0;">${w}</span>`
  ).join("");
  const wordsBlock = `<div style="display:flex; flex-wrap:wrap; gap:4px; align-content:flex-start;">${chipsHtml}</div>`;
  const storyBlock = `<div style="background:#050f24; border:1px solid rgba(56,189,248,0.28); border-left:3px solid #38bdf8; border-radius:8px; padding:6px 8px; font-size:${Math.max(9, Math.round((prof.storyFont || 16) * 0.72))}px; text-align:${prof.storyAlign || "left"}; line-height:1.45; color:#e2e8f0; margin-bottom:6px;">1. Doze engrenagens pesadas giram lentamente dentro da torre. Nosso relojoeiro consertou sete peças antes do meio-dia.</div>`;

  const cells = [];
  const sampleLetters = "CONSERTOUZAEOEJJSBUMVOFTONPLBOUVABXEEIDGEEL";
  for (let i = 0; i < 196; i++) {
    const ch = sampleLetters[i % sampleLetters.length];
    cells.push(`<div style="aspect-ratio:1/1; display:flex; align-items:center; justify-content:center; background:#10264e; border:1px solid rgba(125,211,252,0.2); border-radius:3px; font-weight:900; font-size:${Math.max(7, Math.round(prof.cellFont * 0.55))}px; color:#f8fafc;">${ch}</div>`);
  }
  const maxGridH = Math.round((dims.h - 24) * ((prof.gridHeight || 82) / 100));
  const gridBlock = `<div style="width:${prof.gridSize}%; max-width:${maxGridH}px; margin:0 auto; display:grid; grid-template-columns:repeat(14, minmax(0,1fr)); gap:${prof.cellGap}px; background:#051026; padding:4px; border-radius:8px; border:1px solid rgba(56,189,248,0.25);">${cells.join("")}</div>`;

  const arenaScaleWrap = (inner) => `<div style="width:${prof.arenaWidth || 100}%; margin:0 auto; height:100%; overflow:auto;">${inner}</div>`;
  if (previewMode === "normal") {
    const isHoriz = devKey !== "mobile_portrait";
    stage.innerHTML = arenaScaleWrap(
      isHoriz
        ? `<div style="display:grid; grid-template-columns: 1fr ${Math.round(dims.w * (prof.gridSize / 100) * 0.85)}px; gap:8px; height:100%; align-items:start;"><div>${storyBlock}${wordsBlock}</div>${gridBlock}</div>`
        : `<div style="display:flex; flex-direction:column; gap:6px;">${storyBlock}${wordsBlock}${gridBlock}</div>`
    );
    return;
  }

  if (prof.wordsPos === "left") {
    stage.innerHTML = arenaScaleWrap(`<div style="display:grid; grid-template-columns: 0.65fr 1fr; gap:8px; height:100%; align-items:center;">${wordsBlock}${gridBlock}</div>`);
  } else if (prof.wordsPos === "bottom") {
    stage.innerHTML = arenaScaleWrap(`<div style="display:flex; flex-direction:column; gap:8px; height:100%; justify-content:center;">${gridBlock}${wordsBlock}</div>`);
  } else {
    stage.innerHTML = arenaScaleWrap(`<div style="display:flex; flex-direction:column; gap:8px; height:100%; justify-content:center;">${wordsBlock}${gridBlock}</div>`);
  }
}

async function persistFocusVisualConfigToServer() {
  if (!isAdminUser()) return false;
  focusVisualConfig = mergeFocusVisualDefaults(focusVisualConfig);
  try { localStorage.setItem(FOCUS_VISUAL_CONFIG_KEY, JSON.stringify(focusVisualConfig)); } catch (e) {}
  applyFocusVisualConfigToDom();
  const rpcRes = await callSupabaseRpc("admin_update_platform_config", {
    p_bot_test_enabled: Boolean(botTestAllowed),
    p_focus_config: focusVisualConfig
  });
  if (rpcRes && rpcRes.ok === true) {
    if (rpcRes.config && typeof rpcRes.config === "object") {
      handleLivePlatformConfigPayload(rpcRes.config);
    }
    return true;
  }
  return false;
}

async function saveFocusDisableToggleOnly() {
  if (!isAdminUser()) return toast("Apenas o administrador pode alterar o status do Modo Foco.");
  focusVisualConfig.disabled = !!document.getElementById("focusDisableToggleChk")?.checked;
  focusVisualConfig.disabledMessage = String(document.getElementById("focusDisabledMessageInput")?.value || "").trim() || "O Modo Foco está temporariamente desativado.";
  const ok = await persistFocusVisualConfigToServer();
  if (ok) {
    recordAdminAuditAction(
      focusVisualConfig.disabled ? "Desativou o Modo Foco globalmente" : "Reativou o Modo Foco globalmente",
      focusVisualConfig.disabledMessage || "",
      null,
      "UPDATE_FOCUS_STATUS"
    );
    toast("✅ Status do Modo Foco salvo e aplicado no site!");
  } else {
    toast("⚠️ Não foi possível sincronizar o status do Modo Foco no servidor.");
  }
}

async function saveFocusVisualSettingsToPlatform() {
  if (!isAdminUser()) return toast("Apenas o administrador pode alterar o visual global do Modo Foco.");
  if (!isDesktopComputerForFocusStudio()) return toast("Este recurso só pode ser usado em um computador.");
  focusVisualConfig.disabled = !!document.getElementById("focusDisableToggleChk")?.checked;
  focusVisualConfig.disabledMessage = String(document.getElementById("focusDisabledMessageInput")?.value || "").trim() || "O Modo Foco está temporariamente desativado.";
  const ok = await persistFocusVisualConfigToServer();
  if (ok) {
    recordAdminAuditAction("Publicou configuração visual do Modo Foco", "", null, "UPDATE_FOCUS_VISUAL");
    toast("🚀 Visual do Modo Foco e Tabuleiro enviado e aplicado para todos os dispositivos!");
  } else {
    toast("⚠️ Não foi possível publicar o visual do Modo Foco no servidor.");
  }
}

async function resetFocusVisualSettings() {
  if (!isAdminUser()) return toast("Apenas o administrador pode restaurar o padrão do Modo Foco.");
  focusVisualConfig = getDefaultFocusVisualConfig();
  loadFocusStudioProfileInputs();
  applyFocusVisualConfigToDom();
  toast("Padrão restaurado na prévia. Clique em Enviar para publicar.");
}

let platformConfigRealtimeChannel = null;

function handleLivePlatformConfigPayload(row) {
  if (!row || typeof row !== "object") return;
  if (typeof row.bot_test_enabled === "boolean") botTestAllowed = row.bot_test_enabled !== false;
  if (typeof syncPlatformBrandingAndPhotoState === "function") {
    syncPlatformBrandingAndPhotoState(row);
  }
  if (row.focus_config && typeof row.focus_config === "object" && Object.keys(row.focus_config).length) {
    focusVisualConfig = mergeFocusVisualDefaults(row.focus_config);
    try { localStorage.setItem(FOCUS_VISUAL_CONFIG_KEY, JSON.stringify(focusVisualConfig)); } catch (e) {}
    applyFocusVisualConfigToDom();
    if (focusVisualConfig.disabled) {
      const overlay = document.getElementById("matchFocusModeOverlay");
      if (overlay && !overlay.classList.contains("hidden")) {
        closeMatchFocusMode();
        const msg = String(focusVisualConfig.disabledMessage || "O Modo Foco foi desativado pela equipe.").trim();
        if (typeof openBeautifulPopupModal === "function") openBeautifulPopupModal("🎯 Modo Foco Desativado", msg);
        else toast(msg);
      }
    }
  }
}

function subscribePlatformConfigRealtime() {
  try {
    const client = getSupabaseClient();
    if (platformConfigRealtimeChannel || !client || navigator.onLine === false) return;
    platformConfigRealtimeChannel = client
      .channel("platform_config_live")
      .on("postgres_changes", { event: "*", schema: "public", table: "platform_config", filter: "id=eq.global" }, payload => {
        if (payload?.new) handleLivePlatformConfigPayload(payload.new);
      })
      .subscribe();
  } catch (e) {}
}

let cachedSiteBlogPosts = [];
let blogDraftAttachedImages = [];
let sitePostsRealtimeChannel = null;
let blogPostEngagementById = {};
let activeBlogPostDetailId = "";

function getBlogVisitorKey() {
  try {
    const storageKey = "csi_blog_visitor_key_v1";
    let key = localStorage.getItem(storageKey) || "";
    if (!key || key.length < 8) {
      key = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(storageKey, key);
    }
    return key;
  } catch (e) {
    return "vis_fallback_browser";
  }
}

function getBlogGuestAuthorName() {
  try { return localStorage.getItem("csi_blog_guest_name_v1") || ""; } catch (e) { return ""; }
}

function setBlogGuestAuthorName(name) {
  try { localStorage.setItem("csi_blog_guest_name_v1", String(name || "").trim().slice(0, 60)); } catch (e) {}
}

function extractBlogPlainExcerpt(html) {
  const raw = String(html || "")
    .replace(/<(br|\/p|\/div|\/li|\/h[1-6])\b[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
  return raw;
}

function getBlogPostEngagement(postId) {
  const key = String(postId || "");
  if (!blogPostEngagementById[key]) {
    blogPostEngagementById[key] = { likeCount: 0, likedByMe: false, commentCount: 0, comments: [] };
  }
  return blogPostEngagementById[key];
}

function getCurrentBlogCommenterIdentity() {
  if (authSession) {
    const role = getEffectiveRole();
    const badge = isAdminUser()
      ? "👑 PROPRIETÁRIO"
      : isComunicacaoUser()
      ? "🦊 COMUNICAÇÃO & DIVULGAÇÃO • OFICIAL"
      : role === "mod_senior"
      ? "🛡️ MODERADOR SÊNIOR"
      : role === "mod_pleno"
      ? "🛡️ MODERADOR PLENO"
      : role === "mod_junior"
      ? "🛡️ MODERADOR JÚNIOR"
      : role === "teacher"
      ? "🎓 PROFESSOR"
      : "⭐ MEMBRO";
    const eqAv = typeof getEquippedShopItemByCategory === "function" ? getEquippedShopItemByCategory("avatar") : null;
    return {
      user_id: authSession.user.id,
      visitor_key: null,
      author_name: String(currentProfile?.full_name || currentProfile?.display_name || currentProfile?.public_user_id || authSession.user.email?.split("@")[0] || "Membro").trim(),
      author_handle: String(currentProfile?.public_user_id || currentProfile?.username || "").replace(/^@+/, "").trim() || null,
      author_avatar: currentProfile?.avatar_url || null,
      author_badge: badge,
      author_shop_badge: eqAv?.icon || eqAv?.payload?.emoji || "",
      author_verified: !!getCurrentUserEffectiveBadgeId(),
      author_badge_id: getCurrentUserEffectiveBadgeId() || null
    };
  }
  return null;
}

function openAdminBlogStudio() {
  const prev = document.getElementById("blogOwnerAvatarPreview");
  const avatarUrl = currentProfile?.avatar_url || "";
  if (prev) {
    if (avatarUrl) { prev.src = avatarUrl; prev.classList.remove("hidden"); }
    else { prev.classList.add("hidden"); }
  }
  loadSiteBlogPosts(false).catch(() => {});
  subscribeSitePostsRealtime();
}

function execBlogFormat(cmd, val = null) {
  const editor = document.getElementById("blogRichEditor");
  if (!editor) return;
  editor.focus();
  try { document.execCommand(cmd, false, val); } catch (e) {}
}

function promptBlogInsertLink() {
  const url = window.prompt("Digite o link (URL completo, ex: https://educacaosp.org):");
  if (url && /^https?:\/\//i.test(url.trim())) execBlogFormat("createLink", url.trim());
}

function compressImageFileToDataUrl(file, maxSide = 900, quality = 0.8) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(String(reader.result || ""));
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

async function handleOwnerAvatarUpload(input) {
  const file = input?.files?.[0];
  if (!file) return;
  const dataUrl = await compressImageFileToDataUrl(file, 256, 0.85);
  const res = await callSupabaseRpc("update_my_avatar_url", { p_avatar_url: dataUrl });
  if (res && res.ok) {
    if (currentProfile) currentProfile.avatar_url = dataUrl;
    const prev = document.getElementById("blogOwnerAvatarPreview");
    if (prev) { prev.src = dataUrl; prev.classList.remove("hidden"); }
    toast("📷 Foto de perfil atualizada!");
  } else {
    toast("Não foi possível salvar a foto de perfil.");
  }
}

async function handleBlogPhotoAttach(input) {
  const files = Array.from(input?.files || []).slice(0, 6);
  for (const f of files) {
    const dataUrl = await compressImageFileToDataUrl(f, 960, 0.82);
    if (dataUrl) blogDraftAttachedImages.push(dataUrl);
  }
  if (input) input.value = "";
  renderBlogAttachedPhotosPreview();
}

function removeBlogDraftPhoto(idx) {
  blogDraftAttachedImages.splice(idx, 1);
  renderBlogAttachedPhotosPreview();
}

function renderBlogAttachedPhotosPreview() {
  const box = document.getElementById("blogAttachedPhotosPreview");
  if (!box) return;
  box.innerHTML = blogDraftAttachedImages.map((src, i) => `
    <div style="position:relative; width:96px; height:96px; border-radius:10px; overflow:hidden; border:1px solid rgba(56,189,248,0.4);">
      <img src="${src}" alt="Anexo" style="width:100%; height:100%; object-fit:cover;">
      <button type="button" onclick="removeBlogDraftPhoto(${i})" style="position:absolute; top:3px; right:3px; background:rgba(2,6,23,0.85); color:#fda4af; border:none; border-radius:999px; width:22px; height:22px; cursor:pointer; font-weight:900;">×</button>
    </div>
  `).join("");
}

function resetBlogPostEditor() {
  document.getElementById("blogPostEditIdInput").value = "";
  document.getElementById("blogPostTitleInput").value = "";
  const pinChk = document.getElementById("blogPostPinnedChk");
  if (pinChk) pinChk.checked = false;
  const ed = document.getElementById("blogRichEditor");
  if (ed) ed.innerHTML = "";
  blogDraftAttachedImages = [];
  renderBlogAttachedPhotosPreview();
}

function canPublishBlogPosts() {
  return !!(isAdminUser() || isComunicacaoUser() || (authSession && currentProfile?.can_publish_posts));
}

async function publishOrUpdateBlogPost() {
  if (!canPublishBlogPosts()) return toast("Você não tem permissão para publicar no site.");
  const editId = String(document.getElementById("blogPostEditIdInput")?.value || "").trim();
  const title = String(document.getElementById("blogPostTitleInput")?.value || "").trim();
  const contentHtml = String(document.getElementById("blogRichEditor")?.innerHTML || "").trim();
  const isPinned = (isAdminUser() || isComunicacaoUser()) ? !!document.getElementById("blogPostPinnedChk")?.checked : false;
  if (!title || !contentHtml) return toast("Escreva o título e o conteúdo da publicação.");

  const authorBadge = isAdminUser()
    ? "👑 PROPRIETÁRIO • FUNDADOR"
    : (isComunicacaoUser() ? "🦊 COMUNICAÇÃO & DIVULGAÇÃO • OFICIAL" : "✍️ COLABORADOR");

  const effectiveAuthorBadgeId = getCurrentUserEffectiveBadgeId();
  const payload = {
    title,
    content_html: contentHtml,
    images: blogDraftAttachedImages,
    author_id: authSession?.user?.id || null,
    author_name: currentProfile?.full_name || "Comunicação Oficial",
    author_handle: currentProfile?.public_user_id || "mascote_csi",
    author_avatar: currentProfile?.avatar_url || "",
    author_verified: !!effectiveAuthorBadgeId,
    author_badge_id: effectiveAuthorBadgeId || null,
    author_badge: authorBadge,
    pinned: isPinned,
    published: true,
    updated_at: new Date().toISOString()
  };

  const url = editId
    ? `${SUPABASE_URL}/rest/v1/site_posts?id=eq.${encodeURIComponent(editId)}`
    : `${SUPABASE_URL}/rest/v1/site_posts`;
  let res = await fetch(url, {
    method: editId ? "PATCH" : "POST",
    headers: { ...getHeaders(true), "Prefer": "return=representation" },
    body: JSON.stringify(payload)
  });
  if (res.status === 400) {
    const legacyPayload = { ...payload };
    delete legacyPayload.author_badge_id;
    res = await fetch(url, {
      method: editId ? "PATCH" : "POST",
      headers: { ...getHeaders(true), "Prefer": "return=representation" },
      body: JSON.stringify(legacyPayload)
    });
  }
  if (!res.ok) return toast("Erro ao salvar publicação. Verifique se rodou o SQL atualizado.");
  resetBlogPostEditor();
  toast(editId ? "✅ Publicação atualizada!" : "📢 Publicado na página inicial!");
  await loadSiteBlogPosts();
}

function editBlogPostInEditor(postId) {
  const post = cachedSiteBlogPosts.find(p => String(p.id) === String(postId));
  if (!post) return;
  document.getElementById("blogPostEditIdInput").value = post.id;
  document.getElementById("blogPostTitleInput").value = post.title || "";
  const pinChk = document.getElementById("blogPostPinnedChk");
  if (pinChk) pinChk.checked = !!post.pinned;
  const ed = document.getElementById("blogRichEditor");
  if (ed) ed.innerHTML = post.content_html || "";
  blogDraftAttachedImages = Array.isArray(post.images) ? [...post.images] : [];
  renderBlogAttachedPhotosPreview();
  document.getElementById("blogPostTitleInput")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function togglePinBlogPost(postId, nextPinned = true) {
  if (!isAdminUser() && !isComunicacaoUser()) return toast("Apenas Administração ou Comunicação Oficial podem fixar publicações.");
  const res = await callSupabaseRpc("admin_toggle_pin_site_post", { p_post_id: postId, p_pinned: !!nextPinned });
  if (!res || !res.ok) return toast(res?.message || "Erro ao fixar publicação.");
  toast(nextPinned ? "📌 Publicação fixada no topo!" : "Publicação desafixada.");
  await loadSiteBlogPosts();
}

async function deleteBlogPostFromDb(postId) {
  if (!canPublishBlogPosts() || !postId) return;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/site_posts?id=eq.${encodeURIComponent(postId)}`, {
    method: "DELETE",
    headers: getHeaders(true)
  });
  if (!res.ok) return toast("Erro ao excluir publicação.");
  toast("Publicação excluída.");
  await loadSiteBlogPosts();
}

async function loadSitePostsEngagementSummary(postIds) {
  const ids = (Array.isArray(postIds) ? postIds : []).map(id => String(id || "").trim()).filter(Boolean);
  if (!ids.length) return;
  try {
    const inParam = `(${ids.join(",")})`;
    const [likesRes, commentsRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/site_post_likes?select=id,post_id,user_id,visitor_key&post_id=in.${encodeURIComponent(inParam)}`, {
        cache: "no-store",
        headers: getHeaders(false)
      }),
      fetch(`${SUPABASE_URL}/rest/v1/site_post_comments?select=id,post_id&post_id=in.${encodeURIComponent(inParam)}`, {
        cache: "no-store",
        headers: getHeaders(false)
      })
    ]);
    const myUid = authSession?.user?.id || "";
    const myVisitor = getBlogVisitorKey();

    if (likesRes.ok) {
      const likes = await likesRes.json().catch(() => []);
      ids.forEach(pid => {
        const entry = getBlogPostEngagement(pid);
        const rows = Array.isArray(likes) ? likes.filter(r => String(r.post_id) === pid) : [];
        entry.likeCount = rows.length;
        entry.likedByMe = rows.some(r => (myUid && String(r.user_id || "") === myUid) || (!myUid && !r.user_id && String(r.visitor_key || "") === myVisitor));
      });
    }
    if (commentsRes.ok) {
      const comments = await commentsRes.json().catch(() => []);
      ids.forEach(pid => {
        const entry = getBlogPostEngagement(pid);
        const rows = Array.isArray(comments) ? comments.filter(r => String(r.post_id) === pid) : [];
        entry.commentCount = rows.length;
      });
    }
  } catch (e) {}
  renderHomeBlogFeed();
  if (activeBlogPostDetailId && ids.includes(String(activeBlogPostDetailId))) {
    const activePost = cachedSiteBlogPosts.find(p => String(p.id) === String(activeBlogPostDetailId));
    if (activePost) renderBlogPostDetailView(activePost);
  }
}

async function loadBlogPostComments(postId) {
  if (!postId) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/site_post_comments?select=*&post_id=eq.${encodeURIComponent(postId)}&order=created_at.asc&limit=200`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      const entry = getBlogPostEngagement(postId);
      entry.comments = Array.isArray(rows) ? rows : [];
      entry.commentCount = entry.comments.length;
      return entry.comments;
    }
  } catch (e) {}
  return getBlogPostEngagement(postId).comments || [];
}

let lastSiteBlogPostsFetchAtMs = 0;

async function loadSiteBlogPosts(force = true) {
  if (!force && cachedSiteBlogPosts.length && (Date.now() - lastSiteBlogPostsFetchAtMs) < 30000) {
    renderHomeBlogFeed();
    renderAdminBlogPostsTable();
    return;
  }
  try {
    let res = await fetch(`${SUPABASE_URL}/rest/v1/site_posts?select=*&published=eq.true&order=pinned.desc,created_at.desc&limit=15`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (res.status === 400) {
      res = await fetch(`${SUPABASE_URL}/rest/v1/site_posts?select=*&published=eq.true&order=created_at.desc&limit=15`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
    }
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      if (Array.isArray(rows)) {
        cachedSiteBlogPosts = rows.sort((a, b) => (Number(!!b.pinned) - Number(!!a.pinned)) || (new Date(b.created_at || 0) - new Date(a.created_at || 0)));
        lastSiteBlogPostsFetchAtMs = Date.now();
      }
    }
  } catch (e) {}
  renderHomeBlogFeed();
  renderAdminBlogPostsTable();
  loadSitePostsEngagementSummary(cachedSiteBlogPosts.map(p => p.id)).catch(() => {});
}

function renderBlogAuthorHeaderHtml(post) {
  const handle = String(post.author_handle || "_eiytah_feeh").replace(/^@+/, "");
  const isCurrentUserPost = !!(currentProfile && (
    (post.author_id && currentProfile.id && String(post.author_id) === String(currentProfile.id)) ||
    (handle && currentProfile.handle && String(currentProfile.handle).replace(/^@+/, "").toLowerCase() === handle.toLowerCase()) ||
    (post.author_name && currentProfile.full_name && String(post.author_name).trim().toLowerCase() === String(currentProfile.full_name).trim().toLowerCase())
  ));
  const liveBadgeMapEntry = (typeof verifiedBadgeInfoByUserId !== "undefined" && post.author_id && verifiedBadgeInfoByUserId.get(String(post.author_id)))
    || (typeof verifiedBadgeInfoByHandle !== "undefined" && handle && verifiedBadgeInfoByHandle.get(handle.toLowerCase()))
    || (typeof verifiedBadgeInfoByName !== "undefined" && post.author_name && verifiedBadgeInfoByName.get(String(post.author_name).trim().toLowerCase()))
    || null;
  const resolvedAvatarUrl = post.author_avatar
    || (isCurrentUserPost ? (currentProfile.avatar_url || currentProfile.photo_url || "") : "")
    || liveBadgeMapEntry?.avatar_url
    || "";
  const avatarHtml = typeof renderUserAvatarHtml === "function"
    ? renderUserAvatarHtml(resolvedAvatarUrl, post.author_name || "PR", "sz-md", "border:2px solid #facc15; box-shadow:0 0 12px rgba(250,204,21,0.4);")
    : "";
  const dt = post.created_at ? new Date(post.created_at).toLocaleString("pt-BR") : "";
  const resolvedBadgeIds = (Array.isArray(liveBadgeMapEntry?.badgeIds) && liveBadgeMapEntry.badgeIds.length)
    ? liveBadgeMapEntry.badgeIds
    : (isCurrentUserPost && Array.isArray(currentProfile.verified_badge_ids) && currentProfile.verified_badge_ids.length)
      ? currentProfile.verified_badge_ids
      : post.author_badge_ids;
  const mapMax = liveBadgeMapEntry?.maxVisible ?? liveBadgeMapEntry?.maxVisibleBadges ?? (Array.isArray(liveBadgeMapEntry?.badgeIds) && liveBadgeMapEntry.badgeIds.length ? liveBadgeMapEntry.badgeIds.length : null);
  const resolvedMaxBadges = (isCurrentUserPost && currentProfile.max_visible_badges !== undefined && currentProfile.max_visible_badges !== null)
    ? currentProfile.max_visible_badges
    : (mapMax ?? post.author_max_badges ?? (Array.isArray(resolvedBadgeIds) && resolvedBadgeIds.length ? resolvedBadgeIds.length : null));
  const postVerifiedHtml = renderVerifiedBadgeHtml({
    author_id: post.author_id,
    author_handle: handle,
    author_name: post.author_name,
    author_badge_id: post.author_badge_id,
    author_badge_ids: resolvedBadgeIds,
    author_max_badges: resolvedMaxBadges,
    author_verified: post.author_verified !== false
  }, "", 16);
  return `
    <div style="display:flex; align-items:center; gap:12px;">
      ${avatarHtml}
      <div>
        <div class="csi-identity-inline">
          <strong style="color:#f8fafc; font-size:1rem;">${escapeHtml(post.author_name || "Proprietário")}</strong>
          ${postVerifiedHtml}
          <span style="background:linear-gradient(135deg,#facc15,#f59e0b); color:#050f24; font-size:0.68rem; font-weight:900; padding:2px 8px; border-radius:999px; letter-spacing:0.4px;">${escapeHtml(post.author_badge || "👑 PROPRIETÁRIO")}</span>
          ${post.pinned ? `<span style="background:rgba(56,189,248,0.22); color:#7dd3fc; border:1px solid rgba(56,189,248,0.5); font-size:0.68rem; font-weight:900; padding:2px 8px; border-radius:999px;">📌 FIXADO</span>` : ""}
        </div>
        <div style="font-size:0.8rem; color:#7dd3fc; font-weight:700;">
          <a href="/${escapeHtml(handle)}" onclick="event.preventDefault(); navigateToRoute('/${escapeJsSingle(handle)}');" style="color:#7dd3fc; text-decoration:none;">@${escapeHtml(handle)}</a>
          ${dt ? ` • <span style="color:#94a3b8; font-weight:500;">${escapeHtml(dt)}</span>` : ""}
        </div>
      </div>
    </div>
  `;
}

function renderHomeBlogFeed() {
  const listEl = document.getElementById("homeBlogFeedList");
  if (!listEl) return;
  if (!cachedSiteBlogPosts.length) {
    listEl.innerHTML = `<div style="color:var(--text-muted); font-size:0.88rem;">Nenhuma publicação oficial ainda.</div>`;
    return;
  }
  listEl.innerHTML = cachedSiteBlogPosts.map(post => {
    const imgs = Array.isArray(post.images) ? post.images : [];
    const coverHtml = imgs.length
      ? `<div style="position:relative; margin-top:12px;">
          <img src="${imgs[0]}" alt="Capa da publicação" style="width:100%; max-height:190px; object-fit:cover; border-radius:12px; border:1px solid rgba(250,204,21,0.35); cursor:pointer;" onclick="navigateToRoute('/publicacao/${escapeJsSingle(post.id)}')">
          ${imgs.length > 1 ? `<span style="position:absolute; right:10px; bottom:10px; background:rgba(2,8,23,0.82); color:#fde047; border:1px solid rgba(250,204,21,0.45); border-radius:999px; padding:3px 10px; font-size:0.75rem; font-weight:800;">📷 +${imgs.length - 1} foto(s)</span>` : ""}
        </div>`
      : "";
    const excerptText = extractBlogPlainExcerpt(post.content_html || "");
    const eng = getBlogPostEngagement(post.id);
    const postUrl = `/publicacao/${encodeURIComponent(post.id)}`;

    return `
      <article style="border-radius:16px; border:1.5px solid rgba(251,191,36,0.62); background:linear-gradient(145deg, rgba(19,37,79,0.96) 0%, rgba(8,18,44,0.98) 100%); box-shadow:0 10px 28px rgba(251,191,36,0.08); overflow:hidden;">
        <div style="padding:12px 16px; background:linear-gradient(90deg, rgba(251,191,36,0.18), rgba(56,189,248,0.08)); border-bottom:1px solid rgba(251,191,36,0.25); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          ${renderBlogAuthorHeaderHtml(post)}
        </div>
        <div style="padding:16px;">
          <h3 style="margin:0 0 8px 0; color:#fde047; font-size:1.18rem; font-weight:900; cursor:pointer;" onclick="navigateToRoute('${escapeJsSingle(postUrl)}')">${escapeHtml(post.title || "")}</h3>
          <div style="color:#e2e8f0; font-size:0.95rem; line-height:1.55; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(excerptText)}</div>
          ${coverHtml}
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:14px; padding-top:12px; border-top:1px solid rgba(148,163,184,0.18);">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <button type="button" class="${eng.likedByMe ? "btn-gold" : "btn-outline"} btn-xs" onclick="toggleBlogPostLike('${escapeJsSingle(post.id)}')" style="border-radius:999px; font-weight:800;">
                ${eng.likedByMe ? "❤️" : "🤍"} ${eng.likeCount}
              </button>
              <button type="button" class="btn-outline btn-xs" onclick="navigateToRoute('${escapeJsSingle(postUrl)}')" style="border-radius:999px; font-weight:800;">
                💬 ${eng.commentCount} comentário${eng.commentCount === 1 ? "" : "s"}
              </button>
            </div>
            <button type="button" class="btn-primary btn-sm" onclick="navigateToRoute('${escapeJsSingle(postUrl)}')">📖 Ler mais →</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

async function openBlogPostDetailRoute(postId) {
  activeBlogPostDetailId = String(postId || "").trim();
  const loadingEl = document.getElementById("blogPostDetailLoadingBox");
  const notFoundEl = document.getElementById("blogPostDetailNotFoundBox");
  const contentEl = document.getElementById("blogPostDetailContentBox");
  if (!loadingEl || !notFoundEl || !contentEl) return;

  loadingEl.classList.remove("hidden");
  notFoundEl.classList.add("hidden");
  contentEl.classList.add("hidden");

  let post = cachedSiteBlogPosts.find(p => String(p.id) === activeBlogPostDetailId) || null;
  if (!post) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/site_posts?select=*&id=eq.${encodeURIComponent(activeBlogPostDetailId)}&published=eq.true&limit=1`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
      if (res.ok) {
        const rows = await res.json().catch(() => []);
        if (Array.isArray(rows) && rows[0]) {
          post = rows[0];
          if (!cachedSiteBlogPosts.some(p => String(p.id) === String(post.id))) {
            cachedSiteBlogPosts.push(post);
          }
        }
      }
    } catch (e) {}
  }

  loadingEl.classList.add("hidden");
  if (!post) {
    notFoundEl.classList.remove("hidden");
    return;
  }

  renderBlogPostDetailView(post);
  contentEl.classList.remove("hidden");
  subscribeSitePostsRealtime();

  await Promise.all([
    loadSitePostsEngagementSummary([post.id]),
    loadBlogPostComments(post.id)
  ]);
  if (activeBlogPostDetailId === String(post.id)) {
    renderBlogPostDetailView(post);
  }
}

function renderBlogPostDetailView(post) {
  const contentEl = document.getElementById("blogPostDetailContentBox");
  if (!contentEl || !post) return;
  const imgs = Array.isArray(post.images) ? post.images : [];
  const galleryHtml = imgs.length
    ? `<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:12px; margin-top:16px;">${imgs.map(src => `<img src="${src}" alt="Foto da publicação" style="width:100%; max-height:440px; object-fit:cover; border-radius:12px; border:1px solid rgba(250,204,21,0.35);">`).join("")}</div>`
    : "";
  const eng = getBlogPostEngagement(post.id);
  const comments = Array.isArray(eng.comments) ? eng.comments : [];
  const myUid = authSession?.user?.id || "";
  const myVisitor = getBlogVisitorKey();
  const canModerate = isAdminUser() || hasModPrivilege("can_delete_comments", 2);
  const savedGuestName = getBlogGuestAuthorName();

  const commentsHtml = comments.length
    ? comments.map(c => {
        const cAvatar = typeof renderUserAvatarHtml === "function"
          ? renderUserAvatarHtml(c.author_avatar || "", c.author_name || "US", "sz-md")
          : "";
        const cHandle = String(c.author_handle || "").replace(/^@+/, "");
        const cDate = c.created_at ? new Date(c.created_at).toLocaleString("pt-BR") : "";
        const canDelete = canModerate || (myUid && String(c.user_id || "") === myUid) || (!myUid && !c.user_id && String(c.visitor_key || "") === myVisitor);
        const cShopBadge = typeof renderShopAvatarBadgeHtml === "function" ? renderShopAvatarBadgeHtml(c.author_shop_badge || "") : "";
        const cVerifiedHtml = renderVerifiedBadgeHtml(c);
        return `
          <div style="padding:12px 14px; border-radius:12px; background:rgba(15,23,42,0.72); border:1px solid rgba(148,163,184,0.2);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
              <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                ${cAvatar}
                <div style="min-width:0;">
                  <div class="csi-identity-inline">
                    <strong style="color:#f8fafc; font-size:0.92rem;">${escapeHtml(c.author_name || "Usuário")}</strong>
                    ${cVerifiedHtml}
                    ${cShopBadge}
                    ${c.author_badge ? `<span style="background:rgba(56,189,248,0.18); color:#7dd3fc; border:1px solid rgba(56,189,248,0.35); font-size:0.65rem; font-weight:800; padding:1px 7px; border-radius:999px;">${escapeHtml(c.author_badge)}</span>` : ""}
                  </div>
                  <div style="font-size:0.75rem; color:#94a3b8;">
                    ${cHandle ? `<a href="/${escapeHtml(cHandle)}" onclick="event.preventDefault(); navigateToRoute('/${escapeJsSingle(cHandle)}');" style="color:#7dd3fc; text-decoration:none; font-weight:700;">@${escapeHtml(cHandle)}</a> • ` : ""}
                    ${escapeHtml(cDate)}
                  </div>
                </div>
              </div>
              ${canDelete ? `<button type="button" class="btn-danger btn-xs" onclick="deleteBlogPostComment('${escapeJsSingle(post.id)}', '${escapeJsSingle(c.id)}')" title="Excluir comentário">🗑️</button>` : ""}
            </div>
            <div style="margin-top:8px; color:#e2e8f0; font-size:0.92rem; line-height:1.55; white-space:pre-wrap; word-break:break-word;">${escapeHtml(c.content || "")}</div>
          </div>
        `;
      }).join("")
    : `<div style="color:var(--text-muted); font-size:0.88rem; padding:12px; text-align:center; background:rgba(15,23,42,0.45); border-radius:10px;">Nenhum comentário ainda. Seja o primeiro a comentar!</div>`;

  const commentFormHtml = `
    <div style="margin-top:16px; padding:14px; border-radius:14px; background:rgba(15,23,42,0.78); border:1px solid rgba(56,189,248,0.28);">
      <div style="font-weight:800; color:#bae6fd; margin-bottom:10px; font-size:0.92rem;">
        💬 Deixe seu comentário ${authSession ? `<span style="color:#94a3b8; font-weight:500;">(como ${escapeHtml(currentProfile?.full_name || currentProfile?.public_user_id || "Membro")})</span>` : ""}
      </div>
      ${!authSession ? `
        <div style="margin-bottom:8px;">
          <input type="text" id="blogCommentGuestNameInput" maxlength="60" placeholder="Seu nome para comentar (ou entre na sua conta)" value="${escapeHtml(savedGuestName)}" style="width:100%;" />
        </div>
      ` : ""}
      <textarea id="blogCommentTextInput" rows="3" maxlength="1500" placeholder="Escreva seu comentário sobre esta publicação..." style="width:100%; resize:vertical;"></textarea>
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:10px;">
        ${!authSession ? `<button type="button" class="btn-outline btn-xs" onclick="navigateToRoute('/entrar')">🔑 Entrar como Membro</button>` : `<span style="font-size:0.76rem; color:var(--text-muted);">Comentando como membro conectado</span>`}
        <button type="button" class="btn-primary btn-sm" onclick="submitBlogPostComment('${escapeJsSingle(post.id)}')">📨 Publicar Comentário</button>
      </div>
    </div>
  `;

  contentEl.innerHTML = `
    <article>
      <div style="padding:14px 16px; border-radius:14px; background:linear-gradient(90deg, rgba(251,191,36,0.18), rgba(56,189,248,0.08)); border:1px solid rgba(251,191,36,0.3); margin-bottom:16px;">
        ${renderBlogAuthorHeaderHtml(post)}
      </div>
      <h1 style="margin:0 0 14px 0; color:#fde047; font-size:1.5rem; font-weight:900; line-height:1.3;">${escapeHtml(post.title || "")}</h1>
      <div style="color:#e2e8f0; font-size:1rem; line-height:1.75;">${post.content_html || ""}</div>
      ${galleryHtml}

      <div style="display:flex; align-items:center; flex-wrap:wrap; gap:10px; margin-top:20px; padding:12px 0; border-top:1px solid rgba(148,163,184,0.22); border-bottom:1px solid rgba(148,163,184,0.22);">
        <button type="button" class="${eng.likedByMe ? "btn-gold" : "btn-outline"} btn-sm" onclick="toggleBlogPostLike('${escapeJsSingle(post.id)}')" style="border-radius:999px; font-weight:900;">
          ${eng.likedByMe ? "❤️ Curtido" : "🤍 Curtir"} (${eng.likeCount})
        </button>
        <span style="color:#cbd5e1; font-size:0.9rem; font-weight:700;">💬 ${eng.commentCount} comentário${eng.commentCount === 1 ? "" : "s"}</span>
      </div>

      <div id="blogPostCommentsSection" style="margin-top:18px;">
        <h3 style="margin:0 0 10px 0; color:#fde047; font-size:1.05rem;">💬 Comentários (${eng.commentCount})</h3>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${commentsHtml}
        </div>
        ${commentFormHtml}
      </div>
    </article>
  `;
  if (window.ProtectedMedia && typeof window.ProtectedMedia.protectContainerImages === "function") {
    window.ProtectedMedia.protectContainerImages(contentEl);
  }
}

async function toggleBlogPostLike(postId) {
  if (!postId) return;
  if (navigator.onLine === false) return toast("Você está offline. Conecte-se à internet para curtir.");
  const visitorKey = authSession ? null : getBlogVisitorKey();
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/toggle_site_post_like`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify({ p_post_id: postId, p_visitor_key: visitorKey })
    });
    if (res.status === 404) {
      return toast("Execute o SQL update_blog_curtidas_comentarios.sql no Supabase para ativar curtidas.");
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return toast(data?.message || "Não foi possível registrar a curtida.");
    }
    const entry = getBlogPostEngagement(postId);
    entry.likedByMe = !!data.liked;
    entry.likeCount = Number(data.count || 0);
    renderHomeBlogFeed();
    if (activeBlogPostDetailId === String(postId)) {
      const post = cachedSiteBlogPosts.find(p => String(p.id) === String(postId));
      if (post) renderBlogPostDetailView(post);
    }
  } catch (e) {
    toast("Erro de conexão ao curtir publicação.");
  }
}

async function submitBlogPostComment(postId) {
  if (!postId) return;
  if (navigator.onLine === false) return toast("Você está offline. Conecte-se à internet para comentar.");
  const textEl = document.getElementById("blogCommentTextInput");
  const content = String(textEl?.value || "").trim();
  if (!content) return toast("Escreva um comentário antes de enviar.");

  let payload = null;
  const memberIdentity = getCurrentBlogCommenterIdentity();
  if (memberIdentity) {
    payload = {
      post_id: postId,
      user_id: memberIdentity.user_id,
      visitor_key: null,
      author_name: memberIdentity.author_name,
      author_handle: memberIdentity.author_handle,
      author_avatar: memberIdentity.author_avatar,
      author_badge: memberIdentity.author_badge,
      author_verified: memberIdentity.author_verified,
      author_badge_id: memberIdentity.author_badge_id || null,
      content
    };
  } else {
    const guestInput = document.getElementById("blogCommentGuestNameInput");
    const guestName = String(guestInput?.value || "").trim();
    if (guestName.length < 2) return toast("Digite seu nome (mínimo 2 letras) ou entre na sua conta para comentar.");
    setBlogGuestAuthorName(guestName);
    payload = {
      post_id: postId,
      user_id: null,
      visitor_key: getBlogVisitorKey(),
      author_name: guestName.slice(0, 80),
      author_handle: null,
      author_avatar: null,
      author_badge: "💬 VISITANTE",
      author_verified: false,
      content
    };
  }

  try {
    let res = await fetch(`${SUPABASE_URL}/rest/v1/site_post_comments`, {
      method: "POST",
      headers: { ...getHeaders(true), Prefer: "return=representation" },
      body: JSON.stringify(payload)
    });
    if (res.status === 400 && payload.author_badge_id !== undefined) {
      const fallbackPayload = { ...payload };
      delete fallbackPayload.author_badge_id;
      res = await fetch(`${SUPABASE_URL}/rest/v1/site_post_comments`, {
        method: "POST",
        headers: { ...getHeaders(true), Prefer: "return=representation" },
        body: JSON.stringify(fallbackPayload)
      });
    }
    if (res.status === 404) {
      return toast("Execute o SQL update_blog_curtidas_comentarios.sql no Supabase para ativar comentários.");
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return toast(err?.message || "Não foi possível publicar o comentário.");
    }
    if (textEl) textEl.value = "";
    await loadBlogPostComments(postId);
    renderHomeBlogFeed();
    const post = cachedSiteBlogPosts.find(p => String(p.id) === String(postId));
    if (post && activeBlogPostDetailId === String(postId)) renderBlogPostDetailView(post);
    toast("Comentário publicado!");
  } catch (e) {
    toast("Erro de conexão ao enviar comentário.");
  }
}

async function deleteBlogPostComment(postId, commentId) {
  if (!postId || !commentId) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/delete_site_post_comment`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify({
        p_comment_id: commentId,
        p_visitor_key: authSession ? null : getBlogVisitorKey()
      })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      return toast(data?.message || "Não foi possível excluir o comentário.");
    }
    await loadBlogPostComments(postId);
    renderHomeBlogFeed();
    const post = cachedSiteBlogPosts.find(p => String(p.id) === String(postId));
    if (post && activeBlogPostDetailId === String(postId)) renderBlogPostDetailView(post);
    toast("Comentário excluído.");
  } catch (e) {
    toast("Erro de conexão ao excluir comentário.");
  }
}

function renderAdminBlogPostsTable() {
  const tbody = document.getElementById("adminBlogPostsBody");
  if (!tbody) return;
  tbody.innerHTML = cachedSiteBlogPosts.length
    ? cachedSiteBlogPosts.map(p => `
      <tr>
        <td><strong style="color:var(--gold);">${p.pinned ? "📌 " : ""}${escapeHtml(p.title || "")}</strong></td>
        <td style="font-size:0.8rem;">${p.created_at ? escapeHtml(new Date(p.created_at).toLocaleString("pt-BR")) : ""}</td>
        <td>
          <div class="mod-btn-row">
            ${(isAdminUser() || isComunicacaoUser()) ? `<button type="button" class="btn-gold btn-xs" onclick="togglePinBlogPost('${escapeJsSingle(p.id)}', ${p.pinned ? "false" : "true"})">${p.pinned ? "📌 Desafixar" : "📌 Fixar"}</button>` : ""}
            <button type="button" class="btn-primary btn-xs" onclick="editBlogPostInEditor('${escapeJsSingle(p.id)}')">✏️ Editar</button>
            <button type="button" class="btn-danger btn-xs" onclick="deleteBlogPostFromDb('${escapeJsSingle(p.id)}')">🗑️ Excluir</button>
          </div>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="3" style="text-align:center; color:var(--text-muted);">Nenhuma publicação criada ainda.</td></tr>`;
}

function subscribeSitePostsRealtime() {
  try {
    const client = getSupabaseClient();
    if (sitePostsRealtimeChannel || !client || navigator.onLine === false) return;
    sitePostsRealtimeChannel = client
      .channel("site_posts_live")
      .on("postgres_changes", { event: "*", schema: "public", table: "site_posts" }, () => {
        loadSiteBlogPosts(true).catch(() => {});
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "site_post_likes" }, payload => {
        const pid = payload?.new?.post_id || payload?.old?.post_id;
        if (pid) loadSitePostsEngagementSummary([pid]).catch(() => {});
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "site_post_comments" }, payload => {
        const pid = payload?.new?.post_id || payload?.old?.post_id;
        if (!pid) return;
        loadSitePostsEngagementSummary([pid]).catch(() => {});
        if (activeBlogPostDetailId && String(activeBlogPostDetailId) === String(pid)) {
          loadBlogPostComments(pid).then(() => {
            const post = cachedSiteBlogPosts.find(p => String(p.id) === String(pid));
            if (post && activeBlogPostDetailId === String(pid)) renderBlogPostDetailView(post);
          }).catch(() => {});
        }
      })
      .subscribe();
  } catch (e) {}
}

async function assertRoomActionAllowed(allowHintOnly = false) {
  if (!activeRoomPin || !activeRoomState) { toast("Selecione uma sala primeiro."); return false; }
  if (isRoomProtectedSchoolForCurrentUser(activeRoomMeta, activeRoomState)) {
    toast("🔒 Sala escolar de professor: protegida e somente leitura para moderadores.");
    return false;
  }
  if (isAnyModeratorUser()) {
    if (allowHintOnly) {
      if (!hasModPrivilege("can_send_hints", 1)) {
        toast("Sem permissão para enviar dicas nesta conta.");
        return false;
      }
      return true;
    }
    if (!hasModPrivilege("can_moderate_online_rooms", 2)) {
      toast("Moderador Júnior possui acesso somente leitura (apenas envio de dicas permitido).");
      return false;
    }
  }
  if (!isAdminUser() && !canLockOrTesterAccessRoom() && isMasterBlockedRoom(activeRoomMeta, activeRoomState)) { toast("Sala bloqueada."); return false; }
  if (!isAdminUser() && !isAnyModeratorUser() && activeRoomState.createdByRole === "admin" && !canTeacherManageRoom(activeRoomMeta)) { toast("Sem permissão."); return false; }
  activeRoomState.teacherLastActiveMs = Date.now();
  return true;
}

async function consoleStepNextStage() {
  if (!(await assertRoomActionAllowed())) return;
  if (!activeRoomState.started && !activeRoomState.ended) {
    return toast("Clique em 🚀 INICIAR PARTIDA antes de avançar de fase.");
  }
  await advanceTournamentStageOrFinishPodium();
}

async function consoleStepPreviousStage() {
  if (!(await assertRoomActionAllowed())) return;
  const history = Array.isArray(activeRoomState.stageHistory) ? [...activeRoomState.stageHistory] : [];
  if (!history.length) {
    return toast("Você já está na primeira fase desta partida.");
  }
  const prevSnap = history.pop();
  const patch = {
    started: true,
    ended: false,
    closed: false,
    stage: Number(prevSnap.stage || 1),
    storyIdx: Number(prevSnap.storyIdx || 0),
    grid: prevSnap.grid || activeRoomState.grid,
    wordPlacements: prevSnap.wordPlacements || activeRoomState.wordPlacements,
    claimedWords: prevSnap.claimedWords || {},
    players: prevSnap.players || activeRoomState.players,
    stageHistory: history,
    mathCycleStartMs: Date.now()
  };
  if (!(await persistRoomStatePatch(patch))) return;
  lastTriggeredRoomMathCycle = 0;
  autoStageAdvanceInFlight = false;
  await publishRoomEvent({
    room_pin: activeRoomPin,
    stage: patch.stage,
    event_type: "ADMIN_REVERT_STAGE",
    player_key: "admin_system",
    bonus_points: patch.storyIdx
  });
  if (canAccessControlPanel()) recordAdminAuditAction(`Retornou para a Fase ${patch.stage} na sala ${activeRoomPin}`, "", activeRoomPin, "REVERT_STAGE");
  closePodiumClassificationModal();
  renderTeacherConsole();
  renderAdminRoomInspector();
  toast(`⬅️ Retornou para a Fase ${patch.stage}! Pontos e alunos restaurados.`);
}

async function consoleSpinBoardNow() {
  if (!(await assertRoomActionAllowed())) return;
  if (!activeRoomState.started || activeRoomState.ended) {
    return toast("Inicie a partida primeiro para girar o tabuleiro.");
  }
  const stageNum = Number(activeRoomState.stage || 1);
  const models = ensureStageBoardModelsPool(stageNum);
  if (!models.length) return toast("Não foi possível gerar novo modelo do tabuleiro.");
  const curCycle = getSharedRoomBoardShuffleCycleInfo(Date.now()).cycleIndex;
  const nextOffset = Number(activeRoomState.boardShuffleCycleOffset || 0) + Math.max(1, curCycle) + 1;
  const modelIdx = Math.abs(nextOffset) % models.length;
  const nextBoard = models[modelIdx];
  const nowMs = Date.now();

  const patch = {
    grid: nextBoard.grid,
    wordPlacements: nextBoard.wordPlacements,
    boardShuffleStartMs: nowMs,
    boardShuffleCycleOffset: nextOffset,
    currentModelCycle: 0
  };
  if (!(await persistRoomStatePatch(patch))) return;
  activeBoardShuffleCycle = 0;
  lastTriggeredBoardShuffleCycle = 0;
  await publishRoomEvent({
    room_pin: activeRoomPin,
    stage: stageNum,
    event_type: "ADMIN_SPIN_BOARD",
    player_key: "admin_system",
    player_name: getActionActorLabel(),
    bonus_points: nextOffset
  });
  if (canAccessControlPanel()) recordAdminAuditAction(`Girou tabuleiro manualmente na sala ${activeRoomPin}`, `Modelo ${modelIdx + 1}`, activeRoomPin, "SPIN_BOARD");
  toast(`🌀 Tabuleiro girado (Modelo ${modelIdx + 1}/${models.length})! Cronômetro zerado e reiniciado.`);
}

async function consoleSendWordHint() {
  if (!(await assertRoomActionAllowed(true))) return;
  const story = STORIES[(activeRoomState?.storyIdx || 0) % STORIES.length], claimed = activeRoomState?.claimedWords || {};
  const pool = (story?.words || []).filter(w => !claimed[w.word]);
  if (!pool.length) return toast("Todas as 16 palavras desta fase já foram encontradas.");
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const rpcRes = await callSupabaseRpc("send_room_hint_event", {
    p_pin: activeRoomPin,
    p_event_type: "ADMIN_SEND_HINT_WORD",
    p_word: chosen.word,
    p_target_player_key: chosen.display,
    p_player_name: getActionActorLabel()
  });
  if (!rpcRes || !rpcRes.ok) {
    if (rpcRes?.reason === "school_room_protected" || rpcRes?.reason === "forbidden") {
      return toast(rpcRes.message || "Sem permissão para enviar dica nesta sala.");
    }
    await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_SEND_HINT_WORD", player_key: "admin_system", player_name: getActionActorLabel(), word: chosen.word, target_player_key: chosen.display });
  }
  if (canAccessControlPanel()) recordAdminAuditAction(`Enviou dica na sala ${activeRoomPin}`, chosen.word, activeRoomPin, "SEND_HINT");
  toast(`💡 Dica enviada (${chosen.display}).`);
}

async function persistRoomStatePatch(patchObj) {
  if (!activeRoomPin || !activeRoomState) { toast("Selecione uma sala primeiro."); return false; }
  if (isRoomProtectedSchoolForCurrentUser(activeRoomMeta, activeRoomState)) {
    toast("🔒 Sala escolar de professor protegida.");
    return false;
  }
  if (isAnyModeratorUser() && !hasModPrivilege("can_moderate_online_rooms", 2)) {
    toast("Sem permissão para alterar o estado da sala.");
    return false;
  }
  if (!isAdminUser() && !canLockOrTesterAccessRoom() && isMasterBlockedRoom(activeRoomMeta, activeRoomState)) { toast("Sala bloqueada."); return false; }
  if (!isAdminUser() && !isAnyModeratorUser() && activeRoomState.createdByRole === "admin" && !canTeacherManageRoom(activeRoomMeta)) { toast("Sem permissão."); return false; }

  const snap = await fetchLatestRoomSnapshot(activeRoomPin).catch(() => null);
  const baseState = snap?.state || activeRoomState;
  const mergedState = { ...baseState, ...patchObj, teacherLastActiveMs: Date.now() };
  activeRoomState = mergedState;

  const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(activeRoomPin)}`, {
    method: "PATCH",
    headers: { ...getHeaders(true), "Prefer": "return=minimal" },
    body: JSON.stringify({
      closed: !!mergedState.closed,
      admin_locked: !!mergedState.adminLocked,
      admin_deleted: !!mergedState.adminDeleted,
      state: mergedState,
      updated_at: new Date().toISOString()
    })
  }).catch(() => null);
  return !!(res && res.ok);
}

async function teacherSetRoomOpenState(allowEntries) {
  if (!activeRoomPin) return toast("Selecione uma sala primeiro.");
  const action = allowEntries ? "open" : "close_entries";
  const rpcRes = await callSupabaseRpc("set_room_access_state", {
    p_pin: activeRoomPin,
    p_action: action,
    p_extra: allowEntries ? { clearRemoved: false } : {}
  });

  if (rpcRes && rpcRes.ok && rpcRes.state) {
    activeRoomState = rpcRes.state;
    if (activeRoomMeta) {
      activeRoomMeta.closed = false;
      if (allowEntries && canLockOrTesterAccessRoom()) activeRoomMeta.admin_locked = false;
      activeRoomMeta.state = rpcRes.state;
    }
    if (allowEntries) {
      seenEventIds.clear();
      lastProcessedEventId = 0;
    }
  } else {
    const patch = allowEntries
      ? {
          entriesLocked: false,
          closed: false,
          ended: false,
          reopenedAtMs: Date.now(),
          ...(canLockOrTesterAccessRoom() ? { adminLocked: false } : {})
        }
      : { entriesLocked: true, closed: false, ended: false };
    if (!(await persistRoomStatePatch(patch))) {
      return toast("❌ Não foi possível atualizar o estado da sala no servidor.");
    }
    if (allowEntries) {
      await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos?room_pin=ilike.${encodeURIComponent(activeRoomPin)}&event_type=eq.ADMIN_END_MATCH`, {
        method: "DELETE",
        headers: getHeaders(false)
      }).catch(() => {});
      seenEventIds.clear();
      lastProcessedEventId = 0;
    }
  }

  if (canAccessControlPanel()) recordAdminAuditAction(`${allowEntries ? "Abriu" : "Fechou"} entradas da sala ${activeRoomPin}`, "", activeRoomPin, "TOGGLE_ROOM_ENTRIES");
  renderTeacherConsole(); renderAdminRoomInspector();
  await loadTeacherOwnRooms();
  toast(allowEntries ? "🔓 Sala aberta." : "🔒 Entradas fechadas.");
}

async function consoleStartMatch() {
  if (!activeRoomPin && activeRoomState?.pin) activeRoomPin = String(activeRoomState.pin).toUpperCase();
  if (!activeRoomState && activeRoomPin) {
    const snap = await fetchLatestRoomSnapshot(activeRoomPin).catch(() => null);
    if (snap?.state) { activeRoomMeta = snap; activeRoomState = snap.state; }
  }
  await callSupabaseRpc("set_room_access_state", { p_pin: activeRoomPin, p_action: "open" });
  if (!(await persistRoomStatePatch({ started: true, ended: false, closed: false, entriesLocked: false, reopenedAtMs: Date.now(), mathCycleStartMs: Date.now() }))) return;
  lastTriggeredRoomMathCycle = 0;
  await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_START_MATCH", player_key: "admin_system" });
  if (canAccessControlPanel()) recordAdminAuditAction(`Iniciou partida na sala ${activeRoomPin}`, "", activeRoomPin, "START_MATCH");
  renderTeacherConsole(); renderAdminRoomInspector(); toast("🚀 Partida iniciada.");
}

async function consoleClassifyAndShowPodium() {
  if (!(await assertRoomActionAllowed())) return;
  const sortedEntries = getRankSortedPlayersForStage();
  await persistRoomStatePatch({ started: false, ended: true });
  await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_SHOW_PODIUM", player_key: "admin_system" });
  openPodiumClassificationModal(sortedEntries, "🏆 3 Ganhadores da Partida");
  if (canAccessControlPanel()) recordAdminAuditAction(`Encerrou e classificou partida na sala ${activeRoomPin}`, "", activeRoomPin, "CLASSIFY_MATCH");
  renderTeacherConsole(); renderAdminRoomInspector(); toast("🏆 Partida encerrada e pódio exibido.");
}

async function consoleFinishAndClassifyMatch() {
  if (!(await assertRoomActionAllowed())) return;
  const rpcRes = await callSupabaseRpc("set_room_access_state", { p_pin: activeRoomPin, p_action: "end_match" });
  if (rpcRes && rpcRes.ok && rpcRes.state) {
    activeRoomState = rpcRes.state;
    if (activeRoomMeta) {
      activeRoomMeta.closed = true;
      activeRoomMeta.state = rpcRes.state;
    }
    seenEventIds.clear();
    if (rpcRes.event_id) {
      seenEventIds.add(`id_${rpcRes.event_id}`);
      lastProcessedEventId = rpcRes.event_id;
    } else {
      lastProcessedEventId = 0;
    }
  } else {
    const endedAtMs = Date.now();
    await persistRoomStatePatch({
      started: false,
      ended: true,
      closed: true,
      entriesLocked: true,
      matchEndedAtMs: endedAtMs,
      players: {},
      claimedWords: {},
      removedPlayers: {}
    });
    await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos?room_pin=ilike.${encodeURIComponent(activeRoomPin)}`, {
      method: "DELETE",
      headers: getHeaders(false)
    }).catch(() => {});
    seenEventIds.clear();
    lastProcessedEventId = 0;
    await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_END_MATCH", player_key: "admin_system" });
  }
  if (canAccessControlPanel()) recordAdminAuditAction(`Encerrou partida e fechou sala ${activeRoomPin}`, "", activeRoomPin, "END_MATCH");
  renderTeacherConsole(); renderAdminRoomInspector(); await loadTeacherOwnRooms();
  toast("🏁 Partida encerrada e sala fechada.");
}

async function consoleNewMatch() {
  if (!(await assertRoomActionAllowed())) return;
  const nextStoryIdx = ((activeRoomState.storyIdx || 0) + 1) % STORIES.length;
  const story = STORIES[nextStoryIdx];
  const built = buildWordSearchMatrix(`${activeRoomPin}_m_${nextStoryIdx}_${Date.now()}`, story.words);
  const resetPlayers = {};
  Object.entries(activeRoomState.players || {}).forEach(([k, p]) => {
    if (p && !p.removedFromRoom) {
      resetPlayers[k] = {
        ...p,
        score: 0,
        stageScore: 0,
        words: [],
        mathSolved: 0,
        eliminated: false,
        eliminatedPermanent: false,
        penaltyUntilMs: 0
      };
    }
  });
  await callSupabaseRpc("set_room_access_state", { p_pin: activeRoomPin, p_action: "open", p_extra: { clearRemoved: true } });
  await persistRoomStatePatch({
    started: false,
    ended: false,
    closed: false,
    entriesLocked: false,
    reopenedAtMs: Date.now(),
    stage: 1,
    storyIdx: nextStoryIdx,
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: {},
    removedPlayers: {},
    players: resetPlayers,
    mathCycleStartMs: Date.now()
  });
  lastTriggeredRoomMathCycle = 0;
  autoStageAdvanceInFlight = false;
  await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_NEW_MATCH", player_key: "admin_system", bonus_points: nextStoryIdx });
  if (canAccessControlPanel()) recordAdminAuditAction(`Iniciou nova partida do zero na sala ${activeRoomPin}`, "", activeRoomPin, "NEW_MATCH");
  renderTeacherConsole(); renderAdminRoomInspector(); toast("🔄 Nova partida iniciada do zero.");
}

async function adminToggleLockRoom(pin) {
  if (!canLockOrTesterAccessRoom()) return toast("Acesso restrito a administradores, moderadores e testers.");
  const cleanPin = String(pin || activeRoomPin || "").trim().toUpperCase();
  if (!cleanPin) return toast("Selecione uma sala primeiro.");
  if (activeRoomPin !== cleanPin) await inspectRoomInConsole(cleanPin, false);
  const snap = await fetchLatestRoomSnapshot(cleanPin).catch(() => null);
  const curRow = snap || activeRoomMeta;
  const curState = curRow?.state || activeRoomState;
  if (!curState) return;

  const isCurrentlyBlockedOrClosed = !!(
    curRow?.admin_locked ||
    curRow?.closed ||
    curState.adminLocked ||
    curState.closed ||
    curState.entriesLocked ||
    curState.ended ||
    isRoomTimedOutByTeacherInactivity(curRow)
  );

  const action = isCurrentlyBlockedOrClosed ? "unlock" : "lock";
  const rpcRes = await callSupabaseRpc("set_room_access_state", {
    p_pin: cleanPin,
    p_action: action,
    p_extra: action === "unlock" ? { clearRemoved: true } : {}
  });

  if (rpcRes && rpcRes.ok && rpcRes.state) {
    activeRoomState = rpcRes.state;
    if (activeRoomMeta) {
      activeRoomMeta.admin_locked = action === "lock";
      if (action === "unlock") activeRoomMeta.closed = false;
      activeRoomMeta.state = rpcRes.state;
    }
    if (action === "unlock") {
      seenEventIds.clear();
      lastProcessedEventId = 0;
    }
  } else {
    const nextLock = !isCurrentlyBlockedOrClosed;
    const nextState = nextLock
      ? { ...curState, adminLocked: true, teacherLastActiveMs: Date.now() }
      : { ...curState, adminLocked: false, closed: false, ended: false, entriesLocked: false, removedPlayers: {}, reopenedAtMs: Date.now(), teacherLastActiveMs: Date.now() };
    activeRoomState = nextState;
    await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
      method: "PATCH",
      headers: { ...getHeaders(true), "Prefer": "return=minimal" },
      body: JSON.stringify({
        admin_locked: nextLock,
        closed: nextLock ? !!curRow?.closed : false,
        state: nextState,
        updated_at: new Date().toISOString()
      })
    });
    if (!nextLock) {
      await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos?room_pin=ilike.${encodeURIComponent(cleanPin)}&event_type=eq.ADMIN_END_MATCH`, {
        method: "DELETE",
        headers: getHeaders(false)
      }).catch(() => {});
      seenEventIds.clear();
      lastProcessedEventId = 0;
    }
  }

  recordAdminAuditAction(`${isCurrentlyBlockedOrClosed ? "Liberou" : "Bloqueou"} sala ${cleanPin}`, "", cleanPin, "TOGGLE_LOCK");
  await refreshControlPanel();
  renderAdminRoomInspector();
  toast(isCurrentlyBlockedOrClosed ? `🔓 Sala ${cleanPin} liberada e aberta.` : `🔐 Sala ${cleanPin} bloqueada para testes.`);
}

async function adminSoftDeleteRoomMaster(pin) {
  if (!isAdminUser() && !hasModPrivilege("can_create_lock_trash_rooms", 3)) return toast("Acesso negado.");
  const cleanPin = String(pin || "").trim().toUpperCase();
  const cachedRoom = (cachedRoomsForAdmin || []).find(r => r.pin === cleanPin) || activeRoomMeta;
  if (isRoomProtectedSchoolForCurrentUser(cachedRoom, cachedRoom?.rawState || cachedRoom?.state)) {
    return toast("🔒 Salas escolares de professores são protegidas contra envio à lixeira por moderadores.");
  }
  if (!window.confirm(`Mover sala ${cleanPin} para a lixeira (30 dias para restaurar)?`)) return;
  const rpcRes = await callSupabaseRpc("admin_set_room_trash_state", { p_pin: cleanPin, p_trashed: true });
  if (!rpcRes || !rpcRes.ok) {
    if (rpcRes?.reason === "school_room_protected" || rpcRes?.reason === "forbidden") {
      return toast(rpcRes.message || "Sem permissão para enviar esta sala à lixeira.");
    }
    await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
      method: "PATCH",
      headers: { ...getHeaders(true), "Prefer": "return=minimal" },
      body: JSON.stringify({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    });
  }
  recordAdminAuditAction(`Moveu sala ${cleanPin} para a lixeira`, "", cleanPin, "SOFT_DELETE_ROOM");
  await refreshControlPanel(); toast(`Sala ${cleanPin} movida para a lixeira.`);
}

async function adminPermanentDeleteRoom(pin) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode excluir salas definitivamente.");
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!window.confirm(`Excluir definitivamente a sala ${cleanPin}? O professor perderá o acesso e não poderá restaurar.`)) return;
  const typedPin = window.prompt(`Confirmação final de segurança: digite o PIN ${cleanPin} para excluir definitivamente a sala.`);
  if (String(typedPin || "").trim().toUpperCase() !== cleanPin) {
    return toast(`Exclusão cancelada: o PIN digitado não corresponde a ${cleanPin}.`);
  }
  const rpcRes = await callSupabaseRpc("admin_hard_delete_room", { p_pin: cleanPin });
  if (!rpcRes || !rpcRes.ok) {
    const row = await fetchLatestRoomSnapshot(cleanPin).catch(() => null);
    const nextState = { ...(row?.state || activeRoomState || {}), adminDeleted: true, adminLocked: true, closed: true, ended: true };
    await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
      method: "PATCH",
      headers: { ...getHeaders(true), "Prefer": "return=minimal" },
      body: JSON.stringify({
        admin_deleted: true,
        admin_locked: true,
        closed: true,
        deleted_at: row?.deleted_at || new Date().toISOString(),
        state: nextState,
        updated_at: new Date().toISOString()
      })
    });
  }
  recordAdminAuditAction(`Excluiu definitivamente a sala ${cleanPin}`, "", cleanPin, "PERMANENT_DELETE_ROOM");
  await refreshControlPanel(); renderAdminRoomInspector(); toast(`Sala ${cleanPin} marcada como excluída definitivamente na lixeira.`);
}

const awardPointsInFlight = new Set();

async function adminAwardPointsToPlayer(playerKey, bonusPts = 50) {
  if (!isAdminUser() && !isTeacherOnlyUser()) return toast("Apenas o Administrador ou o Professor titular podem conceder pontos extras.");
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState?.players?.[playerKey];
  if (!pl || !activeRoomPin) return;

  const lockKey = `${activeRoomPin}:${playerKey}`;
  if (awardPointsInFlight.has(lockKey)) return;
  awardPointsInFlight.add(lockKey);

  try {
    const rpcRes = await callSupabaseRpc("admin_moderate_room_player", {
      p_pin: activeRoomPin,
      p_player_key: playerKey,
      p_action: "bonus",
      p_bonus_points: bonusPts
    });
    if (rpcRes?.ok && rpcRes.state) {
      activeRoomState = rpcRes.state;
    } else {
      await publishRoomEvent({
        room_pin: activeRoomPin,
        event_type: "ADMIN_BONUS_POINTS",
        player_key: "admin_system",
        target_player_key: playerKey,
        player_name: pl.name,
        bonus_points: bonusPts,
        points: bonusPts
      });
    }
    renderTeacherConsole();
    renderAdminRoomInspector();
    toast(`+${bonusPts} pts para ${pl.name}.`);
  } finally {
    awardPointsInFlight.delete(lockKey);
  }
}

async function adminRevivePlayer(playerKey) {
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState.players?.[playerKey];
  const pName = pl?.name || "Jogador";
  const rpcRes = await callSupabaseRpc("admin_moderate_room_player", {
    p_pin: activeRoomPin,
    p_player_key: playerKey,
    p_action: "revive",
    p_bonus_points: 0
  });
  if (rpcRes?.ok && rpcRes.state) {
    activeRoomState = rpcRes.state;
  } else {
    if (pl) {
      pl.eliminated = false;
      pl.eliminatedPermanent = false;
      pl.removedFromRoom = false;
      pl.penaltyUntilMs = 0;
    }
    if (activeRoomState.removedPlayers?.[playerKey]) delete activeRoomState.removedPlayers[playerKey];
    await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_REVIVE_PLAYER", player_key: "admin_system", target_player_key: playerKey, player_name: pName });
  }
  if (canAccessControlPanel()) recordAdminAuditAction(`Recolocou ${pName} na sala ${activeRoomPin}`, "", activeRoomPin, "REVIVE_PLAYER");
  renderTeacherConsole(); renderAdminRoomInspector();
  toast(`${pName} recolocado na partida.`);
}

async function adminEliminatePlayer(playerKey, penaltyMinutes = 2) {
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState.players?.[playerKey]; if (!pl) return;
  const rpcRes = await callSupabaseRpc("admin_moderate_room_player", {
    p_pin: activeRoomPin,
    p_player_key: playerKey,
    p_action: "eliminate",
    p_bonus_points: 0
  });
  if (rpcRes?.ok && rpcRes.state) {
    activeRoomState = rpcRes.state;
  } else {
    pl.eliminated = false;
    pl.eliminatedPermanent = true;
    pl.penaltyUntilMs = 0;
    await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_ELIMINATE_PLAYER", player_key: "admin_system", target_player_key: playerKey, player_name: pl.name, bonus_points: 0 });
  }
  if (canAccessControlPanel()) recordAdminAuditAction(`Eliminou ${pl.name} da sala ${activeRoomPin}`, "", activeRoomPin, "ELIMINATE_PLAYER");
  renderTeacherConsole(); renderAdminRoomInspector();
  toast(`${pl.name} eliminado da partida (modo de visualização ativo).`);
}

async function adminRemovePlayerFromRoom(playerKey) {
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState.players?.[playerKey];
  if (!pl || !window.confirm(`Remover ${pl.name}?`)) return;
  const pName = pl.name;

  const rpcRes = await callSupabaseRpc("remove_room_player", {
    p_pin: activeRoomPin,
    p_player_key: playerKey,
    p_ban_reentry: true
  });

  if (rpcRes && rpcRes.ok) {
    if (rpcRes.state) activeRoomState = { ...activeRoomState, ...rpcRes.state };
    if (rpcRes.event_id) {
      seenEventIds.add(`id_${rpcRes.event_id}`);
      if (rpcRes.event_id > lastProcessedEventId) lastProcessedEventId = rpcRes.event_id;
    }
    scheduleArenaUiUpdate();
  } else {
    if (!activeRoomState.removedPlayers) activeRoomState.removedPlayers = {};
    activeRoomState.removedPlayers[playerKey] = Date.now();
    delete activeRoomState.players[playerKey];
    await persistRoomStatePatch({ players: activeRoomState.players, removedPlayers: activeRoomState.removedPlayers });
    await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_REMOVE_PLAYER", player_key: "admin_system", target_player_key: playerKey, player_name: pName });
  }

  if (canAccessControlPanel()) recordAdminAuditAction(`Removeu ${pName} da sala ${activeRoomPin}`, "", activeRoomPin, "REMOVE_PLAYER");
  toast(`${pName} removido.`);
}

async function adminSendHintToPlayer(playerKey) {
  if (!(await assertRoomActionAllowed(true))) return;
  const pl = activeRoomState.players?.[playerKey]; if (!pl) return;
  const customHint = window.prompt(`Enviar dica para ${pl.name}:`, "Observe a função da palavra na frase e resolva por partes.");
  if (customHint === null) return;
  const cleanHint = String(customHint).trim().slice(0, 240);
  if (!cleanHint) return;
  const rpcRes = await callSupabaseRpc("send_room_hint_event", {
    p_pin: activeRoomPin,
    p_event_type: "ADMIN_SEND_HINT",
    p_word: cleanHint,
    p_target_player_key: playerKey,
    p_player_name: pl.name
  });
  if (!rpcRes || !rpcRes.ok) {
    if (rpcRes?.reason === "school_room_protected" || rpcRes?.reason === "forbidden") {
      return toast(rpcRes.message || "Sem permissão para enviar dica nesta sala.");
    }
    await publishRoomEvent({ room_pin: activeRoomPin, event_type: "ADMIN_SEND_HINT", player_key: "admin_system", target_player_key: playerKey, player_name: pl.name, word: cleanHint });
  }
  toast(`💡 Dica enviada para ${pl.name}.`);
}

function exportRoomCsv() {
  if (!activeRoomState) return toast("Selecione uma sala.");
  const entries = Object.values(activeRoomState.players || {}).sort((a, b) => (b.score || 0) - (a.score || 0));
  const lines = ["Posicao,Investigador,Turma,Pontos,PontosFase,Palavras,Matematica"];
  entries.forEach((p, idx) => lines.push([idx + 1, `"${String(p.name || "").replace(/"/g, '""')}"`, `"${String(p.cls || "Geral").replace(/"/g, '""')}"`, p.score || 0, p.stageScore ?? p.score ?? 0, (p.words || []).length, p.mathSolved || 0].join(",")));
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" }), url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = `torneio_${activeRoomState.pin || "sala"}.csv`; a.click(); URL.revokeObjectURL(url);
}

function buildPodiumCardsHtml(entries) {
  const medals = ["🥇", "🥈", "🥉"];
  return [0, 1, 2].map(idx => {
    const p = entries[idx];
    const avHtml = p && typeof renderUserAvatarHtml === "function" ? renderUserAvatarHtml(p.avatarUrl || "", p.name, "sz-sm") : "";
    const shopBadge = p && typeof renderShopAvatarBadgeHtml === "function" ? renderShopAvatarBadgeHtml(p.shopAvatarIcon || "") : "";
    return `<div class="podium-card-item rank-${idx + 1}"><div class="podium-medal-icon">${medals[idx]}</div><div class="podium-name-txt">${p ? `<span class="csi-identity-inline" style="justify-content:center;">${avHtml}<span>${escapeHtml(p.name)}</span>${renderVerifiedBadgeHtml(p)}${shopBadge}</span>` : "---"}</div><div class="podium-pts-txt">${p ? `${Number(p.score || 0)} pts` : "0 pts"}</div></div>`;
  }).join("");
}

function buildModerationRowsHtml(entries) {
  const isProtectedSchoolForMod = isRoomProtectedSchoolForCurrentUser(activeRoomMeta, activeRoomState);
  const canModeratePlayers = isAdminUser()
    || (isTeacherOnlyUser() && canTeacherManageRoom(activeRoomMeta))
    || (!isProtectedSchoolForMod && hasModPrivilege("can_moderate_online_rooms", 2));
  const canBonusPts = isAdminUser() || (isTeacherOnlyUser() && canTeacherManageRoom(activeRoomMeta));
  const canSendHintBtn = isAdminUser()
    || (isTeacherOnlyUser() && canTeacherManageRoom(activeRoomMeta))
    || (!isProtectedSchoolForMod && hasModPrivilege("can_send_hints", 1));

  return entries.slice(0, 80).map((p, idx) => {
    const safeKey = escapeJsSingle(p.key);
    const avHtml = typeof renderUserAvatarHtml === "function" ? renderUserAvatarHtml(p.avatarUrl || "", p.name, "sz-sm") : "";
    const shopBadge = typeof renderShopAvatarBadgeHtml === "function" ? renderShopAvatarBadgeHtml(p.shopAvatarIcon || "") : "";
    return `
      <tr>
        <td><strong>#${idx + 1}</strong></td>
        <td>
          <div class="csi-identity-inline">
            ${avHtml}
            <strong>${escapeHtml(p.name)}</strong>${renderVerifiedBadgeHtml(p)}${shopBadge}
          </div>
          <div style="font-size:0.74rem; color:var(--text-muted);">(${escapeHtml(p.cls || "Geral")})</div>
        </td>
        <td>${p.eliminatedPermanent ? '<span class="status-pill-elim">Eliminado</span>' : (p.eliminated ? '<span class="status-pill-elim">Orientação</span>' : '<span class="status-pill-active">Ativo</span>')}</td>
        <td>${Number(p.stageScore ?? p.score ?? 0)}</td>
        <td style="color:var(--gold); font-weight:900;">${Number(p.score || 0)}</td>
        <td>${(p.words || []).length}</td>
        <td>${Number(p.mathSolved || 0)}</td>
        <td>
          ${isProtectedSchoolForMod ? `<span class="mod-readonly-school-pill">🔒 Somente Leitura</span>` : `
          <div class="mod-btn-group">
            <div class="mod-btn-row">
              ${canBonusPts ? `<button type="button" class="btn-gold btn-xs" onclick="adminAwardPointsToPlayer('${safeKey}', 50)">⭐ +50 pts</button>` : ""}
              ${canModeratePlayers ? `<button type="button" class="btn-success btn-xs" onclick="adminRevivePlayer('${safeKey}')">♻️ Recolocar</button>` : ""}
              ${canSendHintBtn ? `<button type="button" class="btn-primary btn-xs" onclick="adminSendHintToPlayer('${safeKey}')">💡 Dica</button>` : ""}
            </div>
            ${canModeratePlayers ? `
            <div class="mod-btn-row">
              <button type="button" class="btn-danger btn-xs" onclick="adminEliminatePlayer('${safeKey}', 2)">⛔ Eliminar</button>
              <button type="button" class="btn-ghost btn-xs" onclick="adminRemovePlayerFromRoom('${safeKey}')">🚫 Remover</button>
            </div>` : ""}
          </div>`}
        </td>
      </tr>
    `;
  }).join("");
}

function renderTeacherConsole() {
  if (!activeRoomState) return;
  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length], claimed = activeRoomState.claimedWords || {};
  document.getElementById("consolePinDisplay").textContent = activeRoomState.pin;
  renderRoomQrCodeInto("consoleRoomQrBox", activeRoomState.pin);
  document.getElementById("consoleRoomName").textContent = activeRoomState.roomLabel || `Sala ${activeRoomState.pin}`;
  const stageInfo = getTournamentStageDisplayInfo(activeRoomState);
  document.getElementById("consoleRoomPhaseTitle").textContent = `${stageInfo.phaseLabel} • "${story.title}"`;
  const entries = getRankSortedPlayersForStage();
  document.getElementById("consolePlayersCount").textContent = `${entries.length} na sala`;
  document.getElementById("consolePodiumGrid").innerHTML = buildPodiumCardsHtml(entries);
  document.getElementById("consoleScoreTableBody").innerHTML = entries.length ? buildModerationRowsHtml(entries) : `<tr><td colspan="8" style="text-align:center;">Aguardando jogadores...</td></tr>`;
  document.getElementById("consoleEvidenceTitle").textContent = `📋 Palavras (${Object.keys(claimed).length}/${story.words.length})`;
  document.getElementById("consoleEvidenceChips").innerHTML = story.words.map(w => claimed[w.word] ? `<span class="evidence-chip-btn found-chip" style="background:${CLASS_COLORS[w.cls] || "#38bdf8"};">✅ ${escapeHtml(w.display)}</span>` : `<span class="evidence-chip-btn">🔍 ${escapeHtml(w.display)}</span>`).join("");
  document.getElementById("consoleGrammarLegend").innerHTML = GRAMMAR_CLASSES.map(cls => `<span class="legend-pill-tag" style="background:${CLASS_COLORS[cls]};">${escapeHtml(cls)}</span>`).join("");
}

async function inspectRoomInConsole(pin, updateUrl = true) {
  const rawPin = String(pin || "").trim();
  if (!rawPin) return;
  await ensurePublishedStoriesLoaded(false).catch(() => {});
  const is24hAlias = rawPin.toLowerCase() === "24h-online" || rawPin.toUpperCase() === "A24H01";
  const isOfflineAlias = rawPin.toLowerCase() === "offline" || rawPin.toUpperCase() === "OFFLINE";
  const isSoloAlias = rawPin.toLowerCase() === "solo-niveis" || rawPin.toLowerCase() === "offline-niveis" || rawPin.toUpperCase() === "SOLO01";
  const cleanPin = is24hAlias ? "A24H01" : (isOfflineAlias ? "OFFLINE" : (isSoloAlias ? "SOLO01" : rawPin.toUpperCase()));

  activeRoomPin = cleanPin;
  lastProcessedEventId = 0;
  seenEventIds.clear();
  const targetRoute = is24hAlias
    ? "/painel-de-controle/salas/24h-online"
    : (isOfflineAlias
      ? "/painel-de-controle/salas/offline"
      : (isSoloAlias
        ? "/painel-de-controle/salas/solo-niveis"
        : `/painel-de-controle/salas/${cleanPin.toLowerCase()}`));

  if (updateUrl && window.location.pathname !== targetRoute) {
    try { window.history.pushState({ route: targetRoute, sentinel: true }, "", targetRoute); } catch (e) {}
    try { localStorage.setItem(LAST_ROUTE_KEY, targetRoute); } catch (e) {}
    showRouteSection(targetRoute);
  }

  const row = await fetchLatestRoomSnapshot(cleanPin).catch(() => null);
  activeRoomMeta = row;
  if (row?.state?.grid) {
    activeRoomState = row.state;
  } else if (!activeRoomState || activeRoomState.pin !== cleanPin) {
    const built = buildWordSearchMatrix(`insp_${cleanPin}`, STORIES[0].words);
    activeRoomState = {
      pin: cleanPin,
      roomLabel: is24hAlias
        ? "Salas 24h Online"
        : (isOfflineAlias
          ? "Salas Offline (Bots)"
          : (isSoloAlias ? "Jornada Oficial Solo por Níveis" : `Sala ${cleanPin}`)),
      roomCategory: is24hAlias ? "online" : (isOfflineAlias ? "offline_bot" : (isSoloAlias ? "offline_solo" : "school")),
      isServerRoom: is24hAlias || isOfflineAlias || isSoloAlias,
      started: false,
      ended: false,
      closed: false,
      entriesLocked: false,
      autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
      mathCycleStartMs: Date.now(),
      stage: 1,
      storyIdx: 0,
      grid: built.grid,
      wordPlacements: built.placements,
      claimedWords: {},
      players: {},
      removedPlayers: {}
    };
  }

  setControlSubpageVisibility("room_detail");
  await fetchRecentEventsAndSubscribe(cleanPin, null, null, null);
  startTeacherHeartbeat(cleanPin);
  renderAdminRoomInspector();
}

function renderAdminRoomInspector() {
  const box = document.getElementById("adminRoomInspector");
  if (!box || box.classList.contains("hidden") || !activeRoomState) return;
  const isProtectedSchool = isRoomProtectedSchoolForCurrentUser(activeRoomMeta, activeRoomState);
  const canModerateThisRoom = isAdminUser() || (!isProtectedSchool && hasModPrivilege("can_moderate_online_rooms", 2));
  const canLockOrTrashThisRoom = isAdminUser() || (!isProtectedSchool && hasModPrivilege("can_create_lock_trash_rooms", 3));
  const canSendHintHere = isAdminUser() || (!isProtectedSchool && hasModPrivilege("can_send_hints", 1));

  const lockBtn = document.getElementById("btnAdminLockRoomBtn");
  const isLocked = !!(activeRoomMeta?.admin_locked || activeRoomMeta?.closed || activeRoomState?.adminLocked || activeRoomState?.closed || activeRoomState?.entriesLocked);
  if (lockBtn) {
    lockBtn.classList.toggle("hidden", !canLockOrTrashThisRoom);
    lockBtn.textContent = isLocked ? "🔓 LIBERAR SALA" : "🔐 BLOQUEAR/LIBERAR";
  }
  document.getElementById("btnAdminSoftDeleteRoom")?.classList.toggle("hidden", !canLockOrTrashThisRoom);
  document.getElementById("btnAdminPermanentDeleteRoom")?.classList.toggle("hidden", !isAdminUser());

  box.querySelectorAll(".room-banner button[onclick]").forEach(btn => {
    const oc = String(btn.getAttribute("onclick") || "");
    if (oc.includes("returnFromAdminRoomInspector") || oc.includes("testInspectedOfflineRoom") || oc.includes("exportRoomCsv")) return;
    if (oc.includes("consoleSendWordHint")) {
      btn.classList.toggle("hidden", !canSendHintHere);
      return;
    }
    if (oc.includes("adminToggleLockRoom") || oc.includes("adminSoftDeleteRoomMaster") || oc.includes("openQuickMessageForCurrentInspectedRoom")) {
      btn.classList.toggle("hidden", !canLockOrTrashThisRoom);
      return;
    }
    if (oc.includes("adminPermanentDeleteRoom")) {
      btn.classList.toggle("hidden", !isAdminUser());
      return;
    }
    btn.classList.toggle("hidden", !canModerateThisRoom);
  });

  const cat = activeRoomMeta?.room_category || activeRoomState?.roomCategory || (activeRoomPin === "SOLO01" ? "offline_solo" : (activeRoomPin === "OFFLINE" ? "offline_bot" : "school"));
  const isOfflineCat = cat === "offline_solo" || cat === "offline_bot";
  document.getElementById("btnInspPlayOfflineNow")?.classList.toggle("hidden", !isOfflineCat);

  const jumpSel = document.getElementById("inspJumpStageSelect");
  const jumpBar = jumpSel?.parentElement;
  if (jumpBar) jumpBar.classList.toggle("hidden", !canModerateThisRoom);
  if (jumpSel) {
    const curStage = Math.max(1, Number(activeRoomState.stage || 1));
    const ordered = getActiveOrderedStoryIndices(activeRoomState.rules);
    const totalChoices = Math.max(ordered.length, curStage, 10);
    const opts = [];
    for (let stNum = 1; stNum <= totalChoices; stNum++) {
      const sIdx = resolveStoryIndexForStage(stNum, activeRoomState.rules);
      const stTitle = STORIES[sIdx]?.title || `Texto ${stNum}`;
      opts.push(`<option value="${stNum}" ${stNum === curStage ? "selected" : ""}>Nível / Fase ${stNum} — ${escapeHtml(stTitle)}</option>`);
    }
    jumpSel.innerHTML = opts.join("");
  }

  const rules = getRoomGameplayRules(activeRoomState);
  const mathSec = Math.round(rules.mathIntervalMs / 1000);
  const shufSec = Math.round(rules.boardShuffleMs / 1000);
  const curStory = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length] || STORIES[0];

  document.getElementById("inspRoomPin").textContent = activeRoomState.pin || activeRoomPin;
  renderRoomQrCodeInto("inspRoomQrBox", activeRoomState.pin || activeRoomPin);
  document.getElementById("inspRoomTitle").innerHTML = `${escapeHtml(activeRoomState.roomLabel || `Sala ${activeRoomPin}`)}${isProtectedSchool ? ` <span class="mod-readonly-school-pill">🔒 Protegida (Aula de Professor — Somente Leitura)</span>` : ""}`;
  const entries = getRankSortedPlayersForStage();
  document.getElementById("inspRoomMeta").textContent = `Fase ${Number(activeRoomState.stage || 1)} ("${curStory?.title || ""}") • ⏱️ Mat: ${rules.enableMath ? `${mathSec}s` : "Off"} • 🌀 Giro: ${rules.enableBoardShuffle ? `${shufSec}s (Fase ${rules.boardShuffleMinStage}+)` : "Off"} • ${entries.length} participante(s)${activeRoomState.closed ? " • FECHADA" : ""}${(activeRoomMeta?.admin_locked || activeRoomState?.adminLocked) ? " • BLOQUEADA" : ""}`;
  document.getElementById("inspPodiumGrid").innerHTML = buildPodiumCardsHtml(entries);
  document.getElementById("inspPlayersBody").innerHTML = entries.length ? buildModerationRowsHtml(entries) : `<tr><td colspan="8" style="text-align:center;">${isOfflineCat ? "Sala Offline pronta! Use os botões acima para ajustar cronômetros, escolher a fase ou clicar em ▶️ TESTAR NÍVEL AGORA." : "Sem jogadores."}</td></tr>`;
}

async function applyInspectorStageJump() {
  if (!canAccessControlPanel() || !activeRoomPin || !activeRoomState) return;
  if (!(await assertRoomActionAllowed())) return;
  const targetStage = Math.max(1, Math.floor(Number(document.getElementById("inspJumpStageSelect")?.value || 1) || 1));
  const nextStoryIdx = resolveStoryIndexForStage(targetStage, activeRoomState.rules);
  const story = STORIES[nextStoryIdx] || STORIES[0];
  const built = buildWordSearchMatrix(`jump_${activeRoomPin}_st_${targetStage}_${Date.now()}`, story.words);

  const nextState = {
    ...activeRoomState,
    pin: activeRoomPin,
    stage: targetStage,
    storyIdx: nextStoryIdx,
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: {},
    mathCycleStartMs: Date.now(),
    boardShuffleStartMs: Date.now()
  };
  activeRoomState = nextState;

  const fullPayload = {
    pin: activeRoomPin,
    owner_id: activeRoomMeta?.owner_id || authSession?.user?.id || null,
    school_cie: activeRoomMeta?.school_cie || nextState.schoolCie || "",
    room_category: activeRoomMeta?.room_category || nextState.roomCategory || (activeRoomPin === "SOLO01" ? "offline_solo" : "school"),
    access_code: activeRoomPin,
    difficulty: activeRoomMeta?.difficulty || nextState.difficulty || "ef1_5",
    bot_count: Number(activeRoomMeta?.bot_count ?? nextState.botCount ?? 0),
    max_players: Number(activeRoomMeta?.max_players ?? nextState.maxStudents ?? 40),
    closed: !!(activeRoomMeta?.closed || nextState.closed),
    admin_locked: !!(activeRoomMeta?.admin_locked || nextState.adminLocked),
    admin_deleted: false,
    state: nextState,
    updated_at: new Date().toISOString()
  };

  let res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify(fullPayload)
  });
  if (res.status === 400) {
    res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({
        pin: activeRoomPin,
        owner_id: fullPayload.owner_id,
        school_cie: fullPayload.school_cie,
        closed: fullPayload.closed,
        admin_locked: fullPayload.admin_locked,
        admin_deleted: false,
        state: nextState,
        updated_at: new Date().toISOString()
      })
    });
  }
  if (!res.ok) return toast("Não foi possível atualizar a fase da sala no servidor.");
  if (!isOfflineBotMode) {
    await publishRoomEvent({
      room_pin: activeRoomPin,
      stage: targetStage,
      event_type: "ADMIN_ADVANCE_STAGE",
      player_key: "admin_system",
      player_name: getActionActorLabel()
    }).catch(() => {});
  }
  renderAdminRoomInspector();
  renderTeacherConsole();
  toast(`✅ Sala ${activeRoomPin} definida para Fase / Nível ${targetStage} ("${story.title}")!`);
}

async function testInspectedOfflineRoom() {
  const pin = activeRoomPin || "SOLO01";
  const stageNum = Math.max(1, Number(document.getElementById("inspJumpStageSelect")?.value || activeRoomState?.stage || 1));
  await startOfflineLevelPreview(pin, stageNum);
}

function returnFromAdminRoomInspector() {
  const cat = activeRoomMeta?.room_category || activeRoomState?.roomCategory || "";
  if (cat === "offline_solo" || cat === "offline_bot" || activeRoomPin === "SOLO01" || activeRoomPin === "OFFLINE") {
    return navigateAdminSubRoute("/painel-de-controle/salas/salas-offiline");
  }
  if (cat === "online" || activeRoomPin === "A24H01") {
    return navigateAdminSubRoute("/painel-de-controle/salas/salas-online");
  }
  return navigateAdminSubRoute("/painel-de-controle/salas-e-atribuicoes");
}

let activeQrScannerStream = null;
let activeQrScannerTimer = null;
let qrScannerHandlingHit = false;

function buildRoomQrPayloadUrl(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin || cleanPin === "------") return "";
  const origin = (window.location?.origin && window.location.origin.startsWith("http") && !window.location.origin.includes("localhost"))
    ? window.location.origin
    : "https://educacaosp.org";
  return `${origin}/salas/salas-escolares/${encodeURIComponent(cleanPin)}`;
}

function buildQrImgHtml(text, pxSize = 68) {
  if (!text) return "";
  if (typeof qrcode === "function") {
    try {
      const qr = qrcode(0, "M");
      qr.addData(text);
      qr.make();
      const dataUrl = qr.createDataURL(pxSize >= 200 ? 8 : 4, 2);
      return `<img src="${dataUrl}" alt="QR-Code da sala" width="${pxSize}" height="${pxSize}" style="width:${pxSize}px; height:${pxSize}px; display:block; image-rendering:pixelated;">`;
    } catch (e) {}
  }
  const fallbackSrc = `https://api.qrserver.com/v1/create-qr-code/?size=${pxSize}x${pxSize}&margin=4&data=${encodeURIComponent(text)}`;
  return `<img src="${fallbackSrc}" alt="QR-Code da sala" width="${pxSize}" height="${pxSize}" style="width:${pxSize}px; height:${pxSize}px; display:block;">`;
}

function renderRoomQrCodeInto(containerId, pin) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const cleanPin = String(pin || "").trim().toUpperCase();
  const url = buildRoomQrPayloadUrl(cleanPin);
  if (!url) {
    el.innerHTML = "";
    return;
  }
  const imgHtml = buildQrImgHtml(url, 72);
  if (!imgHtml) {
    el.innerHTML = "";
    return;
  }
  el.innerHTML = `
    <div onclick="openQrEnlargeModal('${escapeJsSingle(cleanPin)}')" style="display:inline-flex; flex-direction:column; align-items:center; gap:4px; padding:6px; background:#ffffff; border-radius:10px; border:2px solid rgba(56,189,248,0.75); box-shadow:0 4px 14px rgba(0,0,0,0.35); cursor:pointer;">
      ${imgHtml}
      <span style="font-size:0.62rem; font-weight:900; color:#0f172a; letter-spacing:0.4px;">🔍 AMPLIAR QR</span>
    </div>
  `;
}

function openQrEnlargeModal(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  const modal = document.getElementById("qrEnlargeModal");
  const box = document.getElementById("qrEnlargeCanvasBox");
  const pinEl = document.getElementById("qrEnlargePinText");
  if (!modal || !box) return;
  const url = buildRoomQrPayloadUrl(cleanPin);
  const imgHtml = buildQrImgHtml(url, 240);
  box.innerHTML = imgHtml || `<div style="color:#0f172a;">QR indisponível</div>`;
  if (pinEl) pinEl.textContent = cleanPin || "------";
  modal.classList.remove("hidden");
}

function closeQrEnlargeModal() {
  document.getElementById("qrEnlargeModal")?.classList.add("hidden");
}

function extractRoomPinFromQrText(rawText) {
  const raw = String(rawText || "").trim();
  if (!raw) return "";
  const urlMatch = raw.match(/\/salas\/(?:salas-escolares|salas-online|online-24h)\/([A-Z0-9]{4,10})(?:[/?#]|$)/i);
  if (urlMatch) return urlMatch[1].toUpperCase();
  const paramMatch = raw.match(/[?&](?:pin|codigo|code)=([A-Z0-9]{4,10})(?:&|$)/i);
  if (paramMatch) return paramMatch[1].toUpperCase();
  const plain = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (/^[A-Z0-9]{4,10}$/.test(raw.toUpperCase())) return raw.toUpperCase();
  if (plain.length >= 4 && plain.length <= 10) return plain;
  return "";
}

async function handleScannedRoomQrPin(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return;
  closeRoomQrScanner();
  if (authSession) {
    toast(`QR-Code lido (${cleanPin}). Saia da conta para entrar com código escolar.`);
    return;
  }
  await navigateToRoute("/salas/salas-escolares");
  const codeInput = document.getElementById("escolarCodigoInput");
  if (codeInput) codeInput.value = cleanPin;
  const nomeInput = document.getElementById("escolarNomeInput");
  const hasNome = String(nomeInput?.value || "").trim().length >= 2;
  if (hasNome) {
    toast(`✅ QR-Code lido! Entrando na sala ${cleanPin}...`);
    await submitEscolarCodePage();
  } else {
    toast(`✅ QR-Code lido! Código ${cleanPin} preenchido. Digite seu nome e entre.`);
    setTimeout(() => nomeInput?.focus(), 120);
  }
}

function closeRoomQrScanner() {
  if (activeQrScannerTimer) {
    clearInterval(activeQrScannerTimer);
    activeQrScannerTimer = null;
  }
  if (activeQrScannerStream) {
    try { activeQrScannerStream.getTracks().forEach(t => t.stop()); } catch (e) {}
    activeQrScannerStream = null;
  }
  const video = document.getElementById("qrScannerVideo");
  if (video) video.srcObject = null;
  qrScannerHandlingHit = false;
  document.getElementById("qrScannerModal")?.classList.add("hidden");
}

async function openRoomQrScanner() {
  if (authSession) {
    return toast("O leitor de QR-Code escolar é para alunos sem conta. Saia da conta para usar.");
  }
  const modal = document.getElementById("qrScannerModal");
  const video = document.getElementById("qrScannerVideo");
  const statusEl = document.getElementById("qrScannerStatus");
  if (!modal || !video) return;

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
    return toast("Seu navegador ou dispositivo não liberou acesso à câmera. Digite o código manualmente.");
  }

  closeRoomQrScanner();
  qrScannerHandlingHit = false;
  modal.classList.remove("hidden");
  if (statusEl) statusEl.textContent = "Solicitando permissão da câmera...";

  try {
    activeQrScannerStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" }, width: { ideal: 720 }, height: { ideal: 720 } },
      audio: false
    });
    video.srcObject = activeQrScannerStream;
    await video.play().catch(() => {});
    if (statusEl) statusEl.textContent = "Aponte a câmera para o QR-Code da sala...";
  } catch (err) {
    closeRoomQrScanner();
    return toast("Permissão de câmera negada ou câmera indisponível. Digite o código da sala.");
  }

  let detector = null;
  if (typeof window.BarcodeDetector === "function") {
    try { detector = new window.BarcodeDetector({ formats: ["qr_code"] }); } catch (e) { detector = null; }
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  activeQrScannerTimer = setInterval(async () => {
    if (qrScannerHandlingHit || !activeQrScannerStream || video.readyState < 2) return;
    try {
      let decodedText = "";
      if (detector) {
        const codes = await detector.detect(video).catch(() => []);
        if (Array.isArray(codes) && codes[0]?.rawValue) decodedText = codes[0].rawValue;
      }
      if (!decodedText && typeof window.jsQR === "function" && ctx && video.videoWidth > 0 && video.videoHeight > 0) {
        const w = Math.min(480, video.videoWidth);
        const h = Math.round((video.videoHeight / video.videoWidth) * w);
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(video, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const qrRes = window.jsQR(imgData.data, w, h, { inversionAttempts: "dontInvert" });
        if (qrRes?.data) decodedText = qrRes.data;
      }
      if (decodedText) {
        const pin = extractRoomPinFromQrText(decodedText);
        if (pin) {
          qrScannerHandlingHit = true;
          await handleScannedRoomQrPin(pin);
        } else if (statusEl) {
          statusEl.textContent = "QR-Code inválido para sala. Tente o QR-Code da turma.";
        }
      }
    } catch (e) {}
  }, 200);
}

async function controlRemoveModerator(email) {
  if (!isAdminUser()) return toast("Acesso negado.");
  const targetEmail = String(email || "").trim().toLowerCase();
  if (!targetEmail || !targetEmail.includes("@")) return toast("E-mail inválido.");

  const modRes = await callSupabaseRpc("admin_manage_moderator", {
    p_email: targetEmail,
    p_action: "remove"
  });
  if (!modRes || modRes.ok !== true) {
    toast(modRes?.message || "Erro ao remover moderador no servidor.");
    return;
  }

  await callSupabaseRpc("admin_manage_role_invite", {
    p_email: targetEmail,
    p_role: "user",
    p_action: "remove"
  });

  moderatorsEmails = moderatorsEmails.filter(em => em !== targetEmail);
  operatorInvites = [];
  recordAdminAuditAction(`Removeu acesso de ${targetEmail}`, "", null, "REMOVE_ACCESS");
  await refreshControlPanel();
  toast(`✅ Acesso de ${targetEmail} removido.`);
}

async function controlChangeUserRole(userId, email, nextRole) {
  if (!isAdminUser()) return toast("Acesso negado.");
  const normRole = normalizeCanonicalRole(nextRole);
  const res = await callSupabaseRpc("admin_update_member_profile", {
    p_user_id: userId,
    p_role: normRole
  });
  if (!res || res.ok !== true) return toast(res?.message || "Erro ao alterar perfil.");
  recordAdminAuditAction(`Alterou perfil de ${email || userId} para ${ROLE_TITLES[normRole] || normRole}`, "", null, "CHANGE_ROLE");
  await refreshControlPanel(); toast("Perfil atualizado.");
}

function renderAdminMembersTable() {
  const tbody = document.getElementById("ctrlUsersBody");
  if (!tbody) return;
  const isMaster = isAdminUser();
  const isSeniorMod = !isMaster && hasModPrivilege("can_view_members", 3);

  document.getElementById("ctrlMembersAdminActionsBar")?.querySelectorAll("#btnOpenBadgesStudioShortcut, #btnOpenCreateAccountAdmin, #btnResetSelectedCoinsAdmin, #btnResetAllCoinsAdmin").forEach(btn => {
    btn.classList.toggle("hidden", !isMaster);
  });
  document.getElementById("ctrlPasswordResetRow")?.classList.toggle("hidden", !isMaster);
  document.getElementById("ctrlInvitesAndSystemCard")?.classList.toggle("hidden", !isMaster);
  document.getElementById("ctrlSelectAllMembersChk")?.classList.toggle("hidden", !isMaster);
  document.getElementById("ctrlLgpdMaskBanner")?.classList.toggle("hidden", !isSeniorMod);
  const secPill = document.getElementById("ctrlMembersSectionPill");
  if (secPill) secPill.textContent = isMaster ? "👑 CENTRAL SUPER ADMIN" : "🛡️ DIRETÓRIO DE MEMBROS (LGPD)";

  const q = String(document.getElementById("ctrlMemberSearchInput")?.value || "").trim().toLowerCase();
  const roleFilter = String(document.getElementById("ctrlMemberRoleFilter")?.value || "all");
  const statusFilter = String(document.getElementById("ctrlMemberStatusFilter")?.value || "all");
  const filtered = (Array.isArray(cachedUsersForAdmin) ? cachedUsersForAdmin : []).filter(u => {
    if (u.deleted_at) return false;
    const normURole = normalizeCanonicalRole(u.role || "user");
    if (roleFilter !== "all" && normURole !== roleFilter) return false;
    if (statusFilter === "blocked" && !u.is_blocked) return false;
    if (statusFilter === "active" && u.is_blocked) return false;
    if (statusFilter === "verified" && !(u.is_verified || u.verified_account || u.verified_badge_id)) return false;
    if (statusFilter === "infinite" && !u.infinite_coins) return false;
    if (!q) return true;
    const hay = `${u.full_name || ""} ${u.public_user_id || ""} ${u.email || ""} ${u.phone || ""} ${u.school_cie || ""} ${u.school_name || ""} ${normURole}`.toLowerCase();
    return hay.includes(q);
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">${cachedUsersForAdmin.length ? "Nenhum membro corresponde ao filtro." : "Nenhuma conta cadastrada encontrada."}</td></tr>`;
    return;
  }

  const callerIsSuperMaster = isSuperAdminMasterUser();

  tbody.innerHTML = filtered.map(u => {
    const safeIdJs = escapeJsSingle(u.id || "");
    const curRole = normalizeCanonicalRole(u.role || "user");
    const isTargetMaster = !!u.is_super_master || String(u.email || "").toLowerCase() === "fernandosantosgastao@gmail.com";
    const canModifyTarget = isMaster && (!isTargetMaster || callerIsSuperMaster);
    const canSeniorEditBasic = isSeniorMod && curRole === "user" && !isTargetMaster;
    const isVerified = !!(u.is_verified || u.verified_account || u.verified_badge_id);
    const isBlocked = !!u.is_blocked;
    const coinsLabel = u.infinite_coins ? "🪙 ∞ (Infinitas)" : `🪙 ${Number(u.coins || 0)}`;
    const isUnregSchool = String(u.notes || "").toLowerCase().includes("escola não cadastrada") || (!!u.school_name && !u.school_cie);
    const schoolLine = (u.school_cie || u.school_name)
      ? (isUnregSchool
        ? `<div style="font-size:0.74rem; color:#fde047; margin-top:4px;">⚠️ ${escapeHtml(u.school_name || "Sem nome")}</div>`
        : `<div style="font-size:0.74rem; color:#7dd3fc; margin-top:4px;">🏫 ${escapeHtml(u.school_cie || "")}${u.school_name ? ` — ${escapeHtml(u.school_name)}` : ""}</div>`)
      : "";
    const badges = [
      isTargetMaster ? `<span style="background:rgba(250,204,21,0.2); color:#fde047; border:1px solid rgba(250,204,21,0.5); font-size:0.68rem; font-weight:900; padding:2px 7px; border-radius:999px;">👑 SUPER MASTER</span>` : "",
      isBlocked ? `<span style="background:rgba(244,63,94,0.2); color:#fda4af; border:1px solid rgba(244,63,94,0.5); font-size:0.68rem; font-weight:900; padding:2px 7px; border-radius:999px;">🚫 BLOQUEADO</span>` : `<span style="color:#4ade80; font-size:0.74rem; font-weight:800;">● Ativo</span>`,
      u.unlimited_shop ? `<span style="background:rgba(56,189,248,0.18); color:#7dd3fc; font-size:0.68rem; font-weight:800; padding:2px 7px; border-radius:999px;">🛒 Loja Livre</span>` : ""
    ].filter(Boolean).join(" ");

    const avHtml = typeof renderUserAvatarHtml === "function" ? renderUserAvatarHtml(u.avatar_url || "", u.full_name || "U", "sz-sm") : "";
    const shopBadge = typeof renderShopAvatarBadgeHtml === "function" ? renderShopAvatarBadgeHtml(u.shop_avatar_icon || "") : "";
    const maskedTag = u.pii_masked ? ` <span style="font-size:0.68rem; color:#7dd3fc;">(LGPD)</span>` : "";
    const userBadgesInfo = extractObjectVerificationBadgesInfo(u);
    const userBadgeIds = userBadgesInfo.badgeIds;
    const memberVerifiedSvgHtml = renderVerificationBadgesListHtml(userBadgeIds, userBadgesInfo.maxVisible, 16);
    const badgeLabelPill = userBadgeIds.map((bId, idx) => {
      const bMeta = verificationBadgesById.get(bId);
      if (!bMeta) return "";
      return `<span title="${escapeHtml(formatVerificationBadgeTooltip(bMeta))}" style="background:rgba(15,23,42,0.85); color:${escapeHtml(bMeta.color || "#38bdf8")}; border:1px solid ${escapeHtml(bMeta.color || "#38bdf8")}; font-size:0.65rem; font-weight:800; padding:1px 7px; border-radius:999px;">${idx + 1}º ${escapeHtml(bMeta.label)}</span>`;
    }).filter(Boolean).join(" ") + (userBadgeIds.length ? ` <span style="font-size:0.65rem; color:#94a3b8; font-weight:800;">(Visíveis: ${userBadgesInfo.maxVisible === null ? `Padrão=${getEffectiveMaxVisibleCount(null)}` : (userBadgesInfo.maxVisible >= 99 ? "Todos" : userBadgesInfo.maxVisible)})</span>` : "");

    return `
      <tr style="${isBlocked ? "opacity:0.78; background:rgba(244,63,94,0.06);" : ""}">
        <td style="text-align:center;">
          ${canModifyTarget ? `<input type="checkbox" class="ctrl-member-row-chk" value="${escapeHtml(u.id)}">` : ""}
        </td>
        <td>
          <div class="csi-identity-inline">
            ${avHtml}
            <strong>${escapeHtml(u.full_name || "Usuário")}</strong>${memberVerifiedSvgHtml}${shopBadge}
          </div>
          <div style="font-size:0.76rem; color:var(--text-muted); margin-top:2px;">${escapeHtml(u.email || "")}${maskedTag}${u.public_user_id ? ` • @${escapeHtml(u.public_user_id)}` : ""}</div>
        </td>
        <td>
          <span style="font-weight:800; color:#e2e8f0;">${escapeHtml(ROLE_TITLES[curRole] || curRole)}</span>
          ${schoolLine}
        </td>
        <td>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:4px;">${badges} ${badgeLabelPill}</div>
          <div style="font-size:0.8rem; font-weight:900; color:#fde047;">${coinsLabel}</div>
        </td>
        <td style="text-align:right; white-space:nowrap;">
          ${canModifyTarget ? `
            <div style="display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap; justify-content:flex-end;">
              <button type="button" class="btn-purple btn-xs" onclick="openSuperMemberModal('${safeIdJs}')" title="Dar mais de um selo e escolher quantos aparecem ao lado do nome">☑️ Selos (${userBadgeIds.length})</button>
              <button type="button" class="btn-gold btn-xs" onclick="openSuperMemberModal('${safeIdJs}')">⚙️ Gerenciar Tudo</button>
              ${!isTargetMaster ? `<button type="button" class="btn-xs ${isBlocked ? "btn-success" : "btn-danger"}" onclick="quickToggleMemberBlock('${safeIdJs}', ${isBlocked ? "false" : "true"})">${isBlocked ? "🔓 Desbloquear" : "🚫 Bloquear"}</button>` : ""}
            </div>
          ` : (canSeniorEditBasic ? `
            <button type="button" class="btn-primary btn-xs" onclick="openEditMemberModal('${safeIdJs}')">✏️ Editar Básico</button>
          ` : `<span style="font-size:0.75rem; color:#94a3b8;">🔒 Somente Leitura</span>`)}
        </td>
      </tr>
    `;
  }).join("");
  if (typeof renderAdminTrashUsersTable === "function") renderAdminTrashUsersTable();
}

async function toggleAdminCanPublishPosts(userId, nextAllowed = true) {
  if (!isAdminUser()) return toast("Apenas o administrador pode definir quem publica no site.");
  const res = await callSupabaseRpc("admin_set_can_publish_posts", {
    p_target_user_id: userId,
    p_can_publish: !!nextAllowed
  });
  if (!res || !res.ok) return toast(res?.message || "Erro ao atualizar permissão de publicação.");
  const member = (cachedUsersForAdmin || []).find(u => String(u.id) === String(userId));
  if (member) member.can_publish_posts = !!nextAllowed;
  if (currentProfile && String(currentProfile.id) === String(userId)) currentProfile.can_publish_posts = !!nextAllowed;
  renderAdminMembersTable();
  toast(nextAllowed ? "📝 Usuário liberado para escrever publicações no site!" : "Permissão de publicar no site removida.");
}

async function toggleAdminVerifyAccount(userId, nextVerified = true, badgeId = null) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode conceder ou remover o selo verificado.");
  const chosenBadge = nextVerified ? (badgeId || "verified_pink") : "";
  const res = await callSupabaseRpc("admin_set_account_verified", {
    p_target_user_id: userId,
    p_verified: !!nextVerified,
    p_badge_id: chosenBadge
  });
  if (!res || !res.ok) return toast(res?.message || "Erro ao atualizar selo de verificação.");
  const member = (cachedUsersForAdmin || []).find(u => String(u.id) === String(userId));
  if (member) {
    member.verified_account = !!res.verified_account;
    member.verified_badge_id = res.verified_badge_id || "";
  }
  if (currentProfile && String(currentProfile.id) === String(userId)) {
    currentProfile.verified_account = !!res.verified_account;
    currentProfile.verified_badge_id = res.verified_badge_id || null;
    syncUniversalHeaderAndDrawerAvatars();
  }
  await loadVerifiedAccountsDirectory();
  renderAdminMembersTable();
  toast(res.verified_account ? "☑️ Selo de verificação atribuído com sucesso!" : "Selo de verificação removido.");
}

function openGrantCoinsModal(userId) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode conceder ou alterar moedas.");
  const member = (cachedUsersForAdmin || []).find(u => String(u.id) === String(userId));
  if (!member) return toast("Membro não encontrado.");
  document.getElementById("grantCoinsTargetIdInput").value = member.id || "";
  document.getElementById("grantCoinsTargetName").textContent = member.full_name || member.email || "Jogador";
  document.getElementById("grantCoinsCurrentInfo").textContent = `Saldo atual: 🪙 ${Number(member.coins || 0)} • ${member.email || ""}`;
  document.getElementById("grantCoinsAmountInput").value = "50";
  document.getElementById("grantCoinsReasonInput").value = "";
  document.getElementById("grantCoinsModal")?.classList.remove("hidden");
}

function closeGrantCoinsModal() {
  document.getElementById("grantCoinsModal")?.classList.add("hidden");
}

function setGrantCoinsPreset(val) {
  const input = document.getElementById("grantCoinsAmountInput");
  if (input) input.value = String(val);
}

async function submitGrantCoinsModal() {
  if (!isAdminUser()) return toast("Apenas o Administrador pode conceder moedas.");
  const targetId = String(document.getElementById("grantCoinsTargetIdInput")?.value || "").trim();
  const delta = parseInt(document.getElementById("grantCoinsAmountInput")?.value || "0", 10);
  const reason = String(document.getElementById("grantCoinsReasonInput")?.value || "").trim();
  if (!targetId || !Number.isFinite(delta) || delta === 0) return toast("Informe uma quantidade válida de moedas.");

  const res = await callSupabaseRpc("admin_grant_member_coins", {
    p_target_user_id: targetId,
    p_coins_delta: delta,
    p_reason: reason
  });
  if (!res || !res.ok) return toast(res?.message || "Erro ao conceder moedas.");

  const member = (cachedUsersForAdmin || []).find(u => String(u.id) === targetId);
  if (member) member.coins = res.coins;
  if (currentProfile && String(currentProfile.id) === targetId) currentProfile.coins = res.coins;
  recordAdminAuditAction(`${delta > 0 ? "Concedeu" : "Removeu"} ${Math.abs(delta)} moedas para ${member?.email || targetId}`, reason, "", "GRANT_COINS");
  closeGrantCoinsModal();
  renderAdminMembersTable();
  toast(`🪙 Saldo atualizado para ${res.coins} moedas!`);
}

async function fetchAllActiveRoomsForMaintenance() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,room_category,closed,deleted_at,admin_locked,admin_deleted,state&limit=300`, {
    cache: "no-store",
    headers: getHeaders(false)
  });
  if (!res.ok) return [];
  const rows = await res.json().catch(() => []);
  return Array.isArray(rows)
    ? rows.filter(r => r && !r.deleted_at && !r.admin_deleted && !r.state?.adminDeleted)
    : [];
}

async function adminCloseAllNonTeacherActiveRooms() {
  if (!isAdminUser()) return toast("Apenas o Administrador pode fechar salas em massa.");
  toast("⏳ Fechando salas sem aula em andamento...");
  const rooms = await fetchAllActiveRoomsForMaintenance();
  if (!rooms.length) return toast("Nenhuma sala ativa encontrada.");

  const nowMs = Date.now();
  let closedCount = 0;
  let keptTeacherCount = 0;

  for (const r of rooms) {
    const s = r.state || {};
    const isTeacherRoom = !!(s.isTeacherRoom || s.createdByRole === "teacher");
    const hasMatchInProgress = !!(s.started && !s.ended && !r.closed && !s.closed);
    const teacherActiveRecently = (nowMs - Number(s.teacherLastActiveMs || 0)) <= 15 * 60 * 1000;
    if (isTeacherRoom && hasMatchInProgress && teacherActiveRecently) {
      keptTeacherCount++;
      continue;
    }

    const nextState = { ...s, closed: true, entriesLocked: true };
    const rpcRes = await callSupabaseRpc("set_room_access_state", {
      p_pin: r.pin,
      p_action: "close",
      p_extra: { entriesLocked: true }
    });
    if (!rpcRes || rpcRes.ok === false) {
      await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(r.pin)}`, {
        method: "PATCH",
        headers: { ...getHeaders(true), "Prefer": "return=minimal" },
        body: JSON.stringify({ closed: true, state: nextState, updated_at: new Date().toISOString() })
      }).catch(() => {});
    }
    closedCount++;
  }

  recordAdminAuditAction(
    `Fechou ${closedCount} sala(s) para novas entradas`,
    `${keptTeacherCount} sala(s) de professor em partida mantida(s) aberta(s)`,
    "",
    "CLOSE_ALL_ROOMS"
  );
  await refreshControlPanel();
  toast(`🔒 ${closedCount} sala(s) fechada(s)! ${keptTeacherCount} sala(s) com professor em partida foram mantidas abertas.`);
}

async function openEmergencyEndAllRoomsModal() {
  if (!isAdminUser()) return toast("Apenas o Administrador pode encerrar todas as salas em massa.");
  const modal = document.getElementById("emergencyEndAllRoomsModal");
  const summaryEl = document.getElementById("emergencyEndRoomsSummary");
  if (!modal) return;

  const rooms = await fetchAllActiveRoomsForMaintenance();
  let totalPlayers = 0;
  rooms.forEach(r => {
    const players = Object.values(r.state?.players || {}).filter(p => p && !p.removedFromRoom && p.key !== "p_bot_lulu");
    totalPlayers += players.length;
  });

  if (summaryEl) {
    summaryEl.innerHTML = `Serão encerradas <strong>${rooms.length} sala(s)</strong> e removidos <strong>${totalPlayers} jogador(es)</strong> ativo(s) imediatamente para manutenção.`;
  }
  modal.classList.remove("hidden");
}

function closeEmergencyEndAllRoomsModal() {
  document.getElementById("emergencyEndAllRoomsModal")?.classList.add("hidden");
}

async function executeEmergencyEndAllRooms() {
  if (!isAdminUser()) return toast("Apenas o Administrador pode encerrar todas as salas em massa.");
  const btn = document.getElementById("btnConfirmEmergencyEndAll");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Encerrando..."; }

  try {
    const rewardEnabled = !!document.getElementById("emergencyRewardCoinsChk")?.checked;
    const rewardCoins = rewardEnabled
      ? Math.max(0, parseInt(document.getElementById("emergencyRewardCoinsInput")?.value || "0", 10) || 0)
      : 0;
    const reason = String(document.getElementById("emergencyEndReasonInput")?.value || "").trim() || "Manutenção emergencial do servidor";

    const rooms = await fetchAllActiveRoomsForMaintenance();
    const expelledPlayers = [];

    for (const r of rooms) {
      const s = r.state || {};
      Object.values(s.players || {}).forEach(p => {
        if (p && !p.removedFromRoom && p.key !== "p_bot_lulu") {
          expelledPlayers.push(p);
        }
      });

      const nextState = {
        ...s,
        started: false,
        ended: true,
        closed: true,
        entriesLocked: true,
        players: {},
        claimedWords: {}
      };
      await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(r.pin)}`, {
        method: "PATCH",
        headers: { ...getHeaders(true), "Prefer": "return=minimal" },
        body: JSON.stringify({ closed: true, state: nextState, updated_at: new Date().toISOString() })
      }).catch(() => {});

      await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos`, {
        method: "POST",
        headers: { ...getHeaders(true), "Prefer": "return=minimal" },
        body: JSON.stringify({
          room_pin: r.pin,
          stage: Number(s.stage || 1),
          event_type: "ADMIN_END_MATCH",
          player_key: "admin_system",
          player_name: getActionActorLabel()
        })
      }).catch(() => {});
    }

    let rewardedAccounts = 0;
    if (rewardCoins > 0 && expelledPlayers.length) {
      if (!Array.isArray(cachedUsersForAdmin) || !cachedUsersForAdmin.length) {
        const uRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=id,full_name,display_name,username,email,coins&limit=500`, {
          cache: "no-store",
          headers: getHeaders(false)
        }).catch(() => null);
        if (uRes && uRes.ok) {
          cachedUsersForAdmin = await uRes.json().catch(() => []);
        }
      }

      const norm = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
      const targetUserIds = new Set();
      expelledPlayers.forEach(p => {
        const directId = String(p.user_id || p.userId || "").trim();
        if (directId) {
          targetUserIds.add(directId);
          return;
        }
        const pName = norm(p.name);
        if (!pName) return;
        const match = (cachedUsersForAdmin || []).find(u =>
          norm(u.full_name) === pName ||
          norm(u.display_name) === pName ||
          norm(u.username) === pName
        );
        if (match?.id) targetUserIds.add(String(match.id));
      });

      for (const uid of targetUserIds) {
        const gRes = await callSupabaseRpc("admin_grant_member_coins", {
          p_target_user_id: uid,
          p_coins_delta: rewardCoins,
          p_reason: `Compensação (${reason})`
        });
        if (gRes?.ok) rewardedAccounts++;
      }
    }

    recordAdminAuditAction(
      `Encerrou ${rooms.length} sala(s) para manutenção`,
      `${expelledPlayers.length} jogador(es) removido(s); ${rewardedAccounts} conta(s) recompensada(s) com ${rewardCoins} moedas`,
      "",
      "EMERGENCY_END_ALL_ROOMS"
    );
    closeEmergencyEndAllRoomsModal();
    await refreshControlPanel();
    toast(`🚨 ${rooms.length} sala(s) encerrada(s), ${expelledPlayers.length} jogador(es) removido(s)${rewardCoins > 0 ? ` e ${rewardedAccounts} conta(s) recompensada(s) com ${rewardCoins} moedas!` : "."}`);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "🚨 Confirmar Encerramento Geral"; }
  }
}

function openEditMemberModal(userId) {
  const isMaster = isAdminUser();
  if (!isMaster && !hasModPrivilege("can_view_members", 3)) return toast("Acesso negado.");
  const member = (cachedUsersForAdmin || []).find(u => String(u.id) === String(userId));
  if (!member) return toast("Membro não encontrado.");
  const normRole = normalizeCanonicalRole(member.role || "user");
  if (!isMaster && (normRole !== "user" || member.is_super_master)) {
    return toast("Moderadores Seniores podem editar apenas campos básicos de contas de Usuário comum.");
  }
  document.getElementById("editMemberIdInput").value = member.id || "";
  document.getElementById("editMemberNameInput").value = member.full_name || "";
  const emEl = document.getElementById("editMemberEmailInput");
  const phEl = document.getElementById("editMemberPhoneInput");
  const bdEl = document.getElementById("editMemberBirthInput");
  const subEl = document.getElementById("editMemberSubStatusSelect");
  if (emEl) { emEl.value = member.email || ""; emEl.disabled = !isMaster; }
  if (phEl) { phEl.value = member.phone || ""; phEl.disabled = !isMaster; }
  if (bdEl) { bdEl.value = member.birth_date || ""; bdEl.disabled = !isMaster; }
  if (subEl) { subEl.value = member.subscription_status || "active"; subEl.disabled = !isMaster; }
  const roleSel = document.getElementById("editMemberRoleSelect");
  if (roleSel) {
    roleSel.value = normRole;
    roleSel.disabled = !isMaster;
  }
  const badgeGroup = document.getElementById("editMemberBadgeGroup");
  if (badgeGroup) badgeGroup.classList.toggle("hidden", !isMaster);
  if (isMaster && typeof populateBadgeSelectElement === "function") {
    const curBadge = String(member.verified_badge_id || (member.verified_account ? "verified_pink" : "")).trim();
    populateBadgeSelectElement("editMemberBadgeSelect", curBadge);
    syncBadgeSelectInlinePreview("editMemberBadgeSelect", "editMemberBadgePreview");
  }
  document.getElementById("editMemberSchoolCieInput").value = member.school_cie || "";
  document.getElementById("editMemberSchoolNameInput").value = member.school_name || "";
  document.getElementById("editMemberStatusSelect").value = member.member_status || "active";
  document.getElementById("editMemberNotesInput").value = member.notes || "";
  document.getElementById("editMemberModal")?.classList.remove("hidden");
}

function closeEditMemberModal() {
  document.getElementById("editMemberModal")?.classList.add("hidden");
}

async function saveEditedMemberProfile() {
  const isMaster = isAdminUser();
  if (!isMaster && !hasModPrivilege("can_view_members", 3)) return toast("Acesso negado.");
  const userId = String(document.getElementById("editMemberIdInput")?.value || "").trim();
  if (!userId) return toast("ID de membro inválido.");
  const fullName = String(document.getElementById("editMemberNameInput")?.value || "").trim();
  const email = isMaster ? String(document.getElementById("editMemberEmailInput")?.value || "").trim().toLowerCase() : null;
  const phone = isMaster ? String(document.getElementById("editMemberPhoneInput")?.value || "").trim() : null;
  const birthDate = isMaster ? String(document.getElementById("editMemberBirthInput")?.value || "").trim() : null;
  const role = String(document.getElementById("editMemberRoleSelect")?.value || "user").trim();
  const selectedBadge = isMaster ? String(document.getElementById("editMemberBadgeSelect")?.value || "").trim() : null;
  const schoolCie = String(document.getElementById("editMemberSchoolCieInput")?.value || "").trim().toUpperCase();
  const schoolName = String(document.getElementById("editMemberSchoolNameInput")?.value || "").trim();
  const memberStatus = String(document.getElementById("editMemberStatusSelect")?.value || "active").trim();
  const subStatus = isMaster ? String(document.getElementById("editMemberSubStatusSelect")?.value || "active").trim() : null;
  const notes = String(document.getElementById("editMemberNotesInput")?.value || "").trim();

  const rpcPayload = {
    p_user_id: userId,
    p_full_name: fullName || null,
    p_email: email || null,
    p_phone: phone || null,
    p_birth_date: birthDate || null,
    p_role: isMaster ? role : null,
    p_school_cie: schoolCie || null,
    p_school_name: schoolName || null,
    p_member_status: memberStatus || "active",
    p_subscription_status: subStatus || null,
    p_notes: notes || null
  };
  if (isMaster) {
    rpcPayload.p_verified_badge_id = selectedBadge || "none";
  }

  const rpcRes = await callSupabaseRpc("admin_update_member_profile", rpcPayload);

  if (!rpcRes?.ok) {
    const reasonMap = {
      forbidden: "Sem permissão para alterar este cadastro.",
      forbidden_target_role: "Moderadores Seniores podem editar apenas campos básicos de contas de Usuário comum.",
      missing_user_id: "ID do membro ausente.",
      member_not_found: "Membro não encontrado no banco de dados.",
      invalid_role: "Perfil/cargo inválido."
    };
    toast(reasonMap[rpcRes?.reason] || rpcRes?.message || rpcRes?.msg || "Falha ao atualizar os dados do membro.");
    return;
  }

  if (isMaster && currentProfile && String(currentProfile.id) === userId) {
    currentProfile.verified_account = !!selectedBadge;
    currentProfile.verified_badge_id = selectedBadge || null;
    syncUniversalHeaderAndDrawerAvatars();
  }
  await loadVerifiedAccountsDirectory();
  closeEditMemberModal();
  if (canAccessControlPanel()) recordAdminAuditAction(`Editou cadastro de ${fullName || userId}`, "", null, "EDIT_MEMBER");
  await refreshControlPanel();
  toast("💾 Cadastro do membro atualizado com sucesso.");
}

const ADMIN_PROFILES_LIST_COLS = "id,email,full_name,public_user_id,phone,birth_date,role,verified_teacher,verified_account,verified_badge_id,can_publish_posts,can_publish_stories,school_cie,school_name,member_status,subscription_status,notes,coins,offline_level,offline_points,updated_at,created_at";
let lastControlPanelRefreshAtMs = 0;
let lastAutoHealthCheckAtMs = 0;

async function refreshControlPanel(force = true) {
  if (!canAccessControlPanel()) return;
  await ensureFreshAuthSession(false).catch(() => null);
  if (!canAccessControlPanel()) return;

  const nowMs = Date.now();
  if (!force && (nowMs - lastControlPanelRefreshAtMs) < 15000 && cachedRoomsForAdmin.length) {
    renderDiagnosticsBox();
    updateOnlineCounterUi();
    syncMenuRoleVisibility();
    return;
  }
  lastControlPanelRefreshAtMs = nowMs;

  if ((nowMs - lastAutoHealthCheckAtMs) >= 60000) {
    lastAutoHealthCheckAtMs = nowMs;
    await runSystemHealthCheck(false);
  }
  renderDiagnosticsBox(); updateOnlineCounterUi(); syncMenuRoleVisibility();

  const role = getEffectiveRole();
  document.getElementById("controlOperatorEmail").textContent = currentProfile?.email || authSession?.user?.email || "---";
  document.getElementById("controlRoleBadge").textContent = ROLE_TITLES[role] || "Conta";

  if (role === "comunicacao") {
    return;
  }

  const isMaster = isAdminUser();
  const canRestorePermanent = isMaster;
  const canRestoreSoft = isMaster || hasModPrivilege("can_create_lock_trash_rooms", 3);
  document.getElementById("btnControlNukeAll")?.classList.toggle("hidden", !isMaster);
  document.getElementById("btnCtrlClearRanking")?.classList.toggle("hidden", !isMaster);
  document.getElementById("subTabFocusVisual")?.classList.toggle("hidden", !isMaster);
  document.getElementById("adminOverviewMaintenanceCard")?.classList.toggle("hidden", !isMaster);
  document.getElementById("adminOverviewMyBadgeQuickCard")?.classList.toggle("hidden", !isMaster);
  document.getElementById("adminBrandingStudioCard")?.classList.toggle("hidden", !isMaster);
  if (isMaster) {
    loadVerificationBadgesCatalog(false).catch(() => {});
    if (typeof syncAllSelfBadgePickersUi === "function") syncAllSelfBadgePickersUi();
  }
  document.getElementById("btnOnlineMassCloseRooms")?.classList.toggle("hidden", !isMaster);
  document.getElementById("btnOnlineMassEndRooms")?.classList.toggle("hidden", !isMaster);
  if (document.getElementById("btnCtrlAddMod")) document.getElementById("btnCtrlAddMod").disabled = !isMaster;
  if (document.getElementById("btnCtrlToggleBot")) document.getElementById("btnCtrlToggleBot").disabled = !isMaster;
  document.getElementById("ctrlKpiBots").textContent = botTestAllowed ? "ATIVO" : "PAUSADO";
  document.getElementById("ctrlBotDesc").textContent = botTestAllowed ? "Ativo" : "Pausado";

  if (isMaster) {
    await reloadModeratorsEmailsList();
  } else {
    moderatorsEmails = [];
  }

  let dbInvites = [];
  if (isMaster) {
    try {
      const invRes = await fetch(`${SUPABASE_URL}/rest/v1/role_invites?select=email,role,status&order=created_at.desc&limit=100`, { cache: "no-store", headers: getHeaders(false) });
      if (invRes.ok) {
        const rows = await invRes.json().catch(() => []);
        if (Array.isArray(rows)) dbInvites = rows;
      }
    } catch (e) {}
  }

  const seenModEmails = new Set();
  const tagsHtml = [];
  moderatorsEmails.forEach(em => {
    const cleanEm = String(em || "").trim().toLowerCase();
    if (!cleanEm || seenModEmails.has(cleanEm)) return;
    seenModEmails.add(cleanEm);
    const modLvl = moderatorsLevelsByEmail[cleanEm] || "mod_pleno";
    const modTitle = ROLE_TITLES[modLvl] || "Moderador Pleno";
    tagsHtml.push(`<span class="mod-chip">🛡️ ${escapeHtml(modTitle)}: ${escapeHtml(cleanEm)}${isMaster ? ` <button type="button" class="btn-danger btn-xs" onclick="controlRemoveModerator('${escapeJsSingle(cleanEm)}')">🗑️ Remover</button>` : ""}</span>`);
  });
  dbInvites.forEach(inv => {
    const invEmail = String(inv.email || "").trim().toLowerCase();
    const normInvRole = normalizeCanonicalRole(inv.role);
    if (!invEmail || (["mod_junior", "mod_pleno", "mod_senior"].includes(normInvRole) && seenModEmails.has(invEmail))) return;
    tagsHtml.push(`<span class="mod-chip">🎟️ ${escapeHtml(ROLE_TITLES[normInvRole] || inv.role)}: ${escapeHtml(invEmail)} (${inv.status === "accepted" ? "Aceito" : "Pendente"})${isMaster ? ` <button type="button" class="btn-danger btn-xs" onclick="controlRemoveModerator('${escapeJsSingle(invEmail)}')">🗑️ Remover</button>` : ""}</span>`);
  });
  if (document.getElementById("ctrlModsTags")) {
    document.getElementById("ctrlModsTags").innerHTML = tagsHtml.join("") || `<span style="font-size:0.8rem; color:var(--text-muted);">Nenhum convite ativo.</span>`;
  }

  if (isMaster || hasModPrivilege("can_view_members", 3)) {
    try {
      let users = await callSupabaseRpc("admin_list_members_masked", { p_include_deleted: isMaster });
      if (!Array.isArray(users) && isMaster) {
        let uRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=${ADMIN_PROFILES_LIST_COLS}&order=updated_at.desc&limit=300`, { cache: "no-store", headers: getHeaders(false) });
        if (uRes.status === 400) {
          uRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=*&limit=300`, { cache: "no-store", headers: getHeaders(false) });
        }
        if (uRes.ok) users = await uRes.json().catch(() => []);
      }
      if (!Array.isArray(users)) {
        cachedUsersForAdmin = [];
        document.getElementById("ctrlKpiUsers").textContent = "---";
        document.getElementById("ctrlUsersBody").innerHTML = `<tr><td colspan="5" style="text-align:center; color:#fda4af;">Não foi possível carregar contas.</td></tr>`;
      } else {
        cachedUsersForAdmin = users;
        document.getElementById("ctrlKpiUsers").textContent = `${cachedUsersForAdmin.filter(u => !u.deleted_at).length}`;
        renderAdminMembersTable();
      }
    } catch (e) {
      cachedUsersForAdmin = [];
      document.getElementById("ctrlKpiUsers").textContent = "---";
      document.getElementById("ctrlUsersBody").innerHTML = `<tr><td colspan="5" style="text-align:center; color:#fda4af;">Erro ao carregar contas cadastradas.</td></tr>`;
    }
  } else {
    cachedUsersForAdmin = [];
    document.getElementById("ctrlKpiUsers").textContent = "🔒";
  }

  try {
    let rRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,school_cie,room_category,difficulty,bot_count,max_players,state,closed,deleted_at,admin_locked,admin_deleted&order=updated_at.desc&limit=300`, { cache: "no-store", headers: getHeaders(false) });
    if (rRes.status === 401 && authSession?.refresh_token) {
      await ensureFreshAuthSession(true).catch(() => null);
      rRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,school_cie,room_category,difficulty,bot_count,max_players,state,closed,deleted_at,admin_locked,admin_deleted&order=updated_at.desc&limit=300`, { cache: "no-store", headers: getHeaders(false) });
    }
    if (rRes.status === 400) {
      rRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,state,closed,deleted_at,admin_locked,admin_deleted&limit=300`, { cache: "no-store", headers: getHeaders(false) });
    }
    const roomMap = new Map(), softTrashList = [], permTrashList = [], deletedPins = new Set(), purged = new Set(getAdminPurgedRooms());

    if (!rRes.ok) {
      document.getElementById("ctrlKpiRooms").textContent = "0";
      document.getElementById("ctrlRoomsBody").innerHTML = `<tr><td colspan="6" style="text-align:center; color:#fda4af;">Não foi possível carregar salas (${rRes.status}).</td></tr>`;
      const softTb = document.getElementById("ctrlTrashRoomsBody");
      const permTb = document.getElementById("ctrlPermTrashRoomsBody");
      if (softTb) softTb.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#fda4af;">Erro ao carregar lixeira (${rRes.status}).</td></tr>`;
      if (permTb) permTb.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#fda4af;">Erro ao carregar lixeira definitiva (${rRes.status}).</td></tr>`;
    } else {
      const rooms = await rRes.json().catch(() => []);
      if (Array.isArray(rooms)) {
        rooms.forEach(r => {
          const cleanPin = String(r.pin || "").trim().toUpperCase();
          if (!cleanPin) return;
          if (purged.has(cleanPin) && !r.deleted_at && !r.admin_deleted && !r.state?.adminDeleted) return;

          const isPermDeleted = !!(r.admin_deleted || r.state?.adminDeleted);
          const isSoftDeleted = !!r.deleted_at && !isPermDeleted;
          if (isPermDeleted) {
            deletedPins.add(cleanPin);
            permTrashList.push({
              pin: cleanPin,
              label: r.state?.roomLabel || `Sala ${cleanPin}`,
              deletedAt: r.deleted_at || new Date().toISOString(),
              permanentDeleted: true,
              canRestore: canRestorePermanent
            });
            return;
          }
          if (isSoftDeleted) {
            deletedPins.add(cleanPin);
            softTrashList.push({
              pin: cleanPin,
              label: r.state?.roomLabel || `Sala ${cleanPin}`,
              deletedAt: r.deleted_at || new Date().toISOString(),
              permanentDeleted: false,
              canRestore: canRestoreSoft && (isMaster || !isRoomProtectedSchoolForCurrentUser(r, r.state))
            });
            return;
          }

          const isServer = isServerManagedRoom(r);
          const isTeacherOwned = !isServer && !!(r.owner_id || r.state?.isTeacherRoom || r.state?.assignedOwnerEmail);
          const ownerName = isServer
            ? "Servidor (24h)"
            : (r.state?.assignedOwnerEmail || (r.state?.createdByRole === "admin" ? "Administrador" : "Professor"));
          const pCount = getActivePlayersCountInRoomState(r.state);
          const isLocked = !!(r.admin_locked || r.closed || r.state?.adminLocked || r.state?.entriesLocked || r.state?.closed || isRoomTimedOutByTeacherInactivity(r));

  const explicitCat = r.room_category || r.state?.roomCategory || "";
  const inferredCat = explicitCat || (
    (/^BOT|^BT/i.test(cleanPin) || cleanPin === "OFFLINE") ? "offline_bot"
      : ((/^SOLO|^OF/i.test(cleanPin) || cleanPin === "SOLO01") ? "offline_solo"
        : ((isServer || /^A24H|^ON/i.test(cleanPin) || r.state?.is24hOnline) ? "online"
          : ((r.state?.isTeacherRoom || !!(r.school_cie || r.state?.schoolCie) || (isTeacherOwned && r.state?.createdByRole !== "admin")) ? "school" : "online")))
  );
  const roomCategory = inferredCat;
          const maxStudents = Number(r.max_players || r.state?.maxStudents || (roomCategory === "online" ? 10 : 40));

          roomMap.set(cleanPin, {
            pin: cleanPin,
            rawLabel: r.state?.roomLabel || `Sala ${cleanPin}`,
            label: `${r.state?.roomLabel || `Sala ${cleanPin}`} • ${ownerName}`,
            ownerName,
            ownerId: r.owner_id || null,
            assignedOwnerEmail: r.state?.assignedOwnerEmail || "",
            schoolCie: r.school_cie || r.state?.schoolCie || "",
            players: r.state?.players || {},
            mode: roomCategory === "online" ? "Online 24h" : (roomCategory === "offline_bot" ? "Offline (Bots)" : (roomCategory === "offline_solo" ? "Offline Solo" : (isTeacherOwned ? "Turma" : "Escolar"))),
            roomCategory,
            difficulty: r.difficulty || r.state?.difficulty || "normal",
            botCount: Number(r.bot_count || r.state?.botCount || (roomCategory === "offline_bot" ? 3 : 0)),
            rules: r.state?.rules || {},
            rawState: r.state || {},
            autoCycle24h: roomCategory === "online" || !!(r.state?.autoCycle24h),
            isServerRoom: isServer,
            isTeacherRoom: isTeacherOwned,
            playersCount: pCount,
            maxStudents,
            closed: !!(r.closed || r.state?.closed || r.state?.ended),
            locked: isLocked,
            deleted: false,
            trashed: false,
            createdByRole: r.state?.createdByRole || "user"
          });
        });
      }

      if (!roomMap.has("A24H01") && !deletedPins.has("A24H01")) {
        roomMap.set("A24H01", {
          pin: "A24H01",
          rawLabel: "Salas 24h Online",
          label: "Salas 24h Online • Servidor (24h)",
          ownerName: "Servidor (24h)",
          ownerId: null,
          assignedOwnerEmail: "",
          schoolCie: "",
          players: {},
          mode: "Online 24h",
          roomCategory: "online",
          difficulty: "normal",
          botCount: 0,
          autoCycle24h: true,
          isServerRoom: true,
          isTeacherRoom: false,
          playersCount: 0,
          maxStudents: 10,
          closed: false,
          locked: false,
          deleted: false,
          trashed: false,
          createdByRole: "admin"
        });
      }
      if (!roomMap.has("SOLO01") && !deletedPins.has("SOLO01")) {
        roomMap.set("SOLO01", {
          pin: "SOLO01",
          rawLabel: "Jornada Oficial Solo por Níveis",
          label: "Jornada Oficial Solo por Níveis • Servidor (Níveis)",
          ownerName: "Servidor (Níveis)",
          ownerId: null,
          assignedOwnerEmail: "",
          schoolCie: "",
          players: {},
          mode: "Offline Solo",
          roomCategory: "offline_solo",
          difficulty: "ef1_5",
          botCount: 0,
          rules: {},
          rawState: {},
          autoCycle24h: false,
          isServerRoom: true,
          isTeacherRoom: false,
          playersCount: 0,
          maxStudents: 200,
          closed: false,
          locked: false,
          deleted: false,
          trashed: false,
          createdByRole: "admin"
        });
      }
      if (!roomMap.has("OFFLINE") && !deletedPins.has("OFFLINE")) {
        roomMap.set("OFFLINE", {
          pin: "OFFLINE",
          rawLabel: "Salas Offline (Bots)",
          label: "Salas Offline (Bots) • Servidor (24h)",
          ownerName: "Servidor (24h)",
          ownerId: null,
          assignedOwnerEmail: "",
          schoolCie: "",
          players: {},
          mode: "Offline (Bots)",
          roomCategory: "offline_bot",
          difficulty: "normal",
          botCount: 3,
          autoCycle24h: false,
          isServerRoom: true,
          isTeacherRoom: false,
          playersCount: 0,
          maxStudents: 40,
          closed: false,
          locked: false,
          deleted: false,
          trashed: false,
          createdByRole: "admin"
        });
      }

      cachedRoomsForAdmin = Array.from(roomMap.values());
      document.getElementById("ctrlKpiRooms").textContent = String(cachedRoomsForAdmin.length);
      renderFilteredAdminRoomsTables(isMaster);
      if (!document.getElementById("adminPageSalasOffline")?.classList.contains("hidden")) {
        initAdminOfflineLevelsStudio().catch(() => {});
      }
      const schoolAndGeneralRooms = cachedRoomsForAdmin.filter(r => r.roomCategory === "school");
      document.getElementById("ctrlRoomsBody").innerHTML = schoolAndGeneralRooms.map(r => {
        const safePin = escapeJsSingle(r.pin);
        const isProtectedForMod = isRoomProtectedSchoolForCurrentUser(r, r.rawState);
        return `
          <tr>
            <td><strong style="color:var(--gold);">${escapeHtml(r.pin)}</strong></td>
            <td>${escapeHtml(r.label)}${isProtectedForMod ? ` <span class="mod-readonly-school-pill">🔒 Protegida (Somente Leitura)</span>` : ""}</td>
            <td>${escapeHtml(r.mode)}</td>
            <td><strong>${Number(r.playersCount || 0)}</strong></td>
            <td>${r.locked ? "Bloqueada/Fechada" : "Aberta"}</td>
            <td>
              <div class="mod-btn-row">
                <button type="button" class="btn-primary btn-xs" onclick="inspectRoomInConsole('${safePin}', true)">👁️ ${isProtectedForMod ? "Visualizar" : "Abrir"}</button>
                ${isMaster ? `
                  <button type="button" class="btn-ghost btn-xs" onclick="openEditRoomRulesModal('${safePin}')">✏️ Editar</button>
                  <button type="button" class="btn-gold btn-xs" onclick="adminToggleLockRoom('${safePin}')">${r.locked ? "🔓 Liberar" : "🔐 Bloquear"}</button>
                  <button type="button" class="btn-danger btn-xs" onclick="adminSoftDeleteRoomMaster('${safePin}')">🗑️ Lixeira</button>
                  <button type="button" class="btn-danger btn-xs" onclick="adminPermanentDeleteRoom('${safePin}')">✕ Definitiva</button>
                ` : ""}
              </div>
            </td>
          </tr>
        `;
      }).join("") || `<tr><td colspan="6" style="text-align:center;">Nenhuma sala escolar ativa no momento.</td></tr>`;

      const softTb = document.getElementById("ctrlTrashRoomsBody");
      if (softTb) {
        softTb.innerHTML = softTrashList.map(item => {
          const safePin = escapeJsSingle(item.pin);
          return `
            <tr>
              <td><strong style="color:var(--gold);">${escapeHtml(item.pin)}</strong></td>
              <td>${escapeHtml(item.label)}</td>
              <td>${escapeHtml(new Date(item.deletedAt).toLocaleString("pt-BR"))}</td>
              <td>
                <div class="mod-btn-row">
                  ${item.canRestore ? `<button type="button" class="btn-success btn-xs" onclick="teacherRestoreRoom('${safePin}')">♻️ Restaurar</button>` : `<span style="font-size:0.75rem; color:#fda4af;">Expirada</span>`}
                  ${isMaster ? `<button type="button" class="btn-danger btn-xs" onclick="adminPermanentDeleteRoom('${safePin}')">✕ Definitiva</button>` : ""}
                </div>
              </td>
            </tr>
          `;
        }).join("") || `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhuma sala excluída na lixeira.</td></tr>`;
      }

      const permTb = document.getElementById("ctrlPermTrashRoomsBody");
      if (permTb) {
        permTb.innerHTML = permTrashList.map(item => {
          const safePin = escapeJsSingle(item.pin);
          return `
            <tr>
              <td><strong style="color:var(--gold);">${escapeHtml(item.pin)}</strong></td>
              <td>${escapeHtml(item.label)}<div style="font-size:0.74rem; color:#fda4af;">Sala excluída definitivamente — contate o suporte para mais informações.</div></td>
              <td>${escapeHtml(new Date(item.deletedAt).toLocaleString("pt-BR"))}</td>
              <td>
                <div class="mod-btn-row">
                  ${item.canRestore
                    ? `<button type="button" class="btn-success btn-xs" onclick="teacherRestoreRoom('${safePin}')">♻️ Restaurar</button>`
                    : `<button type="button" class="btn-ghost btn-xs" disabled title="Contate o suporte">🔒 Restaurar</button><span style="font-size:0.75rem; color:#fda4af;">Contate o suporte</span>`}
                </div>
              </td>
            </tr>
          `;
        }).join("") || `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhuma sala excluída definitivamente.</td></tr>`;
      }
    }
  } catch (e) {
    document.getElementById("ctrlKpiRooms").textContent = "0";
    document.getElementById("ctrlRoomsBody").innerHTML = `<tr><td colspan="6" style="text-align:center; color:#fda4af;">Erro ao carregar salas.</td></tr>`;
    const softTb = document.getElementById("ctrlTrashRoomsBody");
    const permTb = document.getElementById("ctrlPermTrashRoomsBody");
    if (softTb) softTb.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#fda4af;">Erro ao carregar lixeira.</td></tr>`;
    if (permTb) permTb.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#fda4af;">Erro ao carregar lixeira definitiva.</td></tr>`;
  }

  await loadAdminSchoolsAndRequests();
  updateOnlineCounterUi();
}

function prefillResetPassword(email) {
  openForgotPasswordModal(email);
}

async function controlSendPasswordReset() {
  const email = String(document.getElementById("ctrlResetEmailInput")?.value || "").trim().toLowerCase();
  if (!email) return toast("Informe o e-mail.");
  const res = await fetch(`${SUPABASE_URL}/auth/v1/recover`, { method: "POST", headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email, redirect_to: `${window.location.origin}/entrar` }) });
  if (canAccessControlPanel()) recordAdminAuditAction(`Solicitou redefinição de senha para ${email}`, "", null, "PASSWORD_RESET");
  toast(res.ok ? `Código/link enviado para ${email}.` : "Falha ao enviar código/link.");
}

async function controlAddModerator() {
  if (!isAdminUser()) return toast("Acesso negado.");
  const inputEl = document.getElementById("ctrlNewModInput");
  const email = String(inputEl?.value || "").trim().toLowerCase();
  const chosenRole = String(document.getElementById("ctrlInviteRoleSelect")?.value || "operator").trim();
  if (!email || email.indexOf("@") <= 0) return toast("E-mail inválido.");

  const normRole = normalizeCanonicalRole(chosenRole);
  const isModTier = normRole === "mod_junior" || normRole === "mod_pleno" || normRole === "mod_senior";

  if (isModTier) {
    const modRes = await callSupabaseRpc("admin_manage_moderator", {
      p_email: email,
      p_action: "add",
      p_level: normRole
    });
    if (!modRes || modRes.ok !== true) {
      toast(modRes?.message || "Não foi possível adicionar o moderador no servidor.");
      return;
    }
    if (!moderatorsEmails.includes(email)) moderatorsEmails.push(email);
    moderatorsLevelsByEmail[email] = normRole;
  } else if (moderatorsEmails.includes(email)) {
    const remRes = await callSupabaseRpc("admin_manage_moderator", {
      p_email: email,
      p_action: "remove"
    });
    if (remRes && remRes.ok === true) {
      moderatorsEmails = moderatorsEmails.filter(em => em !== email);
      delete moderatorsLevelsByEmail[email];
    }
  }

  const invRes = await callSupabaseRpc("admin_manage_role_invite", {
    p_email: email,
    p_role: normRole,
    p_action: "upsert"
  });
  if (!invRes || invRes.ok !== true) {
    toast(invRes?.message || "Não foi possível registrar o convite/permissão no servidor.");
    return;
  }

  recordAdminAuditAction(
    normRole === "operator"
      ? `Enviou convite de operador para ${email}`
      : `Atualizou acesso de ${email} para ${ROLE_TITLES[normRole] || normRole}`,
    "",
    null,
    normRole === "operator" ? "INVITE_OPERATOR" : "SET_ROLE"
  );

  if (inputEl) inputEl.value = "";
  await refreshControlPanel();
  toast(normRole === "operator" ? `🎟️ Convite enviado para ${email}.` : `✅ Acesso de ${email} atualizado para ${ROLE_TITLES[normRole] || normRole}.`);
}

async function controlToggleBotFlag() {
  if (!isAdminUser()) return toast("Apenas o administrador pode alterar o status dos bots de teste.");
  const next = !botTestAllowed;
  const rpcRes = await callSupabaseRpc("admin_update_platform_config", {
    p_bot_test_enabled: next,
    p_focus_config: mergeFocusVisualDefaults(focusVisualConfig)
  });
  if (!rpcRes || rpcRes.ok !== true) {
    toast(rpcRes?.message || "Não foi possível alterar o status dos bots no servidor.");
    return;
  }
  botTestAllowed = typeof rpcRes.config?.bot_test_enabled === "boolean"
    ? rpcRes.config.bot_test_enabled
    : next;
  if (rpcRes.config && typeof rpcRes.config === "object") {
    handleLivePlatformConfigPayload(rpcRes.config);
  }
  recordAdminAuditAction(
    botTestAllowed ? "Ativou bots de teste globalmente" : "Pausou bots de teste globalmente",
    "",
    null,
    "TOGGLE_BOT_FLAG"
  );
  await refreshControlPanel();
  toast(botTestAllowed ? "🤖 Bots de teste ativados." : "⏸️ Bots de teste pausados.");
}

async function controlClearRankingOnly() {
  if (!isAdminUser()) {
    toast("Apenas o administrador pode limpar o ranking global.");
    return false;
  }
  const rpcRes = await callSupabaseRpc("admin_clear_global_leaderboard", {});
  if (!rpcRes || rpcRes.ok !== true) {
    toast(rpcRes?.message || "Não foi possível limpar o ranking global no servidor.");
    return false;
  }
  const rankingBody = document.getElementById("homeRankingBody");
  if (rankingBody) {
    rankingBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Nenhuma pontuação registrada ainda.</td></tr>`;
  }
  await loadGlobalRankingTable().catch(() => {});
  recordAdminAuditAction("Limpou ranking global", "", null, "CLEAR_RANKING");
  toast("✅ Ranking global limpo com sucesso.");
  return true;
}

async function controlCloseAllRoomsAndClearRanking() {
  if (!isAdminUser()) return;
  if (!window.confirm("Fechar todas as salas e limpar o ranking?")) return;
  const res = await callSupabaseRpc("admin_nuke_rooms_and_ranking", {});
  if (!res || res.ok !== true) return toast(res?.message || "Erro ao fechar salas e limpar ranking.");
  clearAllPurgedMarks();
  teardownActiveRoomSession({ clearStorage: false, keepOffline: false });
  document.getElementById("adminRoomInspector")?.classList.add("hidden");
  await loadGlobalRankingTable().catch(() => {});
  recordAdminAuditAction("Fechou todas as salas e limpou o ranking", "", null, "CLOSE_ALL_ROOMS");
  await refreshControlPanel();
  toast("✅ Salas encerradas e ranking global limpo.");
}

async function loadGlobalRankingTable() {
  const tbody = document.getElementById("homeRankingBody"); if (!tbody) return;
  if (navigator.onLine === false) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">📡 Ranking indisponível no modo offline.</td></tr>`;
    return;
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/global_leaderboard?select=*&order=pontos_totais.desc&limit=10`, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
    const rows = res.ok ? await res.json().catch(() => []) : [];
    if (!Array.isArray(rows) || !rows.length) { tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Nenhuma pontuação registrada ainda.</td></tr>`; return; }

    let byName = new Map();
    try {
      const namesLower = Array.from(new Set(rows.map(r => String(r.nome || "").trim().toLowerCase()).filter(Boolean)));
      if (namesLower.length) {
        const pubProfiles = await callSupabaseRpc("get_public_avatars_by_keys", { p_handles: [], p_names: namesLower });
        if (Array.isArray(pubProfiles)) {
          pubProfiles.forEach(p => {
            const k = String(p.full_name || "").trim().toLowerCase();
            if (k && !byName.has(k)) byName.set(k, p);
          });
        }
      }
    } catch (e) {}

    tbody.innerHTML = rows.map((r, i) => {
      const nm = String(r.nome || "Jogador").trim();
      const meta = byName.get(nm.toLowerCase()) || null;
      const avHtml = typeof renderUserAvatarHtml === "function" ? renderUserAvatarHtml(meta?.avatar_url || "", nm, "sz-sm") : "";
      const shopBadge = typeof renderShopAvatarBadgeHtml === "function" ? renderShopAvatarBadgeHtml(meta?.shop_avatar_icon || "") : "";
      const verObj = meta || { name: nm };
      return `<tr><td><strong>#${i + 1}</strong></td><td><div class="csi-identity-inline">${avHtml}<strong>${escapeHtml(nm)}</strong>${renderVerifiedBadgeHtml(verObj)}${shopBadge}</div></td><td>${escapeHtml(r.turma || "Geral")}</td><td style="color:var(--gold); font-weight:900;">${Number(r.pontos_totais || 0)}</td><td>${Number(r.total_palavras || 0)}</td><td>${Number(r.total_matematica || 0)}</td></tr>`;
    }).join("");
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Não foi possível carregar o ranking agora.</td></tr>`;
  }
}

window.addEventListener("popstate", async () => {
  handlingPopState = true;
  try {
    if (routeStack.length > 1) { routeStack.pop(); const target = routeStack[routeStack.length - 1] || "/"; pushBackSentinel(target); await navigateToRoute(target, true, false); }
    else { const fallback = normalizePath(window.location.pathname || "/"); pushBackSentinel(fallback); await navigateToRoute(fallback, true, false); }
  } finally { handlingPopState = false; }
});

window.addEventListener("hashchange", async () => {
  await handleRecoveryCallbackFromUrl();
});

async function initPortal() {
  syncFullscreenButtonLabel();
  attachArenaPointerSelection();
  await loadSessionAndProfile();
  startAuthTokenRefreshLoop();
  syncMenuRoleVisibility();
  await loadPlatformState();

  const handledRecovery = await handleRecoveryCallbackFromUrl();
  if (!handledRecovery) {
    const initialRoute = readInitialRoute();
    routeStack = [initialRoute];
    authLoadedOnce = true;

    await navigateToRoute(initialRoute, true, false);
    await checkPendingOperatorInviteForCurrentUser();
    updateOnlineCounterUi();
    await checkAndDisplayPendingNotifications();
    await restoreMatchIfSavedAfterReload();
  } else {
    authLoadedOnce = true;
  }
}

initPortal();


async function consoleTriggerRecompModal(kind = "recomp") {
  if (!(await assertRoomActionAllowed())) return;
  const cmdType = kind === "math" ? "math" : ((kind === "orientation" || kind === "grammar") ? "orientation" : "recomp");
  const cmdId = Date.now();

  const savedOk = await persistRoomStatePatch({
    lastBroadcastCmd: {
      id: cmdId,
      type: cmdType,
      ts: cmdId
    }
  });

  const evType = cmdType === "math"
    ? "ADMIN_TRIGGER_MATH"
    : (cmdType === "orientation" ? "ADMIN_TRIGGER_ORIENTATION" : "ADMIN_TRIGGER_RECOMP");

  publishRoomEvent({
    room_pin: activeRoomPin,
    event_type: evType,
    player_key: "admin_system",
    player_name: getActionActorLabel(),
    word: cmdType === "recomp" ? "ALL" : null
  }).catch(() => {});

  if (!savedOk) {
    return toast("⚠️ Não foi possível enviar o comando para a sala. Verifique sua conexão.");
  }

  if (cmdType === "math") {
    if (canAccessControlPanel()) recordAdminAuditAction(`Enviou Desafio Matemático para os jogadores da sala ${activeRoomPin}`, "", activeRoomPin, "TRIGGER_MATH");
    return toast("🧮 Desafio Matemático enviado para os jogadores da sala!");
  }
  if (cmdType === "orientation") {
    if (canAccessControlPanel()) recordAdminAuditAction(`Enviou Orientação e Revisão para os jogadores da sala ${activeRoomPin}`, "", activeRoomPin, "TRIGGER_ORIENTATION");
    return toast("📘 Orientação e Revisão enviada para os jogadores da sala!");
  }
  if (canAccessControlPanel()) recordAdminAuditAction(`Enviou Recomposição (2 min + 3 opções) para os jogadores da sala ${activeRoomPin}`, "", activeRoomPin, "TRIGGER_RECOMP");
  toast("🛠️ Tela de Recomposição (2 min + 3 opções) enviada para os jogadores da sala!");
}

async function toggleFocusLandscapeOrientation() {
  try {
    if (screen.orientation && typeof screen.orientation.lock === "function") {
      const currentType = String(screen.orientation.type || "");
      if (currentType.startsWith("landscape")) {
        if (typeof screen.orientation.unlock === "function") screen.orientation.unlock();
        toast("📱 Orientação liberada.");
      } else {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen().catch(() => {});
        }
        await screen.orientation.lock("landscape");
        toast("📱 Modo horizontal ativado para ampliar o caça-palavras!");
      }
      return;
    }
  } catch (e) {}
  toast("📱 Gire o celular na horizontal para ampliar o caça-palavras automaticamente.");
}

async function adminQuickCreateServerRoom(kind = "online") {
  if (!isAdminUser() && !hasModPrivilege("can_create_lock_trash_rooms", 3)) return toast("Apenas Administradores ou Moderadores Seniores podem criar salas.");
  const isBot = kind === "bot";
  const greekNames = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Omega", "Sigma", "Nova", "Prime"];
  const existingPins = new Set((cachedRoomsForAdmin || []).map(r => String(r.pin || "").toUpperCase()));
  const existingLabels = new Set((cachedRoomsForAdmin || []).map(r => String(r.rawLabel || "").toLowerCase()));

  let chosenName = greekNames.find(g => {
    const candidateLabel = isBot ? `BOT - ${g}` : `A24H - ${g}`;
    return !existingLabels.has(candidateLabel.toLowerCase());
  }) || `${Date.now().toString().slice(-3)}`;

  let num = 1;
  let pin = "";
  while (num < 99) {
    const candidate = isBot
      ? `BOT${String(num).padStart(2, "0")}`
      : `A24H${String(num).padStart(2, "0")}`;
    if (!existingPins.has(candidate)) {
      pin = candidate;
      break;
    }
    num++;
  }
  if (!pin) pin = isBot ? `BOT${Math.floor(10 + Math.random() * 89)}` : `A24H${Math.floor(10 + Math.random() * 89)}`;

  const label = isBot ? `BOT - ${chosenName}` : `A24H - ${chosenName}`;
  const storyIdx = Math.floor(Math.random() * STORIES.length);
  const story = STORIES[storyIdx];
  const built = buildWordSearchMatrix(`srv_${pin}_${Date.now()}`, story.words);

  const newState = {
    pin,
    roomLabel: label,
    maxStudents: 200,
    isServerRoom: true,
    isTeacherRoom: false,
    isOfflineServerRoom: isBot,
    createdByRole: "admin",
    started: true,
    ended: false,
    closed: false,
    entriesLocked: false,
    adminLocked: false,
    adminDeleted: false,
    autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
    teacherLastActiveMs: Date.now(),
    mathCycleStartMs: Date.now(),
    stage: 1,
    storyIdx,
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: {},
    players: {},
    removedPlayers: {}
  };

  const res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify({
      pin,
      owner_id: null,
      closed: false,
      admin_locked: false,
      admin_deleted: false,
      state: newState,
      updated_at: new Date().toISOString()
    })
  });

  if (!res.ok) return toast("Falha ao gerar sala de servidor no banco.");

  clearRoomPurgedMark(pin);
  recordAdminAuditAction(`Gerou sala ${isBot ? "Bot" : "Online 24h"}: ${label} (${pin})`, "", pin, "CREATE_SERVER_ROOM");
  await refreshControlPanel();
  toast(`✅ Sala "${label}" (${pin}) gerada com sucesso!`);
}


// =============================================================================
// LOJA DE MOEDAS, INVENTÁRIO, COSMÉTICOS, TEMAS, POWER-UPS & ADMIN (v138)
// =============================================================================
const DEFAULT_SHOP_CATALOG = [
  { id: "avatar_detetive", name: "Avatar Detetive CSI", description: "Ícone exclusivo de investigador no seu perfil.", category: "avatar", price: 40, icon: "🕵️", payload: { emoji: "🕵️" }, stock: null, is_active: true, sort_order: 10 },
  { id: "avatar_coruja", name: "Avatar Coruja Sábia", description: "Símbolo da sabedoria para destacar seu perfil.", category: "avatar", price: 60, icon: "🦉", payload: { emoji: "🦉" }, stock: null, is_active: true, sort_order: 12 },
  { id: "avatar_robo", name: "Avatar Robô Quântico", description: "Estilo futurista de alta tecnologia.", category: "avatar", price: 80, icon: "🤖", payload: { emoji: "🤖" }, stock: null, is_active: true, sort_order: 14 },
  { id: "avatar_coroa", name: "Avatar Campeão Real", description: "Coroa dourada para os líderes do torneio.", category: "avatar", price: 150, icon: "👑", payload: { emoji: "👑" }, stock: null, is_active: true, sort_order: 16 },
  { id: "frame_ouro", name: "Moldura Ouro Imperial", description: "Borda dourada brilhante no seu avatar.", category: "frame", price: 75, icon: "🟡", payload: { border: "#facc15", glow: "rgba(250,204,21,0.55)" }, stock: null, is_active: true, sort_order: 20 },
  { id: "frame_neon", name: "Moldura Ciano Neon", description: "Contorno azul elétrico futurista.", category: "frame", price: 75, icon: "💠", payload: { border: "#38bdf8", glow: "rgba(56,189,248,0.55)" }, stock: null, is_active: true, sort_order: 22 },
  { id: "frame_esmeralda", name: "Moldura Esmeralda", description: "Brilho verde esmeralda de mestre.", category: "frame", price: 90, icon: "💚", payload: { border: "#22c55e", glow: "rgba(34,197,94,0.55)" }, stock: null, is_active: true, sort_order: 24 },
  { id: "title_mestre_palavras", name: "Título: Mestre das Palavras", description: "Exibe a insígnia no seu perfil público.", category: "title", price: 65, icon: "📖", payload: { label: "Mestre das Palavras", color: "#38bdf8" }, stock: null, is_active: true, sort_order: 30 },
  { id: "title_genio_mat", name: "Título: Gênio da Matemática", description: "Exibe a insígnia dourada no seu perfil.", category: "title", price: 85, icon: "🧮", payload: { label: "Gênio da Matemática", color: "#facc15" }, stock: null, is_active: true, sort_order: 32 },
  { id: "title_lenda_csi", name: "Título: Lenda do CSI", description: "Insígnia rara para grandes campeões.", category: "title", price: 180, icon: "🏆", payload: { label: "Lenda do CSI", color: "#f472b6" }, stock: null, is_active: true, sort_order: 34 },
  { id: "theme_neon", name: "Tema Tabuleiro Neon Cyber", description: "Grade do caça-palavras com brilho ciano e roxo.", category: "theme", price: 100, icon: "🌌", payload: { className: "shop-theme-neon" }, stock: null, is_active: true, sort_order: 40 },
  { id: "theme_ouro", name: "Tema Tabuleiro Ouro Real", description: "Grade sofisticada com destaque dourado.", category: "theme", price: 120, icon: "✨", payload: { className: "shop-theme-gold" }, stock: null, is_active: true, sort_order: 42 },
  { id: "theme_matrix", name: "Tema Tabuleiro Matrix", description: "Estilo terminal verde hacker clássico.", category: "theme", price: 110, icon: "🟩", payload: { className: "shop-theme-matrix" }, stock: null, is_active: true, sort_order: 44 },
  { id: "pwr_dica", name: "Power-up: Dica de Palavra", description: "Pisca a dica de uma palavra no tabuleiro somente para você.", category: "powerup", price: 25, icon: "💡", payload: { effect: "hint" }, stock: null, is_active: true, sort_order: 50 },
  { id: "pwr_5050_classes", name: "Power-up: Eliminar 6 Classes", description: "Na classificação de palavras, elimina 6 das 12 classes gramaticais deixando apenas 6.", category: "powerup", price: 40, icon: "✂️", payload: { effect: "eliminate_6_classes" }, stock: null, is_active: true, sort_order: 51 },
  { id: "pwr_tempo", name: "Power-up: +15 Segundos", description: "Adiciona 15 segundos extras ao cronômetro da fase.", category: "powerup", price: 35, icon: "⏱️", payload: { effect: "add_time", seconds: 15 }, stock: null, is_active: true, sort_order: 52 },
  { id: "pwr_escudo", name: "Power-up: Escudo de Erro", description: "Protege você do próximo erro na recomposição.", category: "powerup", price: 50, icon: "🛡️", payload: { effect: "shield" }, stock: null, is_active: true, sort_order: 54 },
  { id: "reward_brinde_escolar", name: "Vale-Brinde Escolar", description: "Troque com a coordenação/professor por um brinde especial.", category: "reward", price: 300, icon: "🎁", payload: { redeemable: true }, stock: 20, is_active: true, sort_order: 60 }
];

const SHOP_CATEGORY_LABELS = {
  avatar: "👤 Avatar",
  frame: "🖼️ Moldura",
  title: "🏷️ Título",
  theme: "🎨 Tema",
  powerup: "⚡ Power-up",
  reward: "🎁 Prêmio Escolar"
};

let cachedShopItems = [...DEFAULT_SHOP_CATALOG];
let cachedUserInventory = [];
let shopActiveCategory = "all";
let shopDbReady = false;
let shopShieldActive = false;

function getInventoryEntry(itemId) {
  return cachedUserInventory.find(it => it.item_id === itemId) || null;
}

function getEquippedShopItemByCategory(category) {
  const entry = cachedUserInventory.find(inv => {
    if (!inv.equipped || Number(inv.quantity || 0) <= 0) return false;
    const item = cachedShopItems.find(s => s.id === inv.item_id);
    return item && item.category === category;
  });
  if (!entry) return null;
  return cachedShopItems.find(s => s.id === entry.item_id) || null;
}

function applyEquippedShopCosmetics() {
  document.body.classList.remove("shop-theme-neon", "shop-theme-gold", "shop-theme-matrix");
  const eqTheme = getEquippedShopItemByCategory("theme");
  const cls = eqTheme?.payload?.className;
  if (cls) document.body.classList.add(cls);

  // Regra obrigatória v160: avatares da loja NUNCA substituem a foto de perfil do usuário
  // e NUNCA ofuscam ou deslocam o selo de conta verificada; atuam apenas como selos discretos.
  if (typeof syncUniversalHeaderAndDrawerAvatars === "function") {
    syncUniversalHeaderAndDrawerAvatars();
  }
  if (typeof syncMemberProfilePhotoSectionUi === "function") {
    syncMemberProfilePhotoSectionUi();
  }
  const legacyBar = document.getElementById("memberEquippedCosmeticBar");
  if (legacyBar) legacyBar.innerHTML = "";
}

async function shopRpcCall(fnName, params = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: "POST",
    headers: { ...getHeaders(true), "Content-Type": "application/json" },
    body: JSON.stringify(params || {})
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error_description || data?.details || `Erro HTTP ${res.status}`);
  }
  return data;
}

async function loadShopCatalogAndInventory(forceRefresh = false) {
  const statusEl = document.getElementById("shopStatusBanner");
  const balEl = document.getElementById("shopCoinsBalance");
  const isInf = !!currentProfile?.infinite_coins;
  const coinsNow = Number(currentProfile?.coins || 0);
  if (balEl) balEl.textContent = isInf ? "🪙 ∞" : `🪙 ${coinsNow}`;

  try {
    const itemsRes = await fetch(`${SUPABASE_URL}/rest/v1/shop_items?select=*&order=sort_order.asc`, {
      headers: getHeaders(!!authSession?.access_token)
    });
    if (itemsRes.ok) {
      const items = await itemsRes.json().catch(() => null);
      if (Array.isArray(items)) {
        cachedShopItems = items;
        shopDbReady = true;
      } else {
        shopDbReady = false;
        cachedShopItems = [...DEFAULT_SHOP_CATALOG];
      }
    } else {
      shopDbReady = false;
      cachedShopItems = [...DEFAULT_SHOP_CATALOG];
    }
  } catch (e) {
    shopDbReady = false;
    cachedShopItems = [...DEFAULT_SHOP_CATALOG];
  }

  if (shopDbReady && authSession?.user?.id) {
    try {
      const invRes = await fetch(
        `${SUPABASE_URL}/rest/v1/user_inventory?select=*&user_id=eq.${encodeURIComponent(authSession.user.id)}`,
        { headers: getHeaders(true) }
      );
      if (invRes.ok) {
        const inv = await invRes.json().catch(() => []);
        if (Array.isArray(inv)) { cachedUserInventory = inv; if (typeof syncInGamePowerupButtons === "function") syncInGamePowerupButtons(); }
      }
      const profRes = await fetch(
        `${SUPABASE_URL}/rest/v1/profiles?select=coins,infinite_coins,unlimited_shop,is_blocked&id=eq.${encodeURIComponent(authSession.user.id)}&limit=1`,
        { headers: getHeaders(true) }
      );
      if (profRes.ok) {
        const profArr = await profRes.json().catch(() => []);
        const prof = Array.isArray(profArr) ? profArr[0] : null;
        if (prof) {
          const freshCoins = Number(prof.coins || 0);
          if (currentProfile) {
            currentProfile.coins = freshCoins;
            currentProfile.infinite_coins = !!prof.infinite_coins;
            currentProfile.unlimited_shop = !!prof.unlimited_shop;
            currentProfile.is_blocked = !!prof.is_blocked;
          }
          const coinTxt = prof.infinite_coins ? "🪙 ∞" : `🪙 ${freshCoins}`;
          if (balEl) balEl.textContent = coinTxt;
          const kpiCoins = document.getElementById("memberKpiCoins");
          if (kpiCoins) kpiCoins.textContent = coinTxt;
        }
      }
    } catch (e) {}
  } else if (!authSession?.user?.id) {
    cachedUserInventory = [];
  }

  if (statusEl) {
    if (!authSession?.user?.id) {
      statusEl.innerHTML = `🔐 <strong>Entre na sua conta</strong> para comprar e equipar itens com suas moedas.`;
    } else if (!shopDbReady) {
      statusEl.innerHTML = `ℹ️ Modo prévia: execute o script <code>update_loja_csi.sql</code> no Supabase para ativar compras reais.`;
    } else {
      statusEl.textContent = `${cachedShopItems.filter(i => i.is_active).length} itens disponíveis na loja • ${cachedUserInventory.filter(i => i.quantity > 0).length} no seu inventário.`;
    }
  }

  applyEquippedShopCosmetics();
  syncInGamePowerupButtons();
  renderShopView();
  renderAdminShopTable();
}

function setShopCategoryFilter(cat) {
  shopActiveCategory = cat || "all";
  document.querySelectorAll("#shopCategoryTabs .sub-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-shop-cat") === shopActiveCategory);
  });
  renderShopView();
}

function renderShopView() {
  const grid = document.getElementById("shopItemsGrid");
  if (!grid) return;

  const activeItems = cachedShopItems.filter(it => it.is_active !== false);
  const filtered = activeItems.filter(it => {
    if (shopActiveCategory === "all") return true;
    if (shopActiveCategory === "profile") return ["avatar", "frame", "title"].includes(it.category);
    if (shopActiveCategory === "inventory") {
      const inv = getInventoryEntry(it.id);
      return inv && Number(inv.quantity || 0) > 0;
    }
    return it.category === shopActiveCategory;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:28px; color:var(--text-muted);">Nenhum item encontrado nesta categoria.</div>`;
    return;
  }

  const coinsNow = Number(currentProfile?.coins || 0);
  grid.innerHTML = filtered.map(it => {
    const inv = getInventoryEntry(it.id);
    const qty = Number(inv?.quantity || 0);
    const isEquipped = !!inv?.equipped && qty > 0;
    const isConsumable = it.category === "powerup" || it.category === "reward";
    const owned = qty > 0;
    const outOfStock = it.stock !== null && it.stock !== undefined && Number(it.stock) <= 0;
    const canAfford = coinsNow >= Number(it.price || 0);
    const catLabel = SHOP_CATEGORY_LABELS[it.category] || it.category;

    let actionHtml = "";
    if (!authSession?.user?.id) {
      actionHtml = `<button type="button" class="btn-ghost btn-xs" style="width:100%;" onclick="navigateToRoute('/entrar')">🔐 Entrar para comprar</button>`;
    } else if (owned && !isConsumable) {
      actionHtml = isEquipped
        ? `<button type="button" class="btn-ghost btn-xs" style="width:100%; border-color:rgba(250,204,21,0.7); color:#fde047;" onclick="equipShopItem('${escapeHtml(it.id)}', false)">✅ Equipado (Remover)</button>`
        : `<button type="button" class="btn-primary btn-xs" style="width:100%;" onclick="equipShopItem('${escapeHtml(it.id)}', true)">✨ Equipar</button>`;
    } else {
      const btnLabel = outOfStock ? "Esgotado" : `🪙 Comprar (${it.price})`;
      const disabledAttr = outOfStock ? "disabled" : "";
      const extraQty = owned ? `<div style="font-size:0.75rem; color:#4ade80; font-weight:800; margin-bottom:4px;">🎒 Você possui: ${qty}x</div>` : "";
      actionHtml = `${extraQty}<button type="button" class="${canAfford && !outOfStock ? "btn-gold" : "btn-ghost"} btn-xs" style="width:100%;" ${disabledAttr} onclick="buyShopItem('${escapeHtml(it.id)}')">${btnLabel}</button>`;
    }

    const stockBadge = it.stock !== null && it.stock !== undefined
      ? `<span style="font-size:0.72rem; color:${outOfStock ? "#f87171" : "#94a3b8"};">Estoque: ${it.stock}</span>`
      : "";

    return `
      <div class="shop-card ${owned ? "owned" : ""} ${isEquipped ? "equipped" : ""}">
        <div>
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:8px;">
            <div class="shop-card-icon">${escapeHtml(it.icon || "🎁")}</div>
            <div style="min-width:0;">
              <div style="font-size:0.72rem; font-weight:800; color:#38bdf8; text-transform:uppercase;">${escapeHtml(catLabel)}</div>
              <div style="font-size:0.98rem; font-weight:900; color:#f8fafc; line-height:1.2;">${escapeHtml(it.name)}</div>
              ${stockBadge}
            </div>
          </div>
          <p style="margin:0; font-size:0.82rem; color:#cbd5e1; line-height:1.35;">${escapeHtml(it.description || "")}</p>
        </div>
        <div style="margin-top:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-weight:900; color:#fde047; font-size:0.95rem;">🪙 ${Number(it.price || 0)}</span>
            ${owned && !isConsumable ? `<span style="font-size:0.72rem; font-weight:800; color:#4ade80;">✓ Adquirido</span>` : ""}
          </div>
          ${actionHtml}
        </div>
      </div>
    `;
  }).join("");
}

async function buyShopItem(itemId) {
  if (!authSession?.user?.id) {
    toast("Faça login para comprar itens na loja.");
    return;
  }
  if (!shopDbReady) {
    toast("Execute o arquivo update_loja_csi.sql no Supabase para ativar as compras.");
    return;
  }
  const _shopItem = (typeof cachedShopItems !== "undefined" && Array.isArray(cachedShopItems)) ? cachedShopItems.find(function(s){ return String(s && s.id) === String(itemId); }) : null;
  const _itemPrice = Number(_shopItem && _shopItem.price != null ? _shopItem.price : 0);
  const _knownCoins = Number((typeof currentProfile !== "undefined" && currentProfile && currentProfile.coins != null) ? currentProfile.coins : NaN);
  const _isInfiniteCoins = !!(typeof currentProfile !== "undefined" && currentProfile && (currentProfile.infinite_coins || currentProfile.unlimited_shop));
  if (!_isInfiniteCoins && !Number.isNaN(_itemPrice) && _itemPrice > 0 && !Number.isNaN(_knownCoins) && _knownCoins < _itemPrice) {
    toast(
`
Saldo insuficiente: você tem ${_knownCoins} moedas e o item custa ${_itemPrice}.
`
);
    return;
  }
  try {
    const data = await shopRpcCall("shop_purchase_item", { p_item_id: itemId });
    if (data && typeof data.coins === "number") {
      if (currentProfile) currentProfile.coins = Number(data.coins);
      const balEl = document.getElementById("shopCoinsBalance");
      if (balEl) balEl.textContent = `🪙 ${data.coins}`;
      const qBalEl = document.getElementById("quickShopCoinsBalance");
      if (qBalEl) qBalEl.textContent = `🪙 ${data.coins}`;
      const kpiCoins = document.getElementById("memberKpiCoins");
      if (kpiCoins) kpiCoins.textContent = `🪙 ${data.coins}`;
    }
    toast("Compra realizada com sucesso! 🎉");
    await loadShopCatalogAndInventory(true);
  } catch (err) {
    toast(err?.message || "Não foi possível concluir a compra.");
  }
}

async function equipShopItem(itemId, equip = true) {
  if (!authSession?.user?.id) return;
  try {
    await shopRpcCall("shop_equip_item", { p_item_id: itemId, p_equip: !!equip });
    toast(equip ? "Item equipado! ✨" : "Item removido.");
    await loadShopCatalogAndInventory(true);
  } catch (err) {
    toast(err?.message || "Erro ao equipar item.");
  }
}

async function useShopPowerup(itemId) {
  if (!authSession?.user?.id || !shopDbReady) {
    toast("Faça login para usar power-ups da loja.");
    return false;
  }
  try {
    const data = await shopRpcCall("shop_consume_powerup", { p_item_id: itemId });
    const inv = getInventoryEntry(itemId);
    if (inv && data && typeof data.remaining === "number") inv.quantity = data.remaining;
    const item = cachedShopItems.find(s => s.id === itemId);
    const effect = item?.payload?.effect;
    if (effect === "add_time") {
      const secs = Number(item?.payload?.seconds || 15);
      if (typeof stageTimeRemaining === "number") stageTimeRemaining += secs;
      toast(`⏱️ +${secs} segundos adicionados!`);
    } else if (effect === "shield") {
      shopShieldActive = true;
      toast("🛡️ Escudo de Erro ativado para a próxima tentativa!");
    } else if (effect === "lock_round_30s") {
      const secs = Number(item?.payload?.durationSeconds || 30);
            window.__csiLastLocalLockIssuedAt = Date.now();
            window.__csiLastLocalLockRoomPin = String(activeRoomPin || "").trim().toUpperCase();
            window.__csiIsSelfRoundLocker = true;
            powerupRoundLockUntilMs = 0;
      if (typeof activeRoomPin === "string" && activeRoomPin && typeof publishRoomEvent === "function") {
        const _curPlayer = (typeof getCurrentPlayerRecord === "function") ? getCurrentPlayerRecord() : null;
        const _pKey = _curPlayer?.key || _curPlayer?.id || authSession?.user?.id || "player";
        const _pName = String(
          _curPlayer?.name || _curPlayer?.player_name || _curPlayer?.nick ||
          authSession?.user?.user_metadata?.full_name || authSession?.user?.user_metadata?.name || "Jogador"
        ).trim() || "Jogador";
        const _pBadge = String(
          _curPlayer?.badge || _curPlayer?.seal || _curPlayer?.selo || _curPlayer?.title || ""
        ).trim();
        await publishRoomEvent({
          room_pin: activeRoomPin,
          event_type: "POWERUP_LOCK_ROUND",
          player_key: _pKey,
          player_name: _pName,
          player_badge: _pBadge,
          bonus_points: secs
        });
      }
      toast(`🔒 Bloqueio de rodada ativado por ${secs}s!`);
    } else if (effect === "math_doubt") {
      const secs = Number(item?.payload?.durationSeconds || 12);
      if (typeof activeRoomPin === "string" && activeRoomPin && typeof publishRoomEvent === "function") {
        await publishRoomEvent({
          room_pin: activeRoomPin,
          event_type: "POWERUP_MATH_DOUBT",
          player_key: authSession?.user?.id || "player",
          duration_seconds: secs
        });
      }
      toast(`🧮 Matemática da Dúvida ativada (${secs}s)!`);
    } else if (effect === "steal_word") {
      if (typeof activeRoomPin === "string" && activeRoomPin && typeof publishRoomEvent === "function") {
        await publishRoomEvent({
          room_pin: activeRoomPin,
          event_type: "POWERUP_STEAL_WORD",
          player_key: authSession?.user?.id || "player"
        });
      }
      toast("🕵️ Rouba Palavra ativado!");
    } else if (effect) {
      toast(`⚡ ${item?.name || itemId} ativado!`);
    }
    return true;
  } catch (err) {
    toast(err?.message || "Não foi possível usar o power-up.");
    return false;
  }
}

function renderAdminShopTable() {
  const tbody = document.getElementById("adminShopItemsTbody");
  if (!tbody) return;
  if (!cachedShopItems.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Nenhum item cadastrado na loja.</td></tr>`;
    return;
  }
  tbody.innerHTML = cachedShopItems.map(it => `
    <tr>
      <td><strong>${escapeHtml(it.icon || "🎁")} ${escapeHtml(it.name)}</strong><br><span style="font-size:0.75rem; color:#94a3b8;">${escapeHtml(it.id)}</span></td>
      <td>${escapeHtml(SHOP_CATEGORY_LABELS[it.category] || it.category)}</td>
      <td style="color:#fde047; font-weight:800;">🪙 ${Number(it.price || 0)}</td>
      <td>${it.stock === null || it.stock === undefined ? "Ilimitado" : Number(it.stock)}</td>
      <td>${it.is_active !== false ? '<span style="color:#4ade80; font-weight:800;">Ativo</span>' : '<span style="color:#f87171;">Oculto</span>'}</td>
      <td style="white-space:nowrap;">
        <button type="button" class="btn-ghost btn-xs" onclick="editAdminShopItem('${escapeHtml(it.id)}')">✏️ Editar</button>
        <button type="button" class="btn-danger btn-xs" onclick="deleteAdminShopItem('${escapeHtml(it.id)}')">🗑️</button>
      </td>
    </tr>
  `).join("");
}

function resetAdminShopForm() {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setVal("adminShopIdInput", "");
  setVal("adminShopNameInput", "");
  setVal("adminShopCategorySelect", "reward");
  setVal("adminShopPriceInput", "50");
  setVal("adminShopIconInput", "🎁");
  setVal("adminShopStockInput", "");
  setVal("adminShopDescInput", "");
  setVal("adminShopPayloadInput", "");
  const chk = document.getElementById("adminShopActiveChk");
  if (chk) chk.checked = true;
}

function editAdminShopItem(itemId) {
  const it = cachedShopItems.find(x => x.id === itemId);
  if (!it) return;
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setVal("adminShopIdInput", it.id);
  setVal("adminShopNameInput", it.name || "");
  setVal("adminShopCategorySelect", it.category || "reward");
  setVal("adminShopPriceInput", String(it.price ?? 50));
  setVal("adminShopIconInput", it.icon || "🎁");
  setVal("adminShopStockInput", it.stock === null || it.stock === undefined ? "" : String(it.stock));
  setVal("adminShopDescInput", it.description || "");
  setVal("adminShopPayloadInput", it.payload ? JSON.stringify(it.payload) : "");
  const chk = document.getElementById("adminShopActiveChk");
  if (chk) chk.checked = it.is_active !== false;
  document.getElementById("adminShopIdInput")?.focus();
}

async function saveAdminShopItem() {
  if (!isAdminUser()) {
    toast("Apenas administradores podem gerenciar a loja.", "error");
    return;
  }
  const id = String(document.getElementById("adminShopIdInput")?.value || "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  const name = String(document.getElementById("adminShopNameInput")?.value || "").trim();
  const category = String(document.getElementById("adminShopCategorySelect")?.value || "reward");
  const price = Math.max(0, parseInt(document.getElementById("adminShopPriceInput")?.value || "0", 10) || 0);
  const icon = String(document.getElementById("adminShopIconInput")?.value || "🎁").trim() || "🎁";
  const stockRaw = String(document.getElementById("adminShopStockInput")?.value || "").trim();
  const stock = stockRaw === "" ? null : Math.max(0, parseInt(stockRaw, 10) || 0);
  const description = String(document.getElementById("adminShopDescInput")?.value || "").trim();
  const payloadRaw = String(document.getElementById("adminShopPayloadInput")?.value || "").trim();
  const isActive = !!document.getElementById("adminShopActiveChk")?.checked;

  if (!id || !name) {
    toast("Preencha o ID único e o Nome do item.", "warning");
    return;
  }
  let payload = {};
  if (payloadRaw) {
    try { payload = JSON.parse(payloadRaw); }
    catch (e) { toast("Config JSON inválido.", "error"); return; }
  }

  try {
    await shopRpcCall("shop_admin_upsert_item", {
      p_id: id,
      p_name: name,
      p_description: description,
      p_category: category,
      p_price: price,
      p_icon: icon,
      p_payload: payload,
      p_stock: stock,
      p_is_active: isActive,
      p_sort_order: 100
    });
    toast("Item salvo na loja com sucesso!");
    resetAdminShopForm();
    await loadShopCatalogAndInventory(true);
  } catch (err) {
    toast(err?.message || "Erro ao salvar item (verifique se rodou update_loja_csi.sql).");
  }
}

async function deleteAdminShopItem(itemId) {
  if (!isAdminUser()) return;
  if (!confirm(`Excluir o item "${itemId}" da loja?`)) return;
  try {
    await shopRpcCall("shop_admin_delete_item", { p_id: itemId });
    toast("Item excluído da loja.");
    await loadShopCatalogAndInventory(true);
  } catch (err) {
    toast(err?.message || "Erro ao excluir item.");
  }
}

window.loadShopCatalogAndInventory = loadShopCatalogAndInventory;
window.setShopCategoryFilter = setShopCategoryFilter;
window.buyShopItem = buyShopItem;
window.equipShopItem = equipShopItem;
window.useShopPowerup = useShopPowerup;
window.resetAdminShopForm = resetAdminShopForm;
window.editAdminShopItem = editAdminShopItem;
window.saveAdminShopItem = saveAdminShopItem;
window.deleteAdminShopItem = deleteAdminShopItem;

function syncInGamePowerupButtons() {
  const hideShop = typeof isInstitutionalTeacherAccount === "function" && isInstitutionalTeacherAccount();
  const hintQty = Number(getInventoryEntry("pwr_dica")?.quantity || 0);
  const timeQty = Number(getInventoryEntry("pwr_tempo")?.quantity || 0);
  const shieldQty = Number(getInventoryEntry("pwr_escudo")?.quantity || 0);
  const elimQty = Number(getInventoryEntry("pwr_5050_classes")?.quantity || 0);

  const hintQtyEl = document.getElementById("arenaHintPowerupQty");
  if (hintQtyEl) hintQtyEl.textContent = String(hintQty);
  const hintBtn = document.getElementById("btnArenaUseHintPowerup");
  if (hintBtn) {
    hintBtn.classList.toggle("hidden", hideShop);
    hintBtn.style.opacity = hintQty > 0 ? "1" : "0.75";
  }
  const timeQtyEl = document.getElementById("arenaTimePowerupQty");
  if (timeQtyEl) timeQtyEl.textContent = String(timeQty);
  const timeBtn = document.getElementById("btnArenaUseTimePowerup");
  if (timeBtn) {
    timeBtn.classList.toggle("hidden", hideShop);
    timeBtn.style.opacity = timeQty > 0 ? "1" : "0.75";
  }
  const shieldQtyEl = document.getElementById("arenaShieldPowerupQty");
  if (shieldQtyEl) shieldQtyEl.textContent = shopShieldActive ? "ATIVO" : String(shieldQty);
  const shieldBtn = document.getElementById("btnArenaUseShieldPowerup");
  if (shieldBtn) {
    shieldBtn.classList.toggle("hidden", hideShop);
    shieldBtn.style.opacity = (shieldQty > 0 || shopShieldActive) ? "1" : "0.75";
  }
  const quickArenaBtn = document.getElementById("btnArenaQuickShop");
  if (quickArenaBtn) quickArenaBtn.classList.toggle("hidden", hideShop);
  const quickThemesBtn = document.getElementById("btnArenaQuickThemes");
  if (quickThemesBtn) quickThemesBtn.classList.toggle("hidden", hideShop);

  const elimQtyEl = document.getElementById("quizElim6PowerupQty");
  if (elimQtyEl) elimQtyEl.textContent = String(elimQty);
  const elimRow = document.getElementById("quizPowerupRow");
  const elimBtn = document.getElementById("btnQuizUseElim6Powerup");
  if (elimRow) {
    const isGrammarMode = typeof activeQuizQuestionMode === "undefined" || activeQuizQuestionMode !== "indicativo";
    elimRow.classList.toggle("hidden", !isGrammarMode || hideShop);
  }
  if (elimBtn) {
    const remaining = Array.isArray(GRAMMAR_CLASSES)
      ? GRAMMAR_CLASSES.filter(c => !quizWrongSet?.has(c)).length
      : 12;
    elimBtn.disabled = remaining <= 6;
    elimBtn.style.opacity = elimQty > 0 && remaining > 6 ? "1" : "0.75";
  }
  renderQuickShopModal();

  const extraWrap = document.getElementById("arenaExtraPowerupsWrap");
  if (extraWrap) {
    if (hideShop) {
      extraWrap.innerHTML = "";
      extraWrap.classList.add("hidden");
    } else {
      extraWrap.classList.remove("hidden");
      const builtInIds = new Set(["pwr_dica", "pwr_tempo", "pwr_escudo", "pwr_5050_classes"]);
      let extraPowerups = (Array.isArray(cachedShopItems) ? cachedShopItems : []).filter(
        it => it && it.category === "powerup" && it.is_active !== false && !builtInIds.has(it.id)
      );
      if (!extraPowerups.length) {
        extraPowerups = [
          { id: "pwr_bloqueio_30s", name: "Bloqueio de 30s", icon: "🔒", description: "Bloqueia rodada por 30s" },
          { id: "pwr_matematica_duvida", name: "Matemática da Dúvida", icon: "🧮", description: "Ativa desafio matemático" },
          { id: "pwr_roubo_palavra", name: "Rouba Palavra", icon: "🕵️", description: "Rouba palavra na partida" }
        ];
      }
      extraWrap.innerHTML = extraPowerups.map(it => {
        const qty = Number(getInventoryEntry(it.id)?.quantity || 0);
        const icon = escapeHtml(it.icon || "⚡");
        const shortName = escapeHtml(String(it.name || it.id).replace(/^Power-up:\s*/i, ""));
        const safeId = escapeHtml(it.id);
        const titleTxt = escapeHtml(it.description || it.name || it.id);
        const disabledAttr = qty <= 0 ? "disabled" : "";
        const opacityVal = qty > 0 ? "1" : "0.65";
        return `<button type="button" class="btn-gold btn-xs" style="opacity:${opacityVal};" ${disabledAttr} onclick="triggerExtraShopPowerup('${safeId}')" title="${titleTxt}">${icon} ${shortName} (${qty})</button>`;
      }).join("");
    }
  }
}

const extraPowerupInFlight = new Set();
async function triggerExtraShopPowerup(itemId) {
  if (!itemId || extraPowerupInFlight.has(itemId)) return;
  extraPowerupInFlight.add(itemId);
  try {
    const ok = await useShopPowerup(itemId);
    if (ok) {
      if (typeof syncInGamePowerupButtons === "function") syncInGamePowerupButtons();
      if (typeof renderShopUi === "function") renderShopUi();
    }
  } finally {
    extraPowerupInFlight.delete(itemId);
  }
}
window.triggerExtraShopPowerup = triggerExtraShopPowerup;

let quickShopActiveTab = "powerups";

function setQuickShopTab(tab) {
  quickShopActiveTab = tab === "themes" ? "themes" : "powerups";
  document.getElementById("qsTabPowerups")?.classList.toggle("active", quickShopActiveTab === "powerups");
  document.getElementById("qsTabThemes")?.classList.toggle("active", quickShopActiveTab === "themes");
  renderQuickShopModal();
}

async function openQuickShopModal(tab = "powerups") {
  if (typeof isInstitutionalTeacherAccount === "function" && isInstitutionalTeacherAccount()) {
    toast("A loja não está disponível para contas institucionais de professor.");
    return;
  }
  quickShopActiveTab = tab === "themes" ? "themes" : "powerups";
  document.getElementById("qsTabPowerups")?.classList.toggle("active", quickShopActiveTab === "powerups");
  document.getElementById("qsTabThemes")?.classList.toggle("active", quickShopActiveTab === "themes");
  document.getElementById("quickShopModal")?.classList.remove("hidden");
  await loadShopCatalogAndInventory(true);
  renderQuickShopModal();
}

function closeQuickShopModal() {
  document.getElementById("quickShopModal")?.classList.add("hidden");
}

function renderQuickShopModal() {
  const modal = document.getElementById("quickShopModal");
  const grid = document.getElementById("quickShopItemsGrid");
  const balEl = document.getElementById("quickShopCoinsBalance");
  if (!grid || !modal || modal.classList.contains("hidden")) return;

  const isInf = !!currentProfile?.infinite_coins;
  const coinsNow = Number(currentProfile?.coins || 0);
  if (balEl) balEl.textContent = isInf ? "🪙 ∞" : `🪙 ${coinsNow}`;

  const targetCat = quickShopActiveTab === "themes" ? "theme" : "powerup";
  const items = cachedShopItems.filter(it => it.is_active !== false && it.category === targetCat);
  if (!items.length) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; color:#94a3b8; padding:16px;">Nenhum item disponível nesta aba.</div>`;
    return;
  }

  grid.innerHTML = items.map(it => {
    const inv = getInventoryEntry(it.id);
    const qty = Number(inv?.quantity || 0);
    const isEquipped = !!inv?.equipped && qty > 0;
    const canAfford = isInf || !!currentProfile?.unlimited_shop || coinsNow >= Number(it.price || 0);

    let btnHtml = "";
    if (!authSession?.user?.id) {
      btnHtml = `<button type="button" class="btn-ghost btn-xs" style="width:100%;" onclick="closeQuickShopModal(); navigateToRoute('/entrar');">🔐 Entrar</button>`;
    } else if (targetCat === "theme" && qty > 0) {
      btnHtml = isEquipped
        ? `<button type="button" class="btn-ghost btn-xs" style="width:100%; border-color:rgba(250,204,21,0.7); color:#fde047;" onclick="equipShopItem('${escapeHtml(it.id)}', false)">✅ Equipado (Remover)</button>`
        : `<button type="button" class="btn-primary btn-xs" style="width:100%;" onclick="equipShopItem('${escapeHtml(it.id)}', true)">✨ Equipar Tema</button>`;
    } else {
      btnHtml = `<button type="button" class="${canAfford ? "btn-gold" : "btn-ghost"} btn-xs" style="width:100%;" onclick="buyShopItem('${escapeHtml(it.id)}')">🪙 Comprar (${Number(it.price || 0)})</button>`;
    }

    return `
      <div class="shop-card ${qty > 0 ? "owned" : ""} ${isEquipped ? "equipped" : ""}" style="padding:12px;">
        <div>
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
            <span style="font-size:1.5rem;">${escapeHtml(it.icon || "⚡")}</span>
            <div style="font-weight:900; font-size:0.9rem; color:#f8fafc; line-height:1.2;">${escapeHtml(it.name)}</div>
          </div>
          <p style="margin:0 0 8px 0; font-size:0.78rem; color:#cbd5e1; line-height:1.3;">${escapeHtml(it.description || "")}</p>
        </div>
        <div>
          ${targetCat === "powerup" ? `<div style="font-size:0.75rem; color:#4ade80; font-weight:800; margin-bottom:5px;">🎒 No inventário: ${qty}x</div>` : ""}
          ${btnHtml}
        </div>
      </div>
    `;
  }).join("");
}

window.setQuickShopTab = setQuickShopTab;

async function useArenaWordHintPowerup() {
  if (!activeRoomState) {
    toast("Entre em uma partida ativa para usar a Dica de Palavra.");
    return;
  }
  const hintQty = Number(getInventoryEntry("pwr_dica")?.quantity || 0);
  if (hintQty <= 0) {
    toast("Você não tem Dicas de Palavra. Abrindo a Loja Rápida...");
    openQuickShopModal();
    return;
  }
  const story = (Array.isArray(STORIES) && STORIES.length)
    ? STORIES[(Number(activeRoomState.storyIdx || 0)) % STORIES.length]
    : null;
  const wordSource = Array.isArray(story?.words) && story.words.length
    ? story.words
    : (Array.isArray(activeRoomState.wordPlacements) ? activeRoomState.wordPlacements : []);
  if (!wordSource.length) {
    toast("Nenhuma palavra carregada no tabuleiro ainda.");
    return;
  }
  const claimed = activeRoomState.claimedWords || {};
  const remaining = wordSource.filter(w => {
    const clean = String(w?.word || "").trim().toUpperCase();
    return clean && !claimed[clean] && !claimed[w?.word];
  });
  if (!remaining.length) {
    toast("Todas as palavras desta fase já foram encontradas!");
    return;
  }
  const ok = await useShopPowerup("pwr_dica");
  if (!ok) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  const rawWord = String(pick.word || "").trim();
  const wordUpper = rawWord.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  const coordKey = typeof resolveWordInitialCoord === "function" ? resolveWordInitialCoord(wordUpper) : null;
  if (typeof blinkWordInitialOnBoard === "function") {
    blinkWordInitialOnBoard(wordUpper, pick.display || rawWord || wordUpper);
  }
  if (coordKey) {
    const [r, c] = coordKey.split(",").map(Number);
    toast(`💡 Dica: "${pick.display || rawWord}" começa na linha ${r + 1}, coluna ${c + 1} (piscando só para você)!`);
  } else {
    toast(`💡 Dica ativada para "${pick.display || rawWord}"!`);
  }
  syncInGamePowerupButtons();
}

async function useArenaTimePowerup() {
  if (!activeRoomState) {
    toast("Entre em uma partida ativa para usar +15 Segundos.");
    return;
  }
  const qty = Number(getInventoryEntry("pwr_tempo")?.quantity || 0);
  if (qty <= 0) {
    toast("Você não tem +15 Segundos. Abrindo a Loja Rápida...");
    openQuickShopModal();
    return;
  }
  const ok = await useShopPowerup("pwr_tempo");
  if (!ok) return;
  if (activeRoomState && typeof activeRoomState.mathCycleStartMs === "number") {
    activeRoomState.mathCycleStartMs += 15000;
  }
  syncInGamePowerupButtons();
}

async function useArenaShieldPowerup() {
  if (!activeRoomState) {
    toast("Entre em uma partida ativa para usar o Escudo de Erro.");
    return;
  }
  if (shopShieldActive) {
    toast("🛡️ Seu Escudo de Erro já está ativo!");
    return;
  }
  const qty = Number(getInventoryEntry("pwr_escudo")?.quantity || 0);
  if (qty <= 0) {
    toast("Você não tem Escudo de Erro. Abrindo a Loja Rápida...");
    openQuickShopModal();
    return;
  }
  const ok = await useShopPowerup("pwr_escudo");
  if (!ok) return;
  shopShieldActive = true;
  syncInGamePowerupButtons();
}

async function useQuizEliminate6ClassesPowerup() {
  if (!activeQuizItem) return;
  if (activeQuizQuestionMode === "indicativo") {
    toast("Este power-up é exclusivo para as 12 classes gramaticais.");
    return;
  }
  const elimQty = Number(getInventoryEntry("pwr_5050_classes")?.quantity || 0);
  if (elimQty <= 0) {
    toast("Você não tem 'Eliminar 6 Classes'. Abrindo a Loja Rápida...");
    openQuickShopModal();
    return;
  }
  const expected = activeQuizExpectedAnswer || activeQuizItem.cls;
  const availableWrong = GRAMMAR_CLASSES.filter(c => c !== expected && !quizWrongSet.has(c));
  const currentActiveCount = GRAMMAR_CLASSES.filter(c => !quizWrongSet.has(c)).length;
  if (currentActiveCount <= 6 || availableWrong.length === 0) {
    toast("Já existem 6 ou menos opções disponíveis.", "info");
    return;
  }
  const ok = await useShopPowerup("pwr_5050_classes");
  if (!ok) return;

  const toRemoveCount = Math.min(6, currentActiveCount - 6, availableWrong.length);
  const shuffledWrong = typeof shuffleArray === "function"
    ? shuffleArray([...availableWrong])
    : [...availableWrong].sort(() => Math.random() - 0.5);
  shuffledWrong.slice(0, toRemoveCount).forEach(cls => quizWrongSet.add(cls));

  renderGrammarChoiceButtons();
  toast(`✂️ ${toRemoveCount} classes erradas eliminadas! Restaram 6 opções.`, "success");
}

window.syncInGamePowerupButtons = syncInGamePowerupButtons;
window.useArenaWordHintPowerup = useArenaWordHintPowerup;
window.useQuizEliminate6ClassesPowerup = useQuizEliminate6ClassesPowerup;
window.openQuickShopModal = openQuickShopModal;
window.closeQuickShopModal = closeQuickShopModal;
window.useArenaTimePowerup = useArenaTimePowerup;
window.useArenaShieldPowerup = useArenaShieldPowerup;


// =============================================================================
// CENTRAL SUPER ADMIN: MEMBROS, CONTAS, INVENTÁRIO, BLOQUEIO & PROTEÇÃO MASTER (v145)
// =============================================================================
const SUPER_ADMIN_MASTER_EMAIL = "fernandosantosgastao@gmail.com";

function isSuperAdminMasterUser() {
  const em = String(authSession?.user?.email || currentProfile?.email || "").trim().toLowerCase();
  return !!(authSession && (em === SUPER_ADMIN_MASTER_EMAIL || currentProfile?.is_super_master));
}

function switchSuperMemberTab(tabKey) {
  ["profile", "inventory", "access"].forEach(k => {
    const cap = k.charAt(0).toUpperCase() + k.slice(1);
    document.getElementById(`smTab${cap}`)?.classList.toggle("hidden", k !== tabKey);
    document.getElementById(`smTab${cap}Btn`)?.classList.toggle("active", k === tabKey);
  });
}

function toggleSuperMemberPageCheckboxes(allowAll) {
  document.querySelectorAll(".sm-page-chk").forEach(chk => {
    chk.disabled = !!allowAll;
    if (allowAll) chk.checked = true;
  });
}

async function openSuperMemberModal(userId) {
  if (!isAdminUser()) return toast("Apenas administradores podem gerenciar membros.");
  const u = (cachedUsersForAdmin || []).find(x => String(x.id) === String(userId));
  if (!u) return toast("Membro não encontrado.");

  const isTargetMaster = !!u.is_super_master || String(u.email || "").toLowerCase() === SUPER_ADMIN_MASTER_EMAIL;
  if (isTargetMaster && !isSuperAdminMasterUser()) {
    return toast("🔒 Proteção Super Admin Master: você não pode alterar esta conta.");
  }

  document.getElementById("superMemberTargetId").value = u.id;
  document.getElementById("superMemberModalTitle").textContent = `${u.full_name || "Usuário"}${isTargetMaster ? " 👑 (SUPER MASTER)" : ""}`;
  document.getElementById("superMemberModalSub").textContent = `${u.email || ""} • ID: ${u.id}`;

  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };

  setVal("smFullNameInput", u.full_name || "");
  setVal("smEmailInput", u.email || "");
  setVal("smRoleSelect", normalizeCanonicalRole(u.role || "user"));
  setVal("smNewPasswordInput", "");
  const uBadgeInfo = extractObjectVerificationBadgesInfo(u);
  smSelectedBadgeIds = [...uBadgeInfo.badgeIds];
  setChk("smVerifiedChk", smSelectedBadgeIds.length > 0);
  setVal("smMaxVisibleBadgesSelect", uBadgeInfo.maxVisible === null ? "" : String(uBadgeInfo.maxVisible));
  populateBadgeSelectElement("smVerifiedBadgeSelect", smSelectedBadgeIds[0] || "");
  renderSuperMemberBadgeVisualPicker();
  setChk("smCanPublishChk", !!(u.can_publish_blog || u.can_publish_posts));
  setChk("smBlockedChk", !!u.is_blocked);
  setVal("smBlockedReasonInput", u.blocked_reason || "");

  setVal("smCoinsInput", String(Number(u.coins || 0)));
  setChk("smInfiniteCoinsChk", !!u.infinite_coins);
  setChk("smUnlimitedShopChk", !!u.unlimited_shop);

  const roleSel = document.getElementById("smRoleSelect");
  const blkChk = document.getElementById("smBlockedChk");
  const delBtn = document.getElementById("smDeleteAccountBtn");
  if (roleSel) roleSel.disabled = isTargetMaster;
  if (blkChk) blkChk.disabled = isTargetMaster;
  if (delBtn) delBtn.classList.toggle("hidden", isTargetMaster);

  const allowedPages = Array.isArray(u.allowed_pages) ? u.allowed_pages : ["*"];
  const isAllPages = allowedPages.includes("*");
  setChk("smAllowAllPagesChk", isAllPages);
  document.querySelectorAll(".sm-page-chk").forEach(chk => {
    chk.checked = isAllPages || allowedPages.includes(chk.value);
    chk.disabled = isAllPages;
  });

  const privs = (u.custom_privileges && typeof u.custom_privileges === "object") ? u.custom_privileges : {};
  setChk("smPrivManageMembers", !!privs.manage_members);
  setChk("smPrivManageShop", !!privs.manage_shop);
  setChk("smPrivManageRooms", !!privs.manage_rooms);
  setChk("smPrivManageBlog", !!privs.manage_blog);

  const modBool = (k) => (Object.prototype.hasOwnProperty.call(privs, k) ? privs[k] !== false : true);
  setChk("smModPrivViewAudit", modBool("can_view_audit"));
  setChk("smModPrivSendHints", modBool("can_send_hints"));
  setChk("smModPrivModerateOnline", modBool("can_moderate_online_rooms"));
  setChk("smModPrivEditStories", modBool("can_edit_stories"));
  setChk("smModPrivDeleteComments", modBool("can_delete_comments"));
  setChk("smModPrivCreateLockTrashRooms", modBool("can_create_lock_trash_rooms"));
  setChk("smModPrivReviewSchools", modBool("can_review_schools"));
  setChk("smModPrivViewMembers", modBool("can_view_members"));
  if (typeof syncSuperMemberModPrivilegesVisibility === "function") {
    syncSuperMemberModPrivilegesVisibility();
  }

  const sel = document.getElementById("smGrantItemSelect");
  if (sel) {
    sel.innerHTML = (cachedShopItems || DEFAULT_SHOP_CATALOG).map(it =>
      `<option value="${escapeHtml(it.id)}">${escapeHtml(it.icon || "🎁")} ${escapeHtml(it.name)} (🪙 ${Number(it.price || 0)})</option>`
    ).join("");
  }

  switchSuperMemberTab("profile");
  document.getElementById("superMemberModal")?.classList.remove("hidden");
  await loadTargetMemberInventoryForAdmin(u.id);
}

function closeSuperMemberModal() {
  document.getElementById("superMemberModal")?.classList.add("hidden");
}

async function loadTargetMemberInventoryForAdmin(userId) {
  const listEl = document.getElementById("smInventoryList");
  if (!listEl) return;
  listEl.innerHTML = `<div style="color:#94a3b8; font-size:0.82rem;">Carregando inventário...</div>`;
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/user_inventory?select=*&user_id=eq.${encodeURIComponent(userId)}`,
      { headers: getHeaders(true) }
    );
    const items = res.ok ? await res.json().catch(() => []) : [];
    if (!Array.isArray(items) || !items.length) {
      listEl.innerHTML = `<div style="color:#94a3b8; font-size:0.82rem;">Nenhum item no inventário deste membro.</div>`;
      return;
    }
    listEl.innerHTML = items.map(inv => {
      const meta = (cachedShopItems || DEFAULT_SHOP_CATALOG).find(s => s.id === inv.item_id) || { name: inv.item_id, icon: "🎁" };
      const safeItem = escapeJsSingle(inv.item_id);
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 10px; border-radius:10px; background:rgba(15,23,42,0.85); border:1px solid rgba(148,163,184,0.2);">
          <div>
            <strong>${escapeHtml(meta.icon || "🎁")} ${escapeHtml(meta.name)}</strong>
            <span style="font-size:0.78rem; color:#4ade80; font-weight:800; margin-left:6px;">${Number(inv.quantity || 0)}x</span>
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn-ghost btn-xs" onclick="adminAdjustMemberInventory('${safeItem}', 1)">+1</button>
            <button type="button" class="btn-ghost btn-xs" onclick="adminAdjustMemberInventory('${safeItem}', -1)">-1</button>
            <button type="button" class="btn-danger btn-xs" onclick="adminAdjustMemberInventory('${safeItem}', 0, 0)">🗑️</button>
          </div>
        </div>
      `;
    }).join("");
  } catch (e) {
    listEl.innerHTML = `<div style="color:#fda4af; font-size:0.82rem;">Erro ao carregar inventário.</div>`;
  }
}

async function adminGrantItemToMember() {
  const targetId = document.getElementById("superMemberTargetId")?.value;
  const itemId = document.getElementById("smGrantItemSelect")?.value;
  const qty = Math.max(1, parseInt(document.getElementById("smGrantItemQtyInput")?.value || "1", 10) || 1);
  if (!targetId || !itemId) return;
  await adminAdjustMemberInventory(itemId, qty);
}

async function adminAdjustMemberInventory(itemId, delta = 1, setQty = null) {
  const targetId = document.getElementById("superMemberTargetId")?.value;
  if (!targetId) return;
  try {
    await shopRpcCall("admin_manage_member_inventory", {
      p_target_id: targetId,
      p_item_id: itemId,
      p_delta: delta,
      p_set_qty: setQty
    });
    toast("Inventário atualizado com sucesso!");
    await loadTargetMemberInventoryForAdmin(targetId);
  } catch (err) {
    toast(err?.message || "Erro ao alterar inventário (verifique se rodou update_super_admin_membros.sql).");
  }
}

async function submitSuperMemberPassword() {
  const targetId = document.getElementById("superMemberTargetId")?.value;
  const newPass = String(document.getElementById("smNewPasswordInput")?.value || "");
  if (!targetId) return;
  if (newPass.length < 6) return toast("A nova senha deve ter no mínimo 6 caracteres.");
  try {
    await shopRpcCall("admin_set_member_password", { p_target_id: targetId, p_new_password: newPass });
    document.getElementById("smNewPasswordInput").value = "";
    toast("🔑 Senha alterada com sucesso!");
  } catch (err) {
    toast(err?.message || "Erro ao alterar senha.");
  }
}

async function saveSuperMemberAllChanges() {
  const targetId = document.getElementById("superMemberTargetId")?.value;
  if (!targetId) return;
  const allowAll = !!document.getElementById("smAllowAllPagesChk")?.checked;
  const pages = allowAll
    ? ["*"]
    : Array.from(document.querySelectorAll(".sm-page-chk:checked")).map(c => c.value);

  const customPrivs = {
    manage_members: !!document.getElementById("smPrivManageMembers")?.checked,
    manage_shop: !!document.getElementById("smPrivManageShop")?.checked,
    manage_rooms: !!document.getElementById("smPrivManageRooms")?.checked,
    manage_blog: !!document.getElementById("smPrivManageBlog")?.checked,
    can_view_audit: !!document.getElementById("smModPrivViewAudit")?.checked,
    can_send_hints: !!document.getElementById("smModPrivSendHints")?.checked,
    can_moderate_online_rooms: !!document.getElementById("smModPrivModerateOnline")?.checked,
    can_edit_stories: !!document.getElementById("smModPrivEditStories")?.checked,
    can_delete_comments: !!document.getElementById("smModPrivDeleteComments")?.checked,
    can_create_lock_trash_rooms: !!document.getElementById("smModPrivCreateLockTrashRooms")?.checked,
    can_review_schools: !!document.getElementById("smModPrivReviewSchools")?.checked,
    can_view_members: !!document.getElementById("smModPrivViewMembers")?.checked
  };

  const pendingNewPass = String(document.getElementById("smNewPasswordInput")?.value || "");
  if (pendingNewPass.length > 0 && pendingNewPass.length < 6) {
    return toast("A nova senha digitada deve ter no mínimo 6 caracteres (ou deixe o campo em branco).");
  }

  const finalBadgeIds = normalizeBadgeIdsList(smSelectedBadgeIds);
  const chosenBadgeId = finalBadgeIds[0] || "";
  const finalVerified = finalBadgeIds.length > 0;
  const smMaxVis = normalizeMaxVisibleBadgesVal(document.getElementById("smMaxVisibleBadgesSelect")?.value);
  customPrivs.verified_badge_ids = finalBadgeIds;
  customPrivs.max_visible_badges = smMaxVis;

  try {
    try {
      await shopRpcCall("admin_manage_member_full", {
        p_target_id: targetId,
        p_full_name: String(document.getElementById("smFullNameInput")?.value || "").trim(),
        p_email: String(document.getElementById("smEmailInput")?.value || "").trim().toLowerCase(),
        p_role: String(document.getElementById("smRoleSelect")?.value || "user"),
        p_coins: Math.max(0, parseInt(document.getElementById("smCoinsInput")?.value || "0", 10) || 0),
        p_is_verified: finalVerified,
        p_can_publish_blog: !!document.getElementById("smCanPublishChk")?.checked,
        p_is_blocked: !!document.getElementById("smBlockedChk")?.checked,
        p_blocked_reason: String(document.getElementById("smBlockedReasonInput")?.value || "").trim(),
        p_infinite_coins: !!document.getElementById("smInfiniteCoinsChk")?.checked,
        p_unlimited_shop: !!document.getElementById("smUnlimitedShopChk")?.checked,
        p_allowed_pages: pages,
        p_custom_privileges: customPrivs,
        p_verified_badge_id: chosenBadgeId || "none",
        p_verified_badge_ids: finalBadgeIds,
        p_max_visible_badges: smMaxVis
      });
    } catch (rpcV170Err) {
      await shopRpcCall("admin_manage_member_full", {
        p_target_id: targetId,
        p_full_name: String(document.getElementById("smFullNameInput")?.value || "").trim(),
        p_email: String(document.getElementById("smEmailInput")?.value || "").trim().toLowerCase(),
        p_role: String(document.getElementById("smRoleSelect")?.value || "user"),
        p_coins: Math.max(0, parseInt(document.getElementById("smCoinsInput")?.value || "0", 10) || 0),
        p_is_verified: finalVerified,
        p_can_publish_blog: !!document.getElementById("smCanPublishChk")?.checked,
        p_is_blocked: !!document.getElementById("smBlockedChk")?.checked,
        p_blocked_reason: String(document.getElementById("smBlockedReasonInput")?.value || "").trim(),
        p_infinite_coins: !!document.getElementById("smInfiniteCoinsChk")?.checked,
        p_unlimited_shop: !!document.getElementById("smUnlimitedShopChk")?.checked,
        p_allowed_pages: pages,
        p_custom_privileges: customPrivs,
        p_verified_badge_id: chosenBadgeId || "none"
      });
    }
    if (pendingNewPass.length >= 6) {
      await shopRpcCall("admin_set_member_password", {
        p_target_id: targetId,
        p_new_password: pendingNewPass
      });
      const passEl = document.getElementById("smNewPasswordInput");
      if (passEl) passEl.value = "";
    }
    if (currentProfile && String(currentProfile.id) === String(targetId)) {
      currentProfile.verified_account = finalVerified;
      currentProfile.verified_badge_id = chosenBadgeId || null;
      currentProfile.verified_badge_ids = finalBadgeIds;
      currentProfile.max_visible_badges = smMaxVis;
      syncUniversalHeaderAndDrawerAvatars();
      syncMemberProfilePhotoSectionUi();
    }
    await loadVerifiedAccountsDirectory();
    toast(pendingNewPass.length >= 6 ? "✅ Alterações, selos e nova senha salvos com sucesso!" : "✅ Todas as alterações e selos do membro foram salvos!");
    closeSuperMemberModal();
    if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
  } catch (err) {
    toast(err?.message || "Erro ao salvar alterações (rode o SQL v170 no Supabase).");
  }
}

async function quickToggleMemberBlock(userId, nextBlocked) {
  if (!isAdminUser()) return toast("Apenas administradores podem bloquear contas.");
  const reason = nextBlocked ? (prompt("Motivo do bloqueio (opcional):", "Bloqueado pela administração") || "") : "";
  try {
    await shopRpcCall("admin_toggle_member_block", {
      p_target_id: userId,
      p_blocked: !!nextBlocked,
      p_reason: reason
    });
    toast(nextBlocked ? "🚫 Login do usuário bloqueado!" : "🔓 Usuário desbloqueado!");
    if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
  } catch (err) {
    toast(err?.message || "Erro ao alterar bloqueio.");
  }
}

function openCreateAccountAdminModal() {
  if (!isAdminUser()) return toast("Apenas administradores podem criar contas pelo painel.");
  document.getElementById("caFullNameInput").value = "";
  document.getElementById("caEmailInput").value = "";
  document.getElementById("caPasswordInput").value = "";
  document.getElementById("caRoleSelect").value = "user";
  document.getElementById("caCoinsInput").value = "0";
  document.getElementById("caEmailConfirmedChk").checked = true;
  document.getElementById("caInfiniteCoinsChk").checked = false;
  document.getElementById("caUnlimitedShopChk").checked = false;
  document.getElementById("caVerifiedBadgeChk").checked = false;
  caSelectedBadgeIds = [];
  const caMaxSel = document.getElementById("caMaxVisibleBadgesSelect");
  if (caMaxSel) caMaxSel.value = "";
  populateBadgeSelectElement("caVerifiedBadgeSelect", "");
  renderCreateAccountBadgeVisualPicker();
  document.getElementById("createAccountAdminModal")?.classList.remove("hidden");
}

function closeCreateAccountAdminModal() {
  document.getElementById("createAccountAdminModal")?.classList.add("hidden");
}

async function submitCreateAccountAdmin() {
  if (!isAdminUser()) return toast("Apenas administradores podem criar contas.");
  const fullName = String(document.getElementById("caFullNameInput")?.value || "").trim();
  const email = String(document.getElementById("caEmailInput")?.value || "").trim().toLowerCase();
  const password = String(document.getElementById("caPasswordInput")?.value || "");
  const role = String(document.getElementById("caRoleSelect")?.value || "user");
  const coins = Math.max(0, parseInt(document.getElementById("caCoinsInput")?.value || "0", 10) || 0);
  const emailConfirmed = !!document.getElementById("caEmailConfirmedChk")?.checked;
  const infiniteCoins = !!document.getElementById("caInfiniteCoinsChk")?.checked;
  const unlimitedShop = !!document.getElementById("caUnlimitedShopChk")?.checked;
  const finalBadgeIds = normalizeBadgeIdsList(caSelectedBadgeIds);
  const chosenBadgeId = finalBadgeIds[0] || "";
  const isVerified = finalBadgeIds.length > 0 || !!document.getElementById("caVerifiedBadgeChk")?.checked;
  const caMaxVis = normalizeMaxVisibleBadgesVal(document.getElementById("caMaxVisibleBadgesSelect")?.value);
  const customPrivs = { verified_badge_ids: finalBadgeIds, max_visible_badges: caMaxVis };

  try {
    try {
      await shopRpcCall("admin_create_account_full", {
        p_full_name: fullName,
        p_email: email,
        p_password: password,
        p_role: role,
        p_email_confirmed: emailConfirmed,
        p_coins: coins,
        p_infinite_coins: infiniteCoins,
        p_unlimited_shop: unlimitedShop,
        p_is_verified: isVerified,
        p_allowed_pages: ["*"],
        p_custom_privileges: customPrivs,
        p_verified_badge_id: chosenBadgeId || (isVerified ? "verified_pink" : "none"),
        p_verified_badge_ids: finalBadgeIds,
        p_max_visible_badges: caMaxVis
      });
    } catch (rpcV170Err) {
      await shopRpcCall("admin_create_account_full", {
        p_full_name: fullName,
        p_email: email,
        p_password: password,
        p_role: role,
        p_email_confirmed: emailConfirmed,
        p_coins: coins,
        p_infinite_coins: infiniteCoins,
        p_unlimited_shop: unlimitedShop,
        p_is_verified: isVerified,
        p_allowed_pages: ["*"],
        p_custom_privileges: customPrivs,
        p_verified_badge_id: chosenBadgeId || (isVerified ? "verified_pink" : "none")
      });
    }
    await loadVerifiedAccountsDirectory();
    toast(`✨ Conta "${email}" criada com sucesso!`);
    closeCreateAccountAdminModal();
    if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
  } catch (err) {
    toast(err?.message || "Erro ao criar conta (verifique se rodou o SQL atualizado no Supabase).");
  }
}

// =============================================================================
// CATÁLOGO & SELETORES DE MÚLTIPLOS SELOS DE VERIFICAÇÃO EM SVG (v170 — EXCLUSIVO ADMIN)
// =============================================================================
let smSelectedBadgeIds = [];
let caSelectedBadgeIds = [];

function populateBadgeSelectElement(selectId, selectedBadgeId = "") {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const cur = String(selectedBadgeId || "").trim().toLowerCase();
  const opts = [`<option value="">🚫 Nenhum (Sem selo de verificação)</option>`];
  verificationBadgesCatalog.forEach(b => {
    const descPart = b.description ? ` — ${b.description.slice(0, 65)}` : "";
    opts.push(`<option value="${escapeHtml(b.id)}" ${b.id === cur ? "selected" : ""}>☑️ ${escapeHtml(b.label)} (${escapeHtml(b.color)})${escapeHtml(descPart)}</option>`);
  });
  sel.innerHTML = opts.join("");
  sel.value = verificationBadgesById.has(cur) ? cur : "";
}

function syncBadgeSelectInlinePreview(selectId, previewId) {
  const sel = document.getElementById(selectId);
  const prev = document.getElementById(previewId);
  if (!prev) return;
  const val = String(sel?.value || "").trim().toLowerCase();
  prev.innerHTML = val ? renderVerificationBadgeById(val, false, 20) : `<span style="font-size:0.75rem; color:#64748b;">—</span>`;
}

function renderSuperMemberBadgeVisualPicker() {
  const grid = document.getElementById("smVerifiedBadgeVisualGrid");
  if (!grid) return;
  const list = normalizeBadgeIdsList(smSelectedBadgeIds);
  const smMaxVis = normalizeMaxVisibleBadgesVal(document.getElementById("smMaxVisibleBadgesSelect")?.value);
  const effectiveMax = getEffectiveMaxVisibleCount(smMaxVis);

  const prevEl = document.getElementById("smVerifiedBadgePreview");
  if (prevEl) {
    const nameTxt = String(document.getElementById("smFullNameInput")?.value || "Usuário").trim();
    const badgesHtml = renderVerificationBadgesListHtml(list, smMaxVis, 18);
    prevEl.innerHTML = `<strong style="color:#f8fafc; font-size:0.86rem;">${escapeHtml(nameTxt)}</strong>${badgesHtml || `<span style="font-size:0.72rem; color:#94a3b8;">(sem selo visível)</span>`}`;
  }

  const noneChip = `
    <button type="button" class="badge-picker-chip ${!list.length ? "active" : ""}" onclick="clearSuperMemberBadges()" title="Remover todos os selos desta pessoa">
      <span style="width:20px; height:20px; display:inline-flex; align-items:center; justify-content:center; font-size:0.95rem;">🚫</span>
      <div style="min-width:0;">
        <div style="font-size:0.78rem; font-weight:800; color:#cbd5e1;">Limpar Todos</div>
        <div style="font-size:0.68rem; color:#94a3b8;">Sem selo</div>
      </div>
    </button>
  `;
  const badgeChips = verificationBadgesCatalog.map(b => {
    const safeIdJs = escapeJsSingle(b.id);
    const idx = list.indexOf(b.id);
    const isSel = idx !== -1;
    const isVisibleOnName = isSel && idx < effectiveMax;
    const svgHtml = sanitizeVerificationBadgeSvg(b.svg_markup, { sizePx: 20, tooltipText: formatVerificationBadgeTooltip(b) });
    return `
      <button type="button" class="badge-picker-chip ${isSel ? "active" : ""}" onclick="toggleSuperMemberBadgeChoice('${safeIdJs}')" title="${escapeHtml(formatVerificationBadgeTooltip(b))}">
        <span style="width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;">${svgHtml}</span>
        <div style="min-width:0; overflow:hidden; flex:1;">
          <div style="font-size:0.78rem; font-weight:900; color:#f8fafc; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(b.label)}</div>
          <div style="font-size:0.66rem; color:${isSel ? (isVisibleOnName ? "#4ade80" : "#fde047") : "#94a3b8"}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${isSel ? (isVisibleOnName ? "👁️ Visível no nome" : "📌 Guardado no perfil") : escapeHtml(b.description || b.color)}</div>
        </div>
        ${isSel ? `<span class="badge-order-pill">${idx + 1}º</span>` : ""}
      </button>
    `;
  }).join("");
  grid.innerHTML = noneChip + badgeChips;
}

function toggleSuperMemberBadgeChoice(badgeId) {
  const clean = String(badgeId || "").trim().toLowerCase();
  if (!clean) return;
  const idx = smSelectedBadgeIds.indexOf(clean);
  if (idx !== -1) smSelectedBadgeIds.splice(idx, 1);
  else smSelectedBadgeIds.push(clean);
  const sel = document.getElementById("smVerifiedBadgeSelect");
  if (sel) sel.value = smSelectedBadgeIds[0] || "";
  const chk = document.getElementById("smVerifiedChk");
  if (chk) chk.checked = smSelectedBadgeIds.length > 0;
  renderSuperMemberBadgeVisualPicker();
}

function clearSuperMemberBadges() {
  smSelectedBadgeIds = [];
  const sel = document.getElementById("smVerifiedBadgeSelect");
  if (sel) sel.value = "";
  const chk = document.getElementById("smVerifiedChk");
  if (chk) chk.checked = false;
  renderSuperMemberBadgeVisualPicker();
}

function onSuperMemberMaxVisibleChange() {
  renderSuperMemberBadgeVisualPicker();
}

function onSuperMemberBadgeSelectChange(nextBadgeId) {
  const clean = String(nextBadgeId || "").trim().toLowerCase();
  if (!clean) return clearSuperMemberBadges();
  toggleSuperMemberBadgeChoice(clean);
}

function renderCreateAccountBadgeVisualPicker() {
  const grid = document.getElementById("caVerifiedBadgeVisualGrid");
  if (!grid) return;
  const list = normalizeBadgeIdsList(caSelectedBadgeIds);
  grid.innerHTML = verificationBadgesCatalog.map(b => {
    const safeIdJs = escapeJsSingle(b.id);
    const idx = list.indexOf(b.id);
    const isSel = idx !== -1;
    const svgHtml = sanitizeVerificationBadgeSvg(b.svg_markup, { sizePx: 15, tooltipText: formatVerificationBadgeTooltip(b) });
    return `<button type="button" class="badge-mini-toggle ${isSel ? "active" : ""}" onclick="toggleCreateAccountBadgeChoice('${safeIdJs}')" title="${escapeHtml(formatVerificationBadgeTooltip(b))}">${svgHtml}<span>${escapeHtml(b.label)}</span>${isSel ? `<span class="badge-order-pill">${idx + 1}º</span>` : ""}</button>`;
  }).join("");
  updateCreateAccountBadgesPreview();
}

function toggleCreateAccountBadgeChoice(badgeId) {
  const clean = String(badgeId || "").trim().toLowerCase();
  if (!clean) return;
  const idx = caSelectedBadgeIds.indexOf(clean);
  if (idx !== -1) caSelectedBadgeIds.splice(idx, 1);
  else caSelectedBadgeIds.push(clean);
  const chk = document.getElementById("caVerifiedBadgeChk");
  if (chk) chk.checked = caSelectedBadgeIds.length > 0;
  renderCreateAccountBadgeVisualPicker();
}

function updateCreateAccountBadgesPreview() {
  const prev = document.getElementById("caVerifiedBadgePreview");
  if (!prev) return;
  const caMax = normalizeMaxVisibleBadgesVal(document.getElementById("caMaxVisibleBadgesSelect")?.value);
  prev.innerHTML = renderVerificationBadgesListHtml(caSelectedBadgeIds, caMax, 18) || `<span style="font-size:0.75rem; color:#64748b;">—</span>`;
}

function renderGlobalMaxVisibleBadgesBar() {
  const box = document.getElementById("globalMaxVisibleBadgesBtnGroup");
  if (!box) return;
  const cur = getEffectiveMaxVisibleCount(null);
  const choices = [
    { val: 0, lbl: "0 (Ocultar)" },
    { val: 1, lbl: "1 selo" },
    { val: 2, lbl: "2 selos" },
    { val: 3, lbl: "3 selos" },
    { val: 4, lbl: "4 selos" },
    { val: 5, lbl: "5 selos" },
    { val: 99, lbl: "Todos" }
  ];
  box.innerHTML = choices.map(c => {
    const active = (c.val === 99 && cur >= 99) || (c.val < 99 && cur === c.val);
    return `<button type="button" class="${active ? "btn-gold" : "btn-outline"} btn-xs" onclick="adminSetGlobalMaxVisibleBadges(${c.val})" style="font-weight:900;">${escapeHtml(c.lbl)}</button>`;
  }).join("");
}

async function adminSetGlobalMaxVisibleBadges(nextVal) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode alterar o limite global de selos.");
  const cleanVal = Math.max(0, Math.min(99, parseInt(String(nextVal), 10) || 0));
  globalMaxVisibleBadges = cleanVal;
  try { localStorage.setItem(GLOBAL_MAX_VISIBLE_BADGES_CACHE_KEY, String(cleanVal)); } catch (e) {}

  let savedRpc = false;
  try {
    const res = await callSupabaseRpc("admin_set_global_max_visible_badges", { p_max_visible: cleanVal });
    if (res && res.ok) savedRpc = true;
  } catch (e) {}

  if (!savedRpc) {
    try {
      const nextBrand = { ...(platformBrandingConfig || {}), maxVisibleBadgesDefault: cleanVal };
      await callSupabaseRpc("admin_update_platform_config", {
        p_bot_test_enabled: botTestAllowed,
        p_focus_config: mergeFocusVisualDefaults(focusVisualConfig),
        p_allow_custom_profile_photo: allowCustomProfilePhoto,
        p_branding_config: nextBrand
      });
      platformBrandingConfig = nextBrand;
    } catch (e) {}
  }

  renderGlobalMaxVisibleBadgesBar();
  syncUniversalHeaderAndDrawerAvatars();
  syncMemberProfilePhotoSectionUi();
  syncAllSelfBadgePickersUi();
  renderAdminBadgeUsersAssignTable();
  renderAdminMembersTable();
  renderHomeBlogFeed();
  toast(cleanVal === 0 ? "🚫 Padrão global definido: ocultar selos ao lado do nome." : (cleanVal >= 99 ? "☑️ Padrão global definido: exibir TODOS os selos ao lado do nome!" : `☑️ Padrão global definido: exibir até ${cleanVal} selo(s) ao lado do nome!`));
}

function renderSelfBadgePickerInto(containerId) {
  const grid = document.getElementById(containerId);
  if (!grid) return;
  if (!isAdminUser()) {
    grid.innerHTML = "";
    return;
  }
  const info = getCurrentUserEffectiveBadgesInfo();
  const activeIds = info.badgeIds;
  const effMax = getEffectiveMaxVisibleCount(info.maxVisible);

  const noneChip = `
    <button type="button" class="badge-picker-chip ${!activeIds.length ? "active" : ""}" onclick="adminClearMyVerificationBadges()" title="Limpar/ocultar todos os selos do meu nome">
      <span style="width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; font-size:0.95rem;">🚫</span>
      <div style="min-width:0;">
        <div style="font-size:0.78rem; font-weight:800; color:#cbd5e1;">Limpar</div>
        <div style="font-size:0.68rem; color:#94a3b8;">Sem selos</div>
      </div>
    </button>
  `;
  const chips = verificationBadgesCatalog.map(b => {
    const safeIdJs = escapeJsSingle(b.id);
    const tooltip = formatVerificationBadgeTooltip(b);
    const svgHtml = sanitizeVerificationBadgeSvg(b.svg_markup, { sizePx: 20, tooltipText: tooltip });
    const idx = activeIds.indexOf(b.id);
    const isSel = idx !== -1;
    const isVis = isSel && idx < effMax;
    return `
      <button type="button" class="badge-picker-chip ${isSel ? "active" : ""}" onclick="adminSelectMyVerificationBadge('${safeIdJs}')" title="${escapeHtml(tooltip)}">
        <span style="width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;">${svgHtml}</span>
        <div style="min-width:0; overflow:hidden; flex:1;">
          <div style="font-size:0.78rem; font-weight:900; color:#f8fafc; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(b.label)}</div>
          <div style="font-size:0.66rem; color:${isSel ? (isVis ? "#4ade80" : "#fde047") : "#94a3b8"}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${isSel ? (isVis ? "👁️ Visível no nome" : "📌 No perfil") : escapeHtml(b.description || b.color)}</div>
        </div>
        ${isSel ? `<span class="badge-order-pill">${idx + 1}º</span>` : ""}
      </button>
    `;
  }).join("");
  grid.innerHTML = noneChip + chips;
}

function syncAllSelfBadgePickersUi() {
  const isMaster = typeof isAdminUser === "function" && isAdminUser();
  document.getElementById("memberMyBadgeSelectorCard")?.classList.toggle("hidden", !isMaster);
  document.getElementById("adminOverviewMyBadgeQuickCard")?.classList.toggle("hidden", !isMaster);
  if (!isMaster) return;

  renderGlobalMaxVisibleBadgesBar();

  const selfInfo = getCurrentUserEffectiveBadgesInfo();
  const selVal = selfInfo.maxVisible === null ? "" : String(selfInfo.maxVisible);
  document.querySelectorAll(".self-max-visible-badges-select").forEach(sel => {
    sel.value = selVal;
  });

  const displayName = String(currentProfile?.full_name || currentProfile?.public_user_id || currentProfile?.email || "Administrador").trim();
  const prevNameEl = document.getElementById("adminSelfBadgePreviewName");
  const prevInlineEl = document.getElementById("adminSelfBadgePreviewInline");
  if (prevNameEl) prevNameEl.textContent = displayName;
  if (prevInlineEl) prevInlineEl.innerHTML = renderCurrentUserVerificationBadgeHtml(18);

  renderSelfBadgePickerInto("memberMyBadgeVisualGrid");
  renderSelfBadgePickerInto("overviewSelfBadgeVisualGrid");
  renderSelfBadgePickerInto("adminSelfBadgeVisualGrid");
}

async function adminSaveUserBadgesAndLimit(targetUserId, nextBadgeIds, nextMaxVisible) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode alterar selos de verificação.");
  const uid = String(targetUserId || "").trim();
  if (!uid) return null;
  const cleanIds = normalizeBadgeIdsList(nextBadgeIds);
  const cleanMax = normalizeMaxVisibleBadgesVal(nextMaxVisible);
  const isSelf = !!(authSession?.user?.id && uid === String(authSession.user.id));

  let res = await callSupabaseRpc("admin_set_user_verification_badges", {
    p_target_user_id: uid,
    p_badge_ids: cleanIds,
    p_max_visible_badges: cleanMax
  });

  if (!res || !res.ok) {
    // Fallback automático caso o SQL v170 ainda não tenha sido colado no Supabase
    const legacyRes = await callSupabaseRpc("admin_set_account_verified", {
      p_target_user_id: uid,
      p_verified: cleanIds.length > 0,
      p_badge_id: cleanIds[0] || "none"
    });
    if (!legacyRes || !legacyRes.ok) {
      toast(res?.message || legacyRes?.message || "Erro ao aplicar selos (rode o SQL update_v170_multi_selos_verificacao.sql no Supabase).");
      return null;
    }
    res = {
      ok: true,
      verified_account: cleanIds.length > 0,
      verified_badge_id: cleanIds[0] || "",
      verified_badge_ids: cleanIds,
      max_visible_badges: cleanMax
    };
    const memberRow = (cachedUsersForAdmin || []).find(m => String(m.id) === uid);
    if (memberRow) {
      const nextPrivs = { ...(memberRow.custom_privileges || {}), verified_badge_ids: cleanIds, max_visible_badges: cleanMax };
      try {
        await shopRpcCall("admin_manage_member_full", {
          p_target_id: uid,
          p_full_name: memberRow.full_name || "",
          p_email: memberRow.email || "",
          p_role: normalizeCanonicalRole(memberRow.role || "user"),
          p_coins: Number(memberRow.coins || 0),
          p_is_verified: cleanIds.length > 0,
          p_can_publish_blog: !!(memberRow.can_publish_blog || memberRow.can_publish_posts),
          p_is_blocked: !!memberRow.is_blocked,
          p_blocked_reason: memberRow.blocked_reason || "",
          p_infinite_coins: !!memberRow.infinite_coins,
          p_unlimited_shop: !!memberRow.unlimited_shop,
          p_allowed_pages: Array.isArray(memberRow.allowed_pages) ? memberRow.allowed_pages : ["*"],
          p_custom_privileges: nextPrivs,
          p_verified_badge_id: cleanIds[0] || "none"
        });
        memberRow.custom_privileges = nextPrivs;
      } catch (e) {}
    }
  }

  if (isSelf) {
    try {
      if (!cleanIds.length) localStorage.setItem(`csi_hide_own_badge_${uid}`, "1");
      else localStorage.removeItem(`csi_hide_own_badge_${uid}`);
    } catch (e) {}
    if (currentProfile) {
      currentProfile.verified_account = cleanIds.length > 0;
      currentProfile.verified_badge_id = cleanIds[0] || null;
      currentProfile.verified_badge_ids = cleanIds;
      currentProfile.max_visible_badges = cleanMax;
      if (currentProfile.custom_privileges && typeof currentProfile.custom_privileges === "object") {
        currentProfile.custom_privileges.verified_badge_ids = cleanIds;
        currentProfile.custom_privileges.max_visible_badges = cleanMax;
      }
    }
  }

  const cachedRow = (cachedUsersForAdmin || []).find(u => String(u.id) === uid);
  if (cachedRow) {
    cachedRow.verified_account = cleanIds.length > 0;
    cachedRow.verified_badge_id = cleanIds[0] || "";
    cachedRow.verified_badge_ids = cleanIds;
    cachedRow.max_visible_badges = cleanMax;
    cachedRow.custom_privileges = { ...(cachedRow.custom_privileges || {}), verified_badge_ids: cleanIds, max_visible_badges: cleanMax };
  }

  await loadVerifiedAccountsDirectory();
  await loadVerificationBadgesCatalog(true);
  syncUniversalHeaderAndDrawerAvatars();
  syncMemberProfilePhotoSectionUi();
  syncAllSelfBadgePickersUi();
  renderAdminBadgeUsersAssignTable();
  renderAdminMembersTable();
  renderHomeBlogFeed();
  return res;
}

async function adminSelectMyVerificationBadge(badgeId) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode alterar selos de verificação.");
  const myUid = String(authSession?.user?.id || currentProfile?.id || "").trim();
  if (!myUid) return toast("Sessão não identificada.");
  const cleanId = String(badgeId || "").trim().toLowerCase();
  if (!cleanId) return adminClearMyVerificationBadges();

  const selfInfo = getCurrentUserEffectiveBadgesInfo();
  const nextIds = [...selfInfo.badgeIds];
  const idx = nextIds.indexOf(cleanId);
  if (idx !== -1) nextIds.splice(idx, 1);
  else nextIds.push(cleanId);

  const ok = await adminSaveUserBadgesAndLimit(myUid, nextIds, selfInfo.maxVisible);
  if (!ok) return;
  const badgeObj = verificationBadgesById.get(cleanId);
  toast(idx === -1 ? `☑️ Selo "${badgeObj?.label || cleanId}" adicionado (${nextIds.length} no total)!` : `➖ Selo "${badgeObj?.label || cleanId}" removido.`);
}

async function adminClearMyVerificationBadges() {
  const myUid = String(authSession?.user?.id || currentProfile?.id || "").trim();
  if (!myUid) return;
  const selfInfo = getCurrentUserEffectiveBadgesInfo();
  const ok = await adminSaveUserBadgesAndLimit(myUid, [], selfInfo.maxVisible);
  if (ok) toast("🚫 Todos os selos da sua conta foram limpos.");
}

async function adminChangeMyMaxVisibleBadges(rawVal) {
  const myUid = String(authSession?.user?.id || currentProfile?.id || "").trim();
  if (!myUid) return;
  const selfInfo = getCurrentUserEffectiveBadgesInfo();
  const nextMax = normalizeMaxVisibleBadgesVal(rawVal);
  const ok = await adminSaveUserBadgesAndLimit(myUid, selfInfo.badgeIds, nextMax);
  if (ok) {
    toast(nextMax === null ? "🔢 Exibição ao lado do seu nome voltou para o Padrão Global." : (nextMax === 0 ? "🚫 Selos ocultados ao lado do seu nome." : (nextMax >= 99 ? "☑️ Exibindo TODOS os seus selos ao lado do nome!" : `☑️ Exibindo até ${nextMax} selo(s) ao lado do seu nome!`)));
  }
}

async function adminToggleUserVerificationBadge(userId, badgeId) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode alterar selos de verificação.");
  const targetId = String(userId || "").trim();
  const cleanId = String(badgeId || "").trim().toLowerCase();
  if (!targetId || !cleanId) return;
  if (authSession?.user?.id && targetId === String(authSession.user.id)) {
    return adminSelectMyVerificationBadge(cleanId);
  }
  const member = (cachedUsersForAdmin || []).find(u => String(u.id) === targetId);
  const curInfo = extractObjectVerificationBadgesInfo(member || {});
  const nextIds = [...curInfo.badgeIds];
  const idx = nextIds.indexOf(cleanId);
  if (idx !== -1) nextIds.splice(idx, 1);
  else nextIds.push(cleanId);

  const ok = await adminSaveUserBadgesAndLimit(targetId, nextIds, curInfo.maxVisible);
  if (!ok) return;
  const bMeta = verificationBadgesById.get(cleanId);
  toast(idx === -1 ? `☑️ Selo "${bMeta?.label || cleanId}" concedido para ${member?.full_name || "o usuário"} (${nextIds.length} selos)!` : `➖ Selo "${bMeta?.label || cleanId}" removido de ${member?.full_name || "o usuário"}.`);
}

async function adminClearUserVerificationBadges(userId) {
  const targetId = String(userId || "").trim();
  if (!targetId) return;
  if (authSession?.user?.id && targetId === String(authSession.user.id)) {
    return adminClearMyVerificationBadges();
  }
  const member = (cachedUsersForAdmin || []).find(u => String(u.id) === targetId);
  const curInfo = extractObjectVerificationBadgesInfo(member || {});
  const ok = await adminSaveUserBadgesAndLimit(targetId, [], curInfo.maxVisible);
  if (ok) toast(`🚫 Selos removidos de ${member?.full_name || "o usuário"}.`);
}

async function adminChangeUserMaxVisibleBadges(userId, rawVal) {
  const targetId = String(userId || "").trim();
  if (!targetId) return;
  if (authSession?.user?.id && targetId === String(authSession.user.id)) {
    return adminChangeMyMaxVisibleBadges(rawVal);
  }
  const member = (cachedUsersForAdmin || []).find(u => String(u.id) === targetId);
  const curInfo = extractObjectVerificationBadgesInfo(member || {});
  const nextMax = normalizeMaxVisibleBadgesVal(rawVal);
  const ok = await adminSaveUserBadgesAndLimit(targetId, curInfo.badgeIds, nextMax);
  if (ok) {
    toast(`🔢 Quantidade visível ao lado do nome de ${member?.full_name || "usuário"} atualizada!`);
  }
}

async function quickAssignUserVerificationBadge(userId, badgeId) {
  const cleanId = String(badgeId || "").trim().toLowerCase();
  if (!cleanId) return adminClearUserVerificationBadges(userId);
  return adminToggleUserVerificationBadge(userId, cleanId);
}

async function refreshBadgeAssignmentDirectory() {
  if (!isAdminUser()) return;
  try {
    const users = await callSupabaseRpc("admin_list_members_masked", { p_include_deleted: false });
    if (Array.isArray(users)) cachedUsersForAdmin = users;
  } catch (e) {}
  await loadVerificationBadgesCatalog(true);
  renderGlobalMaxVisibleBadgesBar();
  renderAdminBadgeUsersAssignTable();
  syncAllSelfBadgePickersUi();
}

function renderAdminBadgeUsersAssignTable() {
  const listEl = document.getElementById("badgeQuickAssignUsersList");
  if (!listEl) return;
  if (!isAdminUser()) {
    listEl.innerHTML = "";
    return;
  }
  renderGlobalMaxVisibleBadgesBar();
  const q = String(document.getElementById("badgeQuickAssignSearchInput")?.value || "").trim().toLowerCase();
  const source = (Array.isArray(cachedUsersForAdmin) ? cachedUsersForAdmin : []).filter(u => !u.deleted_at);
  if (!source.length) {
    listEl.innerHTML = `<div style="color:#94a3b8; font-size:0.84rem; padding:8px;">Nenhuma conta carregada ainda. Clique em <strong>🔄 Atualizar Contas</strong> acima.</div>`;
    return;
  }
  const callerIsSuper = isSuperAdminMasterUser();
  const filtered = source.filter(u => {
    if (!q) return true;
    const hay = `${u.full_name || ""} ${u.public_user_id || ""} ${u.email || ""} ${u.role || ""}`.toLowerCase();
    return hay.includes(q);
  }).slice(0, 80);

  if (!filtered.length) {
    listEl.innerHTML = `<div style="color:#94a3b8; font-size:0.84rem; padding:8px;">Nenhum usuário encontrado para "${escapeHtml(q)}".</div>`;
    return;
  }

  listEl.innerHTML = filtered.map(u => {
    const safeIdJs = escapeJsSingle(u.id || "");
    const isTargetMaster = !!u.is_super_master || String(u.email || "").toLowerCase() === SUPER_ADMIN_MASTER_EMAIL;
    const canModify = !isTargetMaster || callerIsSuper;
    const uInfo = extractObjectVerificationBadgesInfo(u);
    const curIds = uInfo.badgeIds;
    const curMaxVal = uInfo.maxVisible === null ? "" : String(uInfo.maxVisible);
    const avHtml = typeof renderUserAvatarHtml === "function" ? renderUserAvatarHtml(u.avatar_url || "", u.full_name || "U", "sz-sm") : "";
    const liveBadgeSvg = renderVerificationBadgesListHtml(curIds, uInfo.maxVisible, 16);
    const roleLabel = ROLE_TITLES[normalizeCanonicalRole(u.role || "user")] || u.role || "Usuário";

    const badgeTogglesHtml = verificationBadgesCatalog.map(b => {
      const safeBIdJs = escapeJsSingle(b.id);
      const idx = curIds.indexOf(b.id);
      const isSel = idx !== -1;
      const miniSvg = sanitizeVerificationBadgeSvg(b.svg_markup, { sizePx: 14, tooltipText: formatVerificationBadgeTooltip(b) });
      return `<button type="button" class="badge-mini-toggle ${isSel ? "active" : ""}" onclick="adminToggleUserVerificationBadge('${safeIdJs}', '${safeBIdJs}')" title="${escapeHtml(formatVerificationBadgeTooltip(b))}">${miniSvg}<span>${escapeHtml(b.label)}</span>${isSel ? `<span class="badge-order-pill">${idx + 1}º</span>` : ""}</button>`;
    }).join("");

    return `
      <div style="display:flex; flex-direction:column; gap:8px; padding:11px 13px; border-radius:11px; background:rgba(15,23,42,0.88); border:1px solid rgba(148,163,184,0.22);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="min-width:200px; flex:1;">
            <div class="csi-identity-inline">
              ${avHtml}
              <strong style="color:#f8fafc; font-size:0.92rem;">${escapeHtml(u.full_name || "Usuário")}</strong>
              ${liveBadgeSvg}
              <span style="font-size:0.7rem; color:#7dd3fc; font-weight:800;">• ${escapeHtml(roleLabel)}</span>
            </div>
            <div style="font-size:0.74rem; color:#94a3b8; margin-top:2px;">${escapeHtml(u.email || "")}${u.public_user_id ? ` • @${escapeHtml(u.public_user_id)}` : ""} • <strong style="color:#fde047;">${curIds.length} selo(s) concedido(s)</strong></div>
          </div>
          ${canModify ? `
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <label style="font-size:0.74rem; color:#cbd5e1; font-weight:800; display:inline-flex; align-items:center; gap:5px; margin:0;">
                Ao lado do nome:
                <select onchange="adminChangeUserMaxVisibleBadges('${safeIdJs}', this.value)" style="width:auto; padding:5px 8px; font-size:0.76rem; font-weight:800; border-radius:8px; background:rgba(2,6,23,0.94); color:#fde047; border:1px solid rgba(250,204,21,0.48);">
                  <option value="" ${curMaxVal === "" ? "selected" : ""}>Padrão Global (${getEffectiveMaxVisibleCount(null) >= 99 ? "Todos" : getEffectiveMaxVisibleCount(null)})</option>
                  <option value="0" ${curMaxVal === "0" ? "selected" : ""}>0 (Ocultar)</option>
                  <option value="1" ${curMaxVal === "1" ? "selected" : ""}>1 selo</option>
                  <option value="2" ${curMaxVal === "2" ? "selected" : ""}>2 selos</option>
                  <option value="3" ${curMaxVal === "3" ? "selected" : ""}>3 selos</option>
                  <option value="4" ${curMaxVal === "4" ? "selected" : ""}>4 selos</option>
                  <option value="5" ${curMaxVal === "5" ? "selected" : ""}>5 selos</option>
                  <option value="99" ${curMaxVal === "99" ? "selected" : ""}>Todos os selos</option>
                </select>
              </label>
              ${curIds.length ? `<button type="button" class="btn-ghost btn-xs" onclick="adminClearUserVerificationBadges('${safeIdJs}')" title="Remover todos os selos desta pessoa">🚫 Limpar</button>` : ""}
            </div>
          ` : `<span style="font-size:0.75rem; color:#fde047;">👑 Protegido</span>`}
        </div>
        ${canModify ? `<div style="display:flex; flex-wrap:wrap; gap:6px; padding-top:4px; border-top:1px solid rgba(148,163,184,0.12);">${badgeTogglesHtml}</div>` : ""}
      </div>
    `;
  }).join("");
}

async function openAdminVerificationBadgesStudio() {
  if (!isAdminUser()) return;
  await loadVerificationBadgesCatalog(true);
  if (!Array.isArray(cachedUsersForAdmin) || !cachedUsersForAdmin.length) {
    await refreshBadgeAssignmentDirectory();
  } else {
    syncAllSelfBadgePickersUi();
    renderAdminBadgeUsersAssignTable();
  }
  const svgInput = document.getElementById("badgeFormSvgTextarea");
  if (svgInput && !svgInput.value.trim()) {
    resetAdminVerificationBadgeForm();
  } else {
    updateAdminBadgeFormLivePreview();
  }
  renderAdminBadgesCatalogGrid();
}

function syncAdminBadgeColorInputs(source = "picker") {
  const picker = document.getElementById("badgeFormColorPicker");
  const hexIn = document.getElementById("badgeFormColorHexInput");
  if (!picker || !hexIn) return;
  if (source === "picker") {
    hexIn.value = picker.value;
  } else {
    const val = String(hexIn.value || "").trim();
    if (/^#[0-9a-fA-F]{6}$/.test(val)) picker.value = val.toLowerCase();
  }
  updateAdminBadgeFormLivePreview();
}

function applyColorToDefaultBadgeTemplate() {
  const hex = String(document.getElementById("badgeFormColorHexInput")?.value || "#ff0073").trim();
  const validHex = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#ff0073";
  const r = parseInt(validHex.slice(1, 3), 16);
  const g = parseInt(validHex.slice(3, 5), 16);
  const b = parseInt(validHex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const checkColor = luminance > 0.65 ? "#050f24" : "#ffffff";
  const svgEl = document.getElementById("badgeFormSvgTextarea");
  if (svgEl) {
    svgEl.value = buildStarburstBadgeSvg(validHex, checkColor);
    updateAdminBadgeFormLivePreview();
  }
}

function rasterizeBadgeImageUrlToPngDataUrl(objectOrDataUrl, targetSize = 128) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const natW = Math.max(1, img.naturalWidth || img.width || targetSize);
        const natH = Math.max(1, img.naturalHeight || img.height || targetSize);
        const renderAt = (boxSize) => {
          const canvas = document.createElement("canvas");
          canvas.dataset.internalExport = "1";
          canvas.width = boxSize;
          canvas.height = boxSize;
          const ctx = canvas.getContext("2d");
          ctx.clearRect(0, 0, boxSize, boxSize);
          const scale = Math.min(boxSize / natW, boxSize / natH);
          const drawW = Math.max(1, Math.round(natW * scale));
          const drawH = Math.max(1, Math.round(natH * scale));
          const dx = Math.round((boxSize - drawW) / 2);
          const dy = Math.round((boxSize - drawH) / 2);
          ctx.drawImage(img, dx, dy, drawW, drawH);
          return canvas.toDataURL("image/png");
        };
        let out = renderAt(targetSize);
        if (out.length > 120000) out = renderAt(96);
        if (out.length > 180000) out = renderAt(64);
        resolve(out);
      } catch (e) {
        resolve("");
      }
    };
    img.onerror = () => resolve("");
    img.src = objectOrDataUrl;
  });
}

async function handleAdminBadgeSvgFileUpload(input) {
  const file = input?.files?.[0];
  if (input) input.value = "";
  if (!file) return;
  const fName = String(file.name || "").toLowerCase();
  const fType = String(file.type || "").toLowerCase();
  const isSvgFile = fType.includes("svg") || fName.endsWith(".svg");

  if (!isSvgFile) {
    const objUrl = URL.createObjectURL(file);
    try {
      const pngDataUrl = await rasterizeBadgeImageUrlToPngDataUrl(objUrl, 128);
      if (!pngDataUrl || !isSafeBadgeImageSource(pngDataUrl)) {
        toast("⚠️ Não foi possível processar esta imagem. Envie um arquivo .PNG, .WEBP ou .SVG válido.");
        return;
      }
      const svgEl = document.getElementById("badgeFormSvgTextarea");
      if (svgEl) svgEl.value = pngDataUrl;
      updateAdminBadgeFormLivePreview();
      const kb = (pngDataUrl.length / 1024).toFixed(1);
      toast(`✅ Selo PNG com transparência otimizado (${kb} KB) e pronto para salvar!`);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
    return;
  }

  const reader = new FileReader();
  reader.onload = async () => {
    const raw = String(reader.result || "");
    const origKb = (raw.length / 1024).toFixed(1);

    // Se o SVG for muito grande (> 48 KB), converte automaticamente em PNG transparente leve
    if (raw.length > 49152) {
      let cleanForBlob = raw
        .replace(/<\s*(script|foreignObject|iframe|object|embed)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
        .replace(/\son[a-z0-9_]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
      if (!/xmlns=/i.test(cleanForBlob)) {
        cleanForBlob = cleanForBlob.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      const blob = new Blob([cleanForBlob], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);
      try {
        const pngDataUrl = await rasterizeBadgeImageUrlToPngDataUrl(blobUrl, 128);
        if (pngDataUrl && isSafeBadgeImageSource(pngDataUrl)) {
          const svgEl = document.getElementById("badgeFormSvgTextarea");
          if (svgEl) svgEl.value = pngDataUrl;
          updateAdminBadgeFormLivePreview();
          const newKb = (pngDataUrl.length / 1024).toFixed(1);
          toast(`⚡ SVG grande (${origKb} KB) convertido automaticamente em PNG transparente leve (${newKb} KB)!`);
          return;
        }
      } finally {
        URL.revokeObjectURL(blobUrl);
      }
    }

    const sanitized = sanitizeVerificationBadgeSvg(raw, { forStorage: true });
    if (!sanitized) {
      toast("⚠️ Arquivo SVG inválido ou acima de 256 KB. Envie em .PNG ou tente novamente.");
      return;
    }
    const svgEl = document.getElementById("badgeFormSvgTextarea");
    if (svgEl) svgEl.value = sanitized;
    updateAdminBadgeFormLivePreview();
    toast(`✅ Código SVG carregado e sanitizado (${(sanitized.length / 1024).toFixed(1)} KB)!`);
  };
  reader.readAsText(file, "UTF-8");
}

async function convertCurrentBadgeFormSvgToPng() {
  const svgEl = document.getElementById("badgeFormSvgTextarea");
  const raw = String(svgEl?.value || "").trim();
  if (!raw) return toast("Cole um código SVG ou envie um arquivo primeiro.");
  if (isSafeBadgeImageSource(raw)) {
    return toast("✅ Este selo já está em formato PNG otimizado!");
  }
  let cleanSvg = sanitizeVerificationBadgeSvg(raw, { forStorage: true });
  if (!cleanSvg) {
    cleanSvg = raw
      .replace(/<\s*(script|foreignObject|iframe|object|embed)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
      .replace(/\son[a-z0-9_]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  }
  if (!/<svg\b/i.test(cleanSvg)) return toast("Conteúdo inválido para converter em PNG.");
  if (!/xmlns=/i.test(cleanSvg)) {
    cleanSvg = cleanSvg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  const blob = new Blob([cleanSvg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const pngDataUrl = await rasterizeBadgeImageUrlToPngDataUrl(url, 128);
    if (!pngDataUrl) return toast("Não foi possível rasterizar este SVG em PNG.");
    svgEl.value = pngDataUrl;
    updateAdminBadgeFormLivePreview();
    toast(`⚡ Convertido para PNG transparente leve (${(pngDataUrl.length / 1024).toFixed(1)} KB)!`);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function updateAdminBadgeFormLivePreview() {
  const label = String(document.getElementById("badgeFormLabelInput")?.value || "Selo Exemplo").trim();
  const desc = String(document.getElementById("badgeFormDescInput")?.value || "Significado exibido ao passar o mouse").trim();
  const rawSvg = String(document.getElementById("badgeFormSvgTextarea")?.value || "").trim();
  const largeBox = document.getElementById("badgeFormPreviewLarge");
  const inlineBox = document.getElementById("badgeFormPreviewInline");
  const statusEl = document.getElementById("badgeFormSanitizeStatus");
  if (!largeBox || !inlineBox || !statusEl) return;

  if (!rawSvg) {
    largeBox.innerHTML = `<span style="color:#64748b; font-size:0.74rem;">PNG/SVG</span>`;
    inlineBox.innerHTML = "";
    statusEl.style.color = "#94a3b8";
    statusEl.textContent = "Envie um arquivo .PNG ou .SVG, cole o código <svg> ou clique em 🎨 Gerar SVG.";
    return;
  }

  const isPngImg = !!isSafeBadgeImageSource(rawSvg);
  const hadDanger = !isPngImg && /<\s*(script|foreignObject|iframe|object|embed)|on[a-z]+\s*=|javascript\s*:/i.test(rawSvg);
  const tooltip = desc ? `${label} — ${desc}` : label;
  const safe16 = sanitizeVerificationBadgeSvg(rawSvg, { sizePx: 16, tooltipText: tooltip });
  const safe28 = sanitizeVerificationBadgeSvg(rawSvg, { sizePx: 28, tooltipText: tooltip });

  if (!safe16) {
    largeBox.innerHTML = `<span style="color:#f87171; font-weight:900;">✕</span>`;
    inlineBox.innerHTML = "";
    statusEl.style.color = "#fda4af";
    statusEl.textContent = "❌ Formato inválido ou grande demais. Envie um arquivo .PNG ou clique em ⚡ Converter SVG em PNG Leve.";
    return;
  }

  const sizeKb = (rawSvg.length / 1024).toFixed(1);
  largeBox.innerHTML = safe28;
  inlineBox.innerHTML = `<span class="csi-verified-primary" title="${escapeHtml(tooltip)}" aria-label="${escapeHtml(tooltip)}">${safe16}</span>`;
  statusEl.style.color = hadDanger ? "#fde047" : "#4ade80";
  statusEl.textContent = hadDanger
    ? "🛡️ Ameaças potenciais removidas automaticamente pela sanitização!"
    : `🛡️ ${isPngImg ? "PNG transparente" : "SVG vetorial"} validado (${sizeKb} KB) • Tooltip: "${tooltip}"`;
}

function resetAdminVerificationBadgeForm() {
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setVal("badgeFormIdInput", "");
  setVal("badgeFormLabelInput", "");
  setVal("badgeFormDescInput", "");
  setVal("badgeFormColorPicker", "#38bdf8");
  setVal("badgeFormColorHexInput", "#38bdf8");
  setVal("badgeFormSortInput", "100");
  setVal("badgeFormSvgTextarea", buildStarburstBadgeSvg("#38bdf8", "#050f24"));
  const btn = document.getElementById("btnSubmitVerificationBadge");
  if (btn) btn.textContent = "💾 Salvar Selo no Catálogo";
  updateAdminBadgeFormLivePreview();
}

function editAdminVerificationBadge(badgeId) {
  if (!isAdminUser()) return;
  const b = verificationBadgesById.get(String(badgeId || "").trim().toLowerCase());
  if (!b) return toast("Selo não encontrado.");
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setVal("badgeFormIdInput", b.id);
  setVal("badgeFormLabelInput", b.label);
  setVal("badgeFormDescInput", b.description || "");
  setVal("badgeFormColorPicker", b.color || "#ff0073");
  setVal("badgeFormColorHexInput", b.color || "#ff0073");
  setVal("badgeFormSortInput", String(Number(b.sort_order ?? 100)));
  setVal("badgeFormSvgTextarea", b.svg_markup || "");
  const btn = document.getElementById("btnSubmitVerificationBadge");
  if (btn) btn.textContent = `💾 Atualizar Selo "${b.label}"`;
  updateAdminBadgeFormLivePreview();
  document.getElementById("badgeFormLabelInput")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function submitAdminVerificationBadgeForm() {
  if (!isAdminUser()) return toast("Apenas o Administrador pode gerenciar o catálogo de selos.");
  const id = String(document.getElementById("badgeFormIdInput")?.value || "").trim().toLowerCase();
  const label = String(document.getElementById("badgeFormLabelInput")?.value || "").trim();
  const description = String(document.getElementById("badgeFormDescInput")?.value || "").trim();
  const color = String(document.getElementById("badgeFormColorHexInput")?.value || "#ff0073").trim();
  const sortOrder = parseInt(document.getElementById("badgeFormSortInput")?.value || "100", 10) || 100;
  const rawSvg = String(document.getElementById("badgeFormSvgTextarea")?.value || "").trim();

  if (!label) return toast("Informe o nome/rótulo do selo.");
  const sanitizedPayload = sanitizeVerificationBadgeSvg(rawSvg, { forStorage: true });
  if (!sanitizedPayload) return toast("Formato inválido. Envie um arquivo .PNG ou .SVG válido antes de salvar.");

  const res = await callSupabaseRpc("admin_upsert_verification_badge", {
    p_id: id || null,
    p_label: label,
    p_description: description,
    p_color: /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#ff0073",
    p_svg_markup: sanitizedPayload,
    p_sort_order: sortOrder
  });
  if (!res || !res.ok) {
    return toast(res?.message || "Erro ao salvar selo (execute update_v170_multi_selos_verificacao.sql no Supabase).");
  }
  toast(id ? `✅ Selo "${label}" atualizado!` : `✨ Novo selo "${label}" cadastrado no catálogo!`);
  resetAdminVerificationBadgeForm();
  await loadVerificationBadgesCatalog(true);
  await loadVerifiedAccountsDirectory();
  renderAdminBadgesCatalogGrid();
  renderAdminMembersTable();
}

async function deleteAdminVerificationBadge(badgeId) {
  if (!isAdminUser()) return toast("Apenas o Administrador pode excluir selos.");
  const cleanId = String(badgeId || "").trim().toLowerCase();
  if (cleanId === "verified_pink") {
    return toast("O selo padrão do sistema pode ser editado, mas não excluído.");
  }
  const b = verificationBadgesById.get(cleanId);
  const countTxt = b?.assigned_count ? ` (${b.assigned_count} usuário(s) utilizam este selo atualmente e ficarão sem selo)` : "";
  if (!window.confirm(`Excluir o selo "${b?.label || cleanId}" do catálogo${countTxt}?`)) return;

  const res = await callSupabaseRpc("admin_delete_verification_badge", { p_id: cleanId });
  if (!res || !res.ok) return toast(res?.message || "Não foi possível excluir o selo.");
  toast(`🗑️ Selo removido do catálogo.`);
  await loadVerificationBadgesCatalog(true);
  await loadVerifiedAccountsDirectory();
  renderAdminBadgesCatalogGrid();
  if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
}

function renderAdminBadgesCatalogGrid() {
  const grid = document.getElementById("adminBadgesCatalogGrid");
  if (!grid) return;
  if (!verificationBadgesCatalog.length) {
    grid.innerHTML = `<div style="color:var(--text-muted); font-size:0.86rem;">Nenhum selo cadastrado.</div>`;
    return;
  }
  grid.innerHTML = verificationBadgesCatalog.map(b => {
    const safeIdJs = escapeJsSingle(b.id);
    const tooltip = formatVerificationBadgeTooltip(b);
    const svg26 = sanitizeVerificationBadgeSvg(b.svg_markup, { sizePx: 26, tooltipText: tooltip });
    const svg16 = sanitizeVerificationBadgeSvg(b.svg_markup, { sizePx: 16, tooltipText: tooltip });
    const countNum = Number(b.assigned_count || 0);
    const fmtTag = isSafeBadgeImageSource(b.svg_markup) ? "PNG" : "SVG";
    return `
      <div style="padding:14px; border-radius:14px; background:rgba(15,23,42,0.84); border:1.5px solid rgba(148,163,184,0.24); display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div style="display:flex; align-items:center; gap:10px;">
              <div style="width:42px; height:42px; border-radius:11px; background:rgba(2,6,23,0.92); border:1.5px solid ${escapeHtml(b.color)}; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                ${svg26}
              </div>
              <div>
                <div style="font-weight:900; color:#f8fafc; font-size:0.96rem;">${escapeHtml(b.label)} <span style="font-size:0.62rem; padding:1px 6px; border-radius:999px; background:rgba(56,189,248,0.16); color:#7dd3fc; vertical-align:middle;">${fmtTag}</span></div>
                <div style="font-size:0.72rem; color:#94a3b8; font-family:monospace;">ID: ${escapeHtml(b.id)} • <span style="color:${escapeHtml(b.color)};">${escapeHtml(b.color)}</span></div>
              </div>
            </div>
            ${b.is_system_default ? `<span style="background:rgba(250,204,21,0.16); color:#fde047; border:1px solid rgba(250,204,21,0.45); font-size:0.65rem; font-weight:900; padding:2px 7px; border-radius:999px;">PADRÃO</span>` : ""}
          </div>
          <p style="margin:8px 0 6px 0; font-size:0.8rem; color:#cbd5e1; line-height:1.4;">${escapeHtml(b.description || "Sem descrição")}</p>
          <div style="padding:6px 10px; border-radius:8px; background:rgba(2,6,23,0.65); font-size:0.8rem; color:#e2e8f0; display:flex; justify-content:space-between; align-items:center;">
            <span class="csi-identity-inline"><span>Exemplo</span><span class="csi-verified-primary" title="${escapeHtml(tooltip)}">${svg16}</span></span>
            <span style="font-size:0.72rem; color:#7dd3fc; font-weight:800;">👥 ${countNum} conta${countNum === 1 ? "" : "s"}</span>
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; padding-top:6px; border-top:1px solid rgba(148,163,184,0.15);">
          <button type="button" class="btn-primary btn-xs" onclick="editAdminVerificationBadge('${safeIdJs}')">✏️ Editar</button>
          ${!b.is_system_default ? `<button type="button" class="btn-danger btn-xs" onclick="deleteAdminVerificationBadge('${safeIdJs}')">🗑️ Excluir</button>` : ""}
        </div>
      </div>
    `;
  }).join("");
}

window.openAdminVerificationBadgesStudio = openAdminVerificationBadgesStudio;
window.syncAllSelfBadgePickersUi = syncAllSelfBadgePickersUi;
window.adminSelectMyVerificationBadge = adminSelectMyVerificationBadge;
window.quickAssignUserVerificationBadge = quickAssignUserVerificationBadge;
window.refreshBadgeAssignmentDirectory = refreshBadgeAssignmentDirectory;
window.renderAdminBadgeUsersAssignTable = renderAdminBadgeUsersAssignTable;
window.populateBadgeSelectElement = populateBadgeSelectElement;
window.syncBadgeSelectInlinePreview = syncBadgeSelectInlinePreview;
window.onSuperMemberBadgeSelectChange = onSuperMemberBadgeSelectChange;
window.toggleSuperMemberBadgeChoice = toggleSuperMemberBadgeChoice;
window.clearSuperMemberBadges = clearSuperMemberBadges;
window.onSuperMemberMaxVisibleChange = onSuperMemberMaxVisibleChange;
window.toggleCreateAccountBadgeChoice = toggleCreateAccountBadgeChoice;
window.updateCreateAccountBadgesPreview = updateCreateAccountBadgesPreview;
window.adminSetGlobalMaxVisibleBadges = adminSetGlobalMaxVisibleBadges;
window.adminClearMyVerificationBadges = adminClearMyVerificationBadges;
window.adminChangeMyMaxVisibleBadges = adminChangeMyMaxVisibleBadges;
window.adminToggleUserVerificationBadge = adminToggleUserVerificationBadge;
window.adminClearUserVerificationBadges = adminClearUserVerificationBadges;
window.adminChangeUserMaxVisibleBadges = adminChangeUserMaxVisibleBadges;
window.syncAdminBadgeColorInputs = syncAdminBadgeColorInputs;
window.applyColorToDefaultBadgeTemplate = applyColorToDefaultBadgeTemplate;
window.handleAdminBadgeSvgFileUpload = handleAdminBadgeSvgFileUpload;
window.convertCurrentBadgeFormSvgToPng = convertCurrentBadgeFormSvgToPng;
window.updateAdminBadgeFormLivePreview = updateAdminBadgeFormLivePreview;
window.resetAdminVerificationBadgeForm = resetAdminVerificationBadgeForm;
window.editAdminVerificationBadge = editAdminVerificationBadge;
window.submitAdminVerificationBadgeForm = submitAdminVerificationBadgeForm;
window.deleteAdminVerificationBadge = deleteAdminVerificationBadge;

window.isSuperAdminMasterUser = isSuperAdminMasterUser;
window.switchSuperMemberTab = switchSuperMemberTab;
window.toggleSuperMemberPageCheckboxes = toggleSuperMemberPageCheckboxes;
window.openSuperMemberModal = openSuperMemberModal;
window.closeSuperMemberModal = closeSuperMemberModal;
window.adminGrantItemToMember = adminGrantItemToMember;
window.adminAdjustMemberInventory = adminAdjustMemberInventory;
window.submitSuperMemberPassword = submitSuperMemberPassword;
window.saveSuperMemberAllChanges = saveSuperMemberAllChanges;
window.quickToggleMemberBlock = quickToggleMemberBlock;
window.openCreateAccountAdminModal = openCreateAccountAdminModal;
window.closeCreateAccountAdminModal = closeCreateAccountAdminModal;
window.submitCreateAccountAdmin = submitCreateAccountAdmin;


// =============================================================================
// LIXEIRA DE CONTAS, EXCLUSÃO ADMIN & AUTO-EXCLUSÃO COM PRAZO DE 30 DIAS (v147)
// =============================================================================
function renderAdminTrashUsersTable() {
  const tbody = document.getElementById("ctrlTrashUsersBody");
  if (!tbody) return;
  const deletedList = (Array.isArray(cachedUsersForAdmin) ? cachedUsersForAdmin : []).filter(u => !!u.deleted_at);
  if (!deletedList.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhuma conta na lixeira.</td></tr>`;
    return;
  }
  tbody.innerHTML = deletedList.map(u => {
    const safeIdJs = escapeJsSingle(u.id || "");
    const originLabel = u.deleted_by === "self"
      ? `<span style="color:#fde047; font-weight:800;">👤 Próprio usuário (30d para cancelar)</span>`
      : `<span style="color:#fda4af; font-weight:800;">🛡️ Administrador (só Admin restaura)</span>`;
    const expStr = u.deletion_scheduled_for
      ? new Date(u.deletion_scheduled_for).toLocaleDateString("pt-BR")
      : "---";
    return `
      <tr>
        <td><strong>${escapeHtml(u.full_name || "Usuário")}</strong><div style="font-size:0.75rem; color:#94a3b8;">${escapeHtml(u.email || "")}</div></td>
        <td>${originLabel}</td>
        <td style="font-weight:800; color:#cbd5e1;">${escapeHtml(expStr)}</td>
        <td style="text-align:right; white-space:nowrap;">
          <button type="button" class="btn-success btn-xs" onclick="adminRestoreMember('${safeIdJs}')">♻️ Restaurar</button>
          <button type="button" class="btn-danger btn-xs" onclick="adminHardDeleteMember('${safeIdJs}')">💀 Excluir Permanente</button>
        </td>
      </tr>
    `;
  }).join("");
}

async function adminSoftDeleteMember(userId) {
  if (!isAdminUser()) return toast("Apenas administradores podem deletar contas.");
  if (!confirm("Mover esta conta para a Lixeira? O usuário perderá o acesso e só um Administrador poderá restaurá-la.")) return;
  try {
    await shopRpcCall("admin_soft_delete_member", { p_target_id: userId });
    toast("🗑️ Conta movida para a Lixeira!");
    closeSuperMemberModal();
    if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
  } catch (err) {
    toast(err?.message || "Erro ao mover conta para a lixeira.");
  }
}

async function adminSoftDeleteMemberFromModal() {
  const targetId = document.getElementById("superMemberTargetId")?.value;
  if (!targetId) return;
  await adminSoftDeleteMember(targetId);
}

async function adminRestoreMember(userId) {
  if (!isAdminUser()) return toast("Apenas administradores podem restaurar contas.");
  try {
    await shopRpcCall("admin_restore_member", { p_target_id: userId });
    toast("♻️ Conta restaurada e ativa novamente!");
    if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
  } catch (err) {
    toast(err?.message || "Erro ao restaurar conta.");
  }
}

async function adminHardDeleteMember(userId) {
  if (!isAdminUser()) return toast("Apenas administradores podem excluir contas permanentemente.");
  if (!confirm("⚠️ ATENÇÃO: Esta ação apaga a conta e TODOS os dados permanentemente do banco e não pode ser desfeita. Confirmar?")) return;
  try {
    await shopRpcCall("admin_hard_delete_member", { p_target_id: userId });
    toast("💀 Conta excluída permanentemente.");
    if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
  } catch (err) {
    toast(err?.message || "Erro ao excluir conta permanentemente.");
  }
}

async function requestSelfAccountDeletion() {
  if (!authSession?.user?.id) return toast("Faça login primeiro.");
  if (isSuperAdminMasterUser()) return toast("A conta Super Admin Master não pode ser excluída.");
  const ok = confirm(
    "⚠️ Tem certeza que deseja solicitar a exclusão da sua conta?\n\n" +
    "Sua conta irá para a lixeira e você será deslogado agora.\n" +
    "Você terá até 30 dias para entrar novamente e cancelar a exclusão. Após 30 dias, todos os seus dados serão excluídos permanentemente."
  );
  if (!ok) return;
  try {
    await shopRpcCall("user_request_account_deletion", {});
    alert(
      "🗑️ Solicitação de exclusão registrada!\n\n" +
      "Entre novamente em até 30 dias para cancelar a exclusão e reativar sua conta. Após esse período, todos os dados serão excluídos permanentemente."
    );
    if (typeof logoutCurrentUser === "function") {
      await logoutCurrentUser();
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      window.location.href = "/entrar";
    }
  } catch (err) {
    toast(err?.message || "Erro ao solicitar exclusão da conta.");
  }
}

async function checkDeletedAccountRecoveryOnSession() {
  if (!authSession?.user?.id || !currentProfile?.deleted_at) return;
  if (currentProfile.deleted_by === "admin") {
    alert("🚫 Esta conta foi removida pela administração e não pode ser acessada.");
    if (typeof logoutCurrentUser === "function") await logoutCurrentUser();
    return;
  }
  if (currentProfile.deleted_by === "self") {
    const expDate = currentProfile.deletion_scheduled_for
      ? new Date(currentProfile.deletion_scheduled_for).toLocaleDateString("pt-BR")
      : "30 dias";
    const wantRestore = confirm(
      `⚠️ Sua conta está agendada para exclusão permanente em ${expDate}.\n\n` +
      `Deseja CANCELAR a exclusão e recuperar (ativar) sua conta novamente agora?`
    );
    if (wantRestore) {
      try {
        await shopRpcCall("user_cancel_account_deletion", {});
        currentProfile.deleted_at = null;
        currentProfile.deleted_by = "";
        currentProfile.deletion_scheduled_for = null;
        toast("✅ Exclusão cancelada! Sua conta foi reativada com sucesso.");
      } catch (err) {
        alert(err?.message || "Não foi possível recuperar a conta.");
        if (typeof logoutCurrentUser === "function") await logoutCurrentUser();
      }
    } else {
      if (typeof logoutCurrentUser === "function") await logoutCurrentUser();
    }
  }
}

window.renderAdminTrashUsersTable = renderAdminTrashUsersTable;
window.adminSoftDeleteMember = adminSoftDeleteMember;
window.adminSoftDeleteMemberFromModal = adminSoftDeleteMemberFromModal;
window.adminRestoreMember = adminRestoreMember;
window.adminHardDeleteMember = adminHardDeleteMember;
window.requestSelfAccountDeletion = requestSelfAccountDeletion;
window.checkDeletedAccountRecoveryOnSession = checkDeletedAccountRecoveryOnSession;


// =============================================================================
// PUXAR TODOS OS ALUNOS PARA SALA ONLINE EM TEMPO REAL (BROADCAST) (v151)
// =============================================================================
let globalPullRoomChannel = null;
let globalPullChannelReady = false;
let lastHandledGlobalPullTs = 0;

async function handleIncomingPullCommand(targetPin, issuedAt) {
  const cleanPin = String(targetPin || "").trim().toUpperCase();
  const ts = Number(issuedAt || Date.now());
  if (!cleanPin || ts <= lastHandledGlobalPullTs) return;
  if (!authSession || isAdminUser() || isTeacherOnlyUser()) return;
  if (String(activeRoomPin || "").toUpperCase() === cleanPin && !isOfflineBotMode) return;
  lastHandledGlobalPullTs = ts;

  toast(`📢 O administrador puxou todos para a sala ${cleanPin}! Entrando agora...`);
  try {
    if (typeof leaveCurrentRoom === "function" && (activeRoomPin || isOfflineBotMode)) {
      leaveCurrentRoom(true);
    }
  } catch (e) {}
  isOfflineBotMode = false;
  const targetRoute = `/salas/online-24h/${cleanPin.toLowerCase()}`;
  await navigateToRoute(targetRoute);
}

function subscribeGlobalPullRoomChannel() {
  if (globalPullRoomChannel) return Promise.resolve(globalPullRoomChannel);
  const client = typeof getSupabaseClient === "function" ? getSupabaseClient() : null;
  if (!client) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const ch = client
        .channel("csi-global-commands", { config: { broadcast: { self: false, ack: true } } })
        .on("broadcast", { event: "PULL_ALL_TO_ROOM" }, async (msg) => {
          const payload = msg?.payload || {};
          await handleIncomingPullCommand(payload.pin, payload.issuedAt);
        });
      globalPullRoomChannel = ch;
      let settled = false;
      const done = () => { if (!settled) { settled = true; resolve(ch); } };
      ch.subscribe((status) => {
        if (status === "SUBSCRIBED") {
          globalPullChannelReady = true;
          done();
        }
      });
      setTimeout(done, 2500);
    } catch (e) {
      resolve(null);
    }
  });
}

async function adminPullAllPlayersToOnlineRoom() {
  if (!isAdminUser()) return toast("Apenas administradores podem puxar todos os jogadores.");
  const rawPin = prompt("Digite o código (PIN) da Sala Online para onde deseja puxar TODOS os alunos conectados em tempo real:", "A24H01");
  if (!rawPin) return;
  const cleanPin = String(rawPin).trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleanPin.length < 4) return toast("Código de sala inválido.");

  const client = typeof getSupabaseClient === "function" ? getSupabaseClient() : null;
  if (!client) return toast("Realtime não inicializado neste navegador.");

  try {
    const ch = await subscribeGlobalPullRoomChannel();
    if (!ch) return toast("Não foi possível conectar ao canal Realtime.");
    const payload = { pin: cleanPin, issuedAt: Date.now() };
    await ch.send({ type: "broadcast", event: "PULL_ALL_TO_ROOM", payload });
    setTimeout(() => {
      ch.send({ type: "broadcast", event: "PULL_ALL_TO_ROOM", payload }).catch(() => {});
    }, 600);
    toast(`📢 Comando enviado em tempo real! Todos os alunos na v152+ estão sendo puxados para a sala ${cleanPin}.`);
  } catch (err) {
    toast(err?.message || "Erro ao enviar comando em tempo real.");
  }
}

window.subscribeGlobalPullRoomChannel = subscribeGlobalPullRoomChannel;
window.adminPullAllPlayersToOnlineRoom = adminPullAllPlayersToOnlineRoom;


// =============================================================================
// ZERAR MOEDAS EM MASSA (SELECIONADAS OU TODAS AS CONTAS) (v154)
// =============================================================================
function toggleSelectAllAdminMembers(checked) {
  document.querySelectorAll(".ctrl-member-row-chk").forEach(chk => {
    chk.checked = !!checked;
  });
}

async function adminResetSelectedMembersCoins() {
  if (!isAdminUser()) return toast("Apenas administradores podem zerar moedas.");
  const ids = Array.from(document.querySelectorAll(".ctrl-member-row-chk:checked")).map(c => c.value).filter(Boolean);
  if (!ids.length) return toast("Selecione pelo menos uma conta na tabela primeiro.");
  if (!confirm(`Zerar as moedas de ${ids.length} conta(s) selecionada(s)?`)) return;
  try {
    const res = await shopRpcCall("admin_reset_members_coins", { p_target_ids: ids, p_reset_all: false });
    toast(`🪙 Moedas zeradas em ${res?.updated_count ?? ids.length} conta(s)!`);
    const selAll = document.getElementById("ctrlSelectAllMembersChk");
    if (selAll) selAll.checked = false;
    if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
  } catch (err) {
    toast(err?.message || "Erro ao zerar moedas (rode update_super_admin_membros.sql no Supabase).");
  }
}

async function adminResetAllMembersCoins() {
  if (!isAdminUser()) return toast("Apenas administradores podem zerar todas as moedas.");
  if (!confirm("⚠️ ATENÇÃO: Deseja zerar as moedas de TODAS as contas cadastradas?")) return;
  try {
    const res = await shopRpcCall("admin_reset_members_coins", { p_target_ids: null, p_reset_all: true });
    toast(`🧹 Todas as moedas foram zeradas (${res?.updated_count ?? 0} contas atualizadas)!`);
    if (typeof refreshControlPanel === "function") await refreshControlPanel(false);
  } catch (err) {
    toast(err?.message || "Erro ao zerar todas as moedas (rode update_super_admin_membros.sql no Supabase).");
  }
}

window.toggleSelectAllAdminMembers = toggleSelectAllAdminMembers;
window.adminResetSelectedMembersCoins = adminResetSelectedMembersCoins;
window.adminResetAllMembersCoins = adminResetAllMembersCoins;



// =============================================================================
// MÓDULO v160: MODERAÇÃO GRANULAR, IDENTIDADE VISUAL 1-CLIQUE, FOTO UNIVERSAL,
// SELOS DISCRETOS DA LOJA & PROTEÇÃO ANTI-DOWNLOAD COM MARCA D'ÁGUA AUTOMÁTICA
// =============================================================================

const PLATFORM_BRANDING_CACHE_KEY = "csi_platform_branding_v160";
const PLATFORM_ALLOW_PHOTO_CACHE_KEY = "csi_allow_custom_photo_v160";
const DEFAULT_BRAND_ICON_192 = "/icons/icon-192.png?v=173";
const DEFAULT_BRAND_ICON_512 = "/icons/icon-512.png?v=173";
const DEFAULT_BRAND_ICON_1024 = "/icons/icon-1024.png?v=173";
const DEFAULT_BRAND_FAVICON_64 = "/icons/favicon-64.png?v=173";

function canonicalOfficialBrandAsset(rawUrl, fallbackUrl) {
  const value = String(rawUrl || "").trim();
  if (!value) return fallbackUrl;
  let pathOnly = value;
  try {
    if (/^https?:\/\//i.test(value)) pathOnly = new URL(value).pathname;
    else pathOnly = value.split("?")[0].split("#")[0];
  } catch (err) {
    pathOnly = value.split("?")[0].split("#")[0];
  }
  if (pathOnly === "/icons/favicon-64.png") return DEFAULT_BRAND_FAVICON_64;
  if (pathOnly === "/icons/icon-192.png") return DEFAULT_BRAND_ICON_192;
  if (pathOnly === "/icons/icon-512.png") return DEFAULT_BRAND_ICON_512;
  if (pathOnly === "/icons/icon-1024.png") return DEFAULT_BRAND_ICON_1024;
  return value;
}

function officialCurrentBrandingConfig() {
  return {
    logoUrl: DEFAULT_BRAND_ICON_192,
    favicon64: DEFAULT_BRAND_FAVICON_64,
    icon192: DEFAULT_BRAND_ICON_192,
    icon512: DEFAULT_BRAND_ICON_512,
    icon1024: DEFAULT_BRAND_ICON_1024,
    storageMode: "official",
    updatedAt: new Date().toISOString()
  };
}

let allowCustomProfilePhoto = false;
let platformBrandingConfig = {};
let dynamicManifestBlobUrl = "";

// -----------------------------------------------------------------------------
// 1. PROTEÇÃO GLOBAL DE MÍDIA & MARCA D'ÁGUA DIAGONAL AUTOMÁTICA (ProtectedMedia)
// -----------------------------------------------------------------------------
const ProtectedMedia = (function () {
  const SITE_WATERMARK_TITLE = "EDUCAÇÃO SP • CSI TORNEIO";
  const SITE_WATERMARK_LEGAL = "DIREITOS RESERVADOS • PROIBIDA A REPRODUÇÃO E DISTRIBUIÇÃO";
  const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
  const origToBlob = HTMLCanvasElement.prototype.toBlob;
  let lastHoveredMediaEl = null;

  function drawDiagonalWatermarkOnCtx(ctx, w, h) {
    if (!ctx || w <= 0 || h <= 0) return;
    ctx.save();
    ctx.fillStyle = "rgba(2, 8, 23, 0.34)";
    ctx.fillRect(0, 0, w, h);

    const diag = Math.hypot(w, h);
    const angle = -Math.atan2(h, w);
    ctx.translate(w / 2, h / 2);
    ctx.rotate(angle);

    const mainFontPx = Math.max(12, Math.round(diag * 0.052));
    const subFontPx = Math.max(10, Math.round(diag * 0.033));
    const bandHeight = Math.max(38, Math.round(mainFontPx * 2.5));

    ctx.fillStyle = "rgba(220, 38, 38, 0.78)";
    ctx.fillRect(-diag, -bandHeight / 2, diag * 2, bandHeight);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.92)";
    ctx.lineWidth = Math.max(1.5, diag * 0.004);
    ctx.strokeRect(-diag, -bandHeight / 2, diag * 2, bandHeight);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${mainFontPx}px system-ui, -apple-system, Segoe UI, sans-serif`;
    ctx.fillText(SITE_WATERMARK_TITLE, 0, -Math.round(subFontPx * 0.55));

    ctx.fillStyle = "#fde047";
    ctx.font = `800 ${subFontPx}px system-ui, -apple-system, Segoe UI, sans-serif`;
    ctx.fillText(SITE_WATERMARK_LEGAL, 0, Math.round(mainFontPx * 0.52));

    // Malha diagonal repetida cobrindo 100% da área da imagem
    const tileFont = Math.max(9, Math.round(diag * 0.026));
    const stepY = Math.max(44, Math.round(tileFont * 3.4));
    ctx.font = `800 ${tileFont}px system-ui, -apple-system, Segoe UI, sans-serif`;
    ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
    const fullStamp = `${SITE_WATERMARK_TITLE} — ${SITE_WATERMARK_LEGAL}`;
    for (let y = -diag; y <= diag; y += stepY) {
      if (Math.abs(y) < bandHeight * 0.85) continue;
      ctx.fillText(fullStamp, 0, y);
    }
    ctx.restore();
  }

  function createWatermarkedCloneCanvas(sourceCanvas) {
    const w = Math.max(1, sourceCanvas.width || 256);
    const h = Math.max(1, sourceCanvas.height || 256);
    const clone = document.createElement("canvas");
    clone.width = w;
    clone.height = h;
    const ctx = clone.getContext("2d");
    try {
      ctx.drawImage(sourceCanvas, 0, 0, w, h);
    } catch (e) {}
    drawDiagonalWatermarkOnCtx(ctx, w, h);
    return clone;
  }

  // Intercepta exportações via toDataURL / toBlob em qualquer canvas protegido
  HTMLCanvasElement.prototype.toDataURL = function (...args) {
    if (this && this.dataset && this.dataset.protectedMedia === "1" && this.dataset.internalExport !== "1") {
      const wmCanvas = createWatermarkedCloneCanvas(this);
      return origToDataURL.apply(wmCanvas, args);
    }
    return origToDataURL.apply(this, args);
  };

  if (typeof origToBlob === "function") {
    HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
      if (this && this.dataset && this.dataset.protectedMedia === "1" && this.dataset.internalExport !== "1") {
        const wmCanvas = createWatermarkedCloneCanvas(this);
        return origToBlob.call(wmCanvas, callback, ...args);
      }
      return origToBlob.call(this, callback, ...args);
    };
  }

  function renderSourceOntoCanvas(canvas, src) {
    if (!canvas || !src) return;
    canvas.dataset.protectedMedia = "1";
    const img = new Image();
    if (/^https?:/i.test(src)) img.crossOrigin = "anonymous";
    img.onload = () => {
      const natW = Math.max(1, img.naturalWidth || img.width || 256);
      const natH = Math.max(1, img.naturalHeight || img.height || 256);
      const cap = 960;
      const scale = Math.min(1, cap / Math.max(natW, natH));
      canvas.width = Math.max(1, Math.round(natW * scale));
      canvas.height = Math.max(1, Math.round(natH * scale));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
    };
    img.src = src;
  }

  function upgradeImgToProtectedCanvas(imgEl) {
    if (!imgEl || imgEl.dataset.protectedUpgraded === "1") return;
    if (imgEl.hasAttribute("data-brand-logo")) {
      // Mantém sincronização rápida, mas envolve em escudo e renderiza canvas espelhado se não estiver protegido
      imgEl.draggable = false;
    }
    const src = imgEl.getAttribute("src") || "";
    if (!src) return;
    imgEl.dataset.protectedUpgraded = "1";
    imgEl.draggable = false;

    // Para imagens de conteúdo (capas de contos, blog, galerias), substitui <img> exposto por <canvas> blindado
    const isContentImage = !imgEl.hasAttribute("data-brand-logo") && !imgEl.hasAttribute("data-badge-icon") && !imgEl.classList.contains("csi-verified-badge") && !imgEl.closest(".user-avatar-circle") && !imgEl.closest(".csi-verified-primary");
    if (isContentImage) {
      const wrap = document.createElement("div");
      wrap.className = "protected-media-wrap";
      wrap.style.cssText = imgEl.style.cssText || "width:100%;";
      wrap.style.position = "relative";
      const cvs = document.createElement("canvas");
      cvs.className = "protected-media-canvas";
      cvs.dataset.protectedMedia = "1";
      cvs.style.cssText = "width:100%; height:100%; object-fit:cover; display:block; border-radius:inherit;";
      if (imgEl.style.maxHeight) cvs.style.maxHeight = imgEl.style.maxHeight;
      const shield = document.createElement("span");
      shield.className = "protected-media-shield";
      const clickAttr = imgEl.getAttribute("onclick");
      if (clickAttr) {
        shield.style.cursor = "pointer";
        shield.setAttribute("onclick", clickAttr);
      }
      wrap.appendChild(cvs);
      wrap.appendChild(shield);
      if (imgEl.parentNode) {
        imgEl.parentNode.replaceChild(wrap, imgEl);
        renderSourceOntoCanvas(cvs, src);
      }
    }
  }

  function protectContainerImages(root = document) {
    try {
      const scope = root || document;
      scope.querySelectorAll("#homeBlogFeedList img, #blogPostDetailContentBox img, .story-box img").forEach(upgradeImgToProtectedCanvas);
      scope.querySelectorAll("img, canvas").forEach(el => {
        el.draggable = false;
      });
    } catch (e) {}
  }

  function stampVisibleProtectionWarning(targetEl) {
    const cvs = targetEl?.tagName === "CANVAS"
      ? targetEl
      : targetEl?.closest?.(".protected-media-wrap")?.querySelector?.("canvas");
    if (cvs && cvs.dataset.protectedMedia === "1" && cvs.dataset.visiblyStamped !== "1") {
      cvs.dataset.visiblyStamped = "1";
      const ctx = cvs.getContext("2d");
      drawDiagonalWatermarkOnCtx(ctx, cvs.width, cvs.height);
    }
  }

  function isMediaElementOrWrapper(el) {
    if (!el || !el.closest) return false;
    return !!(
      el.tagName === "IMG" ||
      el.tagName === "CANVAS" ||
      el.closest(".protected-media-wrap") ||
      el.closest(".user-avatar-circle") ||
      el.closest("#homeBlogFeedList") ||
      el.closest("#blogPostDetailContentBox")
    );
  }

  function initGlobalMediaGuards() {
    document.addEventListener("mouseover", (ev) => {
      lastHoveredMediaEl = isMediaElementOrWrapper(ev.target) ? ev.target : null;
    }, { passive: true });

    document.addEventListener("contextmenu", (ev) => {
      if (isMediaElementOrWrapper(ev.target)) {
        ev.preventDefault();
        ev.stopPropagation();
        stampVisibleProtectionWarning(ev.target);
        if (typeof toast === "function") {
          toast("🛡️ Mídia protegida — Educação SP • CSI Torneio (Direitos Reservados).");
        }
      }
    }, true);

    document.addEventListener("dragstart", (ev) => {
      if (isMediaElementOrWrapper(ev.target)) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }, true);

    document.addEventListener("copy", (ev) => {
      const sel = window.getSelection ? window.getSelection() : null;
      const anchorEl = sel?.anchorNode?.nodeType === 1 ? sel.anchorNode : sel?.anchorNode?.parentElement;
      if (isMediaElementOrWrapper(ev.target) || isMediaElementOrWrapper(anchorEl) || lastHoveredMediaEl) {
        if (lastHoveredMediaEl) stampVisibleProtectionWarning(lastHoveredMediaEl);
        if (ev.clipboardData && lastHoveredMediaEl) {
          ev.preventDefault();
          ev.clipboardData.setData("text/plain", `${SITE_WATERMARK_TITLE} — ${SITE_WATERMARK_LEGAL}`);
          if (typeof toast === "function") {
            toast("🛡️ Cópia de imagem bloqueada — conteúdo protegido por direitos autorais.");
          }
        }
      }
    }, true);

    document.addEventListener("keydown", (ev) => {
      const key = String(ev.key || "").toLowerCase();
      const ctrl = ev.ctrlKey || ev.metaKey;
      const focusedOnMedia = !!(lastHoveredMediaEl || isMediaElementOrWrapper(document.activeElement));
      if (!ctrl) return;
      if (key === "s" || (focusedOnMedia && (key === "u" || (ev.shiftKey && (key === "i" || key === "c"))))) {
        ev.preventDefault();
        ev.stopPropagation();
        if (lastHoveredMediaEl) stampVisibleProtectionWarning(lastHoveredMediaEl);
        if (typeof toast === "function") {
          toast("🛡️ Download/inspeção direta de mídia protegido nesta página.");
        }
      }
    }, true);

    if (typeof MutationObserver === "function" && document.body) {
      const obs = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.addedNodes && m.addedNodes.length) {
            m.addedNodes.forEach(node => {
              if (node && node.nodeType === 1) protectContainerImages(node);
            });
          }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
    protectContainerImages(document);
  }

  return {
    WATERMARK_TEXT: `${SITE_WATERMARK_TITLE} — ${SITE_WATERMARK_LEGAL}`,
    drawDiagonalWatermarkOnCtx,
    createWatermarkedCloneCanvas,
    renderSourceOntoCanvas,
    protectContainerImages,
    initGlobalMediaGuards
  };
})();
window.ProtectedMedia = ProtectedMedia;
ProtectedMedia.initGlobalMediaGuards();

// -----------------------------------------------------------------------------
// 2. EXIBIÇÃO UNIVERSAL DA FOTO DE PERFIL & SELOS DISCRETOS DA LOJA
// -----------------------------------------------------------------------------
function getSafeInitialsFromName(name) {
  const clean = String(name || "").trim();
  if (!clean) return "👤";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function isSafeRenderableAvatarUrl(rawUrl) {
  const s = String(rawUrl || "").trim();
  if (!s) return false;
  return /^(data:image\/(png|jpeg|jpg|webp);base64,|https?:\/\/|\/icons\/|\/logos\/)/i.test(s);
}

function renderUserAvatarHtml(avatarUrl, fallbackName = "Usuário", sizeCls = "sz-sm", extraStyle = "") {
  const initials = escapeHtml(getSafeInitialsFromName(fallbackName));
  let cleanUrl = String(avatarUrl || "").trim();
  const isSelfByName = !!(currentProfile && fallbackName && String(fallbackName).trim().toLowerCase() === String(currentProfile.full_name || "").trim().toLowerCase());
  if (!cleanUrl && isSelfByName && currentProfile) {
    cleanUrl = String(currentProfile.avatar_url || currentProfile.photo_url || "").trim();
  }
  const eqFrame = (authSession && currentProfile && cleanUrl && cleanUrl === String(currentProfile.avatar_url || "").trim() && typeof getEquippedShopItemByCategory === "function")
    ? getEquippedShopItemByCategory("frame")
    : null;
  const frameStyle = eqFrame?.payload?.border ? `border-color:${escapeHtml(eqFrame.payload.border)};` : "";
  if (isSafeRenderableAvatarUrl(cleanUrl)) {
    return `<span class="user-avatar-circle ${escapeHtml(sizeCls)}" style="${frameStyle}${extraStyle}"><img src="${escapeHtml(cleanUrl)}" alt="" draggable="false" onerror="this.parentElement.textContent='${initials}'"><span class="protected-media-shield"></span></span>`;
  }
  return `<span class="user-avatar-circle ${escapeHtml(sizeCls)}" style="${frameStyle}${extraStyle}">${initials}</span>`;
}

function renderAvatarIntoElement(el, avatarUrl, fallbackName = "Usuário", borderColor = "") {
  if (!el) return;
  const initials = getSafeInitialsFromName(fallbackName);
  const cleanUrl = String(avatarUrl || "").trim();
  el.style.position = "relative";
  el.style.overflow = "hidden";
  if (borderColor) {
    el.style.border = `2.5px solid ${borderColor}`;
  } else {
    el.style.border = "";
  }
  if (isSafeRenderableAvatarUrl(cleanUrl)) {
    el.innerHTML = `<img src="${escapeHtml(cleanUrl)}" alt="" draggable="false" style="width:100%; height:100%; object-fit:cover; display:block; pointer-events:none;" onerror="this.parentElement.textContent='${escapeHtml(initials)}'"><span class="protected-media-shield"></span>`;
  } else {
    el.textContent = initials;
  }
}

// Renderiza avatares comprados na loja EXCLUSIVAMENTE como selos/badges discretos
function renderShopAvatarBadgeHtml(iconOrEmoji, titleText = "Emblema da Loja") {
  const ic = String(iconOrEmoji || "").trim();
  if (!ic) return "";
  return `<span class="shop-avatar-badge" title="${escapeHtml(titleText)}">${escapeHtml(ic)}</span>`;
}

function extractFirstNameForNav(rawName) {
  const clean = String(rawName || "").trim().replace(/^@+/, "");
  if (!clean) return "CONTA";
  const withoutDomain = clean.includes("@") ? clean.split("@")[0] : clean;
  const firstToken = withoutDomain.trim().split(/[\s._-]+/).filter(Boolean)[0] || withoutDomain.trim();
  const upper = firstToken.toUpperCase();
  return upper.length > 14 ? `${upper.slice(0, 13)}…` : upper;
}

function syncUniversalHeaderAndDrawerAvatars() {
  const isLogged = !!(authSession && authSession.access_token);
  const displayName = isLogged
    ? String(currentProfile?.full_name || currentProfile?.public_user_id || currentProfile?.email || authSession?.user?.email || "Conta").trim()
    : "ENTRAR";
  const firstName = isLogged ? extractFirstNameForNav(displayName) : "ENTRAR";
  const avatarUrl = isLogged ? String(currentProfile?.avatar_url || "").trim() : "";
  const myVerBadgeHtml = isLogged ? renderCurrentUserVerificationBadgeHtml(16) : "";
  const eqAvatar = isLogged && typeof getEquippedShopItemByCategory === "function" ? getEquippedShopItemByCategory("avatar") : null;
  const eqFrame = isLogged && typeof getEquippedShopItemByCategory === "function" ? getEquippedShopItemByCategory("frame") : null;
  const shopIcon = eqAvatar?.icon || eqAvatar?.payload?.emoji || "";

  document.getElementById("mobileSubAdminBadgesBtn")?.classList.toggle("hidden", !(typeof isAdminUser === "function" && isAdminUser()));

  // 1. Cabeçalho do menu lateral mobile (único ponto de usuário no mobile)
  const drawerAvatar = document.getElementById("mobileDrawerAvatar");
  const drawerLabel = document.getElementById("mobileDrawerUserLabel");
  if (drawerAvatar) {
    if (isLogged) {
      renderAvatarIntoElement(drawerAvatar, avatarUrl, displayName, eqFrame?.payload?.border || "");
    } else {
      drawerAvatar.textContent = "👤";
      drawerAvatar.style.border = "";
    }
  }
  if (drawerLabel) {
    if (isLogged) {
      drawerLabel.innerHTML = `<span class="csi-nav-user-inline"><span class="csi-nav-first-name">${escapeHtml(firstName)}</span>${myVerBadgeHtml}${renderShopAvatarBadgeHtml(shopIcon)}<span class="csi-nav-user-caret">▾</span></span>`;
    } else {
      drawerLabel.innerHTML = `<span class="csi-nav-user-inline"><span class="csi-nav-first-name">ENTRAR</span><span class="csi-nav-user-caret">▾</span></span>`;
    }
  }

  // 2. Botão do usuário na barra superior desktop (canto direito)
  const navMemberBtn = document.getElementById("navMemberBtn");
  if (navMemberBtn) {
    if (isLogged) {
      navMemberBtn.innerHTML = `<span class="csi-nav-user-inline" style="gap:6px;">${renderUserAvatarHtml(avatarUrl, displayName, "sz-xs")}<span class="csi-nav-first-name">${escapeHtml(firstName)}</span>${myVerBadgeHtml}${renderShopAvatarBadgeHtml(shopIcon)}<span class="csi-nav-user-caret">▾</span></span>`;
    } else {
      navMemberBtn.innerHTML = `<span class="csi-nav-user-inline" style="gap:6px;"><span>👤</span><span class="csi-nav-first-name">ENTRAR</span><span class="csi-nav-user-caret">▾</span></span>`;
    }
  }
}

function syncMemberProfilePhotoSectionUi() {
  const box = document.getElementById("memberCurrentAvatarBox");
  const nameEl = document.getElementById("memberHeaderDisplayName");
  const verEl = document.getElementById("memberHeaderVerifiedInline");
  const badgesStrip = document.getElementById("memberEquippedShopBadgesStrip");
  const uploadControls = document.getElementById("memberAvatarUploadControls");
  const lockedNotice = document.getElementById("memberAvatarLockedNotice");
  const removeBtn = document.getElementById("btnMemberRemoveAvatar");

  const displayName = String(currentProfile?.full_name || currentProfile?.public_user_id || currentProfile?.email || "Jogador").trim();
  const avatarUrl = String(currentProfile?.avatar_url || "").trim();
  const eqFrame = typeof getEquippedShopItemByCategory === "function" ? getEquippedShopItemByCategory("frame") : null;
  const eqAvatar = typeof getEquippedShopItemByCategory === "function" ? getEquippedShopItemByCategory("avatar") : null;
  const eqTitle = typeof getEquippedShopItemByCategory === "function" ? getEquippedShopItemByCategory("title") : null;

  if (box) renderAvatarIntoElement(box, avatarUrl, displayName, eqFrame?.payload?.border || "");
  if (nameEl) nameEl.textContent = displayName;
  if (verEl) {
    verEl.innerHTML = renderCurrentUserVerificationBadgeHtml(17);
  }
  const badgeElTop = document.getElementById("memberProfileVerifiedBadge");
  if (badgeElTop) {
    badgeElTop.innerHTML = renderCurrentUserVerificationBadgeHtml(18);
  }
  if (typeof syncAllSelfBadgePickersUi === "function") {
    syncAllSelfBadgePickersUi();
  }
  if (badgesStrip) {
    const parts = [];
    const myVerInfo = getCurrentUserEffectiveBadgesInfo();
    myVerInfo.badgeIds.forEach(bId => {
      const bMeta = verificationBadgesById.get(bId);
      if (!bMeta) return;
      const miniSvg = sanitizeVerificationBadgeSvg(bMeta.svg_markup, { sizePx: 13, tooltipText: formatVerificationBadgeTooltip(bMeta) });
      parts.push(`<span class="shop-avatar-badge" title="${escapeHtml(formatVerificationBadgeTooltip(bMeta))}" style="border-color:${escapeHtml(bMeta.color || "#38bdf8")}; color:#f8fafc;">${miniSvg}<span>${escapeHtml(bMeta.label)}</span></span>`);
    });
    if (isComunicacaoUser()) {
      parts.push(`<span class="shop-avatar-badge" style="background:linear-gradient(135deg,#fb923c,#facc15); color:#050f24; border-color:#fde047; font-weight:900;">🦊 COMUNICAÇÃO &amp; DIVULGAÇÃO</span>`);
    }
    const shopIcon = eqAvatar?.icon || eqAvatar?.payload?.emoji || "";
    if (shopIcon) parts.push(renderShopAvatarBadgeHtml(shopIcon, eqAvatar?.name || "Avatar da Loja"));
    if (eqTitle?.payload?.label) {
      const col = eqTitle.payload.color || "#38bdf8";
      parts.push(`<span class="shop-avatar-badge" style="border-color:${escapeHtml(col)}; color:${escapeHtml(col)};">🏷️ ${escapeHtml(eqTitle.payload.label)}</span>`);
    }
    badgesStrip.innerHTML = parts.join("");
  }

  const canChangePhoto = !!(isAdminUser() || isComunicacaoUser() || allowCustomProfilePhoto);
  uploadControls?.classList.toggle("hidden", !canChangePhoto);
  lockedNotice?.classList.toggle("hidden", canChangePhoto);
  removeBtn?.classList.toggle("hidden", !(canChangePhoto && avatarUrl));
}

async function handleMemberAvatarUpload(input) {
  const file = input?.files?.[0];
  if (input) input.value = "";
  if (!file) return;
  if (!authSession) return toast("Faça login primeiro.");
  if (!isAdminUser() && !isComunicacaoUser() && !allowCustomProfilePhoto) {
    return toast("🔒 A troca de foto de perfil está desativada pelo administrador.");
  }
  const dataUrl = await compressImageFileToDataUrl(file, 256, 0.84);
  if (!dataUrl) return toast("Não foi possível processar a imagem.");
  const res = await callSupabaseRpc("update_my_avatar_url", { p_avatar_url: dataUrl });
  if (!res || !res.ok) {
    return toast(res?.message || "Não foi possível atualizar sua foto de perfil.");
  }
  if (currentProfile) currentProfile.avatar_url = dataUrl;
  syncUniversalHeaderAndDrawerAvatars();
  syncMemberProfilePhotoSectionUi();
  toast("📸 Foto de perfil atualizada em todo o site!");
}

async function removeMyMemberAvatar() {
  if (!authSession) return;
  if (!isAdminUser() && !isComunicacaoUser() && !allowCustomProfilePhoto) {
    return toast("🔒 A alteração de foto de perfil está desativada pelo administrador.");
  }
  const res = await callSupabaseRpc("update_my_avatar_url", { p_avatar_url: "" });
  if (!res || !res.ok) return toast(res?.message || "Não foi possível remover a foto.");
  if (currentProfile) currentProfile.avatar_url = "";
  syncUniversalHeaderAndDrawerAvatars();
  syncMemberProfilePhotoSectionUi();
  toast("🗑️ Foto de perfil removida.");
}

// -----------------------------------------------------------------------------
// 3. IDENTIDADE VISUAL EM 1 CLIQUE & TOGGLE DE FOTO DE PERFIL (PAINEL DO ADMIN)
// -----------------------------------------------------------------------------
function resizeImageFileToSquarePngDataUrl(file, targetSize = 192) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.dataset.internalExport = "1";
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#01002A";
        ctx.fillRect(0, 0, targetSize, targetSize);
        const side = Math.min(img.width, img.height);
        const sx = Math.max(0, Math.round((img.width - side) / 2));
        const sy = Math.max(0, Math.round((img.height - side) / 2));
        ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => resolve("");
      img.src = String(reader.result || "");
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

function dataUrlToUint8Array(dataUrl) {
  const parts = String(dataUrl || "").split(",");
  if (parts.length < 2) return null;
  const bin = atob(parts[1]);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function applyBrandingToDomAndManifest(branding = {}) {
  const logo192 = canonicalOfficialBrandAsset(branding?.icon192 || branding?.logoUrl, DEFAULT_BRAND_ICON_192);
  const logo512 = canonicalOfficialBrandAsset(branding?.icon512 || branding?.logoUrl, DEFAULT_BRAND_ICON_512);
  const logo1024 = canonicalOfficialBrandAsset(branding?.icon1024 || branding?.icon512 || branding?.logoUrl, DEFAULT_BRAND_ICON_1024);
  const fav64 = canonicalOfficialBrandAsset(branding?.favicon64 || branding?.icon192 || branding?.logoUrl, DEFAULT_BRAND_FAVICON_64);

  document.querySelectorAll("img[data-brand-logo='1']").forEach(img => {
    img.src = logo192;
  });
  const f64 = document.getElementById("siteFavicon64");
  const f192 = document.getElementById("siteFavicon192");
  const f512 = document.getElementById("siteFavicon512");
  const apple = document.getElementById("siteAppleTouchIcon");
  if (f64) f64.href = fav64;
  if (f192) f192.href = logo192;
  if (f512) f512.href = logo512;
  if (apple) apple.href = logo192;

  const manifestLink = document.getElementById("siteManifestLink");
  if (manifestLink && (branding?.logoUrl || branding?.icon192)) {
    try {
      const originBase = window.location.origin || "";
      const absUrl = (u) => (/^(data:|https?:)/i.test(u) ? u : `${originBase}${u.startsWith("/") ? "" : "/"}${u}`);
      const dynManifest = {
        name: "Tocaia Morfológico & Matemático",
        short_name: "Tocaia",
        description: "Plataforma gamificada de investigação textual e desafios matemáticos ao vivo.",
        start_url: `${originBase}/`,
        display: "standalone",
        orientation: "any",
        background_color: "#01002A",
        theme_color: "#020817",
        icons: [
          { src: absUrl(fav64), sizes: "64x64", type: "image/png", purpose: "any" },
          { src: absUrl(logo192), sizes: "192x192", type: "image/png", purpose: "any maskable" },
          { src: absUrl(logo512), sizes: "512x512", type: "image/png", purpose: "any maskable" },
          { src: absUrl(logo1024), sizes: "1024x1024", type: "image/png", purpose: "any" }
        ]
      };
      if (dynamicManifestBlobUrl) URL.revokeObjectURL(dynamicManifestBlobUrl);
      const blob = new Blob([JSON.stringify(dynManifest)], { type: "application/manifest+json" });
      dynamicManifestBlobUrl = URL.createObjectURL(blob);
      manifestLink.href = dynamicManifestBlobUrl;
    } catch (e) {}
  } else if (manifestLink) {
    manifestLink.href = "/manifest.json";
  }
}

function syncAdminBrandingStudioUi() {
  const toggleEl = document.getElementById("adminAllowCustomPhotoToggle");
  const badgeEl = document.getElementById("adminAllowCustomPhotoBadge");
  const statusEl = document.getElementById("adminBrandStatusMsg");
  if (toggleEl) toggleEl.checked = !!allowCustomProfilePhoto;
  if (badgeEl) {
    badgeEl.textContent = allowCustomProfilePhoto ? "✅ LIBERADO" : "🔒 BLOQUEADO";
    badgeEl.style.color = allowCustomProfilePhoto ? "#4ade80" : "#fda4af";
  }
  if (statusEl) {
    if (platformBrandingConfig?.updatedAt && platformBrandingConfig?.storageMode && platformBrandingConfig.storageMode !== "official") {
      const dt = new Date(platformBrandingConfig.updatedAt).toLocaleString("pt-BR");
      statusEl.textContent = `Identidade personalizada ativa (${platformBrandingConfig.storageMode === "bucket" ? "Supabase Storage" : "Base64 Otimizado"} • ${dt}).`;
    } else {
      statusEl.textContent = "Ativo: logo e favicon oficiais atuais.";
    }
  }
}

function syncPlatformBrandingAndPhotoState(row) {
  if (!row || typeof row !== "object") return;
  if (typeof row.allow_custom_profile_photo === "boolean") {
    allowCustomProfilePhoto = row.allow_custom_profile_photo;
    try { localStorage.setItem(PLATFORM_ALLOW_PHOTO_CACHE_KEY, allowCustomProfilePhoto ? "1" : "0"); } catch (e) {}
  }
  if (row.max_visible_badges_default !== undefined && row.max_visible_badges_default !== null) {
    const gm = normalizeMaxVisibleBadgesVal(row.max_visible_badges_default);
    if (gm !== null) {
      globalMaxVisibleBadges = gm;
      try { localStorage.setItem(GLOBAL_MAX_VISIBLE_BADGES_CACHE_KEY, String(gm)); } catch (e) {}
    }
  } else if (row.branding_config?.maxVisibleBadgesDefault !== undefined) {
    const gm = normalizeMaxVisibleBadgesVal(row.branding_config.maxVisibleBadgesDefault);
    if (gm !== null) {
      globalMaxVisibleBadges = gm;
      try { localStorage.setItem(GLOBAL_MAX_VISIBLE_BADGES_CACHE_KEY, String(gm)); } catch (e) {}
    }
  }
  if (row.branding_config && typeof row.branding_config === "object") {
    platformBrandingConfig = row.branding_config;
    try { localStorage.setItem(PLATFORM_BRANDING_CACHE_KEY, JSON.stringify(platformBrandingConfig)); } catch (e) {}
    applyBrandingToDomAndManifest(platformBrandingConfig);
  }
  syncAdminBrandingStudioUi();
  syncMemberProfilePhotoSectionUi();
  syncUniversalHeaderAndDrawerAvatars();
}

function applyCachedBrandingFromStorage() {
  try {
    const savedPhotoFlag = localStorage.getItem(PLATFORM_ALLOW_PHOTO_CACHE_KEY);
    if (savedPhotoFlag === "1" || savedPhotoFlag === "0") {
      allowCustomProfilePhoto = savedPhotoFlag === "1";
    }
    const raw = localStorage.getItem(PLATFORM_BRANDING_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        platformBrandingConfig = parsed;
        applyBrandingToDomAndManifest(parsed);
      }
    }
  } catch (e) {}
}

async function tryUploadPngDataUrlToBrandBucket(objectPath, pngDataUrl) {
  if (!authSession?.access_token) return "";
  try {
    const bytes = dataUrlToUint8Array(pngDataUrl);
    if (!bytes) return "";
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/brand-assets/${objectPath}`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${authSession.access_token}`,
        "Content-Type": "image/png",
        "x-upsert": "true"
      },
      body: bytes
    });
    if (!res.ok) return "";
    return `${SUPABASE_URL}/storage/v1/object/public/brand-assets/${objectPath}?v=${Date.now()}`;
  } catch (e) {
    return "";
  }
}

async function handleAdminOneClickBrandUpload(input) {
  const file = input?.files?.[0];
  if (input) input.value = "";
  if (!file) return;
  if (!isAdminUser()) return toast("Apenas o Administrador pode alterar a identidade visual do site.");

  const btn = document.getElementById("btnAdminBrandOneClick");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Atualizando logo, ícone e favicon..."; }

  try {
    const [png64, png192, png512] = await Promise.all([
      resizeImageFileToSquarePngDataUrl(file, 64),
      resizeImageFileToSquarePngDataUrl(file, 192),
      resizeImageFileToSquarePngDataUrl(file, 512)
    ]);
    if (!png192) {
      toast("Não foi possível processar a imagem enviada.");
      return;
    }

    const stamp = Date.now();
    const [pub64, pub192, pub512] = await Promise.all([
      tryUploadPngDataUrlToBrandBucket(`official/favicon-64-${stamp}.png`, png64),
      tryUploadPngDataUrlToBrandBucket(`official/icon-192-${stamp}.png`, png192),
      tryUploadPngDataUrlToBrandBucket(`official/icon-512-${stamp}.png`, png512)
    ]);

    const useBucket = !!(pub192 && pub512);
    const nextBranding = {
      logoUrl: useBucket ? pub192 : png192,
      favicon64: (useBucket && pub64) ? pub64 : png64,
      icon192: useBucket ? pub192 : png192,
      icon512: useBucket ? pub512 : png192,
      storageMode: useBucket ? "bucket" : "base64",
      updatedAt: new Date().toISOString()
    };

    const rpcRes = await callSupabaseRpc("admin_update_platform_config", {
      p_bot_test_enabled: botTestAllowed,
      p_focus_config: mergeFocusVisualDefaults(focusVisualConfig),
      p_allow_custom_profile_photo: allowCustomProfilePhoto,
      p_branding_config: nextBranding
    });

    if (!rpcRes || rpcRes.ok !== true) {
      toast(rpcRes?.message || "Erro ao salvar identidade visual no servidor (rode o supabase.sql v160).");
      return;
    }

    platformBrandingConfig = nextBranding;
    try { localStorage.setItem(PLATFORM_BRANDING_CACHE_KEY, JSON.stringify(nextBranding)); } catch (e) {}
    applyBrandingToDomAndManifest(nextBranding);
    syncAdminBrandingStudioUi();
    recordAdminAuditAction("Atualizou Identidade Visual em 1 Clique (Logo, Ícone e Favicon)", nextBranding.storageMode, null, "UPDATE_BRAND_IDENTITY");
    toast("🎨 Identidade visual atualizada em tempo real em todo o site!");
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "⚡ Trocar Identidade Visual (1 Clique)"; }
  }
}

async function adminResetDefaultBranding() {
  if (!csiAssertAdminSession("restaurar a identidade visual")) return;
  if (!confirm("Restaurar a logo e o favicon oficiais atuais? A identidade personalizada será substituída pela logo e pelo favicon que estão nos arquivos oficiais agora.")) return;
  const nextBranding = officialCurrentBrandingConfig();
  const saved = await csiSavePlatformConfigSafe({ branding_config: nextBranding });
  if (!saved || saved.ok !== true) {
    return toast(saved?.message || "Não foi possível restaurar a logo e o favicon oficiais.");
  }
  platformBrandingConfig = nextBranding;
  try { localStorage.setItem(PLATFORM_BRANDING_CACHE_KEY, JSON.stringify(nextBranding)); } catch (e) {}
  applyBrandingToDomAndManifest(nextBranding);
  syncAdminBrandingStudioUi();
  recordAdminAuditAction("Restaurou a logo e o favicon oficiais atuais", "official", null, "RESET_BRAND_IDENTITY");
  toast("Logo e favicon oficiais atuais restaurados.");
}

async function adminToggleAllowCustomProfilePhoto(enabled) {
  if (!csiAssertAdminSession("alterar a configuração de foto de perfil")) {
    syncAdminBrandingStudioUi();
    return;
  }
  const nextVal = !!enabled;
  const saved = await csiSavePlatformConfigSafe({ allow_custom_profile_photo: nextVal });
  if (!saved || saved.ok !== true) {
    syncAdminBrandingStudioUi();
    return toast(saved?.message || "Erro ao salvar configuração de foto de perfil.");
  }
  allowCustomProfilePhoto = nextVal;
  try { localStorage.setItem(PLATFORM_ALLOW_PHOTO_CACHE_KEY, nextVal ? "1" : "0"); } catch (e) {}
  syncAdminBrandingStudioUi();
  syncMemberProfilePhotoSectionUi();
  recordAdminAuditAction(
    nextVal ? "Liberou troca de foto de perfil pelos usuários" : "Bloqueou troca de foto de perfil pelos usuários",
    "",
    null,
    "TOGGLE_ALLOW_PROFILE_PHOTO"
  );
  toast(nextVal ? "📸 Troca de foto de perfil LIBERADA para os usuários!" : "🔒 Troca de foto de perfil BLOQUEADA para usuários comuns.");
}

// -----------------------------------------------------------------------------
// 4. VISIBILIDADE DINÂMICA DE BOTÕES E CHAVES GRANULARES DE MODERAÇÃO
// -----------------------------------------------------------------------------
function syncAdminGranularActionButtonsVisibility(subKey = "") {
  const isMaster = isAdminUser();
  const canCreateRooms = isMaster || hasModPrivilege("can_create_lock_trash_rooms", 3);

  document.getElementById("adminOverviewMaintenanceCard")?.classList.toggle("hidden", !isMaster);
  document.getElementById("adminOverviewMyBadgeQuickCard")?.classList.toggle("hidden", !isMaster);
  document.getElementById("adminBrandingStudioCard")?.classList.toggle("hidden", !isMaster);
  if (isMaster) {
    loadVerificationBadgesCatalog(false).catch(() => {});
    if (typeof syncAllSelfBadgePickersUi === "function") syncAllSelfBadgePickersUi();
  }
  document.getElementById("btnOnlineMassCloseRooms")?.classList.toggle("hidden", !isMaster);
  document.getElementById("btnOnlineMassEndRooms")?.classList.toggle("hidden", !isMaster);
  document.getElementById("btnOnlineCreatePreset")?.classList.toggle("hidden", !canCreateRooms);

  // Salas Escolares: criação/atribuição manual exclusiva do Admin
  const assignCreateCard = document.querySelector("#adminPageRoomsAssign .card-teacher");
  if (assignCreateCard) assignCreateCard.classList.toggle("hidden", !isMaster);
  document.querySelectorAll("#adminPageRoomsAssign button[onclick*='openRoomCreatorPreset'], #adminPageSalasOffline button[onclick*='openRoomCreatorPreset']").forEach(btn => {
    btn.classList.toggle("hidden", !canCreateRooms);
  });

  // Escolas: cadastro manual exclusivo do Admin; solicitações visíveis para Admin e Mod Sênior
  if (subKey === "schools") {
    document.getElementById("adminSchoolCreateCard")?.classList.toggle("hidden", !isMaster);
  }

  // Lixeira: lixeira de contas e lixeira definitiva exclusivas do Admin
  const trashUsersCard = document.getElementById("ctrlTrashUsersBody")?.closest(".card");
  const permRoomsCard = document.getElementById("ctrlPermTrashRoomsBody")?.closest(".card");
  if (trashUsersCard) trashUsersCard.classList.toggle("hidden", !isMaster);
  if (permRoomsCard) permRoomsCard.classList.toggle("hidden", !isMaster);

  // Mensagens: broadcast global liberado para Admin e Comunicação Oficial (sem e-mail específico para Comunicação - LGPD)
  const isComms = isComunicacaoUser();
  const notifySel = document.getElementById("adminNotifyTargetType");
  const broadcastCard = notifySel?.closest(".card");
  if (broadcastCard) broadcastCard.classList.toggle("hidden", !(isMaster || isComms));
  if (notifySel) {
    const specOpt = notifySel.querySelector("option[value='specific_email']");
    if (specOpt) specOpt.hidden = isComms;
    if (isComms && notifySel.value === "specific_email") {
      notifySel.value = "all_users";
      document.getElementById("adminNotifySpecificWrap")?.classList.add("hidden");
    }
  }
}

function syncSuperMemberModPrivilegesVisibility() {
  const selRole = normalizeCanonicalRole(document.getElementById("smRoleSelect")?.value || "user");
  const box = document.getElementById("smModeratorGranularBox");
  if (!box) return;
  const lvl = getModLevel(selRole);
  const isMod = lvl >= 1 && lvl <= 3;
  box.classList.toggle("hidden", !isMod);
  if (!isMod) return;

  const setRowState = (id, minLvl) => {
    const chk = document.getElementById(id);
    if (!chk) return;
    const allowedByTier = lvl >= minLvl;
    chk.disabled = !allowedByTier;
    const row = chk.closest(".mod-priv-switch-row");
    if (row) row.style.opacity = allowedByTier ? "1" : "0.45";
  };

  setRowState("smModPrivViewAudit", 1);
  setRowState("smModPrivSendHints", 1);
  setRowState("smModPrivModerateOnline", 2);
  setRowState("smModPrivEditStories", 2);
  setRowState("smModPrivDeleteComments", 2);
  setRowState("smModPrivCreateLockTrashRooms", 3);
  setRowState("smModPrivReviewSchools", 3);
  setRowState("smModPrivViewMembers", 3);
}

function resetSuperMemberModPrivilegesDefaults() {
  const selRole = normalizeCanonicalRole(document.getElementById("smRoleSelect")?.value || "user");
  const lvl = getModLevel(selRole);
  const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };
  setChk("smModPrivViewAudit", lvl >= 1);
  setChk("smModPrivSendHints", lvl >= 1);
  setChk("smModPrivModerateOnline", lvl >= 2);
  setChk("smModPrivEditStories", lvl >= 2);
  setChk("smModPrivDeleteComments", lvl >= 2);
  setChk("smModPrivCreateLockTrashRooms", lvl >= 3);
  setChk("smModPrivReviewSchools", lvl >= 3);
  setChk("smModPrivViewMembers", lvl >= 3);
  syncSuperMemberModPrivilegesVisibility();
}

applyCachedBrandingFromStorage();
syncUniversalHeaderAndDrawerAvatars();

window.renderUserAvatarHtml = renderUserAvatarHtml;
window.renderAvatarIntoElement = renderAvatarIntoElement;
window.renderShopAvatarBadgeHtml = renderShopAvatarBadgeHtml;
window.syncUniversalHeaderAndDrawerAvatars = syncUniversalHeaderAndDrawerAvatars;
window.syncMemberProfilePhotoSectionUi = syncMemberProfilePhotoSectionUi;
window.handleMemberAvatarUpload = handleMemberAvatarUpload;
window.removeMyMemberAvatar = removeMyMemberAvatar;
window.handleAdminOneClickBrandUpload = handleAdminOneClickBrandUpload;
window.adminResetDefaultBranding = adminResetDefaultBranding;
window.adminToggleAllowCustomProfilePhoto = adminToggleAllowCustomProfilePhoto;
window.syncAdminGranularActionButtonsVisibility = syncAdminGranularActionButtonsVisibility;
window.syncSuperMemberModPrivilegesVisibility = syncSuperMemberModPrivilegesVisibility;
window.resetSuperMemberModPrivilegesDefaults = resetSuperMemberModPrivilegesDefaults;



























// === CSI PAINEL: NUCLEO SEGURO DE SALAS E CONFIGURACOES ===
function csiAssertAdminSession(actionLabel = "ação administrativa") {
  if (typeof authSession === "undefined" || !authSession || !authSession.user || !authSession.user.id) {
    if (typeof toast === "function") toast("Sessão expirada: faça login novamente antes de executar " + actionLabel + ".");
    return false;
  }
  if (typeof isAdminUser !== "function" || !isAdminUser()) {
    if (typeof toast === "function") toast("Acesso negado: apenas o Administrador pode executar " + actionLabel + ".");
    return false;
  }
  return true;
}

async function csiSavePlatformConfigSafe(overrides = {}) {
  if (!csiAssertAdminSession("alterar configurações da plataforma")) {
    return { ok: false, message: "Sessão ou permissão inválida." };
  }
  const nextBotTest = Object.prototype.hasOwnProperty.call(overrides, "bot_test_enabled")
    ? Boolean(overrides.bot_test_enabled)
    : Boolean(typeof botTestAllowed !== "undefined" ? botTestAllowed : false);

  const baseFocus = (typeof mergeFocusVisualDefaults === "function" && typeof focusVisualConfig !== "undefined")
    ? mergeFocusVisualDefaults(focusVisualConfig)
    : (typeof focusVisualConfig !== "undefined" && focusVisualConfig ? focusVisualConfig : {});
  const nextFocus = Object.prototype.hasOwnProperty.call(overrides, "focus_config") && overrides.focus_config && typeof overrides.focus_config === "object"
    ? { ...baseFocus, ...overrides.focus_config }
    : baseFocus;

  const nextAllowPhoto = Object.prototype.hasOwnProperty.call(overrides, "allow_custom_profile_photo")
    ? Boolean(overrides.allow_custom_profile_photo)
    : Boolean(typeof allowCustomProfilePhoto !== "undefined" ? allowCustomProfilePhoto : false);

  const baseBranding = (typeof platformBrandingConfig !== "undefined" && platformBrandingConfig && typeof platformBrandingConfig === "object")
    ? platformBrandingConfig
    : {};
  const nextBranding = Object.prototype.hasOwnProperty.call(overrides, "branding_config") && overrides.branding_config && typeof overrides.branding_config === "object"
    ? { ...baseBranding, ...overrides.branding_config }
    : baseBranding;

  const rpcRes = await callSupabaseRpc("admin_update_platform_config", {
    p_bot_test_enabled: nextBotTest,
    p_focus_config: nextFocus,
    p_allow_custom_profile_photo: nextAllowPhoto,
    p_branding_config: nextBranding
  });

  if (!rpcRes || rpcRes.ok !== true) {
    return { ok: false, message: rpcRes?.message || "Falha ao salvar configuração da plataforma no servidor." };
  }

  if (typeof botTestAllowed !== "undefined") botTestAllowed = nextBotTest;
  if (typeof focusVisualConfig !== "undefined") focusVisualConfig = nextFocus;
  if (typeof allowCustomProfilePhoto !== "undefined") allowCustomProfilePhoto = nextAllowPhoto;
  if (typeof platformBrandingConfig !== "undefined") platformBrandingConfig = nextBranding;

  try {
    if (typeof PLATFORM_BRANDING_CACHE_KEY !== "undefined") {
      localStorage.setItem(PLATFORM_BRANDING_CACHE_KEY, JSON.stringify(nextBranding));
    }
    if (typeof PLATFORM_ALLOW_PHOTO_CACHE_KEY !== "undefined") {
      localStorage.setItem(PLATFORM_ALLOW_PHOTO_CACHE_KEY, nextAllowPhoto ? "1" : "0");
    }
  } catch (e) {}

  return {
    ok: true,
    bot_test_enabled: nextBotTest,
    focus_config: nextFocus,
    allow_custom_profile_photo: nextAllowPhoto,
    branding_config: nextBranding
  };
}


// === CSI PAINEL: ARVORE SALAS E CONFIGURACOES ===
let csiRoomsConfigTreeExpanded = false;

function csiBuildRoomsAndConfigTreeHtml(activeSubKey) {
  const isAdmin = typeof isAdminUser === "function" ? !!isAdminUser() : false;
  const activeKey = String(activeSubKey || "overview");
  const friendlyLabel = typeof formatSubRouteFriendlyName === "function"
    ? formatSubRouteFriendlyName(activeKey)
    : activeKey;

  const nodes = [
    {
      group: "SALAS",
      items: [
        { key: "rooms_assign", label: "Visão Geral & Atribuições", route: "/painel-de-controle/salas", desc: "Salas ativas, escolares, filtros e inspeção." },
        { key: "salas_online", label: "Salas Online (24h)", route: "/painel-de-controle/salas/salas-online", desc: "Monitoramento contínuo e moderação ao vivo." },
        { key: "salas_offline", label: "Salas Offline & Bots", route: "/painel-de-controle/salas/salas-offiline", desc: "Testes locais e níveis com bots." },
        { key: "room_creator", label: "Criador de Salas", route: "/painel-de-controle/gerar-salas/criador-de-salas", desc: "Criação controlada de novas salas." },
        { key: "trash", label: "Lixeira & Quarentena", route: "/painel-de-controle/lixeira", desc: "Restaurar salas ou excluir com PIN confirmado." }
      ]
    },
    {
      group: "CONFIGURAÇÕES",
      items: [
        { key: "focus_visual", label: "Modo Foco, Tabuleiro & Identidade", route: "/painel-de-controle/modo-foco", desc: "Regras de foco, foto de perfil e marca." },
        { key: "badges", label: "Selos de Verificação", route: "/painel-de-controle/selos", desc: "Catálogo sanitizado e limites de selos." },
        { key: "servers_tests", label: "Servidores & Diagnóstico", route: "/painel-de-controle/servidores-e-testes", desc: "Latência, Realtime, RLS e checagens de sessão." },
        { key: "history", label: "Histórico & Auditoria", route: "/painel-de-controle/historico", desc: "Registro de ações administrativas e eventos." }
      ]
    }
  ];

  const renderGroup = (grp) => {
    const rows = grp.items.map((it) => {
      const allowed = typeof canAccessAdminSubRoute === "function" ? canAccessAdminSubRoute(it.key) : isAdmin;
      const isCur = activeKey === it.key;
      const btnHtml = allowed
        ? `<button type="button" class="csi-ghost-btn ${isCur ? "is-active" : ""}" onclick="navigateToRoute('${it.route}')">${isCur ? "Ativo" : "Abrir"}</button>`
        : `<span style="font-size:0.74rem; color:#64748b;">Restrito</span>`;
      return `<div class="csi-tree-node ${isCur ? "is-active" : ""}">
        <div style="min-width:0;">
          <div style="font-weight:700; font-size:0.83rem; color:#f1f5f9;">${it.label}</div>
          <div style="font-size:0.73rem; color:#94a3b8;">${it.desc}</div>
        </div>
        ${btnHtml}
      </div>`;
    }).join("");

    return `<div style="flex:1; min-width:270px;">
      <div style="font-size:0.72rem; font-weight:800; letter-spacing:0.08em; color:#38bdf8; margin-bottom:7px;">${grp.group}</div>
      <div style="display:flex; flex-direction:column; gap:6px;">${rows}</div>
    </div>`;
  };

  const quickActions = isAdmin
    ? `<div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; padding-top:10px; border-top:1px solid rgba(148,163,184,0.14);">
        <button type="button" class="csi-ghost-btn" onclick="navigateToRoute('/painel-de-controle/servidores-e-testes')">🛡️ Diagnóstico & Segurança</button>
        <button type="button" class="csi-ghost-btn" onclick="adminResetDefaultBranding()">🎨 Restaurar Marca Oficial</button>
      </div>`
    : "";

  const bodyHiddenClass = csiRoomsConfigTreeExpanded ? "" : "hidden";
  const toggleLabel = csiRoomsConfigTreeExpanded ? "Recolher Mapa" : "Mapa Rápido (Salas & Config)";

  return `<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
      <span style="font-weight:800; font-size:0.88rem; color:#f8fafc;">🧭 Navegação Blindada</span>
      <span style="font-size:0.74rem; padding:2px 9px; border-radius:999px; background:rgba(56,189,248,0.14); border:1px solid rgba(56,189,248,0.32); color:#7dd3fc;">${friendlyLabel}</span>
      <span style="font-size:0.73rem; color:#94a3b8;">Sessão & RLS ativos</span>
    </div>
    <button type="button" class="csi-ghost-btn" id="csiToggleTreeBodyBtn" onclick="csiToggleRoomsConfigTree()">${toggleLabel}</button>
  </div>
  <div id="csiRoomsConfigTreeBody" class="${bodyHiddenClass}" style="margin-top:12px;">
    <div style="display:flex; flex-wrap:wrap; gap:14px;">
      ${nodes.map(renderGroup).join("")}
    </div>
    ${quickActions}
  </div>`;
}

function csiToggleRoomsConfigTree() {
  csiRoomsConfigTreeExpanded = !csiRoomsConfigTreeExpanded;
  const body = document.getElementById("csiRoomsConfigTreeBody");
  const btn = document.getElementById("csiToggleTreeBodyBtn");
  if (body) body.classList.toggle("hidden", !csiRoomsConfigTreeExpanded);
  if (btn) btn.textContent = csiRoomsConfigTreeExpanded ? "Recolher Mapa" : "Mapa Rápido (Salas & Config)";
}

function csiRenderRoomsConfigTree(activeSubKey) {
  const card = document.getElementById("csiPanelRoomsConfigTreeCard");
  if (!card) return;
  card.innerHTML = csiBuildRoomsAndConfigTreeHtml(activeSubKey);
}


window.__csiIsSelfRoundLocker = false;
function isCurrentPlayerRoundLocker(ev, lockerName) {
  try {
    const evPin = String((ev && ev.room_pin) || (typeof activeRoomPin !== "undefined" ? activeRoomPin : "") || "").trim().toUpperCase();
    const lastPin = String(window.__csiLastLocalLockRoomPin || "").trim().toUpperCase();
    const lastAt = Number(window.__csiLastLocalLockIssuedAt || 0);
    if (lastAt > 0 && (Date.now() - lastAt) <= 8000 && (!evPin || !lastPin || evPin === lastPin)) {
      return true;
    }
    const eKeys = [ev && ev.player_key, ev && ev.playerId, ev && ev.player_id, ev && ev.user_id, ev && ev.userId, ev && ev.actor_id, ev && ev.actorId, ev && ev.sender_id, ev && ev.senderId]
      .map(v => String(v || "").trim()).filter(Boolean);
    const myKeys = [
      typeof myKey !== "undefined" ? myKey : "",
      typeof currentPlayerKey !== "undefined" ? currentPlayerKey : "",
      typeof activePlayerKey !== "undefined" ? activePlayerKey : "",
      typeof authSession !== "undefined" && authSession && authSession.user ? authSession.user.id : "",
      typeof currentProfile !== "undefined" && currentProfile ? currentProfile.id : "",
      typeof currentProfile !== "undefined" && currentProfile ? currentProfile.user_id : ""
    ].map(v => String(v || "").trim()).filter(Boolean);
    if (eKeys.length && myKeys.length && eKeys.some(k => myKeys.includes(k))) return true;
    const eNames = [ev && ev.player_name, ev && ev.playerName, ev && ev.author_name, lockerName]
      .map(v => String(v || "").trim().toLowerCase().replace(/^@+/, "")).filter(Boolean);
    const myNames = [
      typeof currentProfile !== "undefined" && currentProfile ? currentProfile.full_name : "",
      typeof currentProfile !== "undefined" && currentProfile ? currentProfile.name : "",
      typeof currentProfile !== "undefined" && currentProfile ? currentProfile.handle : "",
      typeof authSession !== "undefined" && authSession && authSession.user && authSession.user.user_metadata ? authSession.user.user_metadata.full_name : "",
      typeof authSession !== "undefined" && authSession && authSession.user && authSession.user.user_metadata ? authSession.user.user_metadata.name : ""
    ].map(v => String(v || "").trim().toLowerCase().replace(/^@+/, "")).filter(Boolean);
    if (eNames.length && myNames.length && eNames.some(n => myNames.includes(n))) return true;
  } catch (_) {}
  return false;
}
function buildLockPlayerBadgesHtml(playerName, fallbackBadgeText) {
  try {
    const cleanName = String(playerName || "").trim();
    if (typeof renderVerifiedBadgeHtml === "function" && cleanName) {
      const html = renderVerifiedBadgeHtml({ full_name: cleanName, author_name: cleanName, name: cleanName }, "", 16);
      if (html && String(html).trim()) return html;
    }
  } catch (_) {}
  const txt = String(fallbackBadgeText || "").replace(/<[^>]*>/g, "").trim();
  if (txt && txt.length <= 80 && !/data:image|base64,/i.test(txt)) {
    return "<span class=\"tocaia-lock-callout__badge\">" + txt + "</span>";
  }
  return "";
}
