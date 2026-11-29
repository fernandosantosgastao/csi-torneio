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
const AUTO_RECOMP_DEFAULT_COUNT = 2;
const PENALTY_DEFAULT_MS = 120000;
const RESTORE_WINDOW_DAYS = 30;
const RESTORE_WINDOW_MS = RESTORE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
const SLOW_LATENCY_THRESHOLD_MS = 1400;
const VERY_SLOW_LATENCY_THRESHOLD_MS = 3500;
const ROOM_PIN_LENGTH = 6;
const TEACHER_IDLE_LOCK_MS = 5 * 60 * 1000;
const GUEST_INACTIVITY_CLEANUP_MS = 3 * 60 * 1000;

const ROLE_TITLES = {
  guest: "Geral / Estudante / Anônimo (Sem Conta)",
  user: "Usuário (Conta Cadastrada)",
  operator: "Operador (Convidado)",
  moderator: "Moderador / GM (Game Master)",
  qa_tester: "QA Tester",
  teacher: "Professor",
  admin: "Super Administrador (ADM)",
  bot_server_test: "Bot Server Test"
};

const DEFAULT_24H_ROOMS = [
  { pin: "A24H01", label: "Arena 24h • Alfa", storyIdx: 0 },
  { pin: "B24H02", label: "Arena 24h • Beta", storyIdx: 1 },
  { pin: "C24H03", label: "Arena 24h • Gama", storyIdx: 2 },
  { pin: "D24H04", label: "Arena 24h • Delta", storyIdx: 3 }
];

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
      { word: "DA", display: "(7) da", cls: "Preposição", sentence: "...dentro [da] torre.", hint: "Preposição/contração." },
      { word: "NOSSO", display: "(8) Nosso", cls: "Pronome", sentence: "[Nosso] relojoeiro consertou...", hint: "Pronome possessivo." },
      { word: "CONSERTOU", display: "(9) consertou", cls: "Verbo", sentence: "Nosso relojoeiro [consertou]...", hint: "Verbo." },
      { word: "ANTES", display: "(10) antes", cls: "Advérbio", sentence: "...sete peças [antes]...", hint: "Advérbio." },
      { word: "DO", display: "(11) do", cls: "Preposição", sentence: "...antes [do] meio-dia.", hint: "Preposição/contração." },
      { word: "DOURADO", display: "(12) dourado", cls: "Adjetivo", sentence: "O sino [dourado] toca...", hint: "Adjetivo." },
      { word: "QUANDO", display: "(13) quando", cls: "Conjunção", sentence: "...toca [quando] os ponteiros...", hint: "Conjunção temporal." },
      { word: "OS", display: "(14) os", cls: "Artigo", sentence: "...quando [os] ponteiros...", hint: "Artigo definido." },
      { word: "SE", display: "(15) se", cls: "Pronome", sentence: "...os ponteiros [se] encontram.", hint: "Pronome." },
      { word: "SILENCIO", display: "(16) Silêncio!", cls: "Interjeição", sentence: "— [Silêncio!] — pediu...", hint: "Interjeição." }
    ]
  }
];

const VALID_ROUTES = ["/login", "/", "/painel-de-controle", "/gerador-de-salas", "/salas-online"];
const LAST_ROUTE_KEY = "csi_last_route_v1";
const ACTIVE_MATCH_STORAGE_KEY = "csi_active_match_v1";
const PENDING_MATH_STORAGE_KEY = "csi_pending_math_v1";
const ROOM_POPUPS_STORAGE_KEY = "csi_admin_room_popups_v1";
const POPUP_VIEWS_STORAGE_KEY = "csi_admin_popup_views_v1";
const NOTIFICATIONS_STORAGE_KEY = "csi_admin_notifications_v1";
const OPERATOR_INVITES_STORAGE_KEY = "csi_operator_invites_v1";
const GUEST_SESSION_KEY = "csi_guest_session_v1";

let authSession = null;
let currentProfile = null;
let moderatorsEmails = [];
let operatorInvites = [];
let botTestAllowed = true;
let authLoadedOnce = false;
let gateSignupMode = false;
let routeStack = [];
let handlingPopState = false;

let activeRoomPin = "";
let activeRoomState = null;
let activeRoomMeta = null;
let activePlayerNick = "";
let activePlayerClass = "Geral";
let isOfflineBotMode = false;
let offlineBotInterval = null;
let liveSyncFallbackInterval = null;
let guestInactivityTimer = null;
let lastProcessedEventId = 0;
const seenEventIds = new Set();
let eventStreamChannel = null;
let roomStateChannel = null;
let sbClient = null;
let uiRenderDebounce = null;
let twoMinTimerInterval = null;
let lastTriggeredRoomMathCycle = 0;
let eventWriteChain = Promise.resolve();
let autoStageAdvanceInFlight = false;
let sharedClockPersistInFlight = false;
let wordHintClearTimeout = null;
let healthCheckInFlight = false;
let pseudoFullscreenActive = false;

const systemIssuesLog = [];
const auditFindings = [];
const closedRoomsReportList = [];
let lastMeasuredLatencyMs = 0;
let lastHealthLevel = "online";
let lastHealthSummary = "Sistema operacional e conectado.";

/* ============================================================================
   CARGOS, PODERES, CONVITE DE OPERADOR E LIMPEZA DE SEM-CONTA
   ============================================================================ */
function getEffectiveRole() {
  if (!authSession) return "guest";
  const r = String(currentProfile?.role || authSession?.user?.user_metadata?.role || "user").trim().toLowerCase();
  if (r === "admin" || r === "administrator" || r === "adm") return "admin";
  if (r === "moderator" || r === "gm") return "moderator";
  if (r === "operator") return "operator";
  if (r === "qa_tester" || r === "qa") return "qa_tester";
  if (r === "bot_server_test" || r === "bot_test") return "bot_server_test";
  if (r === "teacher") return "teacher";
  return "user";
}

function isAdminUser() {
  return !!(authSession && getEffectiveRole() === "admin");
}

function isModUser() {
  if (!authSession) return false;
  const r = getEffectiveRole();
  if (r === "admin" || r === "moderator" || r === "operator") return true;
  const em = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
  return !!(em && moderatorsEmails.includes(em));
}

function isBotServerTestUser() {
  return !!(authSession && getEffectiveRole() === "bot_server_test");
}

function isQaTesterUser() {
  return !!(authSession && getEffectiveRole() === "qa_tester");
}

function isTeacherOnlyUser() {
  return !!(authSession && getEffectiveRole() === "teacher");
}

function canAccessControlPanel() {
  if (!authSession) return false;
  const r = getEffectiveRole();
  return r === "admin" || r === "moderator" || r === "operator" || r === "qa_tester" || r === "bot_server_test";
}

function canAccessTeacherGenerator() {
  if (!authSession) return false;
  if (isAdminUser()) return false;
  const r = getEffectiveRole();
  return r === "teacher" || r === "moderator" || r === "operator";
}

function getActionActorLabel() {
  if (!authSession) return "Anônimo / Sem Conta";
  const r = getEffectiveRole();
  if (r === "admin") return "Super Administrador (ADM)";
  if (r === "moderator") return "Moderador / GM";
  if (r === "operator") return "Operador";
  if (r === "qa_tester") return "QA Tester";
  if (r === "bot_server_test") return "Bot Server Test";
  if (r === "teacher") return "Professor";
  return "Usuário";
}

function isStudentEmail(emailStr) {
  const clean = String(emailStr || "").trim().toLowerCase();
  return clean.includes("aluno") || clean.includes("estudante") || clean.includes("student") || clean.includes(".edu");
}

function isInstitutionalEmail(emailStr) {
  const clean = String(emailStr || "").trim().toLowerCase();
  return clean.endsWith(".edu") || clean.endsWith(".edu.br") || clean.endsWith(".gov.br") || clean.includes("escola") || clean.includes("seduc");
}

function markGuestSessionActive(nick, cls, pin) {
  if (authSession) return;
  try {
    sessionStorage.setItem(GUEST_SESSION_KEY, JSON.stringify({
      nick: nick || "Estudante",
      cls: cls || "Sem Conta",
      pin: pin || "",
      lastActiveAt: Date.now()
    }));
  } catch (e) {}
  resetGuestInactivityTimer();
}

function resetGuestInactivityTimer() {
  if (guestInactivityTimer) clearTimeout(guestInactivityTimer);
  if (authSession) return;
  guestInactivityTimer = setTimeout(() => {
    purgeGuestDataCompletely("Sessão sem conta encerrada por inatividade: dados removidos.");
  }, GUEST_INACTIVITY_CLEANUP_MS);
}

async function purgeGuestDataCompletely(noticeMsg = "") {
  try { sessionStorage.removeItem(GUEST_SESSION_KEY); } catch (e) {}
  try { localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY); } catch (e) {}
  try { localStorage.removeItem(PENDING_MATH_STORAGE_KEY); } catch (e) {}

  const pinToClean = activeRoomPin;
  const keyToClean = activePlayerNick ? makePlayerKey(activePlayerNick, activePlayerClass) : "";

  if (!authSession && pinToClean && keyToClean) {
    try {
      const snap = await fetchLatestRoomSnapshot(pinToClean);
      if (snap?.state?.players && snap.state.players[keyToClean]) {
        const nextPlayers = { ...snap.state.players };
        delete nextPlayers[keyToClean];
        await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(pinToClean)}`, {
          method: "PATCH",
          headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({
            state: { ...snap.state, players: nextPlayers },
            updated_at: new Date().toISOString()
          })
        }).catch(() => {});
      }
      await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos?room_pin=eq.${encodeURIComponent(pinToClean)}&player_key=eq.${encodeURIComponent(keyToClean)}`, {
        method: "DELETE",
        headers: { "apikey": SUPABASE_KEY }
      }).catch(() => {});
    } catch (e) {}
  }

  if (noticeMsg) toast(noticeMsg);
}

window.addEventListener("pagehide", () => {
  if (!authSession) {
    purgeGuestDataCompletely("");
  }
});

function loadOperatorInvites() {
  try {
    operatorInvites = JSON.parse(localStorage.getItem(OPERATOR_INVITES_STORAGE_KEY) || "[]");
    if (!Array.isArray(operatorInvites)) operatorInvites = [];
  } catch (e) {
    operatorInvites = [];
  }
}

function saveOperatorInvites() {
  try {
    localStorage.setItem(OPERATOR_INVITES_STORAGE_KEY, JSON.stringify(operatorInvites));
  } catch (e) {}
}

function checkPendingOperatorInviteForCurrentUser() {
  if (!authSession) return;
  loadOperatorInvites();
  const myEmail = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
  if (!myEmail) return;
  const inv = operatorInvites.find(item => item.email === myEmail && item.status === "pending");
  if (!inv) return;

  const accepted = window.confirm(
    `Você recebeu um convite para ser OPERADOR do CSI Torneio.\n\nDeseja ACEITAR o convite agora?`
  );
  if (accepted) {
    inv.status = "accepted";
    inv.acceptedAt = new Date().toISOString();
    saveOperatorInvites();
    if (currentProfile && currentProfile.role !== "admin") {
      currentProfile.role = "operator";
    }
    syncMenuRoleVisibility();
    toast("✅ Convite aceito! Você agora possui cargo de Operador.");
  }
}

/* ============================================================================
   MENU HAMBÚRGUER, SUBMENUS E VISIBILIDADE POR LOGIN / CARGO
   ============================================================================ */
window.handleNavGroupClick = function(route, submenuId) {
  if (window.innerWidth <= 860 && submenuId) {
    const sub = document.getElementById(submenuId);
    if (sub) {
      const wasOpen = sub.classList.contains("open");
      document.querySelectorAll(".mobile-submenu-list").forEach(el => {
        el.classList.remove("open");
      });
      if (!wasOpen) {
        sub.classList.add("open");
        return;
      }
    }
  }
  navigateToRoute(route);
};

function syncMenuRoleVisibility() {
  const isLogged = !!authSession;
  const role = getEffectiveRole();
  const canCtrl = canAccessControlPanel();

  const navGroupAdmin = document.getElementById("navGroupAdmin");
  const navGroupTeacher = document.getElementById("navGroupTeacher");
  const navControlBtn = document.getElementById("navControlPanelBtn");
  const homeAdminCard = document.getElementById("homeAdminCard");
  const homeTeacherCard = document.getElementById("homeTeacherCard");
  const extBar = document.getElementById("adminExternalShortcutsBar");

  if (navGroupAdmin) navGroupAdmin.classList.toggle("hidden", !canCtrl);
  if (navControlBtn) navControlBtn.classList.toggle("hidden", !canCtrl);
  if (homeAdminCard) homeAdminCard.style.display = canCtrl ? "flex" : "none";
  if (extBar) extBar.classList.toggle("hidden", role !== "admin");

  // Regra: ADMIN não precisa usar o Portal do Professor (tudo é atribuído como ADM no Painel de Controle)
  // Professor logado só acessa o Portal do Professor
  if (navGroupTeacher) {
    navGroupTeacher.classList.toggle("hidden", !isLogged || role === "admin" || role === "bot_server_test" || role === "qa_tester");
  }
  if (homeTeacherCard) {
    homeTeacherCard.style.display = (isLogged && role !== "admin") ? "flex" : "none";
  }

  // Regra: Usuário logado em conta cadastrada não vê o botão de aluno sem conta
  const gateBtnStudentCode = document.getElementById("gateBtnStudentCode");
  const gateBtnTeacherPanel = document.getElementById("gateBtnTeacherPanel");
  const gateDivider = document.getElementById("gateDividerStudentTeacher");
  if (gateBtnStudentCode) {
    gateBtnStudentCode.classList.toggle("hidden", isLogged);
  }
  if (gateBtnTeacherPanel) {
    gateBtnTeacherPanel.classList.toggle("hidden", role === "admin");
  }
  if (gateDivider) {
    gateDivider.classList.toggle("hidden", isLogged && role === "admin");
  }
}

/* ============================================================================
   TELAS DE ESPERA, RECOMPOSIÇÃO (2 MIN OU 3 CONTAS) E ELIMINAÇÃO
   ============================================================================ */
function renderWaitingParticipantsList() {
  const titleEl = document.getElementById("arenaWaitingParticipantsTitle");
  const listEl = document.getElementById("arenaWaitingParticipantsList");
  if (!listEl) return;

  const myKey = activePlayerNick ? makePlayerKey(activePlayerNick, activePlayerClass) : "";
  const players = Object.values(activeRoomState?.players || {}).filter(p => !p.removedFromRoom);

  if (myKey && !players.some(p => p.key === myKey) && activePlayerNick) {
    players.unshift({ key: myKey, name: activePlayerNick, cls: activePlayerClass || "Geral" });
  }

  if (titleEl) titleEl.textContent = `PARTICIPANTES NA SALA (${players.length}):`;
  listEl.innerHTML = players.length
    ? players.map(p => {
        const isMe = p.key === myKey;
        return `<span class="waiting-chip ${isMe ? "me-chip" : ""}">${isMe ? "★ " : "• "}${p.name}</span>`;
      }).join("")
    : `<span class="waiting-chip me-chip">★ ${activePlayerNick || "Você"}</span>`;
}

function openRecompositionChoiceModal() {
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom) return;

  if (!me.penaltyUntilMs || me.penaltyUntilMs <= Date.now()) {
    me.penaltyUntilMs = Date.now() + PENALTY_DEFAULT_MS;
  }
  me.eliminated = true;

  const leftMs = Math.max(0, Number(me.penaltyUntilMs || 0) - Date.now());
  const sec = Math.ceil(leftMs / 1000);
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");

  const badgeClock = document.getElementById("recompChoiceBadgeClock");
  const bigClock = document.getElementById("recompChoiceCountdownNum");
  if (badgeClock) badgeClock.textContent = `ESPERA: ${mm}:${ss}`;
  if (bigClock) bigClock.textContent = `${mm}:${ss}`;

  document.getElementById("recompositionChoiceModal")?.classList.remove("hidden");
}

function closeRecompositionChoiceModal() {
  document.getElementById("recompositionChoiceModal")?.classList.add("hidden");
}

function chooseRecompWaitTwoMinutes() {
  const me = getCurrentPlayerRecord();
  if (me) {
    me.eliminated = true;
    me.penaltyUntilMs = Date.now() + PENALTY_DEFAULT_MS;
  }
  openRecompositionChoiceModal();
  toast("⏳ Você escolheu esperar 2 minutos. O cronômetro está correndo!");
}

function chooseRecompSolveThreeMath() {
  closeRecompositionChoiceModal();
  triggerRecompositionQueue("Recomposição: resolva 3 questões de matemática para voltar ao jogo (errar 3 vezes elimina você).");
}

function openEliminatedPlayerModal(customSub = "") {
  const me = getCurrentPlayerRecord();
  const pts = Number(me?.score || 0);
  const subEl = document.getElementById("eliminatedModalSubtitle");
  const ptsEl = document.getElementById("eliminatedModalScore");
  if (subEl) subEl.textContent = customSub || "Você foi eliminado da partida.";
  if (ptsEl) ptsEl.textContent = `${pts} pts`;
  document.getElementById("eliminatedPlayerModal")?.classList.remove("hidden");
}

function closeEliminatedPlayerModal() {
  document.getElementById("eliminatedPlayerModal")?.classList.add("hidden");
}

function addUniqueFinding(targetList, finding) {
  const exists = targetList.some(
    item => item.area === finding.area && item.title === finding.title
  );
  if (!exists) targetList.push(finding);
}

function recordSystemIssue(category, summary, detail = "", severity = "error") {
  const entry = {
    time: new Date().toLocaleTimeString("pt-BR"),
    actor: getActionActorLabel(),
    category,
    severity,
    summary,
    detail: detail ? String(detail).slice(0, 700) : ""
  };
  const last = systemIssuesLog[0];
  if (!last || last.summary !== entry.summary || last.detail !== entry.detail) {
    systemIssuesLog.unshift(entry);
    if (systemIssuesLog.length > 80) systemIssuesLog.length = 80;
  }
  if (severity === "error") {
    updateSystemHealthIndicator("error", `🔴 PROBLEMA: ${summary}`);
  }
  renderDiagnosticsBox();
  renderAdminHistoryView();
}

function recordAdminAuditAction(actionSummary, detail = "") {
  const role = getEffectiveRole();
  const actorTag = role === "admin" ? "Super Administrador (ADM)" : getActionActorLabel();
  systemIssuesLog.unshift({
    time: new Date().toLocaleTimeString("pt-BR"),
    actor: actorTag,
    category: role === "admin" ? "Ação ADM" : "Ação Operacional",
    severity: "info",
    summary: actionSummary,
    detail: detail ? String(detail).slice(0, 500) : ""
  });
  if (systemIssuesLog.length > 80) systemIssuesLog.length = 80;
  renderAdminHistoryView();
}

function updateSystemHealthIndicator(level, customLabel = "") {
  lastHealthLevel = level;
  const pill = document.getElementById("systemHealthPill");
  if (!pill) return;

  pill.classList.remove("status-slow", "status-error");
  const isStaff = canAccessControlPanel();

  if (!navigator.onLine) {
    lastHealthLevel = "error";
    lastHealthSummary = "Sem conexão com a internet no dispositivo.";
    pill.classList.add("status-error");
    pill.textContent = "🔴 SEM REDE";
    renderDiagnosticsBox();
    return;
  }

  if (lastMeasuredLatencyMs >= VERY_SLOW_LATENCY_THRESHOLD_MS) {
    lastHealthLevel = "error";
    lastHealthSummary = `Internet muito lenta (${lastMeasuredLatencyMs} ms).`;
    pill.classList.add("status-error");
    pill.textContent = "🔴 LENTA";
    renderDiagnosticsBox();
    return;
  }

  if (level === "error") {
    if (isStaff) {
      lastHealthSummary = customLabel || "Falha detectada no sistema ou banco.";
      pill.classList.add("status-error");
      pill.textContent = "🔴 PROBLEMA";
    } else {
      lastHealthLevel = "slow";
      lastHealthSummary = "Instabilidade de conexão.";
      pill.classList.add("status-slow");
      pill.textContent = "🟡 LENTO";
    }
  } else if (level === "slow" || lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS) {
    lastHealthLevel = "slow";
    lastHealthSummary = customLabel || `Conexão lenta (${lastMeasuredLatencyMs} ms).`;
    pill.classList.add("status-slow");
    pill.textContent = "🟡 LENTO";
  } else {
    lastHealthLevel = "online";
    lastHealthSummary = customLabel || `Online e estável (${lastMeasuredLatencyMs || 120} ms).`;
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
  if (bodyEl) {
    bodyEl.textContent = closedRoomsReportList.length
      ? closedRoomsReportList.join("\n• ")
      : "Nenhuma sala fechada ou encerrada encontrada.";
  }
  document.getElementById("closedRoomsAlertModal")?.classList.remove("hidden");
}

function closeClosedRoomsAlertModal() {
  document.getElementById("closedRoomsAlertModal")?.classList.add("hidden");
}

function openBeautifulPopup(title, body, badge = "✨ AVISO DO SISTEMA") {
  document.getElementById("beautifulPopupBadge").textContent = badge;
  document.getElementById("beautifulPopupTitle").textContent = title;
  document.getElementById("beautifulPopupBody").textContent = body;
  document.getElementById("beautifulPopupModal")?.classList.remove("hidden");
}

function closeBeautifulPopupModal() {
  document.getElementById("beautifulPopupModal")?.classList.add("hidden");
}

function getRoomPopupsMap() {
  try {
    return JSON.parse(localStorage.getItem(ROOM_POPUPS_STORAGE_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function saveAdminRoomPopupMessage() {
  const pin = String(document.getElementById("adminRoomPopupPin")?.value || "").trim().toUpperCase();
  const freq = String(document.getElementById("adminRoomPopupFreq")?.value || "always");
  const message = String(document.getElementById("adminRoomPopupText")?.value || "").trim();

  if (!pin) return toast("Informe o PIN da sala.");
  if (!message) return toast("Escreva a mensagem do pop-up.");

  const map = getRoomPopupsMap();
  map[pin] = {
    pin,
    freq,
    message,
    updatedAt: Date.now()
  };
  localStorage.setItem(ROOM_POPUPS_STORAGE_KEY, JSON.stringify(map));

  try {
    const viewsMap = JSON.parse(localStorage.getItem(POPUP_VIEWS_STORAGE_KEY) || "{}");
    delete viewsMap[pin];
    localStorage.setItem(POPUP_VIEWS_STORAGE_KEY, JSON.stringify(viewsMap));
  } catch (e) {}

  recordAdminAuditAction(`Configurou pop-up na sala ${pin}`, message);
  toast(`✨ Pop-up salvo para a sala ${pin}!`);
}

function maybeShowTeacherRoomPopup(pin, roomLabel = "") {
  if (!pin || !authSession) return;
  const cleanPin = String(pin).trim().toUpperCase();
  const map = getRoomPopupsMap();
  const cfg = map[cleanPin];
  if (!cfg || !cfg.message) return;

  if (cfg.freq !== "always") {
    const maxTimes = Math.max(1, Number(cfg.freq || 1));
    let viewsMap = {};
    try { viewsMap = JSON.parse(localStorage.getItem(POPUP_VIEWS_STORAGE_KEY) || "{}"); } catch (e) {}
    const currentCount = Number(viewsMap[cleanPin] || 0);
    if (currentCount >= maxTimes) return;
    viewsMap[cleanPin] = currentCount + 1;
    localStorage.setItem(POPUP_VIEWS_STORAGE_KEY, JSON.stringify(viewsMap));
  }

  openBeautifulPopup(
    `Mensagem para a Sala ${cleanPin}${roomLabel ? ` • ${roomLabel}` : ""}`,
    cfg.message,
    "💬 MENSAGEM DO PAINEL DE CONTROLE"
  );
}

function openQuickMessageForCurrentInspectedRoom() {
  if (!activeRoomPin) return toast("Abra uma sala primeiro.");
  const pinInput = document.getElementById("adminRoomPopupPin");
  if (pinInput) pinInput.value = activeRoomPin;
  navigateAdminSubRoute("/painel-de-controle/mensagens");
}

function toggleAdminNotifyTargetInput() {
  const type = String(document.getElementById("adminNotifyTargetType")?.value || "all_teachers");
  const wrap = document.getElementById("adminNotifySpecificWrap");
  if (wrap) wrap.classList.toggle("hidden", type !== "specific_email");
}

function sendAdminBroadcastNotification() {
  const targetType = String(document.getElementById("adminNotifyTargetType")?.value || "all_teachers");
  const specificValue = String(document.getElementById("adminNotifySpecificValue")?.value || "").trim().toLowerCase();
  const text = String(document.getElementById("adminNotifyMessageText")?.value || "").trim();

  if (!text) return toast("Digite o texto da notificação.");
  if (targetType === "specific_email" && !specificValue) {
    return toast("Informe o e-mail ou nome específico.");
  }

  let list = [];
  try { list = JSON.parse(localStorage.getItem(NOTIFICATIONS_STORAGE_KEY) || "[]"); } catch (e) {}
  list.unshift({
    id: `notif_${Date.now()}`,
    targetType,
    specificValue,
    text,
    createdAt: new Date().toLocaleTimeString("pt-BR")
  });
  localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(list.slice(0, 30)));

  recordAdminAuditAction(`Enviou notificação (${targetType})`, text);
  toast("📨 Notificação enviada!");
  checkAndDisplayPendingNotifications();
}

function checkAndDisplayPendingNotifications() {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(NOTIFICATIONS_STORAGE_KEY) || "[]"); } catch (e) {}
  if (!Array.isArray(list) || !list.length) return;

  const myEmail = String(currentProfile?.email || authSession?.user?.email || "").trim().toLowerCase();
  const myRole = getEffectiveRole();

  const match = list.find(n => {
    if (n.targetType === "all_users") return true;
    if (n.targetType === "all_teachers") return myRole === "teacher" || myRole === "admin" || myRole === "moderator" || myRole === "operator";
    if (n.targetType === "specific_email") return !!(myEmail && myEmail.includes(n.specificValue));
    return false;
  });

  if (match) {
    openBeautifulPopup("Nova Notificação do Sistema", match.text, "📢 NOTIFICAÇÃO");
    const remaining = list.filter(item => item.id !== match.id);
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(remaining));
  }
}

function computeOnlineBreakdown() {
  const inArena = isStudentInActiveArena();
  const playersInActiveRoom = activeRoomState?.players
    ? Object.values(activeRoomState.players).filter(p => !p.removedFromRoom).length
    : 0;

  const playingCount = inArena ? Math.max(1, playersInActiveRoom) : playersInActiveRoom;
  const lobbyCount = !inArena ? 1 : 0;
  const supportCount = 0;
  const totalOnline = Math.max(1, playingCount + lobbyCount + supportCount);

  return {
    totalOnline,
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

function closeOnlineBreakdownModal() {
  document.getElementById("onlineBreakdownModal")?.classList.add("hidden");
}

function parseAdminSubRoute(pathname) {
  const clean = String(pathname || "").replace(/\/+$/, "").toLowerCase();
  if (!clean.startsWith("/painel-de-controle")) return null;

  const roomMatch = clean.match(/^\/painel-de-controle\/salas\/([a-z0-9]+)$/i);
  if (roomMatch) {
    return { subKey: "room_detail", route: clean, roomPin: roomMatch[1].toUpperCase() };
  }
  if (clean === "/painel-de-controle/escolas/professores/salas") {
    return { subKey: "schools", route: clean, roomPin: "" };
  }
  if (clean === "/painel-de-controle/usuários" || clean === "/painel-de-controle/usuarios") {
    return { subKey: "users", route: clean, roomPin: "" };
  }
  if (clean === "/painel-de-controle/servidores") {
    return { subKey: "servers", route: clean, roomPin: "" };
  }
  if (clean === "/painel-de-controle/mensagens") {
    return { subKey: "messages", route: clean, roomPin: "" };
  }
  if (clean === "/painel-de-controle/historico" || clean === "/painel-de-controle/histórico") {
    return { subKey: "history", route: clean, roomPin: "" };
  }
  if (clean === "/painel-de-controle/lixeira") {
    return { subKey: "trash", route: clean, roomPin: "" };
  }
  return { subKey: "rooms", route: "/painel-de-controle", roomPin: "" };
}

function setAdminSubpageVisibility(subKey) {
  document.querySelectorAll("#routeControlPanel .admin-subpage").forEach(el => el.classList.add("hidden"));
  document.getElementById("adminRoomInspector")?.classList.add("hidden");

  document.getElementById("subTabRooms")?.classList.toggle("active", subKey === "rooms");
  document.getElementById("subTabSchools")?.classList.toggle("active", subKey === "schools");
  document.getElementById("subTabUsers")?.classList.toggle("active", subKey === "users");
  document.getElementById("subTabServers")?.classList.toggle("active", subKey === "servers");
  document.getElementById("subTabMessages")?.classList.toggle("active", subKey === "messages");
  document.getElementById("subTabHistory")?.classList.toggle("active", subKey === "history");
  document.getElementById("subTabTrash")?.classList.toggle("active", subKey === "trash");

  if (subKey === "rooms") {
    document.getElementById("adminPageRooms")?.classList.remove("hidden");
  } else if (subKey === "schools") {
    document.getElementById("adminPageSchoolsTeachers")?.classList.remove("hidden");
  } else if (subKey === "users") {
    document.getElementById("adminPageUsers")?.classList.remove("hidden");
  } else if (subKey === "servers") {
    document.getElementById("adminPageServers")?.classList.remove("hidden");
  } else if (subKey === "messages") {
    document.getElementById("adminPageMessages")?.classList.remove("hidden");
  } else if (subKey === "history") {
    document.getElementById("adminPageHistory")?.classList.remove("hidden");
    renderAdminHistoryView();
  } else if (subKey === "trash") {
    document.getElementById("adminPageTrash")?.classList.remove("hidden");
  } else if (subKey === "room_detail") {
    document.getElementById("adminRoomInspector")?.classList.remove("hidden");
  }
}

async function navigateAdminSubRoute(targetSubPath) {
  if (!canAccessControlPanel()) {
    return toast("Acesso restrito a cargos autorizados.");
  }
  const parsed = parseAdminSubRoute(targetSubPath);
  const routeToUse = parsed ? parsed.route : "/painel-de-controle";

  if (window.location.pathname !== routeToUse) {
    try { window.history.pushState({ route: routeToUse, sentinel: true }, "", routeToUse); } catch (e) {}
  }
  try { localStorage.setItem(LAST_ROUTE_KEY, routeToUse); } catch (e) {}

  showRouteSection(routeToUse);
  const labelEl = document.getElementById("controlCurrentSubRoute");
  if (labelEl) labelEl.textContent = routeToUse;

  await refreshControlPanel();
  setAdminSubpageVisibility(parsed?.subKey || "rooms");

  if (parsed?.subKey === "room_detail" && parsed.roomPin) {
    await inspectRoomInConsole(parsed.roomPin, false);
    setAdminSubpageVisibility("room_detail");
  }
}

function renderAdminHistoryView() {
  const box = document.getElementById("adminHistoryBox");
  if (!box) return;
  if (!systemIssuesLog.length) {
    box.textContent = "Nenhum evento ou erro registrado no histórico desta sessão.";
    return;
  }
  box.textContent = systemIssuesLog
    .map((item, idx) => `[${idx + 1}] ${item.time} • ${item.actor || getActionActorLabel()} • ${item.category} • ${item.summary}${item.detail ? ` — ${item.detail}` : ""}`)
    .join("\n");
}

/* ============================================================================
   BOT SERVER TEST • DIAGNÓSTICO E TESTES FOCADOS PARA COPIAR E COLAR
   ============================================================================ */
function testFocusModeRuntimeCheck() {
  const problems = [];
  const btnFocus = document.getElementById("btnEnterFocusMode");
  const overlay = document.getElementById("matchFocusModeOverlay");
  const fGrid = document.getElementById("focusWsGrid");
  const fChips = document.getElementById("focusWordChips");
  const fClock = document.getElementById("focusMathClock");

  if (!btnFocus || !overlay || !fGrid || !fChips || !fClock) {
    problems.push({
      severity: "BUG / MODO FOCO",
      area: "Modo Foco UI",
      title: "Elementos do Modo Foco ausentes no HTML",
      explanation: "Faltam btnEnterFocusMode, matchFocusModeOverlay, focusWsGrid, focusWordChips ou focusMathClock no index.html."
    });
    return problems;
  }

  if (activeRoomState) {
    if (!Array.isArray(activeRoomState.grid) || activeRoomState.grid.length !== GRID_SIZE) {
      problems.push({
        severity: "BUG / MODO FOCO",
        area: "Grade do Modo Foco",
        title: "Grade 14x14 inválida ao abrir o Modo Foco",
        explanation: "activeRoomState.grid não possui 14 linhas."
      });
    } else {
      try {
        const wasHidden = overlay.classList.contains("hidden");
        btnFocus.click();
        if (overlay.classList.contains("hidden")) {
          problems.push({
            severity: "BUG / MODO FOCO",
            area: "Abertura Modo Foco",
            title: "Clicar no botão Modo Foco não exibiu o overlay",
            explanation: "O elemento #matchFocusModeOverlay permaneceu oculto após disparar o clique."
          });
        }
        if (fGrid.children.length !== GRID_SIZE * GRID_SIZE) {
          problems.push({
            severity: "BUG / MODO FOCO",
            area: "Renderização do Grid",
            title: `Modo Foco renderizou ${fGrid.children.length} células em vez de ${GRID_SIZE * GRID_SIZE}`,
            explanation: "A grade do Modo Foco não completou todas as 196 células."
          });
        }
        if (wasHidden) closeMatchFocusMode();
      } catch (err) {
        problems.push({
          severity: "ERRO / MODO FOCO",
          area: "Execução Modo Foco",
          title: err?.message || "Erro ao testar Modo Foco",
          explanation: "Falha ao abrir ou renderizar o Modo Foco."
        });
      }
    }
  }

  return problems;
}

async function runFocusedBotSuite(suiteKey = "full") {
  auditFindings.length = 0;

  if (suiteKey === "routes_menus") {
    const requiredIds = ["btnMobileMenuToggle", "mainNavPills", "navLoginBtn", "navHomeBtn", "navSalas24hBtn", "navCreateClassBtn", "navControlPanelBtn"];
    const missing = requiredIds.filter(id => !document.getElementById(id));
    if (missing.length) {
      addUniqueFinding(auditFindings, {
        severity: "BUG / ROTAS & MENUS",
        area: "Navegação",
        title: `Elementos de menu ausentes: ${missing.join(", ")}`,
        explanation: "Um ou mais botões do menu principal/mobile não existem no DOM."
      });
    }
    if (typeof window.navigateToRoute !== "function" || typeof window.handleNavGroupClick !== "function") {
      addUniqueFinding(auditFindings, {
        severity: "BUG / ROTAS & MENUS",
        area: "Funções de Rota",
        title: "Funções navigateToRoute ou handleNavGroupClick ausentes",
        explanation: "A navegação entre rotas não está registrada no escopo global."
      });
    }
    renderDiagnosticsBox();
    toast("🧭 Teste de Rotas & Menus concluído — veja o relatório.");
    return;
  }

  if (suiteKey === "rooms_realtime") {
    await runFullSiteAuditBot();
    if (!window.supabase?.createClient) {
      addUniqueFinding(auditFindings, {
        severity: "ERRO / TEMPO REAL",
        area: "Supabase Realtime",
        title: "Cliente Supabase Realtime indisponível",
        explanation: "Eventos em tempo real podem depender do fallback."
      });
    }
    renderDiagnosticsBox();
    toast("📡 Teste de Salas & Tempo Real concluído — veja o relatório.");
    return;
  }

  if (suiteKey === "roles_security") {
    const role = getEffectiveRole();
    if (role === "admin" && canAccessTeacherGenerator()) {
      addUniqueFinding(auditFindings, {
        severity: "ALERTA / CARGOS",
        area: "Separação ADM vs Professor",
        title: "Conta ADM está com acesso ao Gerador de Professor liberado",
        explanation: "O ADM não deve ser atribuído como professor."
      });
    }
    if (authSession && !document.getElementById("gateBtnStudentCode")?.classList.contains("hidden")) {
      addUniqueFinding(auditFindings, {
        severity: "ALERTA / SEGURANÇA",
        area: "Conta vs Aluno Sem Conta",
        title: "Botão de aluno sem conta visível para usuário logado",
        explanation: "Usuário com conta cadastrada não deve usar o botão de código sem conta."
      });
    }
    renderDiagnosticsBox();
    toast("🛡️ Teste de Cargos & Segurança concluído — veja o relatório.");
    return;
  }

  await runSystemHealthCheck(true);
}

async function runFullSiteAuditBot() {
  const findings = [];
  closedRoomsReportList.length = 0;

  const requiredDomIds = [
    "routeLoginGate", "routeHome", "routeSalasOnline", "routeCreateClass",
    "routeControlPanel", "activeArenaSection", "arenaWsGrid", "grammarQuizModal",
    "twoMinMathModal", "beautifulPopupModal", "onlineBreakdownModal", "matchFocusModeOverlay",
    "btnEnterFocusMode", "recompositionChoiceModal", "eliminatedPlayerModal", "toastStackContainer"
  ];
  const missingDom = requiredDomIds.filter(id => !document.getElementById(id));
  if (missingDom.length) {
    addUniqueFinding(findings, {
      severity: "BUG / INTERFACE",
      area: "HTML / DOM",
      title: `Elementos ausentes na página: ${missingDom.join(", ")}`,
      explanation: "Componentes essenciais não foram encontrados no DOM."
    });
  }

  const focusFindings = testFocusModeRuntimeCheck();
  focusFindings.forEach(f => addUniqueFinding(findings, f));

  const t0 = performance.now();
  try {
    const cfgRes = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global&select=bot_test_enabled`, {
      cache: "no-store",
      headers: { "apikey": SUPABASE_KEY }
    });
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    if (!cfgRes.ok) {
      const errTxt = await cfgRes.text().catch(() => "");
      addUniqueFinding(findings, {
        severity: "ERRO / BANCO",
        area: "platform_config",
        title: `Falha HTTP ${cfgRes.status} em platform_config`,
        explanation: errTxt || "Não foi possível ler a configuração global."
      });
    }
  } catch (err) {
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    addUniqueFinding(findings, {
      severity: "ERRO / REDE",
      area: "Conexão Supabase",
      title: `Falha de rede: ${err?.message || "sem conexão"}`,
      explanation: "Sem comunicação com o Supabase, salas e contas online não sincronizam."
    });
    return findings;
  }

  try {
    const roomsRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,state,deleted_at,admin_locked,admin_deleted&limit=50`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (!roomsRes.ok) {
      const errTxt = await roomsRes.text().catch(() => "");
      addUniqueFinding(findings, {
        severity: "ERRO / SALAS",
        area: "Tabela salas",
        title: `Erro HTTP ${roomsRes.status} ao consultar salas`,
        explanation: errTxt || "Falha ao ler as salas no banco."
      });
    } else {
      const rRows = await roomsRes.json().catch(() => []);
      if (Array.isArray(rRows)) {
        rRows.forEach(r => {
          const st = r.state || {};
          if (st.closed || st.ended || st.entriesLocked) {
            closedRoomsReportList.push(`Sala ${r.pin} (${st.roomLabel || "Sem nome"}) • closed=${!!st.closed} / ended=${!!st.ended} / entriesLocked=${!!st.entriesLocked}`);
          }
        });
      }
    }
  } catch (e) {
    addUniqueFinding(findings, {
      severity: "ERRO / SALAS",
      area: "Consulta de Salas",
      title: e?.message || "Erro ao auditar salas",
      explanation: "Falha ao verificar o estado das salas."
    });
  }

  if (authSession?.user?.id && isAdminUser()) {
    try {
      const profRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=id,email,role&limit=5`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
      if (!profRes.ok) {
        const errTxt = await profRes.text().catch(() => "");
        addUniqueFinding(findings, {
          severity: "ERRO / CARGOS (RLS)",
          area: "Tabela profiles",
          title: `Erro HTTP ${profRes.status} ao acessar profiles`,
          explanation: `Detalhe do banco: ${errTxt || "acesso negado / política RLS"}`
        });
      }
    } catch (e) {
      addUniqueFinding(findings, {
        severity: "ERRO / CARGOS",
        area: "Teste de Cargos",
        title: e?.message || "Erro ao testar alteração de cargos",
        explanation: "Falha durante a verificação de cargos."
      });
    }
  }

  const rpcCheck = await fetch(`${SUPABASE_URL}/rest/v1/rpc/claim_word_atomic`, {
    method: "POST",
    cache: "no-store",
    headers: getHeaders(true),
    body: JSON.stringify({
      p_pin: "PING01",
      p_player_key: "p_check_ping",
      p_player_name: "Check",
      p_player_class: "Geral",
      p_word: "TESTE",
      p_points: 100
    })
  }).catch(() => null);

  if (!rpcCheck || rpcCheck.status === 404 || rpcCheck.status >= 500) {
    const statusCode = rpcCheck ? `HTTP ${rpcCheck.status}` : "sem resposta";
    addUniqueFinding(findings, {
      severity: "BUG / CONCORRÊNCIA",
      area: "RPC claim_word_atomic",
      title: `Chamada RPC claim_word_atomic retornou ${statusCode}`,
      explanation: "Verifique no SQL Editor se a função public.claim_word_atomic existe e rode NOTIFY pgrst, 'reload schema';."
    });
  }

  if (!window.supabase?.createClient) {
    addUniqueFinding(findings, {
      severity: "ERRO / REALTIME",
      area: "Realtime SDK",
      title: "SDK Supabase Realtime não carregado",
      explanation: "Eventos da sala não chegarão via WebSocket instantâneo."
    });
  }

  syncClosedRoomsAlertLight();
  return findings;
}

function buildDiagnosticsText() {
  const isStaff = canAccessControlPanel();
  const combined = isStaff ? [...auditFindings] : [];

  if (!navigator.onLine) {
    addUniqueFinding(combined, {
      severity: "ERRO / REDE",
      area: "Internet",
      title: "Dispositivo sem conexão com a internet",
      explanation: "O navegador está offline."
    });
  }

  if (lastMeasuredLatencyMs >= VERY_SLOW_LATENCY_THRESHOLD_MS) {
    addUniqueFinding(combined, {
      severity: "ERRO / REDE LENTA",
      area: "Latência Crítica",
      title: `Internet muito lenta (${lastMeasuredLatencyMs} ms)`,
      explanation: "Tempo de resposta muito alto."
    });
  } else if (lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS) {
    addUniqueFinding(combined, {
      severity: "LENTIDÃO",
      area: "Latência de Rede/Banco",
      title: `Tempo de resposta alto: ${lastMeasuredLatencyMs} ms`,
      explanation: "Conexão lenta detectada."
    });
  }

  const lines = [
    "=== RELATÓRIO DO BOT SERVER TEST / AUDITORIA — CSI TORNEIO ===",
    `Data/Hora: ${new Date().toLocaleString("pt-BR")}`,
    `Rota: ${window.location.pathname || "/"}`,
    `Indicador atual: ${lastHealthLevel.toUpperCase()} (${lastHealthSummary})`,
    `Latência: ${lastMeasuredLatencyMs ? `${lastMeasuredLatencyMs} ms` : "não medida"}`,
    `Salas fechadas/encerradas: ${closedRoomsReportList.length}`,
    `Sessão: ${authSession?.user?.email || "sem-conta"} | Cargo: ${getActionActorLabel()} (${getEffectiveRole()})`,
    ""
  ];

  lines.push(`--- RESULTADO DO BOT DE TESTES (${combined.length}) ---`);
  if (!combined.length) {
    lines.push("Nenhum erro técnico detectado na verificação atual.");
  } else {
    combined.forEach((f, idx) => {
      lines.push(`${idx + 1}. [${f.severity}] (${f.area}) ${f.title}`);
      lines.push(`   Causa / Detalhe: ${f.explanation}`);
    });
  }

  if (isStaff) {
    lines.push("");
    lines.push(`--- HISTÓRICO / LOGS DA SESSÃO (${systemIssuesLog.length}) ---`);
    if (!systemIssuesLog.length) {
      lines.push("Nenhum registro capturado durante o uso desta sessão.");
    } else {
      systemIssuesLog.forEach((iss, i) => {
        lines.push(`[${i + 1}] ${iss.time} | ${iss.actor || getActionActorLabel()} | ${iss.severity.toUpperCase()} | ${iss.category}: ${iss.summary}`);
        if (iss.detail) {
          lines.push(`    Detalhe: ${iss.detail}`);
        }
      });
    }
  }

  return lines.join("\n");
}

function renderDiagnosticsBox() {
  const box = document.getElementById("adminDiagnosticsBox");
  if (!box) return;
  box.textContent = buildDiagnosticsText();
}

async function runSystemHealthCheck(showFeedbackToast = false) {
  if (healthCheckInFlight) return;
  healthCheckInFlight = true;

  try {
    auditFindings.length = 0;
    const botFindings = await runFullSiteAuditBot();
    botFindings.forEach(item => addUniqueFinding(auditFindings, item));

    const hasCritical = auditFindings.some(f => f.severity.includes("ERRO") || f.severity.includes("VAZAMENTO") || f.severity.includes("BUG"));
    const hasWarning = auditFindings.some(f => f.severity.includes("ALERTA") || f.severity.includes("SEGURANÇA") || f.severity.includes("LENTIDÃO"));

    if (!navigator.onLine || lastMeasuredLatencyMs >= VERY_SLOW_LATENCY_THRESHOLD_MS) {
      updateSystemHealthIndicator("error", !navigator.onLine ? "Sem conexão." : `Internet muito lenta (${lastMeasuredLatencyMs} ms).`);
      if (showFeedbackToast) toast("🔴 Conexão sem rede ou muito lenta.");
    } else if (hasCritical && canAccessControlPanel()) {
      updateSystemHealthIndicator("error", `${auditFindings.length} erro(s) técnico(s) encontrado(s) pelo bot.`);
      if (showFeedbackToast) toast("🔴 O bot encontrou erros técnicos — veja o relatório.");
    } else if (hasWarning || lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS) {
      updateSystemHealthIndicator("slow", lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? `Conexão lenta (${lastMeasuredLatencyMs} ms).` : "Lentidão ou aviso.");
      if (showFeedbackToast) toast("🟡 Conexão lenta ou aviso detectado.");
    } else {
      updateSystemHealthIndicator("online", `Online e estável (${lastMeasuredLatencyMs || 120} ms).`);
      if (showFeedbackToast) toast(`🟢 Tudo verificado e estável (${lastMeasuredLatencyMs} ms).`);
    }
  } finally {
    healthCheckInFlight = false;
  }
}

async function copyDiagnosticsReport() {
  const txt = buildDiagnosticsText();
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(txt);
      toast("📋 Relatório completo do bot copiado!");
      return;
    }
  } catch (e) {}

  const ta = document.createElement("textarea");
  ta.value = txt;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  ta.remove();
  toast("📋 Relatório completo do bot copiado!");
}

function clearDiagnosticsHistory() {
  systemIssuesLog.length = 0;
  auditFindings.length = 0;
  renderDiagnosticsBox();
  renderAdminHistoryView();
  toast("Histórico de diagnóstico limpo.");
}

window.addEventListener("error", (event) => {
  recordSystemIssue(
    "Erro de Script (JS)",
    event?.message || "Erro inesperado no JavaScript",
    `Arquivo: ${event?.filename || "desconhecido"} • Linha: ${event?.lineno || "?"}`,
    "error"
  );
});

window.addEventListener("unhandledrejection", (event) => {
  const reasonMsg = event?.reason?.message || String(event?.reason || "Promessa rejeitada sem tratamento");
  recordSystemIssue(
    "Falha Assíncrona",
    reasonMsg,
    "Uma operação em segundo plano falhou sem resposta esperada.",
    "error"
  );
});

window.addEventListener("online", () => {
  runSystemHealthCheck(false);
});

window.addEventListener("offline", () => {
  updateSystemHealthIndicator("error", "Dispositivo offline.");
});

/* ============================================================================
   TELA CHEIA MULTI-NAVEGADOR / IPHONE E MODO FOCO NA PARTIDA
   ============================================================================ */
function syncFullscreenButtonLabel() {
  const btn = document.getElementById("btnFullscreenToggle");
  if (!btn) return;
  const nativeActive = !!(document.fullscreenElement || document.webkitFullscreenElement);
  const active = nativeActive || pseudoFullscreenActive;
  btn.textContent = active ? "🗗 Sair Tela Cheia" : "⛶ Tela Cheia";
}

async function toggleFullscreenMode() {
  const nativeActive = !!(document.fullscreenElement || document.webkitFullscreenElement);
  if (nativeActive || pseudoFullscreenActive) {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      } else if (document.webkitExitFullscreen) {
        await document.webkitExitFullscreen().catch(() => {});
      }
    } catch (e) {}
    pseudoFullscreenActive = false;
    document.body.classList.remove("pseudo-fullscreen-active");
    syncFullscreenButtonLabel();
    return;
  }

  const root = document.documentElement;
  try {
    if (root.requestFullscreen) {
      await root.requestFullscreen();
      syncFullscreenButtonLabel();
      return;
    }
    if (root.webkitRequestFullscreen) {
      await root.webkitRequestFullscreen();
      syncFullscreenButtonLabel();
      return;
    }
  } catch (e) {}

  pseudoFullscreenActive = true;
  document.body.classList.add("pseudo-fullscreen-active");
  syncFullscreenButtonLabel();
  toast("Tela cheia ativada (modo imersivo para iPhone/navegador).");
}

document.addEventListener("fullscreenchange", syncFullscreenButtonLabel);
document.addEventListener("webkitfullscreenchange", syncFullscreenButtonLabel);

function openMatchFocusMode() {
  try {
    if (!activeRoomState || !Array.isArray(activeRoomState.grid) || activeRoomState.grid.length !== GRID_SIZE) {
      toast("Entre em uma partida com tabuleiro ativo para usar o Modo Foco.");
      return;
    }
    const overlay = document.getElementById("matchFocusModeOverlay");
    if (!overlay) {
      throw new Error("Elemento matchFocusModeOverlay não encontrado.");
    }

    const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
    const subEl = document.getElementById("focusStorySub");
    if (subEl) subEl.textContent = `${story.title} • Fase ${activeRoomState.stage || 1}`;

    const claimed = activeRoomState.claimedWords || {};
    const chipsEl = document.getElementById("focusWordChips");
    if (chipsEl) {
      chipsEl.innerHTML = story.words.map(item => {
        const info = claimed[item.word];
        if (info) {
          return `<div class="chip claimed" style="background:${CLASS_COLORS[item.cls] || "#10b981"};">✅ ${item.display} (${info.by})</div>`;
        }
        return `<div class="chip">🔍 ${item.display}</div>`;
      }).join("");
    }

    const focusGrid = document.getElementById("focusWsGrid");
    if (focusGrid) {
      focusGrid.innerHTML = "";
      const wordClsMap = {};
      story.words.forEach(w => { wordClsMap[w.word] = w.cls; });
      const foundCoords = {};
      (activeRoomState.wordPlacements || []).forEach(pl => {
        if (claimed[pl.word]) {
          const col = CLASS_COLORS[wordClsMap[pl.word]] || "#10b981";
          pl.coords.forEach(coord => { foundCoords[coord] = col; });
        }
      });

      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const cell = document.createElement("div");
          cell.className = "cell";
          cell.dataset.r = r;
          cell.dataset.c = c;
          cell.textContent = activeRoomState.grid[r][c];
          const key = `${r},${c}`;
          if (foundCoords[key]) {
            cell.classList.add("found");
            cell.style.background = foundCoords[key];
          }
          focusGrid.appendChild(cell);
        }
      }
    }

    overlay.classList.remove("hidden");
  } catch (err) {
    recordSystemIssue("Modo Foco", err?.message || "Falha ao abrir Modo Foco", "Ocorreu um erro ao montar a visualização em Modo Foco.", "error");
    toast("Não foi possível abrir o Modo Foco. Veja o relatório no painel.");
  }
}

function closeMatchFocusMode() {
  document.getElementById("matchFocusModeOverlay")?.classList.add("hidden");
}

/* ============================================================================
   MOTOR DO JOGO, SALAS, PROFESSOR E ADMIN
   ============================================================================ */
let mathSessionState = {
  active: false,
  mode: null,
  remainingCount: 0,
  totalCount: 0,
  attemptsLeft: MAX_MATH_ATTEMPTS_PER_QUESTION,
  task: null,
  subtitle: "",
  lastStageObserved: null
};

let activeQuizItem = null;
let quizWrongSet = new Set();
let quizTries = 0;

let isPointerDragging = false;
let dragStartCoord = null;
let selectedCoords = [];

function toast(msg) {
  let stack = document.getElementById("toastStackContainer");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "toastStackContainer";
    stack.className = "toast-stack-container";
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }

  const maxVisible = 3;
  while (stack.children.length >= maxVisible) {
    stack.firstElementChild.remove();
  }

  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  stack.appendChild(el);

  setTimeout(() => {
    el.remove();
  }, 3800);
}

function savePendingMathSession() {
  if (isOfflineBotMode || !authSession) return;
  try {
    if (!activeRoomPin || !activePlayerNick || !mathSessionState.active || !mathSessionState.task) {
      localStorage.removeItem(PENDING_MATH_STORAGE_KEY);
      return;
    }
    const pk = makePlayerKey(activePlayerNick, activePlayerClass);
    localStorage.setItem(PENDING_MATH_STORAGE_KEY, JSON.stringify({
      pin: activeRoomPin,
      playerKey: pk,
      stage: Number(activeRoomState?.stage || 1),
      mode: mathSessionState.mode,
      remainingCount: Number(mathSessionState.remainingCount || 1),
      totalCount: Number(mathSessionState.totalCount || 1),
      attemptsLeft: Number(mathSessionState.attemptsLeft ?? MAX_MATH_ATTEMPTS_PER_QUESTION),
      task: mathSessionState.task,
      subtitle: mathSessionState.subtitle || ""
    }));
  } catch (e) {}
}

function clearPendingMathSession() {
  try { localStorage.removeItem(PENDING_MATH_STORAGE_KEY); } catch (e) {}
}

function restorePendingMathSessionIfAny() {
  if (isOfflineBotMode || !authSession || !activeRoomPin || !activePlayerNick) return false;
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom) {
    clearPendingMathSession();
    return false;
  }

  try {
    const raw = localStorage.getItem(PENDING_MATH_STORAGE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    const myKey = makePlayerKey(activePlayerNick, activePlayerClass);
    if (!saved || saved.pin !== activeRoomPin || (saved.playerKey && saved.playerKey !== myKey)) {
      return false;
    }
    if (!saved.task || !saved.task.question || !saved.task.correct) {
      return false;
    }

    mathSessionState = {
      active: true,
      mode: saved.mode || "timer",
      remainingCount: Math.max(1, Number(saved.remainingCount || 1)),
      totalCount: Math.max(1, Number(saved.totalCount || 1)),
      attemptsLeft: Math.max(1, Number(saved.attemptsLeft ?? MAX_MATH_ATTEMPTS_PER_QUESTION)),
      task: saved.task,
      subtitle: saved.subtitle || "",
      lastStageObserved: Number(activeRoomState?.stage || 1)
    };
    renderMathSessionModal();
    toast("🔒 Questão de matemática pendente: resolva para liberar o tabuleiro!");
    return true;
  } catch (e) {
    return false;
  }
}

function slugifyRoomPath(pin, label = "") {
  const cleanPin = String(pin || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const cleanLabel = String(label || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (cleanLabel && cleanLabel.startsWith(cleanPin)) {
    return `/salas-online/${cleanLabel}`;
  }
  return cleanLabel ? `/salas-online/${cleanPin}-${cleanLabel}` : `/salas-online/${cleanPin}`;
}

function extractRoomSlugInfo(pathname) {
  const clean = String(pathname || "").replace(/\/+$/, "");
  const directRoomMatch = clean.match(/^\/sala\/([a-z0-9_-]+)$/i);
  if (directRoomMatch) {
    return { slug: clean.toLowerCase(), pin: directRoomMatch[1].toUpperCase() };
  }
  const match = clean.match(/^\/salas-online\/([a-z0-9-]+)$/i);
  if (!match) return null;
  const slug = match[1].toLowerCase();
  const pinMatch = slug.match(/^([a-z0-9]{4,8})(?:-|$)/i);
  const pin = pinMatch ? pinMatch[1].toUpperCase() : "";
  return { slug, pin };
}

function generateSixDigitRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: ROOM_PIN_LENGTH }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

async function generateUniqueSixDigitRoomPin() {
  for (let attempt = 0; attempt < 15; attempt++) {
    const candidate = generateSixDigitRoomCode();
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(candidate)}&select=pin&limit=1`, {
        cache: "no-store",
        headers: { "apikey": SUPABASE_KEY }
      });
      if (res.ok) {
        const rows = await res.json().catch(() => []);
        if (!Array.isArray(rows) || rows.length === 0) {
          return candidate;
        }
      } else {
        return candidate;
      }
    } catch (e) {
      return candidate;
    }
  }
  return generateSixDigitRoomCode();
}

function toggleMobileNavDrawer(forceClose = false) {
  const nav = document.getElementById("mainNavPills");
  const backdrop = document.getElementById("mobileNavBackdrop");
  if (!nav) return;
  if (forceClose) {
    nav.classList.remove("mobile-open");
    backdrop?.classList.remove("open");
  } else {
    const open = nav.classList.toggle("mobile-open");
    backdrop?.classList.toggle("open", open);
  }
}

document.addEventListener("fullscreenchange", syncFullscreenButtonLabel);
document.addEventListener("webkitfullscreenchange", syncFullscreenButtonLabel);

function saveActiveMatchContext(extra = {}) {
  if (isOfflineBotMode || !authSession) {
    localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY);
    return;
  }
  try {
    if (!activeRoomPin || !activePlayerNick) {
      localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY);
      return;
    }
    const existing = JSON.parse(localStorage.getItem(ACTIVE_MATCH_STORAGE_KEY) || "{}");
    localStorage.setItem(ACTIVE_MATCH_STORAGE_KEY, JSON.stringify({
      ...existing,
      pin: activeRoomPin,
      nick: activePlayerNick,
      cls: activePlayerClass || "Geral",
      ...extra
    }));
  } catch (e) {}
}

function clearSavedMatchContext() {
  try { localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY); } catch (e) {}
  clearPendingMathSession();
}

function openGateQuickCode(prefillPin = "") {
  if (authSession) {
    return toast("Você está logado em uma conta cadastrada: desconecte-se para entrar como aluno sem conta.");
  }
  document.getElementById("gateQuickCodeBox")?.classList.remove("hidden");
  document.getElementById("gateAccountBox")?.classList.add("hidden");
  if (prefillPin) {
    const pinInput = document.getElementById("gateCodePin");
    if (pinInput) pinInput.value = prefillPin.toUpperCase();
  }
}

function openGateAccountForm(isSignup) {
  gateSignupMode = !!isSignup;
  document.getElementById("gateAccountBox")?.classList.remove("hidden");
  document.getElementById("gateQuickCodeBox")?.classList.add("hidden");
  const titleEl = document.getElementById("gateAccountTitle");
  const btnEl = document.getElementById("gateAuthSubmitBtn");
  if (titleEl) titleEl.textContent = gateSignupMode ? "✨ Criar Conta de Usuário" : "🔐 Fazer Login";
  if (btnEl) btnEl.textContent = gateSignupMode ? "Criar Conta e Entrar" : "Entrar na Conta";
}

function startOfflineBotSoloMatch() {
  if (authSession) {
    toast("Conta conectada: você pode jogar com bot e acompanhar sua pontuação.");
  } else {
    toast("🤖 Modo Offline com Bot iniciado sem conta (nada será salvo ao sair ou por inatividade).");
  }

  isOfflineBotMode = true;
  const nick = "Jogador Offline";
  const cls = "Solo / Bot";
  const storyIdx = Math.floor(Math.random() * STORIES.length);
  const story = STORIES[storyIdx];
  const built = buildWordSearchMatrix(`offline_bot_${Date.now()}`, story.words);

  const localRoomState = {
    pin: "SOLO01",
    roomLabel: "Modo Offline com Bot (Sem Salvar)",
    isOfflineSolo: true,
    is24h: false,
    started: true,
    ended: false,
    closed: false,
    entriesLocked: false,
    autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
    mathCycleStartMs: Date.now(),
    stage: 1,
    storyIdx,
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: {},
    players: {
      p_jogadoroffline_solobot: {
        key: "p_jogadoroffline_solobot",
        name: nick,
        cls,
        stageScore: 0,
        score: 0,
        words: [],
        mathSolved: 0,
        eliminated: false,
        eliminatedPermanent: false,
        removedFromRoom: false,
        penaltyUntilMs: 0
      },
      p_bot_lulu_bot: {
        key: "p_bot_lulu_bot",
        name: "Bot Lulu",
        cls: "Bot IA",
        stageScore: 0,
        score: 0,
        words: [],
        mathSolved: 0,
        eliminated: false,
        eliminatedPermanent: false,
        removedFromRoom: false,
        penaltyUntilMs: 0
      }
    }
  };

  activeRoomPin = "SOLO01";
  activeRoomState = localRoomState;
  activeRoomMeta = { pin: "SOLO01", state: localRoomState };
  activePlayerNick = nick;
  activePlayerClass = cls;
  lastTriggeredRoomMathCycle = 0;

  if (!authSession) {
    markGuestSessionActive(nick, cls, "SOLO01");
  }

  mathSessionState = {
    active: false,
    mode: null,
    remainingCount: 0,
    totalCount: 0,
    attemptsLeft: MAX_MATH_ATTEMPTS_PER_QUESTION,
    task: null,
    subtitle: "",
    lastStageObserved: 1
  };
  document.getElementById("twoMinMathModal")?.classList.add("hidden");

  document.body.classList.remove("login-gate-active");
  document.querySelectorAll(".route-view").forEach(sec => sec.classList.add("hidden"));
  document.getElementById("activeArenaSection")?.classList.remove("hidden");
  document.getElementById("btnLeaveActiveRoom")?.classList.remove("hidden");
  document.getElementById("arenaPlayerTitle").textContent = `${nick} • 🤖 Bot Lulu`;
  document.getElementById("arenaRoomSub").textContent = authSession
    ? "(Conta conectada • Partida com Bot)"
    : "(Sem conta • Nada será salvo ao sair)";

  updateOnlineCounterUi();
  renderArenaBoard(true);
  startTwoMinMathLoop();

  if (offlineBotInterval) clearInterval(offlineBotInterval);
  offlineBotInterval = setInterval(() => {
    if (!isOfflineBotMode || !activeRoomState || activeRoomState.closed) return;
    const st = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
    const claimed = activeRoomState.claimedWords || {};
    const pending = (st?.words || []).filter(w => !claimed[w.word]);
    if (!pending.length) return;
    const pick = pending[Math.floor(Math.random() * pending.length)];
    claimed[pick.word] = { by: "Bot Lulu", points: 100 };
    const botPlayer = activeRoomState.players?.p_bot_lulu_bot;
    if (botPlayer) {
      botPlayer.score = Number(botPlayer.score || 0) + 100;
      botPlayer.stageScore = Number(botPlayer.stageScore || 0) + 100;
      if (!Array.isArray(botPlayer.words)) botPlayer.words = [];
      botPlayer.words.push(pick.word);
    }
    checkAll16WordsCompletedAutoAdvance();
    renderArenaBoard(false);
  }, 14000);
}

async function submitGateQuickCode() {
  if (authSession) {
    return toast("Você está logado: desconecte-se da conta para entrar com código de aluno sem conta.");
  }
  const nick = String(document.getElementById("gateCodeName")?.value || "").trim();
  const cls = String(document.getElementById("gateCodeClass")?.value || "Geral").trim() || "Geral";
  const pin = String(document.getElementById("gateCodePin")?.value || "").trim().toUpperCase();
  if (!nick) return toast("Digite seu nome para entrar.");
  if (!/^[A-Z0-9]{4,8}$/.test(pin)) return toast("Digite o PIN válido da sala.");

  await enterRoomByQuickCode({ nick, cls, pin });
}

async function submitGateAccount() {
  const email = String(document.getElementById("gateAuthEmail")?.value || "").trim().toLowerCase();
  const password = String(document.getElementById("gateAuthPassword")?.value || "");
  if (!email || password.length < 6) return toast("Informe e-mail e senha (mínimo 6 caracteres).");

  if (gateSignupMode && isStudentEmail(email)) {
    return toast("Estudantes não podem criar conta com e-mail estudantil/institucional. Estudantes entram sem conta pelo código da sala.");
  }

  const endpoint = gateSignupMode ? "/auth/v1/signup" : "/auth/v1/token?grant_type=password";
  const res = await fetch(`${SUPABASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    recordSystemIssue("Autenticação", "Falha ao autenticar conta", data.msg || data.error_description || `HTTP ${res.status}`, "error");
    return toast(data.msg || data.error_description || "Falha na autenticação.");
  }

  authSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token || authSession?.refresh_token || "",
    user: data.user
  };
  localStorage.setItem("csi_teacher_auth", JSON.stringify(authSession));
  await loadSessionAndProfile();
  await loadPlatformState();
  checkPendingOperatorInviteForCurrentUser();
  toast(gateSignupMode ? "Conta criada com sucesso!" : "Login realizado com sucesso!");
  await navigateToRoute("/");
  checkAndDisplayPendingNotifications();
}

function getHeaders(json = false) {
  const h = { "apikey": SUPABASE_KEY };
  if (authSession?.access_token) h["Authorization"] = `Bearer ${authSession.access_token}`;
  if (json) h["Content-Type"] = "application/json";
  return h;
}

function isMasterBlockedRoom(meta = activeRoomMeta, state = activeRoomState) {
  return !!(meta?.admin_deleted || meta?.admin_locked || state?.adminDeleted || state?.adminLocked);
}

function canTeacherManageRoom(row) {
  if (!authSession || !row) return false;
  if (isAdminUser()) return true;
  const myId = authSession.user?.id;
  const myEmail = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
  const isOwner = !!(myId && row.owner_id === myId) || !!(myEmail && row.state?.assignedOwnerEmail === myEmail);
  if (!isOwner) return false;
  if (row.admin_deleted || row.admin_locked || row.state?.adminDeleted || row.state?.adminLocked) return false;
  return true;
}

function isWithin30Days(deletedAtIso) {
  if (!deletedAtIso) return false;
  const ts = Date.parse(deletedAtIso);
  if (Number.isNaN(ts)) return false;
  return (Date.now() - ts) <= RESTORE_WINDOW_MS;
}

function getCurrentPlayerRecord() {
  if (!activeRoomState || !activePlayerNick) return null;
  const pk = makePlayerKey(activePlayerNick, activePlayerClass);
  return activeRoomState.players?.[pk] || null;
}

function isCurrentPlayerEliminated() {
  const me = getCurrentPlayerRecord();
  if (!me) return false;
  if (me.removedFromRoom) return true;
  if (me.eliminatedPermanent) return true;
  if (!me.eliminated) return false;
  if (me.penaltyUntilMs && Date.now() >= me.penaltyUntilMs) {
    me.eliminated = false;
    me.penaltyUntilMs = 0;
    closeRecompositionChoiceModal();
    return false;
  }
  return true;
}

function kickStudentToCodeLobby(reasonMsg = "A sala está encerrada no momento.") {
  closeMatchFocusMode();
  closeRecompositionChoiceModal();
  closeEliminatedPlayerModal();
  if (twoMinTimerInterval) clearInterval(twoMinTimerInterval);
  if (liveSyncFallbackInterval) {
    clearInterval(liveSyncFallbackInterval);
    liveSyncFallbackInterval = null;
  }
  if (offlineBotInterval) {
    clearInterval(offlineBotInterval);
    offlineBotInterval = null;
  }
  isOfflineBotMode = false;
  mathSessionState.active = false;
  mathSessionState.task = null;
  clearPendingMathSession();
  document.getElementById("twoMinMathModal")?.classList.add("hidden");
  closeGrammarQuizModal();

  const lastPin = activeRoomPin || "";
  activeRoomPin = "";
  activeRoomState = null;
  activeRoomMeta = null;
  activePlayerNick = "";
  activePlayerClass = "Geral";
  clearSavedMatchContext();

  document.getElementById("activeArenaSection")?.classList.add("hidden");
  document.getElementById("btnLeaveActiveRoom")?.classList.add("hidden");

  routeStack = ["/login"];
  try { localStorage.setItem(LAST_ROUTE_KEY, "/login"); } catch (e) {}
  recordRouteHistory("/login", true);
  showRouteSection("/login");
  if (!authSession) {
    openGateQuickCode(lastPin);
  }
  updateOnlineCounterUi();
  toast(reasonMsg);
}

function syncEliminationPenaltyUi() {
  const banner = document.getElementById("arenaElimPenaltyBanner");
  const playable = document.getElementById("arenaPlayableContent");
  const waitingCard = document.getElementById("arenaWaitingStartCard");
  const clockEl = document.getElementById("arenaElimClock");
  const descEl = document.getElementById("arenaElimPenaltyDesc");

  const notStartedYet = !!(activeRoomState && !isOfflineBotMode && activeRoomState.started === false && !activeRoomState.ended);
  if (notStartedYet) {
    waitingCard?.classList.remove("hidden");
    playable?.classList.add("hidden");
    banner?.classList.add("hidden");
    renderWaitingParticipantsList();
    return;
  } else {
    waitingCard?.classList.add("hidden");
    playable?.classList.remove("hidden");
  }

  const me = getCurrentPlayerRecord();
  if (!me) {
    banner?.classList.add("hidden");
    playable?.classList.remove("arena-locked-overlay");
    return;
  }

  if (me.eliminatedPermanent) {
    closeRecompositionChoiceModal();
    banner?.classList.remove("hidden");
    playable?.classList.add("arena-locked-overlay");
    if (clockEl) clockEl.textContent = "ELIMINADO";
    if (descEl) {
      descEl.textContent = "Você foi eliminado da partida. Acompanhe até o professor iniciar um novo torneio.";
    }
    return;
  }

  const elim = isCurrentPlayerEliminated();
  if (elim) {
    banner?.classList.remove("hidden");
    playable?.classList.add("arena-locked-overlay");
    const leftMs = Math.max(0, Number(me.penaltyUntilMs || 0) - Date.now());
    const sec = Math.ceil(leftMs / 1000);
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    if (clockEl) clockEl.textContent = `${mm}:${ss}`;
    if (descEl) {
      descEl.textContent = `Recomposição ativa: espere 2 minutos (${mm}:${ss}) ou resolva 3 questões de matemática para voltar.`;
    }
    const badgeClock = document.getElementById("recompChoiceBadgeClock");
    const bigClock = document.getElementById("recompChoiceCountdownNum");
    if (badgeClock) badgeClock.textContent = `ESPERA: ${mm}:${ss}`;
    if (bigClock) bigClock.textContent = `${mm}:${ss}`;
  } else {
    banner?.classList.add("hidden");
    playable?.classList.remove("arena-locked-overlay");
    closeRecompositionChoiceModal();
  }
}

function updateNavVisibility() {
  syncMenuRoleVisibility();
}

function normalizePath(pathname) {
  const p = String(pathname || "/").replace(/\/+$/, "") || "/";
  if (p === "/index.html") return "/login";
  if (parseAdminSubRoute(p)) return p;
  if (extractRoomSlugInfo(p)) return p;
  if (VALID_ROUTES.includes(p)) return p;
  return "/login";
}

function readInitialRoute() {
  const rawPath = String(window.location.pathname || "/").replace(/\/+$/, "") || "/";
  if (parseAdminSubRoute(rawPath)) {
    return rawPath;
  }
  if (extractRoomSlugInfo(rawPath)) {
    return rawPath;
  }
  if (rawPath !== "/" && rawPath !== "/index.html") {
    return normalizePath(rawPath);
  }
  try {
    const saved = normalizePath(localStorage.getItem(LAST_ROUTE_KEY) || "/login");
    if (saved && saved !== "/" && !extractRoomSlugInfo(saved)) {
      return saved;
    }
  } catch (e) {}
  return "/login";
}

function showRouteSection(route) {
  toggleMobileNavDrawer(true);
  const adminSub = parseAdminSubRoute(route);
  const isRoomSlugRoute = !!extractRoomSlugInfo(route);
  document.body.classList.toggle("login-gate-active", route === "/login");
  document.querySelectorAll(".route-view").forEach(sec => sec.classList.add("hidden"));
  if (!isRoomSlugRoute && !isOfflineBotMode) {
    document.getElementById("activeArenaSection")?.classList.add("hidden");
  }

  document.getElementById("navLoginBtn")?.classList.toggle("active", route === "/login");
  document.getElementById("navHomeBtn")?.classList.toggle("active", route === "/");
  document.getElementById("navSalas24hBtn")?.classList.toggle("active", route === "/salas-online" || isRoomSlugRoute);
  document.getElementById("navCreateClassBtn")?.classList.toggle("active", route === "/gerador-de-salas");
  document.getElementById("navControlPanelBtn")?.classList.toggle("active", !!adminSub);

  if (route === "/login") {
    document.getElementById("routeLoginGate")?.classList.remove("hidden");
  } else if (route === "/") {
    document.getElementById("routeHome")?.classList.remove("hidden");
  } else if (route === "/salas-online") {
    document.getElementById("routeSalasOnline")?.classList.remove("hidden");
  } else if (isRoomSlugRoute) {
    document.getElementById("activeArenaSection")?.classList.remove("hidden");
  } else if (route === "/gerador-de-salas") {
    document.getElementById("routeCreateClass")?.classList.remove("hidden");
  } else if (adminSub) {
    document.getElementById("routeControlPanel")?.classList.remove("hidden");
    const subLabel = document.getElementById("controlCurrentSubRoute");
    if (subLabel) subLabel.textContent = adminSub.route;
    setAdminSubpageVisibility(adminSub.subKey);
  }
}

function pushBackSentinel(route) {
  try {
    window.history.replaceState({ route, sentinel: false }, "", route);
    window.history.pushState({ route, sentinel: true }, "", route);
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
  closeMatchFocusMode();
  isOfflineBotMode = false;
  if (offlineBotInterval) {
    clearInterval(offlineBotInterval);
    offlineBotInterval = null;
  }

  const route = normalizePath(targetPath);
  const adminSub = parseAdminSubRoute(route);
  const slugInfo = extractRoomSlugInfo(route);

  if (authLoadedOnce && adminSub && !canAccessControlPanel()) {
    toast("Acesso restrito a cargos autorizados.");
    return navigateToRoute("/", replaceState, persistRoute);
  }

  if (authLoadedOnce && route === "/gerador-de-salas" && isAdminUser()) {
    toast("Como ADM, use o Painel de Controle (não é necessário usar o Portal do Professor).");
    return navigateToRoute("/painel-de-controle", replaceState, persistRoute);
  }

  if (authLoadedOnce && route === "/gerador-de-salas" && !authSession) {
    toast("Faça login como professor para acessar o portal do professor.");
  }

  const prevRoute = routeStack[routeStack.length - 1];
  if (!handlingPopState && prevRoute !== route) {
    routeStack.push(route);
  }

  if (persistRoute) {
    try { localStorage.setItem(LAST_ROUTE_KEY, route); } catch (e) {}
  }

  recordRouteHistory(route, replaceState);
  showRouteSection(route);
  updateOnlineCounterUi();

  if (slugInfo) {
    await openRoomBySlugRoute(slugInfo.pin, route);
  } else if (route === "/") {
    await loadGlobalRankingTable();
  } else if (route === "/salas-online") {
    syncSalas24hView();
  } else if (route === "/gerador-de-salas") {
    syncTeacherGeneratorView();
    if (authSession && canAccessTeacherGenerator()) {
      await loadTeacherOwnRooms();
    }
  } else if (adminSub && canAccessControlPanel()) {
    await refreshControlPanel();
    setAdminSubpageVisibility(adminSub.subKey);
    if (adminSub.subKey === "room_detail" && adminSub.roomPin) {
      await inspectRoomInConsole(adminSub.roomPin, false);
      setAdminSubpageVisibility("room_detail");
    }
  }
}

async function refreshAccessTokenIfNeeded(sessionObj) {
  if (!sessionObj?.refresh_token) return sessionObj;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: sessionObj.refresh_token })
    });
    if (!res.ok) return sessionObj;
    const fresh = await res.json().catch(() => null);
    if (fresh?.access_token) {
      const updated = {
        ...sessionObj,
        access_token: fresh.access_token,
        refresh_token: fresh.refresh_token || sessionObj.refresh_token,
        user: fresh.user || sessionObj.user
      };
      localStorage.setItem("csi_teacher_auth", JSON.stringify(updated));
      return updated;
    }
  } catch (e) {}
  return sessionObj;
}

async function loadSessionAndProfile() {
  try {
    const raw = localStorage.getItem("csi_teacher_auth");
    if (!raw) return;
    let parsed = JSON.parse(raw);
    if (!parsed?.access_token || !parsed?.user?.id) return;

    parsed = await refreshAccessTokenIfNeeded(parsed);
    authSession = parsed;

    const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(authSession.user.id)}&select=*`, {
      cache: "no-store",
      headers: getHeaders(false)
    });
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      currentProfile = Array.isArray(rows) && rows[0]
        ? rows[0]
        : {
            id: authSession.user.id,
            email: authSession.user.email,
            full_name: authSession.user.user_metadata?.full_name || "",
            role: authSession.user.user_metadata?.role || "user",
            subscription_status: "active"
          };
    } else {
      currentProfile = {
        id: authSession.user.id,
        email: authSession.user.email,
        full_name: authSession.user.user_metadata?.full_name || "",
        role: authSession.user.user_metadata?.role || "user",
        subscription_status: "active"
      };
    }
  } catch (e) {}
}

async function loadPlatformState() {
  loadOperatorInvites();
  try {
    const t0 = performance.now();
    const cfgRes = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global&select=bot_test_enabled`, {
      cache: "no-store",
      headers: { "apikey": SUPABASE_KEY }
    });
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    if (cfgRes.ok) {
      const rows = await cfgRes.json().catch(() => []);
      if (Array.isArray(rows) && rows[0]) botTestAllowed = rows[0].bot_test_enabled !== false;
      updateSystemHealthIndicator(lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? "slow" : "online");
    } else {
      recordSystemIssue("Supabase", `Erro ${cfgRes.status} ao ler configuração global`, "Não foi possível validar o estado global do servidor.", "error");
    }
  } catch (e) {
    recordSystemIssue("Rede", "Falha ao consultar estado da plataforma", e?.message || "Erro de rede", "error");
  }

  moderatorsEmails = [];
  try {
    if (authSession?.access_token) {
      const modRes = await fetch(`${SUPABASE_URL}/rest/v1/moderators?select=email`, {
        cache: "no-store",
        headers: getHeaders(false)
      });
      if (modRes.ok) {
        const rows = await modRes.json().catch(() => []);
        if (Array.isArray(rows)) {
          moderatorsEmails = rows.map(r => String(r.email || "").trim().toLowerCase()).filter(Boolean);
        }
      }
    }
  } catch (e) {}

  updateNavVisibility();
  updateOnlineCounterUi();
}

function logoutAccountSession() {
  authSession = null;
  currentProfile = null;
  activeRoomPin = "";
  activeRoomState = null;
  activeRoomMeta = null;
  clearSavedMatchContext();
  try { localStorage.removeItem("csi_teacher_auth"); } catch (e) {}
  leaveCurrentMatchToHub();
  updateNavVisibility();
  toast("Sessão encerrada.");
  navigateToRoute("/login");
}

function buildSeedRng(seed) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function() {
    h += 0x6D2B79F5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildWordSearchMatrix(seedStr, wordsList) {
  const rng = buildSeedRng(seedStr);
  const grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(""));
  const placements = [];
  const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
  const sorted = [...wordsList].sort((a, b) => b.word.length - a.word.length);

  for (const item of sorted) {
    let ok = false;
    let attempts = 0;
    while (!ok && attempts < 400) {
      attempts++;
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
      const r0 = Math.floor(rng() * GRID_SIZE);
      const c0 = Math.floor(rng() * GRID_SIZE);
      const r1 = r0 + dr * (item.word.length - 1);
      const c1 = c0 + dc * (item.word.length - 1);
      if (r1 < 0 || r1 >= GRID_SIZE || c1 < 0 || c1 >= GRID_SIZE) continue;

      let free = true;
      const coords = [];
      for (let i = 0; i < item.word.length; i++) {
        const r = r0 + dr * i;
        const c = c0 + dc * i;
        if (grid[r][c] !== "" && grid[r][c] !== item.word[i]) {
          free = false;
          break;
        }
        coords.push(`${r},${c}`);
      }
      if (free) {
        coords.forEach((coord, idx) => {
          const [rr, cc] = coord.split(",").map(Number);
          grid[rr][cc] = item.word[idx];
        });
        placements.push({ word: item.word, coords });
        ok = true;
      }
    }
  }

  const abc = "ABCDEFGHIJLMNOPQRSTUVXZ";
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!grid[r][c]) grid[r][c] = abc[Math.floor(rng() * abc.length)];
    }
  }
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
      key: pk,
      name: name || "Jogador",
      cls: cls || "Geral",
      stageScore: 0,
      score: 0,
      words: [],
      mathSolved: 0,
      eliminated: false,
      eliminatedPermanent: false,
      removedFromRoom: false,
      penaltyUntilMs: 0
    };
  }
  const p = activeRoomState.players[pk];
  if (!p.key) p.key = pk;
  if (p.stageScore === undefined) p.stageScore = Number(p.score || 0);
  if (p.penaltyUntilMs === undefined) p.penaltyUntilMs = 0;
  if (p.eliminatedPermanent === undefined) p.eliminatedPermanent = false;
  if (p.removedFromRoom === undefined) p.removedFromRoom = false;
  return p;
}

async function persistSharedMathCycleStartIfMissing() {
  if (isOfflineBotMode || !activeRoomPin || !activeRoomState || sharedClockPersistInFlight) return;
  if (typeof activeRoomState.mathCycleStartMs === "number" && activeRoomState.mathCycleStartMs > 0) return;

  sharedClockPersistInFlight = true;
  try {
    const latest = await fetchLatestRoomSnapshot(activeRoomPin).catch(() => null);
    if (latest?.state && typeof latest.state.mathCycleStartMs === "number" && latest.state.mathCycleStartMs > 0) {
      activeRoomState.mathCycleStartMs = latest.state.mathCycleStartMs;
      return;
    }
    const startTs = Date.now();
    activeRoomState.mathCycleStartMs = startTs;
    await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({
        pin: activeRoomPin,
        owner_id: activeRoomMeta?.owner_id || latest?.owner_id || null,
        state: { ...(latest?.state || {}), ...activeRoomState, mathCycleStartMs: startTs },
        updated_at: new Date().toISOString()
      })
    }).catch(() => {});
  } finally {
    sharedClockPersistInFlight = false;
  }
}

function ensureRoomSharedMathClock() {
  if (!activeRoomState) return Date.now();
  if (typeof activeRoomState.mathCycleStartMs !== "number" || activeRoomState.mathCycleStartMs <= 0) {
    activeRoomState.mathCycleStartMs = Date.now();
    persistSharedMathCycleStartIfMissing();
  }
  return activeRoomState.mathCycleStartMs;
}

function getSharedRoomMathCycleInfo(nowMs = Date.now()) {
  const startMs = ensureRoomSharedMathClock();
  const elapsed = Math.max(0, nowMs - startMs);
  const cycleIndex = Math.floor(elapsed / MATH_INTERVAL_MS);
  const cycleStartMs = startMs + cycleIndex * MATH_INTERVAL_MS;
  const nextAtMs = cycleStartMs + MATH_INTERVAL_MS;
  const leftMs = Math.max(0, nextAtMs - nowMs);
  return { startMs, cycleIndex, cycleStartMs, nextAtMs, leftMs };
}

async function callSupabaseRpc(fnName, argsObj) {
  if (isOfflineBotMode) return null;
  const t0 = performance.now();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${encodeURIComponent(fnName)}`, {
    method: "POST",
    cache: "no-store",
    headers: getHeaders(true),
    body: JSON.stringify(argsObj || {})
  });
  lastMeasuredLatencyMs = Math.round(performance.now() - t0);
  if (!res.ok) {
    const errTxt = await res.text().catch(() => "");
    recordSystemIssue("RPC Supabase", `Falha na função ${fnName} (HTTP ${res.status})`, errTxt || "RPC indisponível no banco.", "error");
    return null;
  }
  updateSystemHealthIndicator(lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? "slow" : "online");
  return await res.json().catch(() => null);
}

async function fetchLatestRoomSnapshot(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return null;
  const t0 = performance.now();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}&select=pin,owner_id,state,deleted_at,admin_locked,admin_deleted&limit=1`, {
    cache: "no-store",
    headers: { "apikey": SUPABASE_KEY }
  });
  lastMeasuredLatencyMs = Math.round(performance.now() - t0);
  if (!res.ok) {
    recordSystemIssue("Salas", `Erro ${res.status} ao buscar sala ${cleanPin}`, "Não foi possível ler o estado da sala no Supabase.", "error");
    return null;
  }
  updateSystemHealthIndicator(lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? "slow" : "online");
  const rows = await res.json().catch(() => []);
  return Array.isArray(rows) && rows[0] ? rows[0] : null;
}

function isRoomTimedOutByTeacherInactivity(roomRow) {
  const st = roomRow?.state || {};
  const isTeacherOwned = !!(roomRow?.owner_id || st.isTeacherRoom);
  if (!isTeacherOwned) return false;
  const lastActive = Number(st.teacherLastActiveMs || 0);
  if (!lastActive) return false;
  return (Date.now() - lastActive) >= TEACHER_IDLE_LOCK_MS;
}

function canPlayerEnterRoom(roomRow, pKey) {
  const st = roomRow?.state || {};
  if (roomRow?.admin_deleted || st.adminDeleted) {
    return { allowed: false, msg: `Sala ${roomRow.pin} removida pela administração.` };
  }
  if (roomRow?.deleted_at) {
    return { allowed: false, msg: `Sala ${roomRow.pin} está na lixeira no momento.` };
  }
  if (roomRow?.closed || st.closed || roomRow?.admin_locked || st.adminLocked) {
    return { allowed: false, msg: "A sala esta encerrada no momento." };
  }
  if (isRoomTimedOutByTeacherInactivity(roomRow)) {
    return { allowed: false, msg: "Sala bloqueada automaticamente: o professor não utilizou a sala por 5 minutos." };
  }

  const playersMap = st.players || {};
  const alreadyInside = !!(pKey && playersMap[pKey] && !playersMap[pKey].removedFromRoom);

  if (st.entriesLocked && !alreadyInside) {
    return { allowed: false, msg: "A sala esta encerrada no momento para novas entradas." };
  }

  const maxStudents = Number(st.maxStudents || 0);
  if (maxStudents > 0 && !alreadyInside) {
    const activeStudents = Object.values(playersMap).filter(p => !p.removedFromRoom).length;
    if (activeStudents >= maxStudents) {
      return { allowed: false, msg: `A sala atingiu o limite de ${maxStudents} aluno(s).` };
    }
  }

  return { allowed: true };
}

async function persistRoomPlayerJoined(pin, pKey, nick, cls) {
  if (isOfflineBotMode || !pin || !activeRoomState) return;
  const cleanPin = String(pin).trim().toUpperCase();
  ensurePlayerEntry(pKey, nick, cls);
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({
        pin: cleanPin,
        owner_id: activeRoomMeta?.owner_id || null,
        state: activeRoomState,
        updated_at: new Date().toISOString()
      })
    }).catch(() => {});
  } catch (e) {}
}

async function activatePlayerArena(pin, nick, cls, roomRow, skipJoinEvent = false, targetSlugPath = "") {
  const cleanPin = String(pin || "").trim().toUpperCase();
  const pKey = makePlayerKey(nick, cls);
  const entryCheck = canPlayerEnterRoom(roomRow, pKey);
  if (!entryCheck.allowed) {
    kickStudentToCodeLobby(entryCheck.msg);
    return;
  }

  const preset24h = DEFAULT_24H_ROOMS.find(r => r.pin === cleanPin);
  const roomLabel = roomRow.state?.roomLabel || preset24h?.label || `Sala ${cleanPin}`;
  const slugRoute = targetSlugPath || slugifyRoomPath(cleanPin, roomLabel);

  activeRoomPin = cleanPin;
  activeRoomState = roomRow.state;
  ensureRoomSharedMathClock();
  activeRoomMeta = roomRow;
  activePlayerNick = nick;
  activePlayerClass = cls;
  lastProcessedEventId = 0;
  seenEventIds.clear();
  autoStageAdvanceInFlight = false;
  lastTriggeredRoomMathCycle = getSharedRoomMathCycleInfo().cycleIndex;

  if (!authSession) {
    markGuestSessionActive(nick, cls, cleanPin);
  }

  mathSessionState = {
    active: false,
    mode: null,
    remainingCount: 0,
    totalCount: 0,
    attemptsLeft: MAX_MATH_ATTEMPTS_PER_QUESTION,
    task: null,
    subtitle: "",
    lastStageObserved: Number(activeRoomState?.stage || 1)
  };
  document.getElementById("twoMinMathModal")?.classList.add("hidden");

  saveActiveMatchContext({
    pin: cleanPin,
    nick,
    cls,
    label: roomLabel,
    slugRoute,
    storyIdx: roomRow.state?.storyIdx ?? preset24h?.storyIdx ?? 0
  });

  try { localStorage.setItem(LAST_ROUTE_KEY, slugRoute); } catch (e) {}

  if (window.location.pathname !== slugRoute) {
    try { window.history.pushState({ route: slugRoute, sentinel: true }, "", slugRoute); } catch (e) {}
  }
  showRouteSection(slugRoute);

  const me = ensurePlayerEntry(pKey, nick, cls);
  if (me.removedFromRoom) {
    me.removedFromRoom = false;
  }
  await persistRoomPlayerJoined(cleanPin, pKey, nick, cls);

  document.getElementById("activeArenaSection")?.classList.remove("hidden");
  document.getElementById("btnLeaveActiveRoom")?.classList.remove("hidden");
  document.getElementById("arenaPlayerTitle").textContent = nick;
  document.getElementById("arenaRoomSub").textContent = authSession
    ? `(${cls}) • ${roomLabel} (${cleanPin}) • Conta Salva`
    : `(${cls}) • ${roomLabel} (${cleanPin}) • Sem Conta (Nada Salvo)`;

  updateOnlineCounterUi();
  renderArenaBoard(true);
  startTwoMinMathLoop();
  await fetchRecentEventsAndSubscribe(cleanPin, skipJoinEvent ? null : pKey, skipJoinEvent ? null : nick, cls);

  if (!restorePendingMathSessionIfAny() && me && !me.eliminatedPermanent && !me.removedFromRoom && me.eliminated) {
    openRecompositionChoiceModal();
  }
}

async function openRoomBySlugRoute(pin, slugRoute) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(cleanPin)) {
    return navigateToRoute("/salas-online", true);
  }

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(ACTIVE_MATCH_STORAGE_KEY) || "{}"); } catch (e) {}

  const preset24h = DEFAULT_24H_ROOMS.find(r => r.pin === cleanPin);
  const nick = String(
    saved?.nick ||
    currentProfile?.full_name ||
    (currentProfile?.email || authSession?.user?.email || "").split("@")[0] ||
    "Aluno"
  ).trim();
  const cls = String(saved?.cls || "Geral").trim() || "Geral";
  const storyIdx = Number(saved?.storyIdx ?? preset24h?.storyIdx ?? 0);

  let roomRow = null;
  let roomState = null;
  try {
    roomRow = await fetchLatestRoomSnapshot(cleanPin);
    if (roomRow) {
      const pKey = makePlayerKey(nick, cls);
      const check = canPlayerEnterRoom(roomRow, pKey);
      if (!check.allowed) {
        kickStudentToCodeLobby(check.msg);
        return;
      }
      if (roomRow.state?.grid) roomState = roomRow.state;
    }
  } catch (e) {}

  if (!roomState) {
    const story = STORIES[storyIdx % STORIES.length];
    const built = buildWordSearchMatrix(`room_${cleanPin}`, story.words);
    roomState = {
      pin: cleanPin,
      roomLabel: saved?.label || preset24h?.label || `Sala ${cleanPin}`,
      is24h: !!preset24h,
      started: false,
      closed: false,
      entriesLocked: false,
      autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
      mathCycleStartMs: Date.now(),
      stage: 1,
      storyIdx: storyIdx % STORIES.length,
      grid: built.grid,
      wordPlacements: built.placements,
      claimedWords: {},
      players: {}
    };
    roomRow = { pin: cleanPin, state: roomState };
  } else {
    roomRow.state = roomState;
  }

  await activatePlayerArena(cleanPin, nick, cls, roomRow, true, slugRoute);
}

async function enterRoomByQuickCode(overrideParams = null) {
  if (authSession) {
    return toast("Você está logado em conta cadastrada: desconecte-se primeiro para entrar como aluno sem conta.");
  }
  const nick = String(overrideParams?.nick ?? document.getElementById("quickCodeName")?.value ?? "").trim();
  const cls = String(overrideParams?.cls ?? document.getElementById("quickCodeClass")?.value ?? "Geral").trim() || "Geral";
  const pin = String(overrideParams?.pin ?? document.getElementById("quickCodePin")?.value ?? "").trim().toUpperCase();

  if (!nick) return toast("Digite seu nome para entrar na sala.");
  if (!/^[A-Z0-9]{4,8}$/.test(pin)) return toast("Digite o código PIN válido da sala.");

  let roomRow = null;
  try {
    roomRow = await fetchLatestRoomSnapshot(pin);
  } catch (e) {}

  if (!roomRow || !roomRow.state?.grid) {
    return toast(`Sala ${pin} não encontrada. Verifique o PIN com o professor.`);
  }

  const pKey = makePlayerKey(nick, cls);
  const check = canPlayerEnterRoom(roomRow, pKey);
  if (!check.allowed) {
    return toast(check.msg);
  }

  const targetSlug = slugifyRoomPath(pin, roomRow.state.roomLabel || `Sala ${pin}`);
  await activatePlayerArena(pin, nick, cls, roomRow, false, targetSlug);
  toast(`Entrou na sala ${pin}!`);
}

function syncSalas24hView() {
  const gate = document.getElementById("salas24hAuthGate");
  const lobby = document.getElementById("salas24hLobbyBox");
  gate?.classList.add("hidden");
  lobby?.classList.remove("hidden");
  const label = currentProfile?.full_name || currentProfile?.email || authSession?.user?.email || "Geral / Sem Conta";
  document.getElementById("salas24hLoggedUser").textContent = label;
  const nickInput = document.getElementById("playerNick24h");
  if (nickInput && !nickInput.value) {
    nickInput.value = (currentProfile?.full_name || (currentProfile?.email || "").split("@")[0] || "Jogador").slice(0, 22);
  }
  render24hRoomCards();
}

async function loginFromSalas24h(isSignup) {
  const email = String(document.getElementById("salas24hEmail")?.value || "").trim().toLowerCase();
  const password = String(document.getElementById("salas24hPassword")?.value || "");
  if (!email || password.length < 6) return toast("Informe e-mail e senha (mínimo 6 caracteres).");
  if (isSignup && isStudentEmail(email)) {
    return toast("E-mails de estudante/institucionais não são permitidos em contas de usuário comum.");
  }
  const endpoint = isSignup ? "/auth/v1/signup" : "/auth/v1/token?grant_type=password";
  const res = await fetch(`${SUPABASE_URL}${endpoint}`, {
    method: "POST",
    headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) return toast(data.msg || data.error_description || "Falha na autenticação.");
  authSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token || authSession?.refresh_token || "",
    user: data.user
  };
  localStorage.setItem("csi_teacher_auth", JSON.stringify(authSession));
  await loadSessionAndProfile();
  await loadPlatformState();
  checkPendingOperatorInviteForCurrentUser();
  toast("Conta conectada!");
  syncSalas24hView();
}

function render24hRoomCards() {
  const grid = document.getElementById("rooms24hCardsGrid");
  if (!grid) return;
  grid.innerHTML = DEFAULT_24H_ROOMS.map(rm => `
    <div class="room-24h-card">
      <div>
        <div style="font-size:0.76rem; color:var(--success); font-weight:800;">● ONLINE 24H • SALA PÚBLICA</div>
        <div style="font-size:1.15rem; font-weight:900; color:var(--gold); margin-top:4px;">${rm.pin} — ${rm.label}</div>
        <div style="font-size:0.84rem; color:#cbd5e1; margin-top:4px;">Conto: ${STORIES[rm.storyIdx].title}</div>
      </div>
      <button type="button" class="btn-primary btn-sm" onclick="enterRoom24h('${rm.pin}', '${rm.label.replace(/'/g, "\\'")}', ${rm.storyIdx})">Entrar na Sala</button>
    </div>
  `).join("");
}

function joinRoom24hByCustomPin() {
  const pin = String(document.getElementById("customPinJoin24h")?.value || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(pin)) return toast("Digite um PIN válido.");
  enterRoom24h(pin, `Sala ${pin}`, 0);
}

async function enterRoom24h(pin, label, storyIdx = 0) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  const nick = String(document.getElementById("playerNick24h")?.value || currentProfile?.full_name || "Aluno").trim();
  const cls = String(document.getElementById("playerClass24h")?.value || "Geral").trim() || "Geral";
  if (!nick) return toast("Digite seu nome para jogar.");

  let roomRow = null;
  let roomState = null;
  try {
    roomRow = await fetchLatestRoomSnapshot(cleanPin);
    if (roomRow) {
      if (roomRow.state?.isTeacherRoom || roomRow.owner_id) {
        return toast("Salas criadas por professores não aparecem nem entram como Sala 24h.");
      }
      const pKey = makePlayerKey(nick, cls);
      const check = canPlayerEnterRoom(roomRow, pKey);
      if (!check.allowed) {
        return toast(check.msg);
      }
      if (roomRow.state?.grid) roomState = roomRow.state;
    }
  } catch (e) {}

  if (!roomState || roomState.closed) {
    const story = STORIES[storyIdx % STORIES.length];
    const built = buildWordSearchMatrix(`24h_${cleanPin}`, story.words);
    roomState = {
      pin: cleanPin,
      roomLabel: label,
      is24h: true,
      isTeacherRoom: false,
      started: true,
      closed: false,
      entriesLocked: false,
      autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
      mathCycleStartMs: Date.now(),
      stage: 1,
      storyIdx: storyIdx % STORIES.length,
      grid: built.grid,
      wordPlacements: built.placements,
      claimedWords: {},
      players: {}
    };
    roomRow = { pin: cleanPin, state: roomState };
    if (authSession) {
      await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
        method: "POST",
        headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
        body: JSON.stringify({ pin: cleanPin, state: roomState, updated_at: new Date().toISOString() })
      }).catch(() => {});
    }
  } else {
    roomRow.state = roomState;
  }

  const targetSlug = slugifyRoomPath(cleanPin, label);
  await activatePlayerArena(cleanPin, nick, cls, roomRow, false, targetSlug);
}

async function restoreMatchIfSavedAfterReload() {
  if (!authSession) return;
  if (extractRoomSlugInfo(window.location.pathname) || parseAdminSubRoute(window.location.pathname)) return;
  try {
    const raw = localStorage.getItem(ACTIVE_MATCH_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved?.pin || !saved?.nick) return;

    const row = await fetchLatestRoomSnapshot(saved.pin);
    if (!row || !row.state?.grid || row.deleted_at || row.admin_deleted || row.state?.adminDeleted || row.state?.closed) {
      clearSavedMatchContext();
      return;
    }

    const slugRoute = saved.slugRoute || slugifyRoomPath(saved.pin, row.state.roomLabel || saved.label || "");
    await activatePlayerArena(saved.pin, saved.nick, saved.cls || "Geral", row, true, slugRoute);
    toast(`Partida restaurada na sala ${saved.pin}!`);
  } catch (e) {}
}

function isStudentInActiveArena() {
  if (!activeRoomState || !activePlayerNick) return false;
  if (canAccessControlPanel() && document.getElementById("activeArenaSection")?.classList.contains("hidden")) {
    return false;
  }
  return !document.getElementById("activeArenaSection")?.classList.contains("hidden");
}

function resolveWordInitialCoord(wordUpper) {
  const cleanWord = String(wordUpper || "").trim().toUpperCase();
  if (!cleanWord) return null;

  const placements = activeRoomState?.wordPlacements || [];
  const matchedPlacement = placements.find(p => String(p.word || "").toUpperCase() === cleanWord);
  if (matchedPlacement && Array.isArray(matchedPlacement.coords) && matchedPlacement.coords[0]) {
    const [r, c] = String(matchedPlacement.coords[0]).split(",").map(Number);
    if (!Number.isNaN(r) && !Number.isNaN(c)) {
      return `${r},${c}`;
    }
  }

  if (Array.isArray(activeRoomState?.grid)) {
    for (let r = 0; r < activeRoomState.grid.length; r++) {
      for (let c = 0; c < (activeRoomState.grid[r]?.length || 0); c++) {
        if (String(activeRoomState.grid[r][c] || "").toUpperCase() === cleanWord[0]) {
          return `${r},${c}`;
        }
      }
    }
  }
  return null;
}

function blinkWordInitialOnBoard(wordUpper, displayLabel = "") {
  const coordKey = resolveWordInitialCoord(wordUpper);
  if (!coordKey) return;

  const [r, c] = coordKey.split(",").map(Number);
  const gridEl = document.getElementById("arenaWsGrid");
  const focusGridEl = document.getElementById("focusWsGrid");
  const targetCell = gridEl?.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
  const focusTargetCell = focusGridEl?.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);

  document.querySelectorAll(".cell.word-hint-blink").forEach(el => {
    el.classList.remove("word-hint-blink");
  });
  if (wordHintClearTimeout) {
    clearTimeout(wordHintClearTimeout);
    wordHintClearTimeout = null;
  }

  if (targetCell) targetCell.classList.add("word-hint-blink");
  if (focusTargetCell) focusTargetCell.classList.add("word-hint-blink");

  if (targetCell || focusTargetCell) {
    wordHintClearTimeout = setTimeout(() => {
      document.querySelectorAll(".cell.word-hint-blink").forEach(el => {
        el.classList.remove("word-hint-blink");
      });
      wordHintClearTimeout = null;
    }, 6000);
  }

  const shownWord = displayLabel || wordUpper;
  const firstLetter = String(wordUpper || "")[0] || "";
  showStudentHintBanner(`Dica de palavra (${shownWord}): a letra inicial "${firstLetter}" está piscando no tabuleiro.`);
}

function applyEventToLocalRoom(ev) {
  if (!activeRoomState || !ev) return;

  const dedupKey = ev.id
    ? `id_${ev.id}`
    : `fallback_${String(ev.room_pin || "").toUpperCase()}_${ev.stage}_${ev.event_type}_${ev.player_key || ""}_${ev.word || ""}_${ev.target_player_key || ""}_${ev.bonus_points || ""}`;

  if (seenEventIds.has(dedupKey)) return;
  seenEventIds.add(dedupKey);

  if (ev.id && ev.id > lastProcessedEventId) {
    lastProcessedEventId = ev.id;
  }

  if (!activeRoomState.players) activeRoomState.players = {};
  if (!activeRoomState.claimedWords) activeRoomState.claimedWords = {};

  const pk = ev.player_key || makePlayerKey(ev.player_name, ev.player_class);
  const myKey = activePlayerNick ? makePlayerKey(activePlayerNick, activePlayerClass) : null;

  if (pk && !String(pk).startsWith("admin_")) {
    const pl = ensurePlayerEntry(pk, ev.player_name, ev.player_class);

    if (ev.event_type === "CLAIM_WORD" && ev.word) {
      const cleanWord = String(ev.word).trim().toUpperCase();
      if (!pl.eliminated && !pl.eliminatedPermanent && !pl.removedFromRoom && !activeRoomState.claimedWords[cleanWord]) {
        const pts = Number(ev.points || 100);
        activeRoomState.claimedWords[cleanWord] = { by: pl.name, points: pts };
        pl.score = Number(pl.score || 0) + pts;
        pl.stageScore = Number(pl.stageScore || 0) + pts;
        if (!Array.isArray(pl.words)) pl.words = [];
        if (!pl.words.includes(cleanWord)) pl.words.push(cleanWord);
      }
    } else if (ev.event_type === "MATH_SOLVED") {
      if (!pl.eliminated && !pl.eliminatedPermanent && !pl.removedFromRoom) {
        const pts = Number(ev.points || 60);
        pl.score = Number(pl.score || 0) + pts;
        pl.stageScore = Number(pl.stageScore || 0) + pts;
        pl.mathSolved = Number(pl.mathSolved || 0) + 1;
      }
    } else if (ev.event_type === "RECOMP_COMPLETED") {
      pl.eliminated = false;
      pl.eliminatedPermanent = false;
      pl.removedFromRoom = false;
      pl.penaltyUntilMs = 0;
      const pts = Number(ev.points || 50);
      pl.score = Number(pl.score || 0) + pts;
      pl.stageScore = Number(pl.stageScore || 0) + pts;
      pl.mathSolved = Number(pl.mathSolved || 0) + Number(ev.bonus_points || RECOMP_MATH_COUNT);
      if (myKey && pk === myKey) {
        closeRecompositionChoiceModal();
      }
    } else if (ev.event_type === "RECOMP_FAILED_ELIMINATED") {
      pl.eliminated = true;
      pl.eliminatedPermanent = true;
      pl.penaltyUntilMs = 0;
      if (myKey && pk === myKey && isStudentInActiveArena()) {
        openEliminatedPlayerModal("Você errou 3 vezes nas contas da recomposição e foi eliminado da partida.");
      }
    }
  }

  if (ev.event_type === "ADMIN_BONUS_POINTS") {
    const targetKey = ev.target_player_key || pk;
    const targetPlayer = activeRoomState.players[targetKey];
    if (targetPlayer) {
      const addPts = Number(ev.bonus_points ?? ev.points ?? 50);
      targetPlayer.score = Number(targetPlayer.score || 0) + addPts;
      targetPlayer.stageScore = Number(targetPlayer.stageScore || 0) + addPts;
    }
  } else if (ev.event_type === "ADMIN_REVIVE_PLAYER") {
    const targetKey = ev.target_player_key || pk;
    if (activeRoomState.players[targetKey]) {
      activeRoomState.players[targetKey].eliminated = false;
      activeRoomState.players[targetKey].eliminatedPermanent = false;
      activeRoomState.players[targetKey].removedFromRoom = false;
      activeRoomState.players[targetKey].penaltyUntilMs = 0;
      if (myKey && targetKey === myKey) {
        mathSessionState.active = false;
        mathSessionState.task = null;
        clearPendingMathSession();
        document.getElementById("twoMinMathModal")?.classList.add("hidden");
        closeRecompositionChoiceModal();
        closeEliminatedPlayerModal();
        toast("🎉 Você foi recolocado na partida pelo professor!");
      }
    }
  } else if (ev.event_type === "ADMIN_ELIMINATE_PLAYER") {
    const targetKey = ev.target_player_key || pk;
    if (activeRoomState.players[targetKey]) {
      const penaltyMs = Number(ev.bonus_points || PENALTY_DEFAULT_MS);
      activeRoomState.players[targetKey].eliminated = true;
      activeRoomState.players[targetKey].eliminatedPermanent = false;
      activeRoomState.players[targetKey].penaltyUntilMs = Date.now() + penaltyMs;
      if (myKey && targetKey === myKey && isStudentInActiveArena()) {
        openRecompositionChoiceModal();
      }
    }
  } else if (ev.event_type === "ADMIN_REMOVE_PLAYER") {
    const targetKey = ev.target_player_key || pk;
    if (targetKey && activeRoomState.players[targetKey]) {
      activeRoomState.players[targetKey].removedFromRoom = true;
      delete activeRoomState.players[targetKey];
    }
    if (myKey && targetKey === myKey && isStudentInActiveArena()) {
      kickStudentToCodeLobby("Você foi removido da sala pelo professor.");
      return;
    }
  } else if (ev.event_type === "ADMIN_SEND_HINT_WORD") {
    const hintedWord = String(ev.word || "").trim().toUpperCase();
    const displayLabel = String(ev.player_name && ev.player_name !== "Sistema/Admin" ? "" : (ev.target_player_key || "")).trim();
    if (hintedWord && isStudentInActiveArena()) {
      blinkWordInitialOnBoard(hintedWord, displayLabel);
    }
  } else if (ev.event_type === "ADMIN_SEND_HINT") {
    const targetKey = ev.target_player_key || pk;
    const hintText = String(ev.hint_text || ev.word || "Atenção aos sinais e à função da palavra na frase.").trim();
    if ((!targetKey || (myKey && targetKey === myKey)) && isStudentInActiveArena()) {
      showStudentHintBanner(hintText);
    }
  } else if (ev.event_type === "ADMIN_STAGE_ADVANCE") {
    const nextStage = Number(ev.stage || ((activeRoomState.stage || 1) + 1));
    const nextStoryIdx = Number(ev.story_idx ?? (((activeRoomState.storyIdx || 0) + 1) % STORIES.length));
    const recompKeys = Array.isArray(ev.recomp_player_keys) ? ev.recomp_player_keys : [];
    const story = STORIES[nextStoryIdx % STORIES.length];
    const built = buildWordSearchMatrix(`${activeRoomPin}_s${nextStage}_${nextStoryIdx}`, story.words);

    Object.values(activeRoomState.players || {}).forEach(p => {
      p.stageScore = 0;
    });

    recompKeys.forEach(rk => {
      if (activeRoomState.players[rk] && !activeRoomState.players[rk].eliminatedPermanent) {
        activeRoomState.players[rk].eliminated = true;
        activeRoomState.players[rk].penaltyUntilMs = Date.now() + PENALTY_DEFAULT_MS;
      }
    });

    activeRoomState.started = true;
    activeRoomState.ended = false;
    activeRoomState.stage = nextStage;
    activeRoomState.storyIdx = nextStoryIdx;
    activeRoomState.claimedWords = {};
    activeRoomState.grid = built.grid;
    activeRoomState.wordPlacements = built.placements;

    const activePlayersList = Object.values(activeRoomState.players || {}).filter(p => !p.removedFromRoom && !p.eliminatedPermanent);
    if (activePlayersList.length <= 4 && nextStage > 1) {
      const podium = [...activePlayersList].sort((a, b) => (b.score || 0) - (a.score || 0)).slice(-3);
      activeRoomState.ended = true;
      activeRoomState.started = false;
      toast(`🏁 Fase final encerrada! Últimos 3 classificados: ${podium.map(p => p.name).join(", ") || "sem jogadores"}.`);
    }

    if (myKey && recompKeys.includes(myKey) && isStudentInActiveArena()) {
      openRecompositionChoiceModal();
    }
  } else if (ev.event_type === "ADMIN_END_MATCH") {
    activeRoomState.started = false;
    activeRoomState.ended = true;
    activeRoomState.closed = true;
    activeRoomState.players = {};
    activeRoomState.claimedWords = {};
    if (isStudentInActiveArena()) {
      kickStudentToCodeLobby("A partida acabou e a sala foi encerrada pelo professor.");
      return;
    }
  } else if (ev.event_type === "ADMIN_NEW_MATCH") {
    activeRoomState.started = true;
    activeRoomState.ended = false;
    activeRoomState.closed = false;
    activeRoomState.stage = 1;
    activeRoomState.claimedWords = {};
    closeRecompositionChoiceModal();
    closeEliminatedPlayerModal();
    if (typeof activeRoomState.mathCycleStartMs !== "number" || activeRoomState.mathCycleStartMs <= 0) {
      activeRoomState.mathCycleStartMs = Date.now();
    }
    lastTriggeredRoomMathCycle = getSharedRoomMathCycleInfo().cycleIndex;
    mathSessionState.lastStageObserved = 1;
    clearPendingMathSession();
    Object.values(activeRoomState.players).forEach(p => {
      p.score = 0;
      p.stageScore = 0;
      p.words = [];
      p.mathSolved = 0;
      p.eliminated = false;
      p.eliminatedPermanent = false;
      p.removedFromRoom = false;
      p.penaltyUntilMs = 0;
    });
  } else if (ev.event_type === "ADMIN_TOGGLE_ROOM") {
    const nextClosed = !activeRoomState.closed;
    activeRoomState.closed = nextClosed;
    if (nextClosed) {
      activeRoomState.players = {};
      activeRoomState.claimedWords = {};
      if (isStudentInActiveArena()) {
        kickStudentToCodeLobby("A sala foi encerrada e fechada pelo professor.");
        return;
      }
    }
  }
}

function showStudentHintBanner(hintText) {
  const banner = document.getElementById("arenaTeacherHintBanner");
  const txtEl = document.getElementById("arenaTeacherHintText");
  if (!banner || !txtEl) return;
  txtEl.textContent = hintText;
  banner.classList.remove("hidden");
  toast(`💡 ${hintText}`);
}

function hideStudentHintBanner() {
  document.getElementById("arenaTeacherHintBanner")?.classList.add("hidden");
}

function getRankSortedPlayersForStage() {
  const list = Object.entries(activeRoomState?.players || {})
    .map(([k, v]) => ({ key: k, ...v }))
    .filter(p => !p.removedFromRoom);

  return list.sort((a, b) => {
    const diffStage = Number(b.stageScore ?? b.score ?? 0) - Number(a.stageScore ?? a.score ?? 0);
    if (diffStage !== 0) return diffStage;
    return Number(b.score || 0) - Number(a.score || 0);
  });
}

async function advanceStageWithRecomposition(reasonLabel = "16 palavras concluídas", isAutomatic = false) {
  if (!activeRoomPin || !activeRoomState) return;
  if (autoStageAdvanceInFlight) return;
  autoStageAdvanceInFlight = true;

  try {
    const currentStage = Number(activeRoomState.stage || 1);
    const nextStage = currentStage + 1;
    const nextStoryIdx = ((activeRoomState.storyIdx || 0) + 1) % STORIES.length;
    const story = STORIES[nextStoryIdx];
    const built = buildWordSearchMatrix(`${activeRoomPin}_s${nextStage}_${Date.now()}`, story.words);
    const recompCount = Math.max(1, Number(activeRoomState.autoRecompCount ?? AUTO_RECOMP_DEFAULT_COUNT));
    const freshCycleStart = Date.now();

    const rankedAll = getRankSortedPlayersForStage().filter(p => !p.eliminatedPermanent);
    const currentActiveCount = rankedAll.filter(p => !p.eliminated).length;

    if (currentActiveCount <= 4 && currentActiveCount > 0) {
      const topThree = rankedAll.slice(-3);
      Object.assign(activeRoomState, {
        started: false,
        ended: true,
        closed: true,
        players: {},
        claimedWords: {}
      });
      if (!isOfflineBotMode && authSession) {
        await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
          method: "POST",
          headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
          body: JSON.stringify({
            pin: activeRoomPin,
            owner_id: activeRoomMeta?.owner_id || authSession?.user?.id || null,
            state: activeRoomState,
            updated_at: new Date().toISOString()
          })
        }).catch(() => {});
        await publishRoomEvent({
          room_pin: activeRoomPin,
          stage: currentStage,
          event_type: "ADMIN_END_MATCH"
        });
      }
      renderArenaBoard(false);
      renderTeacherConsole();
      renderAdminRoomInspector();
      toast(`🏁 Partida encerrada! Últimos 3 classificados: ${topThree.map(p => p.name).join(", ")}.`);
      return;
    }

    const targetActiveAfterElim = Math.max(4, currentActiveCount - recompCount);
    const toRemoveFromElim = Math.max(0, currentActiveCount - targetActiveAfterElim);
    const orderedAsc = [...rankedAll.filter(p => !p.eliminated)].reverse();
    const eliminatedKeys = orderedAsc.slice(0, toRemoveFromElim).map(p => p.key);
    const recompKeys = orderedAsc.slice(toRemoveFromElim, toRemoveFromElim + recompCount).map(p => p.key);

    eliminatedKeys.forEach(ek => {
      if (activeRoomState.players[ek]) {
        activeRoomState.players[ek].eliminated = true;
        activeRoomState.players[ek].eliminatedPermanent = true;
        activeRoomState.players[ek].penaltyUntilMs = 0;
      }
    });

    recompKeys.forEach(rk => {
      if (activeRoomState.players[rk] && !activeRoomState.players[rk].eliminatedPermanent) {
        activeRoomState.players[rk].eliminated = true;
        activeRoomState.players[rk].penaltyUntilMs = Date.now() + PENALTY_DEFAULT_MS;
      }
    });

    Object.values(activeRoomState.players || {}).forEach(p => {
      p.stageScore = 0;
    });

    Object.assign(activeRoomState, {
      started: true,
      ended: false,
      stage: nextStage,
      storyIdx: nextStoryIdx,
      claimedWords: {},
      grid: built.grid,
      wordPlacements: built.placements,
      mathCycleStartMs: freshCycleStart
    });
    lastTriggeredRoomMathCycle = 0;

    if (!isOfflineBotMode && authSession) {
      await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
        method: "POST",
        headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
        body: JSON.stringify({
          pin: activeRoomPin,
          owner_id: activeRoomMeta?.owner_id || authSession?.user?.id || null,
          admin_locked: !!activeRoomState.adminLocked,
          admin_deleted: !!activeRoomState.adminDeleted,
          state: activeRoomState,
          updated_at: new Date().toISOString()
        })
      }).catch(() => {});

      await publishRoomEvent({
        room_pin: activeRoomPin,
        stage: nextStage,
        event_type: "ADMIN_STAGE_ADVANCE",
        story_idx: nextStoryIdx,
        recomp_player_keys: recompKeys,
        bonus_points: recompKeys.length
      });
    }

    const myKey = activePlayerNick ? makePlayerKey(activePlayerNick, activePlayerClass) : null;
    if (myKey && eliminatedKeys.includes(myKey) && isStudentInActiveArena()) {
      const me = getCurrentPlayerRecord();
      if (me) {
        me.eliminated = true;
        me.eliminatedPermanent = true;
      }
      syncEliminationPenaltyUi();
      openEliminatedPlayerModal("Você foi eliminado na troca de fase.");
    } else if (myKey && recompKeys.includes(myKey) && isStudentInActiveArena()) {
      openRecompositionChoiceModal();
    }

    renderArenaBoard(true);
    renderTeacherConsole();
    renderAdminRoomInspector();
    if (authSession?.user?.id && !isOfflineBotMode) {
      await loadTeacherOwnRooms().catch(() => {});
    }

    toast(isAutomatic
      ? `🏁 ${reasonLabel}! Fase ${nextStage} iniciada (${eliminatedKeys.length} eliminado(s), ${recompKeys.length} em repescagem).`
      : `⏭️ Fase ${nextStage} iniciada (${eliminatedKeys.length} eliminado(s), ${recompKeys.length} em repescagem).`);
  } finally {
    autoStageAdvanceInFlight = false;
  }
}

function checkAll16WordsCompletedAutoAdvance() {
  if (!activeRoomState || !activeRoomPin || autoStageAdvanceInFlight) return;
  if (activeRoomState.closed || activeRoomState.ended) return;

  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
  const totalWords = story?.words?.length || 16;
  const claimedCount = Object.keys(activeRoomState.claimedWords || {}).length;

  if (claimedCount >= totalWords) {
    const me = getCurrentPlayerRecord();
    if (me && !me.eliminatedPermanent && !me.removedFromRoom && !mathSessionState.active && isStudentInActiveArena()) {
      startMathQueue("all_words_16", STAGE_MATH_COUNT, "16 palavras encontradas! Resolva 3 questões de matemática (3 tentativas cada; errar 3 abre repescagem).");
    }
  }
}

function scheduleArenaUiUpdate() {
  if (uiRenderDebounce) clearTimeout(uiRenderDebounce);
  uiRenderDebounce = setTimeout(() => {
    uiRenderDebounce = null;
    updateOnlineCounterUi();
    if (activeRoomState && (activeRoomState.closed || activeRoomState.ended) && isStudentInActiveArena()) {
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

async function pollRoomEventsIncremental(cleanPin) {
  if (isOfflineBotMode || !cleanPin || !activeRoomState) return;
  try {
    const filterUrl = lastProcessedEventId > 0
      ? `${SUPABASE_URL}/rest/v1/sala_eventos?room_pin=ilike.${encodeURIComponent(cleanPin)}&id=gt.${lastProcessedEventId}&order=id.asc&limit=200`
      : `${SUPABASE_URL}/rest/v1/sala_eventos?room_pin=ilike.${encodeURIComponent(cleanPin)}&order=id.asc&limit=1000`;

    const res = await fetch(filterUrl, {
      cache: "no-store",
      headers: { "apikey": SUPABASE_KEY }
    });
    if (!res.ok) return;
    const rows = await res.json().catch(() => []);
    if (!Array.isArray(rows) || !rows.length) return;

    let appliedAny = false;
    rows.forEach(ev => {
      const prevMax = lastProcessedEventId;
      applyEventToLocalRoom(ev);
      if (lastProcessedEventId > prevMax || ev.event_type === "CLAIM_WORD") {
        appliedAny = true;
      }
    });

    if (appliedAny) {
      scheduleArenaUiUpdate();
    }
  } catch (e) {}
}

async function fetchRecentEventsAndSubscribe(pin, pKey, nick, cls) {
  if (isOfflineBotMode) return;
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return;

  try {
    const t0 = performance.now();
    const res = await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos?room_pin=ilike.${encodeURIComponent(cleanPin)}&order=id.asc&limit=1000`, {
      cache: "no-store",
      headers: { "apikey": SUPABASE_KEY }
    });
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    if (res.ok) {
      const rows = await res.json().catch(() => []);
      if (Array.isArray(rows)) rows.forEach(applyEventToLocalRoom);
      updateSystemHealthIndicator(lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? "slow" : "online");
    } else {
      recordSystemIssue("Eventos", `Erro ${res.status} ao carregar eventos da sala ${cleanPin}`, "Não foi possível buscar o histórico de eventos da sala.", "error");
    }
  } catch (e) {
    recordSystemIssue("Rede", `Falha ao buscar eventos da sala ${cleanPin}`, e?.message || "Erro de rede", "error");
  }

  if (pKey && nick) {
    await publishRoomEvent({
      room_pin: cleanPin,
      stage: activeRoomState?.stage || 1,
      event_type: "JOIN",
      player_key: pKey,
      player_name: nick,
      player_class: cls,
      word: null,
      target_player_key: null,
      bonus_points: 0,
      points: 0
    });
  }

  scheduleArenaUiUpdate();

  if (eventStreamChannel && sbClient) {
    try { sbClient.removeChannel(eventStreamChannel); } catch (e) {}
  }
  if (roomStateChannel && sbClient) {
    try { sbClient.removeChannel(roomStateChannel); } catch (e) {}
  }

  if (window.supabase?.createClient) {
    sbClient = sbClient || window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    eventStreamChannel = sbClient
      .channel(`events-${cleanPin}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "sala_eventos" }, (payload) => {
        const ev = payload?.new;
        if (!ev) return;
        if (String(ev.room_pin || "").trim().toUpperCase() !== cleanPin) return;
        applyEventToLocalRoom(ev);
        scheduleArenaUiUpdate();
      })
      .subscribe();

    roomStateChannel = sbClient
      .channel(`room-state-${cleanPin}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "salas", filter: `pin=eq.${cleanPin}` }, (payload) => {
        const nextRow = payload?.new;
        if (!nextRow) return;
        activeRoomMeta = nextRow;
        if (nextRow.closed || nextRow.state?.closed || nextRow.admin_locked || nextRow.state?.adminLocked || nextRow.admin_deleted || nextRow.state?.adminDeleted) {
          if (isStudentInActiveArena()) {
            kickStudentToCodeLobby("A sala está encerrada no momento.");
            return;
          }
        }
        if (nextRow.state && activeRoomState) {
          const prevPlayers = activeRoomState.players || {};
          const incomingClock = typeof nextRow.state.mathCycleStartMs === "number" && nextRow.state.mathCycleStartMs > 0
            ? nextRow.state.mathCycleStartMs
            : (activeRoomState.mathCycleStartMs || Date.now());
          activeRoomState = {
            ...nextRow.state,
            mathCycleStartMs: incomingClock,
            players: { ...prevPlayers, ...(nextRow.state.players || {}) }
          };
          scheduleArenaUiUpdate();
        }
      })
      .subscribe();
  }

  if (liveSyncFallbackInterval) clearInterval(liveSyncFallbackInterval);
  liveSyncFallbackInterval = setInterval(() => {
    if (!activeRoomPin || activeRoomPin !== cleanPin || isOfflineBotMode) return;
    pollRoomEventsIncremental(cleanPin);
  }, 3000);
}

async function publishRoomEvent(payload) {
  const cleanPin = String(payload.room_pin || activeRoomPin || "").trim().toUpperCase();
  const fullPayload = {
    room_pin: cleanPin,
    stage: payload.stage ?? (activeRoomState?.stage || 1),
    event_type: payload.event_type,
    player_key: payload.player_key || "admin_system",
    player_name: payload.player_name || getActionActorLabel(),
    player_class: payload.player_class || "Geral",
    word: payload.word ? String(payload.word).trim().toUpperCase() : null,
    target_player_key: payload.target_player_key ?? null,
    bonus_points: payload.bonus_points ?? 0,
    points: payload.points ?? 0
  };

  if (isOfflineBotMode || !authSession) {
    applyEventToLocalRoom(fullPayload);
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
    }).catch(() => null);

    if (rpcClaim && rpcClaim.ok === false) {
      if (rpcClaim.reason === "already_claimed") {
        toast(`Palavra já reivindicada por ${rpcClaim.claimed_by || "outro jogador"}.`);
      }
      const snap = await fetchLatestRoomSnapshot(fullPayload.room_pin).catch(() => null);
      if (snap?.state && activeRoomState) {
        activeRoomState = {
          ...activeRoomState,
          ...snap.state,
          mathCycleStartMs: snap.state.mathCycleStartMs || activeRoomState.mathCycleStartMs
        };
        scheduleArenaUiUpdate();
      }
      return;
    }

    if (rpcClaim && rpcClaim.ok === true) {
      applyEventToLocalRoom(fullPayload);
      const snap = await fetchLatestRoomSnapshot(fullPayload.room_pin).catch(() => null);
      if (snap?.state && activeRoomState) {
        activeRoomState = {
          ...snap.state,
          mathCycleStartMs: snap.state.mathCycleStartMs || activeRoomState.mathCycleStartMs,
          players: { ...(activeRoomState.players || {}), ...(snap.state.players || {}) }
        };
      }
      scheduleArenaUiUpdate();
      return;
    }
  }

  applyEventToLocalRoom(fullPayload);
  scheduleArenaUiUpdate();

  eventWriteChain = eventWriteChain.then(async () => {
    try {
      const t0 = performance.now();
      const res = await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos`, {
        method: "POST",
        headers: { ...getHeaders(true), "Prefer": "return=minimal" },
        body: JSON.stringify(fullPayload)
      });
      lastMeasuredLatencyMs = Math.round(performance.now() - t0);
      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        recordSystemIssue("Gravação de Evento", `Falha HTTP ${res.status} ao enviar evento ${fullPayload.event_type}`, errTxt || "Não foi possível gravar na tabela sala_eventos.", "error");
      } else {
        updateSystemHealthIndicator(lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? "slow" : "online");
      }
    } catch (e) {
      recordSystemIssue("Rede", `Falha ao publicar evento ${fullPayload.event_type}`, e?.message || "Erro de conexão", "error");
    }
  });

  await eventWriteChain;
}

function renderArenaBoard(rebuildGrid = false) {
  if (!activeRoomState) return;
  syncEliminationPenaltyUi();
  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
  document.getElementById("arenaStoryTitle").textContent = `📜 ${story.title}`;
  document.getElementById("arenaStoryBox").innerHTML = story.html;

  const me = activeRoomState.players?.[makePlayerKey(activePlayerNick, activePlayerClass)];
  document.getElementById("arenaScore").textContent = String(me?.score || 0);

  const claimed = activeRoomState.claimedWords || {};
  document.getElementById("arenaRemaining").textContent = String(Math.max(0, story.words.length - Object.keys(claimed).length));

  const wordClsMap = {};
  story.words.forEach(w => { wordClsMap[w.word] = w.cls; });

  document.querySelectorAll("#arenaStoryBox .word-tag").forEach(tag => {
    const w = tag.getAttribute("data-w");
    if (claimed[w]) {
      tag.classList.add("solved");
      tag.style.backgroundColor = CLASS_COLORS[wordClsMap[w]] || "#10b981";
    } else {
      tag.classList.remove("solved");
      tag.style.backgroundColor = "";
    }
  });

  document.getElementById("arenaWordChips").innerHTML = story.words.map(item => {
    const info = claimed[item.word];
    if (info) {
      return `<div class="chip claimed" style="background:${CLASS_COLORS[item.cls] || "#10b981"};">✅ ${item.display} (${info.by})</div>`;
    }
    return `<div class="chip">🔍 ${item.display}</div>`;
  }).join("");

  const gridEl = document.getElementById("arenaWsGrid");
  if (!gridEl) return;
  if (rebuildGrid || gridEl.children.length !== GRID_SIZE * GRID_SIZE) {
    gridEl.innerHTML = "";
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.r = r;
        cell.dataset.c = c;
        cell.textContent = activeRoomState.grid[r][c];
        gridEl.appendChild(cell);
      }
    }
  }

  const foundCoords = {};
  (activeRoomState.wordPlacements || []).forEach(pl => {
    if (claimed[pl.word]) {
      const col = CLASS_COLORS[wordClsMap[pl.word]] || "#10b981";
      pl.coords.forEach(coord => { foundCoords[coord] = col; });
    }
  });

  for (let i = 0; i < gridEl.children.length; i++) {
    const cell = gridEl.children[i];
    const key = `${cell.dataset.r},${cell.dataset.c}`;
    if (foundCoords[key]) {
      cell.classList.add("found");
      cell.style.background = foundCoords[key];
    } else {
      cell.classList.remove("found");
      cell.style.background = "";
    }
  }
}

function resetTwoMinClock() {
  if (!activeRoomState) return;
  activeRoomState.mathCycleStartMs = Date.now();
  lastTriggeredRoomMathCycle = 0;
}

function startTwoMinMathLoop() {
  if (twoMinTimerInterval) clearInterval(twoMinTimerInterval);
  ensureRoomSharedMathClock();
  const initialInfo = getSharedRoomMathCycleInfo();
  lastTriggeredRoomMathCycle = initialInfo.cycleIndex;

  twoMinTimerInterval = setInterval(() => {
    syncEliminationPenaltyUi();
    updateOnlineCounterUi();
    if (!activeRoomState) return;

    const { leftMs, cycleIndex } = getSharedRoomMathCycleInfo(Date.now());
    const leftSec = Math.max(0, Math.ceil(leftMs / 1000));
    const mm = String(Math.floor(leftSec / 60)).padStart(2, "0");
    const ss = String(leftSec % 60).padStart(2, "0");
    const formatted = `${mm}:${ss}`;

    const clockEl = document.getElementById("arenaMathClock");
    if (clockEl) clockEl.textContent = formatted;
    const focusClockEl = document.getElementById("focusMathClock");
    if (focusClockEl) focusClockEl.textContent = formatted;
    const indEl = document.getElementById("arenaMathIndicator");
    if (indEl) indEl.textContent = `⏱️ Questão em ${formatted}`;

    if (cycleIndex > lastTriggeredRoomMathCycle) {
      lastTriggeredRoomMathCycle = cycleIndex;
      const me = getCurrentPlayerRecord();
      if (me && !me.eliminatedPermanent && !me.removedFromRoom && !mathSessionState.active && isStudentInActiveArena()) {
        startMathQueue("timer", 1, "Tempo do cronômetro encerrado! Resolva 1 questão de matemática (3 tentativas; errar 3 abre repescagem).");
      }
    }
  }, 1000);
}

function generateMathProblem() {
  const story = STORIES[(activeRoomState?.storyIdx || 0) % STORIES.length];
  const setting = story?.mathSetting || "na rodada";
  const items = story?.mathItems || ["itens mágicos"];
  const item = items[Math.floor(Math.random() * items.length)];
  const claimedCount = Object.keys(activeRoomState?.claimedWords || {}).length;

  const ops = ["+", "-", "×", "÷"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let badgeOp = "";
  let q = "";
  let ans = 0;

  if (op === "+") {
    badgeOp = "ADICAO (+)";
    const a = Math.floor(Math.random() * 35) + 12;
    const b = Math.floor(Math.random() * 28) + 8;
    ans = a + b;
    q = `Havia ${a} ${item} ${setting} e chegaram mais ${b}. Qual é o total de ${item}?`;
  } else if (op === "-") {
    badgeOp = "SUBTRACAO (-)";
    const total = Math.floor(Math.random() * 45) + 35;
    const used = Math.floor(Math.random() * 20) + 8;
    ans = total - used;
    q = `De um total de ${total} ${item} ${setting}, foram retirados ${used}. Quantos ${item} restaram?`;
  } else if (op === "×") {
    badgeOp = "MULTIPLICACAO (x)";
    const boxes = Math.floor(Math.random() * 5) + 3;
    const perBox = Math.floor(Math.random() * 6) + 3;
    ans = boxes * perBox;
    q = `Existem ${boxes} cofres ${setting} e cada cofre guarda exatamente ${perBox} ${item}. Qual o total de ${item}?`;
  } else {
    badgeOp = "DIVISAO (/)";
    const groups = Math.floor(Math.random() * 5) + 3;
    const each = Math.floor(Math.random() * 7) + 4;
    ans = each;
    q = `Você precisa repartir ${groups * each} ${item} ${setting} igualmente entre ${groups} investigadores. Quantos cada um recebe?`;
  }

  const choices = new Set([ans]);
  while (choices.size < 4) {
    const delta = (Math.floor(Math.random() * 6) + 1) * (Math.random() < 0.5 ? 1 : -1);
    const cand = ans + delta;
    if (cand > 0) choices.add(cand);
  }

  return {
    op: badgeOp,
    question: q,
    claimedCount,
    correct: String(ans),
    options: Array.from(choices).sort(() => Math.random() - 0.5).map(String)
  };
}

function startMathQueue(mode, count, customSubtitle = "") {
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom) return;

  if (mathSessionState.active && mathSessionState.mode === "recomposition" && mode !== "recomposition") {
    return;
  }

  mathSessionState = {
    active: true,
    mode,
    remainingCount: count,
    totalCount: count,
    attemptsLeft: MAX_MATH_ATTEMPTS_PER_QUESTION,
    task: generateMathProblem(),
    subtitle: customSubtitle,
    lastStageObserved: Number(activeRoomState?.stage || 1)
  };

  savePendingMathSession();
  renderMathSessionModal();
}

function triggerRecompositionQueue(reasonMsg = "Repescagem: resolva 3 questões de matemática para voltar ao jogo!") {
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom) return;
  me.eliminated = true;
  startMathQueue("recomposition", RECOMP_MATH_COUNT, reasonMsg);
}

function renderMathSessionModal() {
  const modal = document.getElementById("twoMinMathModal");
  if (!mathSessionState.active || !mathSessionState.task) {
    modal?.classList.add("hidden");
    return;
  }

  const doneIdx = (mathSessionState.totalCount - mathSessionState.remainingCount) + 1;
  const attemptsLeft = Math.max(0, Number(mathSessionState.attemptsLeft ?? MAX_MATH_ATTEMPTS_PER_QUESTION));

  const titleEl = modal?.querySelector(".modal-card > div > span:first-child");
  if (titleEl) titleEl.textContent = "🔒 PORTAL MATEMÁTICO";

  const h2El = modal?.querySelector(".modal-card h2");
  if (h2El) h2El.textContent = "Resolva para liberar o tabuleiro!";

  document.getElementById("twoMinMathOp").textContent = mathSessionState.task.op;

  let attemptsBadge = document.getElementById("twoMinMathAttemptsBadge");
  if (!attemptsBadge && h2El) {
    attemptsBadge = document.createElement("div");
    attemptsBadge.id = "twoMinMathAttemptsBadge";
    attemptsBadge.style.cssText =
      "display:inline-block; margin:4px 0 10px 0; padding:4px 11px; border-radius:8px; font-size:0.8rem; font-weight:800; background:rgba(244,63,94,0.22); color:#fda4af; border:1px solid rgba(244,63,94,0.55);";
    h2El.insertAdjacentElement("afterend", attemptsBadge);
  }
  if (attemptsBadge) {
    attemptsBadge.textContent = `Tentativas restantes: ${attemptsLeft} de ${MAX_MATH_ATTEMPTS_PER_QUESTION}`;
  }

  let contextLine = document.getElementById("twoMinMathContextLine");
  const qEl = document.getElementById("twoMinMathQuestion");
  if (!contextLine && qEl) {
    contextLine = document.createElement("p");
    contextLine.id = "twoMinMathContextLine";
    contextLine.style.cssText = "font-size:0.86rem; color:#cbd5e1; margin:0 0 10px 0; line-height:1.4;";
    qEl.insertAdjacentElement("beforebegin", contextLine);
  }
  if (contextLine) {
    if (mathSessionState.mode === "all_words_16") {
      contextLine.textContent = `16 palavras encontradas • Questão ${doneIdx} de ${mathSessionState.totalCount} (${MAX_MATH_ATTEMPTS_PER_QUESTION} tentativas; errar 3 abre repescagem):`;
    } else if (mathSessionState.mode === "recomposition") {
      contextLine.textContent = `Repescagem (${doneIdx} de ${mathSessionState.totalCount}) • ${MAX_MATH_ATTEMPTS_PER_QUESTION} tentativas (errar 3 elimina você):`;
    } else {
      contextLine.textContent = `Tempo do cronômetro encerrado • 1 questão (${MAX_MATH_ATTEMPTS_PER_QUESTION} tentativas; errar 3 abre repescagem):`;
    }
  }

  if (qEl) qEl.textContent = mathSessionState.task.question;

  const optsBox = document.getElementById("twoMinMathOptions");
  optsBox.innerHTML = "";
  mathSessionState.task.options.forEach(opt => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "math-btn";
    btn.textContent = opt;
    btn.onclick = () => resolveTwoMinMath(opt);
    optsBox.appendChild(btn);
  });

  modal?.classList.remove("hidden");
}

async function resolveTwoMinMath(choice) {
  if (!mathSessionState.active || !mathSessionState.task) return;
  const me = getCurrentPlayerRecord();
  if (!me || me.eliminatedPermanent || me.removedFromRoom) {
    mathSessionState.active = false;
    mathSessionState.task = null;
    clearPendingMathSession();
    document.getElementById("twoMinMathModal")?.classList.add("hidden");
    syncEliminationPenaltyUi();
    return;
  }

  const isCorrect = String(choice) === mathSessionState.task.correct;

  if (isCorrect) {
    mathSessionState.remainingCount = Math.max(0, mathSessionState.remainingCount - 1);
    mathSessionState.attemptsLeft = MAX_MATH_ATTEMPTS_PER_QUESTION;

    if (mathSessionState.mode === "recomposition") {
      if (mathSessionState.remainingCount > 0) {
        mathSessionState.task = generateMathProblem();
        savePendingMathSession();
        toast(`✅ Questão de repescagem correta! Faltam ${mathSessionState.remainingCount} de ${mathSessionState.totalCount}.`);
        renderMathSessionModal();
        return;
      }

      mathSessionState.active = false;
      mathSessionState.mode = null;
      mathSessionState.task = null;
      clearPendingMathSession();
      document.getElementById("twoMinMathModal")?.classList.add("hidden");

      me.eliminated = false;
      me.eliminatedPermanent = false;
      me.penaltyUntilMs = 0;

      await publishRoomEvent({
        room_pin: activeRoomPin,
        stage: activeRoomState?.stage || 1,
        event_type: "RECOMP_COMPLETED",
        player_key: makePlayerKey(activePlayerNick, activePlayerClass),
        player_name: activePlayerNick,
        player_class: activePlayerClass,
        bonus_points: RECOMP_MATH_COUNT,
        points: 50
      });

      toast("🎉 Repescagem concluída (3/3)! Você voltou à partida!");
      syncEliminationPenaltyUi();
      return;
    }

    if (mathSessionState.mode === "all_words_16") {
      await publishRoomEvent({
        room_pin: activeRoomPin,
        stage: activeRoomState?.stage || 1,
        event_type: "MATH_SOLVED",
        player_key: makePlayerKey(activePlayerNick, activePlayerClass),
        player_name: activePlayerNick,
        player_class: activePlayerClass,
        points: 60
      });

      if (mathSessionState.remainingCount > 0) {
        mathSessionState.task = generateMathProblem();
        savePendingMathSession();
        toast(`✅ Questão correta! Faltam ${mathSessionState.remainingCount} de ${mathSessionState.totalCount}.`);
        renderMathSessionModal();
        return;
      }

      mathSessionState.active = false;
      mathSessionState.mode = null;
      mathSessionState.task = null;
      clearPendingMathSession();
      document.getElementById("twoMinMathModal")?.classList.add("hidden");
      toast("🧮 3 questões concluídas! Avançando de fase...");
      await advanceStageWithRecomposition("16 palavras + 3 questões concluídas", true);
      return;
    }

    mathSessionState.active = false;
    mathSessionState.mode = null;
    mathSessionState.task = null;
    clearPendingMathSession();
    document.getElementById("twoMinMathModal")?.classList.add("hidden");
    toast("🧮 Questão de matemática resolvida! +60 pts");

    await publishRoomEvent({
      room_pin: activeRoomPin,
      stage: activeRoomState?.stage || 1,
      event_type: "MATH_SOLVED",
      player_key: makePlayerKey(activePlayerNick, activePlayerClass),
      player_name: activePlayerNick,
      player_class: activePlayerClass,
      points: 60
    });
    return;
  }

  mathSessionState.attemptsLeft = Math.max(0, Number(mathSessionState.attemptsLeft || 1) - 1);

  if (mathSessionState.attemptsLeft <= 0) {
    if (mathSessionState.mode === "recomposition") {
      mathSessionState.active = false;
      mathSessionState.mode = null;
      mathSessionState.task = null;
      clearPendingMathSession();
      document.getElementById("twoMinMathModal")?.classList.add("hidden");

      me.eliminated = true;
      me.eliminatedPermanent = true;
      me.penaltyUntilMs = 0;

      await publishRoomEvent({
        room_pin: activeRoomPin,
        stage: activeRoomState?.stage || 1,
        event_type: "RECOMP_FAILED_ELIMINATED",
        player_key: makePlayerKey(activePlayerNick, activePlayerClass),
        player_name: activePlayerNick,
        player_class: activePlayerClass,
        points: 0
      });

      syncEliminationPenaltyUi();
      openEliminatedPlayerModal("Você errou 3 vezes nas contas da recomposição e foi eliminado da partida.");
      return;
    }

    mathSessionState.active = false;
    mathSessionState.mode = null;
    mathSessionState.task = null;
    clearPendingMathSession();
    document.getElementById("twoMinMathModal")?.classList.add("hidden");

    me.eliminated = true;
    me.penaltyUntilMs = Date.now() + PENALTY_DEFAULT_MS;
    syncEliminationPenaltyUi();
    openRecompositionChoiceModal();
    return;
  }

  mathSessionState.task = generateMathProblem();
  savePendingMathSession();
  toast(`❌ Resposta incorreta! Restam ${mathSessionState.attemptsLeft} tentativa(s) — novo enigma gerado.`);
  renderMathSessionModal();
}

function attachArenaPointerSelection() {
  const gridEl = document.getElementById("arenaWsGrid");
  if (!gridEl) return;

  gridEl.addEventListener("pointerdown", (e) => {
    if (isCurrentPlayerEliminated() || mathSessionState.active) return;
    e.preventDefault();
    const cell = e.target.closest(".cell");
    if (!cell || !activeRoomState) return;
    isPointerDragging = true;
    dragStartCoord = { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
    highlightLine(gridEl, dragStartCoord);
  });

  gridEl.addEventListener("pointermove", (e) => {
    if (!isPointerDragging || !dragStartCoord || isCurrentPlayerEliminated() || mathSessionState.active) return;
    e.preventDefault();
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest(".cell");
    if (target) highlightLine(gridEl, { r: Number(target.dataset.r), c: Number(target.dataset.c) });
  });

  window.addEventListener("pointerup", () => {
    if (!isPointerDragging) return;
    isPointerDragging = false;
    if (!isCurrentPlayerEliminated() && !mathSessionState.active) {
      evaluateArenaWordSelection();
    }
    document.querySelectorAll("#arenaWsGrid .cell.selected").forEach(c => c.classList.remove("selected"));
  });
}

function highlightLine(gridEl, endCoord) {
  document.querySelectorAll("#arenaWsGrid .cell.selected").forEach(c => c.classList.remove("selected"));
  const dr = endCoord.r - dragStartCoord.r;
  const dc = endCoord.c - dragStartCoord.c;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) {
    selectedCoords = [dragStartCoord];
  } else if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) {
    const sr = dr === 0 ? 0 : dr / steps;
    const sc = dc === 0 ? 0 : dc / steps;
    selectedCoords = [];
    for (let i = 0; i <= steps; i++) {
      selectedCoords.push({ r: dragStartCoord.r + sr * i, c: dragStartCoord.c + sc * i });
    }
  } else {
    selectedCoords = [dragStartCoord];
  }
  selectedCoords.forEach(p => {
    gridEl.querySelector(`.cell[data-r="${p.r}"][data-c="${p.c}"]`)?.classList.add("selected");
  });
}

function evaluateArenaWordSelection() {
  if (isCurrentPlayerEliminated() || mathSessionState.active || !selectedCoords.length || !activeRoomState) return;
  const wordStr = selectedCoords.map(p => activeRoomState.grid[p.r][p.c]).join("");
  const revStr = wordStr.split("").reverse().join("");
  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
  const found = story.words.find(w => w.word === wordStr || w.word === revStr);
  if (!found) return;
  if (activeRoomState.claimedWords?.[found.word]) {
    toast(`Palavra já encontrada por ${activeRoomState.claimedWords[found.word].by}.`);
    return;
  }
  openGrammarQuiz(found);
}

function openGrammarQuiz(item) {
  if (isCurrentPlayerEliminated() || mathSessionState.active) return;
  activeQuizItem = item;
  quizWrongSet = new Set();
  quizTries = 0;
  document.getElementById("quizWordLabel").textContent = item.display;
  document.getElementById("quizContextBox").textContent = item.sentence;
  document.getElementById("quizFeedbackBox")?.classList.add("hidden");
  renderGrammarChoiceButtons();
  document.getElementById("grammarQuizModal")?.classList.remove("hidden");
}

function closeGrammarQuizModal() {
  document.getElementById("grammarQuizModal")?.classList.add("hidden");
  activeQuizItem = null;
}

function renderGrammarChoiceButtons() {
  const box = document.getElementById("quizClassOptions");
  if (!box) return;
  box.innerHTML = "";
  GRAMMAR_CLASSES.forEach(cls => {
    const wrong = quizWrongSet.has(cls);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "class-btn";
    btn.disabled = wrong;
    btn.innerHTML = `<span class="color-dot" style="background:${CLASS_COLORS[cls]};"></span> ${cls}`;
    btn.onclick = () => checkGrammarChoice(cls);
    box.appendChild(btn);
  });
}

async function checkGrammarChoice(cls) {
  if (!activeQuizItem) return;
  if (isCurrentPlayerEliminated() || mathSessionState.active) {
    closeGrammarQuizModal();
    return;
  }
  if (cls === activeQuizItem.cls) {
    const pts = quizTries === 0 ? 100 : 70;
    const word = activeQuizItem.word;
    closeGrammarQuizModal();
    await publishRoomEvent({
      room_pin: activeRoomPin,
      stage: activeRoomState?.stage || 1,
      event_type: "CLAIM_WORD",
      player_key: makePlayerKey(activePlayerNick, activePlayerClass),
      player_name: activePlayerNick,
      player_class: activePlayerClass,
      word,
      points: pts
    });
    toast(`✅ Correto! +${pts} pts`);
  } else {
    quizTries++;
    quizWrongSet.add(cls);
    renderGrammarChoiceButtons();
    const fb = document.getElementById("quizFeedbackBox");
    if (fb) {
      fb.textContent = `Incorreto. Dica: ${activeQuizItem.hint}`;
      fb.classList.remove("hidden");
    }
    if (quizTries >= 3) {
      closeGrammarQuizModal();
      const me = getCurrentPlayerRecord();
      if (me) {
        me.eliminated = true;
        me.penaltyUntilMs = Date.now() + PENALTY_DEFAULT_MS;
      }
      syncEliminationPenaltyUi();
      openRecompositionChoiceModal();
    }
  }
}

function leaveCurrentMatchToHub() {
  if (!authSession) {
    purgeGuestDataCompletely("");
  }
  closeMatchFocusMode();
  closeRecompositionChoiceModal();
  closeEliminatedPlayerModal();
  if (twoMinTimerInterval) clearInterval(twoMinTimerInterval);
  if (liveSyncFallbackInterval) {
    clearInterval(liveSyncFallbackInterval);
    liveSyncFallbackInterval = null;
  }
  if (offlineBotInterval) {
    clearInterval(offlineBotInterval);
    offlineBotInterval = null;
  }
  isOfflineBotMode = false;
  mathSessionState.active = false;
  mathSessionState.task = null;
  clearPendingMathSession();
  document.getElementById("twoMinMathModal")?.classList.add("hidden");
  activeRoomPin = "";
  activeRoomState = null;
  clearSavedMatchContext();
  document.getElementById("activeArenaSection")?.classList.add("hidden");
  document.getElementById("btnLeaveActiveRoom")?.classList.add("hidden");
  updateOnlineCounterUi();
  navigateToRoute("/salas-online");
}

function syncTeacherGeneratorView() {
  const loginCard = document.getElementById("teacherLoginCard");
  const genBox = document.getElementById("teacherGeneratorBox");
  if (!authSession || !canAccessTeacherGenerator()) {
    loginCard?.classList.remove("hidden");
    genBox?.classList.add("hidden");
    return;
  }
  loginCard?.classList.add("hidden");
  genBox?.classList.remove("hidden");
  document.getElementById("teacherActiveName").textContent = currentProfile?.full_name || currentProfile?.email || "Professor";
}

async function loginFromTeacherRoute() {
  const email = String(document.getElementById("teacherLoginEmail")?.value || "").trim().toLowerCase();
  const password = String(document.getElementById("teacherLoginPassword")?.value || "");
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) return toast("E-mail ou senha inválidos.");
  authSession = {
    access_token: data.access_token,
    refresh_token: data.refresh_token || authSession?.refresh_token || "",
    user: data.user
  };
  localStorage.setItem("csi_teacher_auth", JSON.stringify(authSession));
  await loadSessionAndProfile();
  await loadPlatformState();
  checkPendingOperatorInviteForCurrentUser();
  if (isAdminUser()) {
    toast("Logado como Super Administrador (ADM).");
    return navigateToRoute("/painel-de-controle");
  }
  syncTeacherGeneratorView();
  await loadTeacherOwnRooms();
  checkAndDisplayPendingNotifications();
}

async function loadTeacherOwnRooms() {
  const tbody = document.getElementById("teacherOwnRoomsBody");
  const promptBanner = document.getElementById("teacherCreateClassPrompt");
  if (!tbody || !authSession?.user?.id) return;

  const myId = authSession.user.id;
  const myEmail = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
  const master = isAdminUser();

  try {
    const query = master
      ? `${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,state,deleted_at,admin_locked,admin_deleted&limit=200`
      : `${SUPABASE_URL}/rest/v1/salas?owner_id=eq.${encodeURIComponent(myId)}&select=pin,owner_id,state,deleted_at,admin_locked,admin_deleted&limit=100`;

    const res = await fetch(query, { cache: "no-store", headers: getHeaders(false) });
    const rows = res.ok ? await res.json().catch(() => []) : [];
    const list = (Array.isArray(rows) ? rows : []).filter(r =>
      r.owner_id ||
      r.state?.isTeacherRoom ||
      (myEmail && r.state?.assignedOwnerEmail === myEmail)
    );

    if (!list.length) {
      promptBanner?.classList.remove("hidden");
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Crie sua sala com o nome da turma e o nº de alunos acima.</td></tr>`;
      return;
    }
    promptBanner?.classList.add("hidden");

    tbody.innerHTML = list.map(r => {
      const pCount = Object.keys(r.state?.players || {}).filter(k => !r.state.players[k]?.removedFromRoom).length;
      const maxStudents = Number(r.state?.maxStudents || 40);
      const isMasterBlocked = !!(r.admin_deleted || r.admin_locked || r.state?.adminDeleted || r.state?.adminLocked);
      const createdByAdmin = r.state?.createdByRole === "admin";
      const isTrash = !!r.deleted_at && !isMasterBlocked;
      const canRestoreTrash = isTrash && isWithin30Days(r.deleted_at);
      const idleLocked = isRoomTimedOutByTeacherInactivity(r);

      let estadoHtml = r.state?.closed
        ? '<span class="status-pill-elim">Sala Fechada</span>'
        : (idleLocked
          ? '<span class="status-pill-elim">Bloqueada (5m Inativo)</span>'
          : (r.state?.entriesLocked
            ? '<span style="color:var(--gold); font-weight:800;">Entradas Fechadas</span>'
            : '<span class="status-pill-active">Aberta</span>'));
      if (isMasterBlocked) {
        estadoHtml = '<span class="status-pill-elim">Bloqueada/Removida pelo ADM</span>';
      } else if (isTrash) {
        estadoHtml = canRestoreTrash
          ? '<span style="color:var(--gold); font-weight:800;">Na Lixeira (até 30 dias)</span>'
          : '<span class="status-pill-elim">Prazo de 30 dias expirado</span>';
      }

      let acoesHtml = "";
      if (isMasterBlocked && !master) {
        acoesHtml = `<span style="font-size:0.78rem; color:#fda4af;">Bloqueado pelo ADM</span>`;
      } else if (isTrash) {
        acoesHtml = canRestoreTrash
          ? `<button type="button" class="btn-success btn-xs" onclick="teacherRestoreRoom('${r.pin}')">♻️ Restaurar Sala</button>`
          : `<span style="font-size:0.78rem; color:var(--text-muted);">Expirada</span>`;
      } else {
        acoesHtml = `
          <div class="mod-btn-row">
            <button type="button" class="btn-primary btn-xs" onclick="teacherOpenOwnRoom('${r.pin}')">Abrir Turma &amp; Acessos</button>
            <button type="button" class="btn-danger btn-xs" ${createdByAdmin && !master ? "disabled" : ""} onclick="teacherSoftDeleteRoom('${r.pin}')">🗑️ Excluir (30d)</button>
          </div>
        `;
      }

      return `
        <tr>
          <td><strong style="color:var(--gold);">${r.pin}</strong></td>
          <td><strong>${r.state?.roomLabel || `Sala ${r.pin}`}</strong></td>
          <td>${pCount} / ${maxStudents}</td>
          <td>${estadoHtml}</td>
          <td>${acoesHtml}</td>
        </tr>
      `;
    }).join("");
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">Erro ao carregar suas salas.</td></tr>`;
  }
}

async function teacherOpenOwnRoom(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin || !authSession?.user?.id) return;

  try {
    const row = await fetchLatestRoomSnapshot(cleanPin);
    if (!row) return toast("Sala não encontrada.");
    if (!canTeacherManageRoom(row)) {
      return toast("Acesso negado: você só pode gerenciar suas próprias salas sem bloqueio do ADM.");
    }
    if (row.deleted_at) {
      return toast("Esta sala está na lixeira. Restaure-a primeiro para gerenciar.");
    }

    activeRoomPin = cleanPin;
    activeRoomMeta = row;
    activeRoomState = row.state;
    if (activeRoomState.autoRecompCount === undefined) {
      activeRoomState.autoRecompCount = AUTO_RECOMP_DEFAULT_COUNT;
    }
    activeRoomState.teacherLastActiveMs = Date.now();
    activeRoomState.entriesLocked = false;
    activeRoomState.closed = false;
    activeRoomState.ended = false;
    ensureRoomSharedMathClock();
    lastProcessedEventId = 0;
    seenEventIds.clear();

    await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({
        pin: activeRoomPin,
        owner_id: activeRoomMeta?.owner_id || authSession?.user?.id || null,
        state: activeRoomState,
        updated_at: new Date().toISOString()
      })
    }).catch(() => {});

    document.getElementById("teacherLiveConsole")?.classList.remove("hidden");
    await fetchRecentEventsAndSubscribe(cleanPin, null, null, null);
    renderTeacherConsole();
    await loadTeacherOwnRooms();
    maybeShowTeacherRoomPopup(cleanPin, activeRoomState.roomLabel || "");
    toast(`Turma "${activeRoomState.roomLabel || cleanPin}" aberta e acessos liberados (código ${cleanPin}).`);
  } catch (e) {
    toast("Falha ao abrir a sala.");
  }
}

async function teacherSoftDeleteRoom(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin || !authSession?.user?.id) return;

  const row = await fetchLatestRoomSnapshot(cleanPin);
  if (!row || !canTeacherManageRoom(row)) {
    return toast("Você não pode excluir esta sala.");
  }
  if (!isAdminUser() && row.state?.createdByRole === "admin") {
    return toast("Item criado pelo Super Administrador (ADM): você não tem permissão para excluir.");
  }
  if (!window.confirm(`Mover a sala ${cleanPin} para a lixeira? Você poderá restaurá-la por até 30 dias.`)) return;

  const patchRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
    method: "PATCH",
    headers: { ...getHeaders(true), "Prefer": "return=minimal" },
    body: JSON.stringify({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
  });

  if (patchRes.ok) {
    if (activeRoomPin === cleanPin) {
      activeRoomPin = "";
      activeRoomState = null;
      activeRoomMeta = null;
      document.getElementById("teacherLiveConsole")?.classList.add("hidden");
    }
    await loadTeacherOwnRooms();
    toast(`Sala ${cleanPin} movida para a lixeira (restauração disponível por 30 dias).`);
  } else {
    toast("Não foi possível excluir a sala.");
  }
}

async function teacherRestoreRoom(pin) {
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin || !authSession?.user?.id) return;

  const row = await fetchLatestRoomSnapshot(cleanPin);
  if (!row) return;
  if (!isAdminUser() && (row.admin_deleted || row.admin_locked || row.state?.adminDeleted || row.state?.adminLocked)) {
    return toast("Sala bloqueada ou excluída pelo ADM. Sem permissão para restaurar.");
  }
  if (!isAdminUser() && row.owner_id !== authSession.user.id) {
    return toast("Apenas o dono ou o ADM pode restaurá-la.");
  }
  if (!isWithin30Days(row.deleted_at) && !isAdminUser()) {
    return toast("O prazo de 30 dias para restauração expirou.");
  }

  const patchRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
    method: "PATCH",
    headers: { ...getHeaders(true), "Prefer": "return=minimal" },
    body: JSON.stringify({ deleted_at: null, admin_deleted: false, admin_locked: false, updated_at: new Date().toISOString() })
  });

  if (patchRes.ok) {
    recordAdminAuditAction(`Restaurou a sala ${cleanPin} da lixeira`);
    await loadTeacherOwnRooms();
    await refreshControlPanel();
    toast(`Sala ${cleanPin} restaurada com sucesso!`);
  } else {
    toast("Não foi possível restaurar a sala.");
  }
}

async function createManagedClassRoom() {
  if (isAdminUser()) {
    return toast("Como ADM, crie salas pelo Painel de Controle.");
  }
  if (!canAccessTeacherGenerator()) return;
  const label = String(document.getElementById("newClassLabelInput")?.value || "").trim();
  const maxStudentsRaw = Number(document.getElementById("newClassMaxStudentsInput")?.value || 0);
  const maxStudents = Math.max(1, Math.min(200, Number.isFinite(maxStudentsRaw) ? maxStudentsRaw : 0));

  if (!label) {
    return toast("Crie a sala informando o Nome da turma.");
  }
  if (!maxStudentsRaw || maxStudents < 1) {
    return toast("Informe o Nº de alunos antes de gerar a sala.");
  }

  const pin = await generateUniqueSixDigitRoomPin();
  const recompRaw = Number(document.getElementById("newClassAutoRecompInput")?.value || AUTO_RECOMP_DEFAULT_COUNT);
  const autoRecompCount = Math.max(1, Math.min(15, Number.isFinite(recompRaw) ? recompRaw : AUTO_RECOMP_DEFAULT_COUNT));

  const story = STORIES[Math.floor(Math.random() * STORIES.length)];
  const built = buildWordSearchMatrix(`${pin}_${Date.now()}`, story.words);
  activeRoomPin = pin;
  activeRoomState = {
    pin,
    roomLabel: label,
    maxStudents,
    isTeacherRoom: true,
    createdByRole: getEffectiveRole(),
    is24h: false,
    started: false,
    ended: false,
    closed: false,
    entriesLocked: false,
    adminLocked: false,
    adminDeleted: false,
    autoRecompCount,
    teacherLastActiveMs: Date.now(),
    mathCycleStartMs: Date.now(),
    stage: 1,
    storyIdx: STORIES.indexOf(story),
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: {},
    players: {}
  };
  activeRoomMeta = {
    pin,
    owner_id: authSession.user.id,
    deleted_at: null,
    admin_locked: false,
    admin_deleted: false,
    state: activeRoomState
  };

  await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify({
      pin,
      owner_id: authSession.user.id,
      deleted_at: null,
      admin_locked: false,
      admin_deleted: false,
      state: activeRoomState,
      updated_at: new Date().toISOString()
    })
  });

  document.getElementById("teacherLiveConsole")?.classList.remove("hidden");
  await fetchRecentEventsAndSubscribe(pin, null, null, null);
  renderTeacherConsole();
  await loadTeacherOwnRooms();
  toast(`Turma "${label}" criada com código: ${pin}!`);
}

async function adminCreateAndAssignCustomRoom() {
  if (!isAdminUser()) return toast("Apenas Super Administrador (ADM) pode criar e atribuir salas com código livre.");
  const rawPin = String(document.getElementById("adminCustomRoomPinInput")?.value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const label = String(document.getElementById("adminCustomRoomLabelInput")?.value || "").trim() || `Sala ${rawPin}`;
  const maxStudents = Math.max(1, Math.min(200, Number(document.getElementById("adminCustomRoomMaxInput")?.value || 40)));
  const ownerEmail = String(document.getElementById("adminAssignOwnerEmailInput")?.value || "").trim().toLowerCase();

  if (!rawPin || rawPin.length < 3) {
    return toast("Informe um código de sala válido (mínimo 3 caracteres).");
  }

  const story = STORIES[Math.floor(Math.random() * STORIES.length)];
  const built = buildWordSearchMatrix(`adm_${rawPin}_${Date.now()}`, story.words);

  const newState = {
    pin: rawPin,
    roomLabel: label,
    maxStudents,
    isTeacherRoom: !!ownerEmail,
    createdByRole: "admin",
    assignedOwnerEmail: ownerEmail || "",
    is24h: false,
    started: false,
    ended: false,
    closed: false,
    entriesLocked: false,
    adminLocked: false,
    adminDeleted: false,
    autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
    mathCycleStartMs: Date.now(),
    stage: 1,
    storyIdx: STORIES.indexOf(story),
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: {},
    players: {}
  };

  const res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify({
      pin: rawPin,
      owner_id: ownerEmail ? null : authSession.user.id,
      deleted_at: null,
      admin_locked: false,
      admin_deleted: false,
      state: newState,
      updated_at: new Date().toISOString()
    })
  });

  if (!res.ok) {
    return toast("Não foi possível criar a sala no banco.");
  }

  recordAdminAuditAction(`Criou sala ${rawPin} ("${label}")`, ownerEmail ? `Atribuída a ${ownerEmail}` : "Sem atribuição externa");
  await refreshControlPanel();
  toast(`✅ Sala ${rawPin} criada como ADM${ownerEmail ? ` e atribuída a ${ownerEmail}` : ""}!`);
}

async function assertRoomActionAllowed() {
  if (!activeRoomPin || !activeRoomState) {
    toast("Selecione ou abra uma sala primeiro.");
    return false;
  }
  if (!isAdminUser() && isMasterBlockedRoom(activeRoomMeta, activeRoomState)) {
    toast("Esta sala foi bloqueada/fechada/removida pelo ADM.");
    return false;
  }
  if (!isAdminUser() && activeRoomState.createdByRole === "admin" && !canTeacherManageRoom(activeRoomMeta)) {
    toast("Ação bloqueada: item criado pelo Super Administrador (ADM).");
    return false;
  }
  activeRoomState.teacherLastActiveMs = Date.now();
  return true;
}

async function consoleSendWordHint() {
  if (!(await assertRoomActionAllowed())) return;

  const story = STORIES[(activeRoomState?.storyIdx || 0) % STORIES.length];
  const claimed = activeRoomState?.claimedWords || {};
  const availableWords = (story?.words || []).filter(w => !claimed[w.word]);
  const pool = availableWords.length ? availableWords : (story?.words || []);
  if (!pool.length) return toast("Nenhuma palavra disponível para dica nesta fase.");

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const wordUpper = String(chosen.word || "").trim().toUpperCase();
  const firstLetter = wordUpper[0] || "";

  await publishRoomEvent({
    room_pin: activeRoomPin,
    stage: activeRoomState?.stage || 1,
    event_type: "ADMIN_SEND_HINT_WORD",
    player_key: "admin_system",
    player_name: getActionActorLabel(),
    player_class: "Geral",
    word: wordUpper,
    target_player_key: chosen.display || wordUpper
  });

  if (isAdminUser()) recordAdminAuditAction(`Enviou dica de palavra na sala ${activeRoomPin}`, wordUpper);
  toast(`💡 Dica de palavra enviada: inicial "${firstLetter}" piscando para ${chosen.display || wordUpper}!`);
}

async function persistRoomStatePatch(patchObj) {
  if (!(await assertRoomActionAllowed())) return false;
  Object.assign(activeRoomState, { ...patchObj, teacherLastActiveMs: Date.now() });
  const res = await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify({
      pin: activeRoomPin,
      owner_id: activeRoomMeta?.owner_id || authSession?.user?.id || null,
      admin_locked: !!activeRoomState.adminLocked,
      admin_deleted: !!activeRoomState.adminDeleted,
      state: activeRoomState,
      updated_at: new Date().toISOString()
    })
  }).catch(() => null);

  if (res && !res.ok) {
    const errTxt = await res.text().catch(() => "");
    recordSystemIssue("Atualização de Sala", `Falha HTTP ${res.status} ao atualizar sala ${activeRoomPin}`, errTxt || "Verifique permissões da tabela salas.", "error");
    toast(`Erro ${res.status} ao salvar estado da sala no banco.`);
    return false;
  }
  return true;
}

async function teacherSetRoomOpenState(allowEntries) {
  if (!(await assertRoomActionAllowed())) return;
  const ok = await persistRoomStatePatch({
    entriesLocked: !allowEntries,
    closed: false,
    ended: false,
    started: activeRoomState.started ?? false
  });
  if (!ok) return;
  if (isAdminUser()) recordAdminAuditAction(`${allowEntries ? "Abriu" : "Fechou entradas da"} sala ${activeRoomPin}`);
  renderTeacherConsole();
  renderAdminRoomInspector();
  await loadTeacherOwnRooms();
  toast(allowEntries
    ? "🔓 Sala aberta: entrada de pessoas permitida."
    : "🔒 Sala fechada para novas entradas: quem já entrou permanece.");
}

async function consoleStartMatch() {
  if (!(await persistRoomStatePatch({
    started: true,
    ended: false,
    closed: false,
    mathCycleStartMs: Date.now()
  }))) return;
  lastTriggeredRoomMathCycle = 0;
  if (isAdminUser()) recordAdminAuditAction(`Iniciou partida na sala ${activeRoomPin}`);
  renderTeacherConsole();
  renderAdminRoomInspector();
  await loadTeacherOwnRooms();
  toast("🚀 Partida iniciada para todos os alunos!");
}

async function consoleFinishAndClassifyMatch() {
  if (!(await assertRoomActionAllowed())) return;
  const ranked = getRankSortedPlayersForStage();
  const winner = ranked[0];
  await persistRoomStatePatch({
    started: false,
    ended: true,
    closed: true,
    players: {},
    claimedWords: {}
  });
  await publishRoomEvent({
    room_pin: activeRoomPin,
    event_type: "ADMIN_END_MATCH"
  });
  if (isAdminUser()) recordAdminAuditAction(`Encerrou fase e classificou na sala ${activeRoomPin}`);
  renderTeacherConsole();
  renderAdminRoomInspector();
  await loadTeacherOwnRooms();
  toast(winner
    ? `🏆 Fase e partida encerradas! Vencedor: ${winner.name} (${winner.score || 0} pts). Dados da rodada limpos.`
    : "🏁 Fase e partida encerradas! Dados da rodada limpos.");
}

async function consoleNewMatch() {
  if (!(await assertRoomActionAllowed())) return;
  const nextStoryIdx = ((activeRoomState.storyIdx || 0) + 1) % STORIES.length;
  const story = STORIES[nextStoryIdx];
  const built = buildWordSearchMatrix(`${activeRoomPin}_match_${Date.now()}`, story.words);
  const ok = await persistRoomStatePatch({
    started: true,
    ended: false,
    closed: false,
    entriesLocked: false,
    stage: 1,
    storyIdx: nextStoryIdx,
    grid: built.grid,
    wordPlacements: built.placements,
    claimedWords: {},
    players: {},
    mathCycleStartMs: Date.now()
  });
  if (!ok) return;
  lastTriggeredRoomMathCycle = 0;
  await publishRoomEvent({
    room_pin: activeRoomPin,
    event_type: "ADMIN_NEW_MATCH"
  });
  if (isAdminUser()) recordAdminAuditAction(`Iniciou nova partida na sala ${activeRoomPin}`);
  renderTeacherConsole();
  renderAdminRoomInspector();
  await loadTeacherOwnRooms();
  toast("🔄 Nova partida iniciada com todos zerados (0 pts)!");
}

async function adminToggleLockRoom(pin) {
  if (!isAdminUser()) return toast("Apenas Super Administrador (ADM) pode trancar/bloquear salas.");
  const cleanPin = String(pin || activeRoomPin || "").trim().toUpperCase();
  if (!cleanPin) return;
  if (activeRoomPin !== cleanPin) {
    await inspectRoomInConsole(cleanPin, false);
  }
  if (!activeRoomState) return;
  const nextLock = !activeRoomState.adminLocked;
  activeRoomState.adminLocked = nextLock;
  activeRoomState.teacherLastActiveMs = Date.now();
  await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
    method: "PATCH",
    headers: { ...getHeaders(true), "Prefer": "return=minimal" },
    body: JSON.stringify({
      admin_locked: nextLock,
      state: activeRoomState,
      updated_at: new Date().toISOString()
    })
  });
  recordAdminAuditAction(`${nextLock ? "Bloqueou" : "Desbloqueou"} sala ${cleanPin}`);
  await refreshControlPanel();
  renderAdminRoomInspector();
  toast(nextLock
    ? `🔐 Sala ${cleanPin} bloqueada pelo ADM.`
    : `🔓 Sala ${cleanPin} desbloqueada pelo ADM.`);
}

async function adminSoftDeleteRoomMaster(pin) {
  if (!isAdminUser()) return toast("Apenas Super Administrador (ADM) pode excluir salas com bloqueio total.");
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return;
  if (!window.confirm(`Mover a sala ${cleanPin} para a lixeira e bloquear alterações de terceiros?`)) return;

  const res = await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
    method: "PATCH",
    headers: { ...getHeaders(true), "Prefer": "return=minimal" },
    body: JSON.stringify({
      admin_deleted: true,
      admin_locked: true,
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
  });

  if (res.ok) {
    await publishRoomEvent({ room_pin: cleanPin, event_type: "ADMIN_END_MATCH" }).catch(() => {});
    recordAdminAuditAction(`Excluiu (lixeira) sala ${cleanPin} com bloqueio ADM`);
    await refreshControlPanel();
    toast(`Sala ${cleanPin} movida para a lixeira (pode ser restaurada a qualquer momento pelo ADM).`);
  }
}

async function adminPermanentDeleteRoom(pin) {
  if (!isAdminUser()) return toast("Apenas Super Administrador (ADM) pode excluir permanentemente.");
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return;
  if (!window.confirm(`Excluir PERMANENTEMENTE a sala ${cleanPin} do banco?`)) return;
  await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(cleanPin)}`, {
    method: "DELETE",
    headers: getHeaders(false)
  }).catch(() => {});
  recordAdminAuditAction(`Excluiu PERMANENTEMENTE a sala ${cleanPin}`);
  await refreshControlPanel();
  toast(`Sala ${cleanPin} excluída permanentemente.`);
}

async function adminAwardPointsToPlayer(playerKey, bonusPts = 50) {
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState.players?.[playerKey];
  if (!pl) return;
  await publishRoomEvent({
    room_pin: activeRoomPin,
    event_type: "ADMIN_BONUS_POINTS",
    player_key: playerKey,
    target_player_key: playerKey,
    player_name: pl.name,
    player_class: pl.cls || "Geral",
    bonus_points: bonusPts,
    points: bonusPts
  });
  toast(`+${bonusPts} pts para ${pl.name}!`);
}

async function adminRevivePlayer(playerKey) {
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState.players?.[playerKey];
  if (!pl) return;
  await publishRoomEvent({
    room_pin: activeRoomPin,
    event_type: "ADMIN_REVIVE_PLAYER",
    player_key: playerKey,
    target_player_key: playerKey,
    player_name: pl.name,
    player_class: pl.cls || "Geral"
  });
  toast(`${pl.name} recolocado na disputa!`);
}

async function adminEliminatePlayer(playerKey, penaltyMinutes = 2) {
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState.players?.[playerKey];
  if (!pl) return;
  const penaltyMs = Math.max(0, Number(penaltyMinutes ?? 2)) * 60000;
  await publishRoomEvent({
    room_pin: activeRoomPin,
    event_type: "ADMIN_ELIMINATE_PLAYER",
    player_key: playerKey,
    target_player_key: playerKey,
    player_name: pl.name,
    player_class: pl.cls || "Geral",
    bonus_points: penaltyMs
  });
  toast(`${pl.name} enviado para recomposição.`);
}

async function adminRemovePlayerFromRoom(playerKey) {
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState.players?.[playerKey];
  if (!pl) return;
  if (!window.confirm(`Remover ${pl.name} da sala ${activeRoomPin}?`)) return;

  await publishRoomEvent({
    room_pin: activeRoomPin,
    event_type: "ADMIN_REMOVE_PLAYER",
    player_key: playerKey,
    target_player_key: playerKey,
    player_name: pl.name,
    player_class: pl.cls || "Geral"
  });

  await fetch(`${SUPABASE_URL}/rest/v1/salas`, {
    method: "POST",
    headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
    body: JSON.stringify({
      pin: activeRoomPin,
      owner_id: activeRoomMeta?.owner_id || authSession?.user?.id || null,
      state: activeRoomState,
      updated_at: new Date().toISOString()
    })
  }).catch(() => {});

  toast(`${pl.name} removido da sala.`);
}

function buildAutoHintForPlayer(pl) {
  const story = STORIES[(activeRoomState?.storyIdx || 0) % STORIES.length];
  const claimed = activeRoomState?.claimedWords || {};
  const foundWords = new Set(pl?.words || []);
  const pendingWord = story?.words?.find(w => !claimed[w.word] && !foundWords.has(w.word)) || story?.words?.[0];

  if (pendingWord) {
    return `Classe gramatical (${pendingWord.display}): ${pendingWord.hint} • Operação matemática: resolva por partes (dezenas e unidades) e confira a operação inversa.`;
  }
  return "Resolva a operação matemática por partes e observe o papel da palavra na frase para classificar.";
}

async function adminSendHintToPlayer(playerKey) {
  if (!(await assertRoomActionAllowed())) return;
  const pl = activeRoomState.players?.[playerKey];
  if (!pl) return;

  const suggested = buildAutoHintForPlayer(pl);
  const customHint = window.prompt(
    `Enviar dica para ${pl.name} (operação matemática ou classificação de palavra):`,
    suggested
  );
  if (customHint === null) return;
  const finalHint = String(customHint).trim() || suggested;

  await publishRoomEvent({
    room_pin: activeRoomPin,
    event_type: "ADMIN_SEND_HINT",
    player_key: playerKey,
    target_player_key: playerKey,
    player_name: pl.name,
    player_class: pl.cls || "Geral",
    word: finalHint.slice(0, 240)
  });

  toast(`💡 Dica enviada para ${pl.name}!`);
}

function exportRoomCsv() {
  if (!activeRoomState) return toast("Selecione uma sala primeiro.");
  const entries = Object.values(activeRoomState.players || {}).sort((a, b) => (b.score || 0) - (a.score || 0));
  const lines = ["Posicao,Investigador,Turma,Status,PontosFase,PontosTotal,Palavras,Matematica"];
  entries.forEach((p, idx) => {
    const statusStr = p.eliminatedPermanent ? "Eliminado Definitivo" : (p.eliminated ? "Recomposição" : "Na Disputa");
    lines.push([
      idx + 1,
      `"${String(p.name || "").replace(/"/g, '""')}"`,
      `"${String(p.cls || "Geral").replace(/"/g, '""')}"`,
      statusStr,
      p.stageScore ?? p.score ?? 0,
      p.score || 0,
      Array.isArray(p.words) ? p.words.length : 0,
      p.mathSolved || 0
    ].join(","));
  });
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `torneio_${activeRoomState.pin || "sala"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast("CSV exportado!");
}

function buildPodiumCardsHtml(entries) {
  const medals = ["🥇", "🥈", "🥉"];
  return [0, 1, 2].map(idx => {
    const p = entries[idx];
    return `
      <div class="podium-card-item rank-${idx + 1}">
        <div class="podium-medal-icon">${medals[idx]}</div>
        <div class="podium-name-txt">${p ? p.name : "---"}</div>
        <div class="podium-pts-txt">${p ? `${p.score || 0} pts` : "0 pts"}</div>
      </div>
    `;
  }).join("");
}

function buildModerationRowsHtml(entries) {
  const gmReadOnlyForAdminItem = !isAdminUser() && activeRoomState?.createdByRole === "admin";
  return entries.slice(0, 80).map((p, idx) => {
    const inPenalty = !!(p.eliminated && !p.eliminatedPermanent && p.penaltyUntilMs && Date.now() < p.penaltyUntilMs);
    const leftSec = inPenalty ? Math.ceil((p.penaltyUntilMs - Date.now()) / 1000) : 0;
    let statusLabel = '<span class="status-pill-active">Na Disputa</span>';
    if (p.eliminatedPermanent) {
      statusLabel = '<span class="status-pill-elim">Eliminado</span>';
    } else if (p.eliminated) {
      statusLabel = inPenalty
        ? `<span class="status-pill-elim">Recomposição (${leftSec}s)</span>`
        : '<span class="status-pill-elim">Recomposição</span>';
    }

    return `
      <tr>
        <td><strong>#${idx + 1}</strong></td>
        <td>
          <strong>${p.name}</strong>
          <div style="font-size:0.74rem; color:var(--text-muted);">(${p.cls || "Geral"})</div>
        </td>
        <td>${statusLabel}</td>
        <td>${p.stageScore ?? p.score ?? 0}</td>
        <td style="color:var(--gold); font-weight:900;">${p.score || 0}</td>
        <td>${Array.isArray(p.words) ? p.words.length : 0}</td>
        <td>${p.mathSolved || 0}</td>
        <td>
          <div class="mod-btn-group">
            <div class="mod-btn-row">
              <button type="button" class="btn-gold btn-xs" ${gmReadOnlyForAdminItem ? "disabled" : ""} onclick="adminAwardPointsToPlayer('${p.key}', 50)">+50 pts</button>
              <button type="button" class="btn-success btn-xs" ${gmReadOnlyForAdminItem ? "disabled" : ""} onclick="adminRevivePlayer('${p.key}')">Recolocar</button>
              <button type="button" class="btn-primary btn-xs" ${gmReadOnlyForAdminItem ? "disabled" : ""} onclick="adminSendHintToPlayer('${p.key}')">💡 Dica</button>
            </div>
            <div class="mod-btn-row">
              <button type="button" class="btn-danger btn-xs" ${gmReadOnlyForAdminItem ? "disabled" : ""} onclick="adminEliminatePlayer('${p.key}', 2)">Eliminar</button>
              <button type="button" class="btn-ghost btn-xs" ${gmReadOnlyForAdminItem ? "disabled" : ""} onclick="adminRemovePlayerFromRoom('${p.key}')">Remover</button>
            </div>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderTeacherConsole() {
  if (!activeRoomState) return;
  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
  const stageNum = activeRoomState.stage || 1;
  const claimed = activeRoomState.claimedWords || {};
  const lockedByAdmin = !isAdminUser() && isMasterBlockedRoom(activeRoomMeta, activeRoomState);

  document.getElementById("consolePinDisplay").textContent = activeRoomState.pin;
  document.getElementById("consoleRoomName").textContent = activeRoomState.roomLabel || `Sala ${activeRoomState.pin}`;
  document.getElementById("consoleRoomPhaseTitle").textContent = lockedByAdmin
    ? "Bloqueada/Fechada pelo ADM"
    : `Fase ${stageNum} • "${story.title}" • ${activeRoomState.started === false ? "Aguardando Início" : "Em Partida"} • ${activeRoomState.entriesLocked ? "Entradas Fechadas" : "Entradas Abertas"}`;

  const entries = Object.entries(activeRoomState.players || {})
    .map(([k, v]) => ({ key: k, ...v }))
    .filter(p => !p.removedFromRoom)
    .sort((a, b) => (b.score || 0) - (a.score || 0));

  const activeCount = entries.filter(p => !p.eliminated && !p.eliminatedPermanent).length;
  document.getElementById("consolePlayersCount").textContent = `${activeCount} ativos / ${entries.length} na sala (máx. ${activeRoomState.maxStudents || 40})`;

  ["btnConsoleOpenRoom", "btnConsoleCloseRoom", "btnConsoleStartMatch", "btnConsoleStartOrNext", "btnConsoleNewMatch", "btnConsoleWordHint"].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.disabled = lockedByAdmin;
  });

  const podiumEl = document.getElementById("consolePodiumGrid");
  if (podiumEl) podiumEl.innerHTML = buildPodiumCardsHtml(entries);

  const tbody = document.getElementById("consoleScoreTableBody");
  if (tbody) {
    tbody.innerHTML = entries.length
      ? buildModerationRowsHtml(entries)
      : `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">Nenhum jogador na sala ainda.</td></tr>`;
  }

  const evTitle = document.getElementById("consoleEvidenceTitle");
  if (evTitle) evTitle.textContent = `📋 Evidências da Fase ( ${Object.keys(claimed).length}/${story.words.length} )`;

  const evChips = document.getElementById("consoleEvidenceChips");
  if (evChips) {
    evChips.innerHTML = story.words.map(w => {
      const done = claimed[w.word];
      if (done) {
        return `<span class="evidence-chip-btn found-chip" style="background:${CLASS_COLORS[w.cls] || "#38bdf8"};">✅ ${w.display}</span>`;
      }
      return `<span class="evidence-chip-btn">🔍 ${w.display}</span>`;
    }).join("");
  }

  const legendEl = document.getElementById("consoleGrammarLegend");
  if (legendEl) {
    legendEl.innerHTML = GRAMMAR_CLASSES.map(cls =>
      `<span class="legend-pill-tag" style="background:${CLASS_COLORS[cls]};">${cls}</span>`
    ).join("");
  }
}

async function inspectRoomInConsole(pin, updateUrl = true) {
  if (!canAccessControlPanel()) {
    return toast("Acesso restrito a cargos autorizados.");
  }
  const cleanPin = String(pin || "").trim().toUpperCase();
  if (!cleanPin) return toast("Informe um PIN válido.");

  if (updateUrl) {
    const dedicatedRoute = `/painel-de-controle/salas/${cleanPin.toLowerCase()}`;
    try { window.history.pushState({ route: dedicatedRoute, sentinel: true }, "", dedicatedRoute); } catch (e) {}
    try { localStorage.setItem(LAST_ROUTE_KEY, dedicatedRoute); } catch (e) {}
    const subLabel = document.getElementById("controlCurrentSubRoute");
    if (subLabel) subLabel.textContent = dedicatedRoute;
    setAdminSubpageVisibility("room_detail");
  }

  activeRoomPin = cleanPin;
  lastProcessedEventId = 0;
  seenEventIds.clear();

  const inspectorBox = document.getElementById("adminRoomInspector");
  if (inspectorBox) inspectorBox.classList.remove("hidden");
  document.getElementById("inspRoomPin").textContent = cleanPin;
  document.getElementById("inspRoomTitle").textContent = `Sala ${cleanPin}`;
  document.getElementById("inspRoomMeta").textContent = "Carregando participantes e eventos...";
  document.getElementById("inspPlayersBody").innerHTML =
    `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">Carregando jogadores da sala ${cleanPin}...</td></tr>`;

  let roomRow = null;
  try {
    roomRow = await fetchLatestRoomSnapshot(cleanPin);
  } catch (e) {}

  activeRoomMeta = roomRow;
  let roomState = roomRow?.state && Array.isArray(roomRow.state.grid) ? roomRow.state : null;

  if (!roomState) {
    const built = buildWordSearchMatrix(`inspect_${cleanPin}`, STORIES[0].words);
    roomState = {
      pin: cleanPin,
      roomLabel: roomRow?.state?.roomLabel || `Sala ${cleanPin}`,
      started: true,
      ended: false,
      closed: !!roomRow?.state?.closed,
      entriesLocked: !!roomRow?.state?.entriesLocked,
      adminLocked: !!roomRow?.admin_locked,
      adminDeleted: !!roomRow?.admin_deleted,
      autoRecompCount: AUTO_RECOMP_DEFAULT_COUNT,
      mathCycleStartMs: Date.now(),
      stage: roomRow?.state?.stage || 1,
      storyIdx: roomRow?.state?.storyIdx || 0,
      grid: built.grid,
      wordPlacements: built.placements,
      claimedWords: roomRow?.state?.claimedWords || {},
      players: roomRow?.state?.players || {}
    };
  }

  activeRoomState = roomState;
  await fetchRecentEventsAndSubscribe(cleanPin, null, null, null);
  renderAdminRoomInspector();
}

function renderAdminRoomInspector() {
  const box = document.getElementById("adminRoomInspector");
  if (!box || box.classList.contains("hidden")) return;

  if (!activeRoomState || !activeRoomPin) {
    document.getElementById("inspRoomPin").textContent = "------";
    document.getElementById("inspRoomTitle").textContent = "Sala";
    document.getElementById("inspRoomMeta").textContent = "---";
    document.getElementById("inspPlayersBody").innerHTML =
      `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">Selecione uma sala acima.</td></tr>`;
    return;
  }

  const story = STORIES[(activeRoomState.storyIdx || 0) % STORIES.length];
  document.getElementById("inspRoomPin").textContent = activeRoomState.pin || activeRoomPin;
  document.getElementById("inspRoomTitle").textContent = activeRoomState.roomLabel || `Sala ${activeRoomPin}`;

  const entries = Object.entries(activeRoomState.players || {})
    .map(([k, v]) => ({ key: k, ...v }))
    .filter(p => !p.removedFromRoom)
    .sort((a, b) => (b.score || 0) - (a.score || 0));

  const activeCount = entries.filter(p => !p.eliminated && !p.eliminatedPermanent).length;
  const lockFlag = isMasterBlockedRoom(activeRoomMeta, activeRoomState) ? " • BLOQUEADA PELO ADM" : "";
  document.getElementById("inspRoomMeta").textContent =
    `Fase ${activeRoomState.stage || 1} • "${story.title}" • ${activeCount} ativos / ${entries.length} total • ${activeRoomState.entriesLocked ? "Entradas Fechadas" : "Entradas Abertas"}${lockFlag}`;

  const podium = document.getElementById("inspPodiumGrid");
  if (podium) podium.innerHTML = buildPodiumCardsHtml(entries);

  const tbody = document.getElementById("inspPlayersBody");
  if (tbody) {
    tbody.innerHTML = entries.length
      ? buildModerationRowsHtml(entries)
      : `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">Nenhum jogador encontrado nesta sala.</td></tr>`;
  }
}

async function controlRemoveModerator(email) {
  if (!isAdminUser()) return toast("Apenas Super Administrador (ADM) pode remover cargos/convites.");
  const targetEmail = String(email || "").trim().toLowerCase();
  if (!targetEmail) return;
  if (!window.confirm(`Remover ${targetEmail} da lista de cargos/convites?`)) return;

  const res = await fetch(`${SUPABASE_URL}/rest/v1/moderators?email=eq.${encodeURIComponent(targetEmail)}`, {
    method: "DELETE",
    headers: getHeaders(false)
  });

  if (!res.ok) {
    const errTxt = await res.text().catch(() => "");
    recordSystemIssue("Moderadores", `Falha HTTP ${res.status} ao remover moderador`, errTxt || "", "error");
    return toast(`Não foi possível remover: ${errTxt || res.status}`);
  }

  moderatorsEmails = moderatorsEmails.filter(em => em !== targetEmail);
  operatorInvites = operatorInvites.filter(inv => inv.email !== targetEmail);
  saveOperatorInvites();
  recordAdminAuditAction(`Removeu cargo/convite de ${targetEmail}`);
  await loadPlatformState();
  await refreshControlPanel();
  toast(`${targetEmail} removido.`);
}

async function controlChangeUserRole(userId, email, nextRole) {
  if (!isAdminUser()) return toast("Apenas Super Administrador (ADM) pode alterar cargos.");
  if (!userId || !nextRole) return;

  const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
    method: "PATCH",
    headers: { ...getHeaders(true), "Prefer": "return=representation" },
    body: JSON.stringify({ role: nextRole })
  });

  if (!res.ok) {
    const errTxt = await res.text().catch(() => "");
    recordSystemIssue("Alterar Cargo", `Falha HTTP ${res.status} ao mudar cargo de ${email || userId} para ${nextRole}`, errTxt || "Verifique políticas RLS ou triggers da tabela profiles.", "error");
    return toast(`Erro ao alterar cargo: ${errTxt || res.status}`);
  }

  const updatedRows = await res.json().catch(() => []);
  if (!Array.isArray(updatedRows) || updatedRows.length === 0) {
    recordSystemIssue("Alterar Cargo", `Nenhuma linha atualizada em profiles para ${email || userId}`, "Possível bloqueio por política RLS de UPDATE em profiles.", "error");
    return toast("Cargo não atualizado (0 linhas afetadas — verifique RLS).");
  }

  if (nextRole === "moderator" && email) {
    await fetch(`${SUPABASE_URL}/rest/v1/moderators`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({ email: String(email).toLowerCase(), added_by: authSession.user.id })
    }).catch(() => {});
  } else if (email) {
    await fetch(`${SUPABASE_URL}/rest/v1/moderators?email=eq.${encodeURIComponent(String(email).toLowerCase())}`, {
      method: "DELETE",
      headers: getHeaders(false)
    }).catch(() => {});
  }

  recordAdminAuditAction(`Alterou cargo de ${email || userId} para ${nextRole}`);
  await loadPlatformState();
  await refreshControlPanel();
  toast(`Cargo de ${email || userId} alterado para ${nextRole}.`);
}

async function refreshControlPanel() {
  if (!canAccessControlPanel()) return;
  await runSystemHealthCheck(false);
  renderDiagnosticsBox();
  updateOnlineCounterUi();
  syncMenuRoleVisibility();

  document.getElementById("controlOperatorEmail").textContent = currentProfile?.email || authSession?.user?.email || "---";
  document.getElementById("controlRoleBadge").textContent = ROLE_TITLES[getEffectiveRole()] || getEffectiveRole().toUpperCase();

  const isMaster = isAdminUser();
  document.getElementById("btnControlNukeAll")?.classList.toggle("hidden", !isMaster);
  document.getElementById("btnCtrlClearRanking")?.classList.toggle("hidden", !isMaster);
  if (document.getElementById("btnCtrlAddMod")) document.getElementById("btnCtrlAddMod").disabled = !isMaster;
  if (document.getElementById("btnCtrlToggleBot")) document.getElementById("btnCtrlToggleBot").disabled = !isMaster;

  document.getElementById("ctrlKpiBots").textContent = botTestAllowed ? "ATIVO" : "PAUSADO";
  document.getElementById("ctrlBotDesc").textContent = botTestAllowed ? "Ativo para testes" : "Pausado";

  const tagsHtml = [];
  moderatorsEmails.forEach(em => {
    tagsHtml.push(`
      <span class="mod-chip">
        👮 GM/Mod: ${em}
        ${isMaster ? `<button type="button" class="btn-danger btn-xs" style="margin-left:6px;" onclick="controlRemoveModerator('${em.replace(/'/g, "\\'")}')">Remover</button>` : ""}
      </span>
    `);
  });
  operatorInvites.forEach(inv => {
    tagsHtml.push(`
      <span class="mod-chip">
        🎟️ ${inv.role}: ${inv.email} (${inv.status === "accepted" ? "Aceito" : "Convite Pendente"})
        ${isMaster ? `<button type="button" class="btn-danger btn-xs" style="margin-left:6px;" onclick="controlRemoveModerator('${inv.email.replace(/'/g, "\\'")}')">Remover</button>` : ""}
      </span>
    `);
  });
  document.getElementById("ctrlModsTags").innerHTML = tagsHtml.length
    ? tagsHtml.join("")
    : `<span style="font-size:0.8rem; color:var(--text-muted);">Nenhum operador ou moderador cadastrado.</span>`;

  const profilesById = new Map();
  try {
    const uRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=*&limit=200`, { cache: "no-store", headers: getHeaders(false) });
    if (!uRes.ok) {
      const errTxt = await uRes.text().catch(() => "");
      recordSystemIssue("Perfis", `Erro ${uRes.status} ao listar contas`, errTxt || "Verifique políticas RLS ou permissões da tabela profiles.", "error");
    }
    const users = uRes.ok ? await uRes.json().catch(() => []) : [];
    const listUsers = Array.isArray(users) ? users : [];
    listUsers.forEach(u => { if (u.id) profilesById.set(u.id, u.full_name || u.email || "Usuário"); });
    document.getElementById("ctrlKpiUsers").textContent = `${listUsers.length} / ${moderatorsEmails.length + operatorInvites.length}`;
    document.getElementById("ctrlUsersBody").innerHTML = listUsers.map(u => {
      const safeEmail = String(u.email || "").replace(/'/g, "\\'");
      const curRole = u.role || "user";
      return `
        <tr>
          <td><strong>${u.full_name || "Usuário"}</strong><div style="font-size:0.75rem; color:var(--text-muted);">${u.email || ""}</div></td>
          <td>
            ${isMaster ? `
              <select onchange="controlChangeUserRole('${u.id}', '${safeEmail}', this.value)" style="padding:4px 8px; border-radius:6px; background:#0b1c3d; color:#f8fafc; border:1px solid rgba(148,163,184,0.35);">
                <option value="user" ${curRole === "user" ? "selected" : ""}>user</option>
                <option value="operator" ${curRole === "operator" ? "selected" : ""}>operator</option>
                <option value="moderator" ${curRole === "moderator" ? "selected" : ""}>moderator (GM)</option>
                <option value="qa_tester" ${curRole === "qa_tester" ? "selected" : ""}>qa_tester</option>
                <option value="teacher" ${curRole === "teacher" ? "selected" : ""}>teacher</option>
                <option value="bot_server_test" ${curRole === "bot_server_test" ? "selected" : ""}>bot_server_test</option>
                <option value="admin" ${curRole === "admin" ? "selected" : ""}>admin</option>
              </select>
            ` : `<span>${curRole}</span>`}
          </td>
          <td>${u.subscription_status || "active"}</td>
          <td><button type="button" class="btn-ghost btn-xs" onclick="prefillResetPassword('${safeEmail}')">🔑 Senha</button></td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="4" style="text-align:center;">Sem contas visíveis.</td></tr>`;
  } catch (e) {
    recordSystemIssue("Perfis", "Falha ao carregar contas no painel admin", e?.message || "Erro de rede", "error");
  }

  try {
    const roomMap = new Map();
    const teacherRoomsList = [];
    const trashRoomsList = [];

    DEFAULT_24H_ROOMS.forEach(rm => {
      roomMap.set(rm.pin, {
        pin: rm.pin,
        label: `${rm.label} (24h)`,
        mode: "24h",
        closed: false,
        locked: false,
        deleted: false,
        createdByRole: "system",
        playersCount: 0
      });
    });

    const rRes = await fetch(`${SUPABASE_URL}/rest/v1/salas?select=pin,owner_id,state,deleted_at,admin_locked,admin_deleted&limit=200`, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
    if (!rRes.ok) {
      recordSystemIssue("Salas", `Erro ${rRes.status} ao listar salas no painel admin`, "Falha ao ler a tabela salas.", "error");
    }
    const rooms = rRes.ok ? await rRes.json().catch(() => []) : [];
    if (Array.isArray(rooms)) {
      rooms.forEach(r => {
        if (r.deleted_at) {
          trashRoomsList.push({
            pin: r.pin,
            label: r.state?.roomLabel || `Sala ${r.pin}`,
            deletedAt: r.deleted_at,
            canRestore: isWithin30Days(r.deleted_at) || isMaster
          });
        }

        const isTeacherOwned = !!(r.owner_id || r.state?.isTeacherRoom || r.state?.assignedOwnerEmail);
        const ownerName = r.state?.assignedOwnerEmail || (r.owner_id && profilesById.get(r.owner_id) ? profilesById.get(r.owner_id) : (r.state?.createdByRole === "admin" ? "ADM" : "Professor"));
        const pCount = Object.keys(r.state?.players || {}).filter(k => !r.state.players[k]?.removedFromRoom).length;
        const maxStudents = Number(r.state?.maxStudents || 40);
        const isLocked = !!(r.admin_locked || r.state?.adminLocked || r.state?.entriesLocked || r.state?.closed || r.state?.ended || isRoomTimedOutByTeacherInactivity(r));

        if (isTeacherOwned) {
          teacherRoomsList.push({
            pin: r.pin,
            label: r.state?.roomLabel || `Sala ${r.pin}`,
            ownerName,
            pCount,
            maxStudents,
            closed: !!(r.state?.closed || r.state?.ended),
            locked: isLocked,
            deleted: !!(r.admin_deleted || r.state?.adminDeleted)
          });
        }

        if (r.state?.is24h && isTeacherOwned) return;
        roomMap.set(r.pin, {
          pin: r.pin,
          label: `${r.state?.roomLabel || `Sala ${r.pin}`} • ${ownerName}`,
          mode: isTeacherOwned ? "Turma" : (r.state?.is24h ? "24h" : "Geral"),
          closed: !!(r.state?.closed || r.state?.ended),
          locked: isLocked,
          deleted: !!(r.admin_deleted || r.state?.adminDeleted),
          trashed: !!r.deleted_at,
          createdByRole: r.state?.createdByRole || "user",
          playersCount: pCount
        });
      });
    }

    const evRes = await fetch(`${SUPABASE_URL}/rest/v1/sala_eventos?select=room_pin,player_key&limit=1000`, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
    const evRows = evRes.ok ? await evRes.json().catch(() => []) : [];
    if (Array.isArray(evRows)) {
      const playersByPin = new Map();
      evRows.forEach(ev => {
        if (!ev.room_pin) return;
        const upperPin = String(ev.room_pin).trim().toUpperCase();
        if (!playersByPin.has(upperPin)) playersByPin.set(upperPin, new Set());
        if (ev.player_key && !String(ev.player_key).startsWith("admin_")) {
          playersByPin.get(upperPin).add(ev.player_key);
        }
      });
      playersByPin.forEach((setKeys, pin) => {
        if (!roomMap.has(pin)) {
          roomMap.set(pin, {
            pin,
            label: `Sala / Teste ${pin}`,
            mode: "Eventos",
            closed: false,
            locked: false,
            deleted: false,
            createdByRole: "system",
            playersCount: setKeys.size
          });
        } else {
          const item = roomMap.get(pin);
          item.playersCount = Math.max(item.playersCount, setKeys.size);
        }
      });
    }

    const allRooms = Array.from(roomMap.values());
    document.getElementById("ctrlKpiRooms").textContent = String(allRooms.length);
    document.getElementById("ctrlRoomsBody").innerHTML = allRooms.map(r => {
      const statusText = r.deleted
        ? "Removida (ADM)"
        : (r.locked ? "Trancada/Fechada" : (r.trashed ? "Lixeira" : (r.closed ? "Fechada" : "Aberta")));
      const gmDisabled = !isMaster && r.createdByRole === "admin";
      return `
        <tr>
          <td><strong style="color:var(--gold);">${r.pin}</strong></td>
          <td>${r.label}</td>
          <td>${r.mode}</td>
          <td><strong>${r.playersCount}</strong></td>
          <td>${statusText}</td>
          <td>
            <div class="mod-btn-row">
              <button type="button" class="btn-primary btn-xs" onclick="inspectRoomInConsole('${r.pin}', true)">👁️ Abrir Sala</button>
              ${isMaster ? `
                <button type="button" class="btn-gold btn-xs" onclick="adminToggleLockRoom('${r.pin}')">${r.locked ? "🔓 Desbloquear" : "🔐 Bloquear"}</button>
                <button type="button" class="btn-danger btn-xs" onclick="adminSoftDeleteRoomMaster('${r.pin}')">🗑️ Lixeira</button>
                <button type="button" class="btn-ghost btn-xs" onclick="adminPermanentDeleteRoom('${r.pin}')">✕ Definitivo</button>
              ` : `
                <button type="button" class="btn-gold btn-xs" ${gmDisabled ? "disabled" : ""} onclick="adminToggleLockRoom('${r.pin}')">🔐 Bloquear</button>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="6" style="text-align:center;">Nenhuma sala.</td></tr>`;

    const tBody = document.getElementById("ctrlTeacherRoomsBody");
    if (tBody) {
      tBody.innerHTML = teacherRoomsList.map(tr => `
        <tr>
          <td><strong style="color:var(--gold);">${tr.pin}</strong></td>
          <td><strong>${tr.label}</strong></td>
          <td>${tr.ownerName}</td>
          <td>${tr.pCount} / ${tr.maxStudents}</td>
          <td>${tr.deleted ? "Removida" : (tr.locked ? "Bloqueada/Fechada" : (tr.closed ? "Fechada" : "Aberta"))}</td>
          <td>
            <div class="mod-btn-row">
              <button type="button" class="btn-primary btn-xs" onclick="inspectRoomInConsole('${tr.pin}', true)">👁️ Ver Sala</button>
              ${isMaster ? `
                <button type="button" class="btn-purple btn-xs" onclick="adminToggleLockRoom('${tr.pin}')">${tr.locked ? "🔓 Liberar" : "🔐 Bloquear"}</button>
              ` : ""}
            </div>
          </td>
        </tr>
      `).join("") || `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Nenhuma sala de turma cadastrada no momento.</td></tr>`;
    }

    const trashBody = document.getElementById("ctrlTrashRoomsBody");
    if (trashBody) {
      trashBody.innerHTML = trashRoomsList.map(item => `
        <tr>
          <td><strong style="color:var(--gold);">${item.pin}</strong></td>
          <td>${item.label}</td>
          <td>${new Date(item.deletedAt).toLocaleString("pt-BR")}</td>
          <td>
            <div class="mod-btn-row">
              ${item.canRestore ? `<button type="button" class="btn-success btn-xs" onclick="teacherRestoreRoom('${item.pin}')">♻️ Restaurar Sala</button>` : "Expirada"}
              ${isMaster ? `<button type="button" class="btn-danger btn-xs" onclick="adminPermanentDeleteRoom('${item.pin}')">✕ Excluir Definitivo</button>` : ""}
            </div>
          </td>
        </tr>
      `).join("") || `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Nenhuma sala na lixeira.</td></tr>`;
    }
  } catch (e) {
    recordSystemIssue("Salas", "Falha ao atualizar lista de salas", e?.message || "Erro de rede", "error");
  }
}

function prefillResetPassword(email) {
  const input = document.getElementById("ctrlResetEmailInput");
  if (input) {
    input.value = email;
    controlSendPasswordReset();
  }
}

async function controlSendPasswordReset() {
  if (!isAdminUser() && !isModUser()) return toast("Sem permissão.");
  const email = String(document.getElementById("ctrlResetEmailInput")?.value || "").trim().toLowerCase();
  if (!email) return toast("Informe o e-mail.");
  const res = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
    method: "POST",
    headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, redirect_to: `${window.location.origin}/conta.html` })
  });
  if (isAdminUser()) recordAdminAuditAction(`Solicitou redefinição de senha para ${email}`);
  toast(res.ok ? `Link de redefinição enviado para ${email}.` : "Não foi possível enviar o link.");
}

async function controlAddModerator() {
  if (!isAdminUser()) return toast("Apenas Super Administrador (ADM) pode enviar convites ou criar cargos.");
  const email = String(document.getElementById("ctrlNewModInput")?.value || "").trim().toLowerCase();
  const chosenRole = String(document.getElementById("ctrlInviteRoleSelect")?.value || "operator");
  if (!email.includes("@")) return toast("E-mail inválido.");

  if (chosenRole === "operator") {
    loadOperatorInvites();
    operatorInvites.unshift({
      email,
      role: "operator",
      status: "pending",
      invitedBy: "Super Administrador (ADM)",
      createdAt: new Date().toLocaleString("pt-BR")
    });
    saveOperatorInvites();
    recordAdminAuditAction(`Enviou convite de Operador para ${email}`);
    document.getElementById("ctrlNewModInput").value = "";
    await refreshControlPanel();
    return toast(`🎟️ Convite de Operador enviado para ${email} (será ativado ao aceitar).`);
  }

  if (chosenRole === "moderator") {
    await fetch(`${SUPABASE_URL}/rest/v1/moderators`, {
      method: "POST",
      headers: { ...getHeaders(true), "Prefer": "resolution=merge-duplicates" },
      body: JSON.stringify({ email, added_by: authSession.user.id })
    }).catch(() => {});
    if (!moderatorsEmails.includes(email)) moderatorsEmails.push(email);
    recordAdminAuditAction(`Criou/cadastrou Moderador (GM) ${email}`);
  } else {
    loadOperatorInvites();
    operatorInvites.unshift({
      email,
      role: chosenRole,
      status: "accepted",
      invitedBy: "Super Administrador (ADM)",
      createdAt: new Date().toLocaleString("pt-BR")
    });
    saveOperatorInvites();
    recordAdminAuditAction(`Atribuiu cargo ${chosenRole} para ${email}`);
  }

  document.getElementById("ctrlNewModInput").value = "";
  await refreshControlPanel();
  toast(`Cargo ${chosenRole} configurado para ${email}.`);
}

async function controlToggleBotFlag() {
  if (!isAdminUser()) return;
  const next = !botTestAllowed;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global`, {
    method: "PATCH",
    headers: { ...getHeaders(true), "Prefer": "return=minimal" },
    body: JSON.stringify({ bot_test_enabled: next, updated_at: new Date().toISOString() })
  });
  if (res.ok) {
    botTestAllowed = next;
    recordAdminAuditAction(`${next ? "Ativou" : "Pausou"} Bot Server Test`);
    await refreshControlPanel();
  }
}

async function controlDeleteRoom(pin) {
  if (!isAdminUser()) return;
  await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=eq.${encodeURIComponent(pin)}`, {
    method: "DELETE",
    headers: getHeaders(false)
  }).catch(() => {});
  recordAdminAuditAction(`Excluiu sala ${pin}`);
  await refreshControlPanel();
  toast(`Sala ${pin} excluída.`);
}

async function controlClearRankingOnly() {
  if (!isAdminUser()) return;
  await fetch(`${SUPABASE_URL}/rest/v1/global_leaderboard?pontos_totais=gte.0`, {
    method: "DELETE",
    headers: getHeaders(false)
  }).catch(() => {});
  recordAdminAuditAction("Limpou ranking global");
  toast("Ranking global limpo.");
}

async function controlCloseAllRoomsAndClearRanking() {
  if (!isAdminUser()) return;
  if (!window.confirm("Excluir todas as salas e limpar o ranking global?")) return;
  await fetch(`${SUPABASE_URL}/rest/v1/salas?pin=not.is.null`, {
    method: "DELETE",
    headers: getHeaders(false)
  }).catch(() => {});
  await controlClearRankingOnly();
  recordAdminAuditAction("Encerrou todas as salas e limpou ranking global");
  await refreshControlPanel();
}

async function loadGlobalRankingTable() {
  const tbody = document.getElementById("homeRankingBody");
  if (!tbody) return;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/global_leaderboard?select=*&order=pontos_totais.desc&limit=10`, {
      cache: "no-store",
      headers: { "apikey": SUPABASE_KEY }
    });
    const rows = res.ok ? await res.json().catch(() => []) : [];
    if (!Array.isArray(rows) || !rows.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">Nenhuma pontuação registrada ainda.</td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map((r, i) => `
      <tr>
        <td><strong>#${i + 1}</strong></td>
        <td><strong>${r.nome}</strong></td>
        <td>${r.turma || "Geral"}</td>
        <td style="color:var(--gold); font-weight:900;">${r.pontos_totais || 0}</td>
        <td>${r.total_palavras || 0}</td>
        <td>${r.total_matematica || 0}</td>
      </tr>
    `).join("");
  } catch (e) {}
}

function prefillInviteLinkFromQueryOrPath() {
  try {
    const params = new URLSearchParams(window.location.search || "");
    const queryPin = String(params.get("sala") || params.get("pin") || "").trim().toUpperCase();
    const queryClass = String(params.get("turma") || params.get("cls") || "").trim();
    const pathMatch = String(window.location.pathname || "").match(/^\/sala\/([a-z0-9_-]+)$/i);
    const pin = queryPin || (pathMatch ? pathMatch[1].toUpperCase() : "");

    if (pin && !authSession) {
      openGateQuickCode(pin);
      const pinEl = document.getElementById("gateCodePin");
      if (pinEl) pinEl.value = pin;
      const clsEl = document.getElementById("gateCodeClass");
      if (clsEl && queryClass) clsEl.value = queryClass;
    }
  } catch (e) {}
}

window.addEventListener("popstate", async () => {
  handlingPopState = true;
  try {
    if (routeStack.length > 1) {
      routeStack.pop();
      const target = routeStack[routeStack.length - 1] || "/login";
      pushBackSentinel(target);
      await navigateToRoute(target, true, false);
    } else {
      const fallback = normalizePath(window.location.pathname || "/login");
      pushBackSentinel(fallback);
      await navigateToRoute(fallback, true, false);
    }
  } finally {
    handlingPopState = false;
  }
});

async function initPortal() {
  syncFullscreenButtonLabel();
  attachArenaPointerSelection();
  await loadSessionAndProfile();
  await loadPlatformState();
  checkPendingOperatorInviteForCurrentUser();
  updateOnlineCounterUi();

  const initialRoute = readInitialRoute();
  routeStack = [initialRoute];
  authLoadedOnce = true;

  const postAuthRoute = normalizePath(initialRoute);
  if (parseAdminSubRoute(postAuthRoute) && !canAccessControlPanel()) {
    toast("Acesso restrito a cargos autorizados.");
    await navigateToRoute("/", true, false);
  } else {
    await navigateToRoute(postAuthRoute, true, false);
  }

  prefillInviteLinkFromQueryOrPath();
  checkAndDisplayPendingNotifications();
  await restoreMatchIfSavedAfterReload();
}

initPortal();
