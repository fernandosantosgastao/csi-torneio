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
const PENALTY_DEFAULT_MS = 60000;
const RESTORE_WINDOW_DAYS = 30;
const RESTORE_WINDOW_MS = RESTORE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
const SLOW_LATENCY_THRESHOLD_MS = 1400;

const DEFAULT_24H_ROOMS = [
  { pin: "A24H", label: "Arena 24h • Alfa", storyIdx: 0 },
  { pin: "B24H", label: "Arena 24h • Beta", storyIdx: 1 },
  { pin: "C24H", label: "Arena 24h • Gama", storyIdx: 2 },
  { pin: "D24H", label: "Arena 24h • Delta", storyIdx: 3 }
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

let authSession = null;
let currentProfile = null;
let moderatorsEmails = [];
let botTestAllowed = false;
let authLoadedOnce = false;
let gateSignupMode = false;
let routeStack = [];
let handlingPopState = false;

let activeRoomPin = "";
let activeRoomState = null;
let activeRoomMeta = null;
let activePlayerNick = "";
let activePlayerClass = "Geral";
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

const systemIssuesLog = [];
const auditFindings = [];
let lastMeasuredLatencyMs = 0;
let lastHealthLevel = "online";
let lastHealthSummary = "Sistema operacional e conectado.";

function addUniqueFinding(targetList, finding) {
  const exists = targetList.some(
    item => item.area === finding.area && item.title === finding.title
  );
  if (!exists) targetList.push(finding);
}

function recordSystemIssue(category, summary, detail = "", severity = "error") {
  const entry = {
    time: new Date().toLocaleTimeString("pt-BR"),
    category,
    severity,
    summary,
    detail: detail ? String(detail).slice(0, 700) : ""
  };
  const last = systemIssuesLog[0];
  if (!last || last.summary !== entry.summary || last.detail !== entry.detail) {
    systemIssuesLog.unshift(entry);
    if (systemIssuesLog.length > 50) systemIssuesLog.length = 50;
  }
  if (severity === "error") {
    updateSystemHealthIndicator("error", `🔴 PROBLEMA: ${summary}`);
  }
  renderDiagnosticsBox();
}

function updateSystemHealthIndicator(level, customLabel = "") {
  lastHealthLevel = level;
  const pill = document.getElementById("systemHealthPill");
  if (!pill) return;

  pill.classList.remove("status-slow", "status-error");

  if (!navigator.onLine) {
    lastHealthLevel = "error";
    lastHealthSummary = "Sem conexão com a internet no dispositivo.";
    pill.classList.add("status-error");
    pill.textContent = "🔴 SEM REDE";
    renderDiagnosticsBox();
    return;
  }

  if (level === "error") {
    lastHealthSummary = customLabel || "Falha detectada no sistema, segurança ou banco de dados.";
    pill.classList.add("status-error");
    pill.textContent = "🔴 PROBLEMA";
  } else if (level === "slow") {
    lastHealthSummary = customLabel || `Conexão lenta (${lastMeasuredLatencyMs} ms).`;
    pill.classList.add("status-slow");
    pill.textContent = "🟡 LENTO";
  } else {
    lastHealthSummary = customLabel || `Online e estável (${lastMeasuredLatencyMs || 120} ms).`;
    pill.textContent = "🟢 ONLINE";
  }

  renderDiagnosticsBox();
}

function auditClientSecurityAndDom() {
  const findings = [];

  const requiredDomIds = [
    "routeLoginGate", "routeHome", "routeSalasOnline", "routeCreateClass",
    "routeControlPanel", "activeArenaSection", "arenaWsGrid", "grammarQuizModal", "twoMinMathModal"
  ];
  const missingDom = requiredDomIds.filter(id => !document.getElementById(id));
  if (missingDom.length) {
    addUniqueFinding(findings, {
      severity: "ERRO / BUG",
      area: "Funcionamento / DOM",
      title: `Elementos ausentes no HTML: ${missingDom.join(", ")}`,
      explanation: "Sem esses elementos no index.html, telas, modais ou o tabuleiro 14x14 podem não abrir ou quebrar."
    });
  }

  if (authSession?.access_token) {
    try {
      const payloadPart = authSession.access_token.split(".")[1];
      if (payloadPart) {
        const decoded = JSON.parse(atob(payloadPart.replace(/-/g, "+").replace(/_/g, "/")));
        if (decoded?.exp && Date.now() >= decoded.exp * 1000) {
          addUniqueFinding(findings, {
            severity: "SEGURANÇA / SESSÃO",
            area: "Token Expirado",
            title: "Token de autenticação expirado na sessão atual",
            explanation: "Operações autenticadas podem falhar com HTTP 401 até renovar ou fazer login novamente."
          });
        }
      }
    } catch (e) {}
  }

  if (activeRoomPin && activeRoomState) {
    if (!Array.isArray(activeRoomState.grid) || activeRoomState.grid.length !== GRID_SIZE) {
      addUniqueFinding(findings, {
        severity: "BUG / ESTADO",
        area: "Grade do Jogo",
        title: `Grade inválida ou ausente na sala ${activeRoomPin}`,
        explanation: "A grade da sala não possui 14 linhas; o tabuleiro pode falhar ao renderizar ou validar palavras."
      });
    }
    if (typeof activeRoomState.mathCycleStartMs !== "number" || activeRoomState.mathCycleStartMs <= 0) {
      addUniqueFinding(findings, {
        severity: "BUG / CRONÔMETRO",
        area: "Sincronização de Tempo",
        title: `Cronômetro compartilhado sem mathCycleStartMs válido na sala ${activeRoomPin}`,
        explanation: "Sem o marco de início persistido na sala, o tempo da questão de matemática pode divergir entre aparelhos."
      });
    }
  }

  if (!window.supabase?.createClient) {
    addUniqueFinding(findings, {
      severity: "ERRO / REALTIME",
      area: "Comunicação em Tempo Real",
      title: "SDK Supabase Realtime não carregado",
      explanation: "Eventos da sala não chegarão via WebSocket instantâneo; a tela dependerá de buscas HTTP."
    });
  }

  return findings;
}

async function auditSupabaseEndpointsAndDataLeakage() {
  const findings = [];
  const t0 = performance.now();

  try {
    const cfgRes = await fetch(`${SUPABASE_URL}/rest/v1/platform_config?id=eq.global&select=bot_test_enabled`, {
      cache: "no-store",
      headers: { "apikey": SUPABASE_KEY }
    });
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    if (!cfgRes.ok) {
      addUniqueFinding(findings, {
        severity: "ERRO / BANCO",
        area: "platform_config",
        title: `Falha HTTP ${cfgRes.status} ao consultar platform_config`,
        explanation: "A tabela de configuração global retornou erro ou bloqueio de permissão."
      });
    }
  } catch (err) {
    lastMeasuredLatencyMs = Math.round(performance.now() - t0);
    addUniqueFinding(findings, {
      severity: "ERRO / REDE",
      area: "Conexão Supabase",
      title: `Falha de rede ao acessar o Supabase: ${err?.message || "erro desconhecido"}`,
      explanation: "Sem comunicação com o Supabase, salas, placar e login online não funcionam."
    });
    return findings;
  }

  const rpcCheck = await fetch(`${SUPABASE_URL}/rest/v1/rpc/claim_word_atomic`, {
    method: "POST",
    cache: "no-store",
    headers: getHeaders(true),
    body: JSON.stringify({
      p_pin: "PING",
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
      explanation: "A função existe no PostgreSQL, mas a chamada via API REST falhou ou ainda não propagou no cache. Confirme o deploy do app.js e rode NOTIFY pgrst, 'reload schema'; no SQL Editor."
    });
  }

  const sensitiveChecks = [
    {
      table: "profiles",
      url: `${SUPABASE_URL}/rest/v1/profiles?select=id,email,role&limit=5`,
      leakRisk: "VAZAMENTO DE DADOS PESSOAIS",
      desc: "A tabela profiles retornou dados sem autenticação. Confirme se o RLS bloqueia leitura anônima de perfis."
    },
    {
      table: "moderators",
      url: `${SUPABASE_URL}/rest/v1/moderators?select=email&limit=5`,
      leakRisk: "EXPOSIÇÃO DE SEGURANÇA",
      desc: "A lista de e-mails de moderadores ficou visível sem autenticação."
    }
  ];

  for (const chk of sensitiveChecks) {
    try {
      const r = await fetch(chk.url, { cache: "no-store", headers: { "apikey": SUPABASE_KEY } });
      if (r.ok) {
        const data = await r.json().catch(() => []);
        if (Array.isArray(data) && data.length > 0) {
          addUniqueFinding(findings, {
            severity: `ALERTA • ${chk.leakRisk}`,
            area: `Tabela ${chk.table}`,
            title: `${data.length} registro(s) visível(is) em ${chk.table} sem autenticação`,
            explanation: chk.desc
          });
        }
      }
    } catch (e) {}
  }

  return findings;
}

function buildDiagnosticsText() {
  const combined = [];
  auditFindings.forEach(item => addUniqueFinding(combined, item));

  if (!navigator.onLine) {
    addUniqueFinding(combined, {
      severity: "ERRO / REDE",
      area: "Internet",
      title: "Dispositivo sem conexão com a internet",
      explanation: "O navegador está offline; requisições ao banco e atualizações em tempo real não serão enviadas."
    });
  }

  if (lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS) {
    addUniqueFinding(combined, {
      severity: "LENTIDÃO",
      area: "Latência de Rede/Banco",
      title: `Tempo de resposta alto: ${lastMeasuredLatencyMs} ms`,
      explanation: "Respostas acima de 1400 ms indicam rede instável ou sobrecarga de requisições, podendo atrasar salas com muitos alunos."
    });
  }

  const lines = [
    "=== RELATÓRIO COMPLETO DE DIAGNÓSTICO E SEGURANÇA — CSI TORNEIO ===",
    `Data/Hora: ${new Date().toLocaleString("pt-BR")}`,
    `Rota: ${window.location.pathname || "/"}`,
    `Indicador atual: ${lastHealthLevel.toUpperCase()} (${lastHealthSummary})`,
    `Latência: ${lastMeasuredLatencyMs ? `${lastMeasuredLatencyMs} ms` : "não medida"}`,
    `Sala ativa: ${activeRoomPin || "nenhuma"} | Jogador: ${activePlayerNick || "nenhum"}`,
    `Sessão: ${authSession?.user?.email || "anônimo/código"} | Role: ${currentProfile?.role || "nenhum"}`,
    ""
  ];

  lines.push(`--- AUDITORIA DE FUNCIONAMENTO, BUGS, SEGURANÇA E VAZAMENTO (${combined.length}) ---`);
  if (!combined.length) {
    lines.push("Nenhum bug, falha de segurança ou vazamento evidente detectado na verificação atual.");
  } else {
    combined.forEach((f, idx) => {
      lines.push(`${idx + 1}. [${f.severity}] (${f.area}) ${f.title}`);
      lines.push(`   O que significa / risco: ${f.explanation}`);
    });
  }

  lines.push("");
  lines.push(`--- LOG DE ERROS OCORRIDOS NA SESSÃO (${systemIssuesLog.length}) ---`);
  if (!systemIssuesLog.length) {
    lines.push("Nenhum erro capturado durante o uso desta sessão.");
  } else {
    systemIssuesLog.forEach((iss, i) => {
      lines.push(`[${i + 1}] ${iss.time} | ${iss.severity.toUpperCase()} | ${iss.category}: ${iss.summary}`);
      if (iss.detail) {
        lines.push(`    Detalhe: ${iss.detail}`);
      }
    });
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
    const domAndSec = auditClientSecurityAndDom();
    domAndSec.forEach(item => addUniqueFinding(auditFindings, item));

    if (!navigator.onLine) {
      updateSystemHealthIndicator("error", "Sem conexão com a internet.");
      if (showFeedbackToast) toast("🔴 Sem conexão com a internet.");
      return;
    }

    const dbAndLeak = await auditSupabaseEndpointsAndDataLeakage();
    dbAndLeak.forEach(item => addUniqueFinding(auditFindings, item));

    const hasCritical = auditFindings.some(f => f.severity.includes("ERRO") || f.severity.includes("VAZAMENTO") || f.severity.includes("BUG"));
    const hasWarning = auditFindings.some(f => f.severity.includes("ALERTA") || f.severity.includes("SEGURANÇA") || f.severity.includes("LENTIDÃO"));

    if (hasCritical) {
      updateSystemHealthIndicator("error", `${auditFindings.length} ponto(s) crítico(s)/alerta(s) encontrado(s).`);
      if (showFeedbackToast) toast("🔴 Problemas ou alertas encontrados no diagnóstico.");
    } else if (hasWarning || lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS) {
      updateSystemHealthIndicator("slow", lastMeasuredLatencyMs >= SLOW_LATENCY_THRESHOLD_MS ? `Conexão lenta (${lastMeasuredLatencyMs} ms).` : "Atenção de segurança/latência.");
      if (showFeedbackToast) toast("🟡 Atenção ou lentidão detectada no diagnóstico.");
    } else {
      updateSystemHealthIndicator("online", `Online e sem falhas críticas (${lastMeasuredLatencyMs || 120} ms).`);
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
      toast("📋 Relatório completo de diagnóstico copiado!");
      return;
    }
  } catch (e) {}

  const ta = document.createElement("textarea");
  ta.value = txt;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  ta.remove();
  toast("📋 Relatório completo de diagnóstico copiado!");
}

function clearDiagnosticsHistory() {
  systemIssuesLog.length = 0;
  auditFindings.length = 0;
  renderDiagnosticsBox();
  toast("Histórico de diagnóstico limpo.");
}

window.addEventListener("error", (event) => {
  recordSystemIssue(
    "Erro de Script (JS)",
    event?.message || "Erro inesperado no JavaScript",
    `Arquivo: ${event?.filename || "desconhecido"} • Linha: ${event?.lineno || "?"} • Pode impedir o funcionamento de algum botão ou modal.`,
    "error"
  );
});

window.addEventListener("unhandledrejection", (event) => {
  const reasonMsg = event?.reason?.message || String(event?.reason || "Promessa rejeitada sem tratamento");
  recordSystemIssue(
    "Falha Assíncrona",
    reasonMsg,
    "Uma operação em segundo plano (rede, banco ou autenticação) falhou sem resposta esperada.",
    "error"
  );
});

window.addEventListener("online", () => {
  runSystemHealthCheck(false);
});

window.addEventListener("offline", () => {
  updateSystemHealthIndicator("error", "Dispositivo offline.");
});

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
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

function savePendingMathSession() {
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
  if (!activeRoomPin || !activePlayerNick) return false;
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
  const match = clean.match(/^\/salas-online\/([a-z0-9-]+)$/i);
  if (!match) return null;
  const slug = match[1].toLowerCase();
  const pinMatch = slug.match(/^([a-z0-9]{4})(?:-|$)/i);
  const pin = pinMatch ? pinMatch[1].toUpperCase() : "";
  return { slug, pin };
}

function toggleMobileNavDrawer(forceClose = false) {
  const nav = document.getElementById("mainNavPills");
  const backdrop = document.getElementById("mobileNavBackdrop");
  if (!nav) return;
  if (forceClose) {
    nav.classList.remove("mobile-open");
    backdrop?.classList.remove("open");
  } else {
    const nextOpen = !nav.classList.toggle("mobile-open");
    nav.classList.toggle("mobile-open", nextOpen);
    backdrop?.classList.toggle("open", nextOpen);
  }
}

function syncFullscreenButtonLabel() {
  const btn = document.getElementById("btnFullscreenToggle");
  if (!btn) return;
  const active = !!(document.fullscreenElement || document.webkitFullscreenElement);
  btn.textContent = active ? "🗗 Sair Tela Cheia" : "⛶ Tela Cheia";
}

async function toggleFullscreenMode() {
  try {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      const root = document.documentElement;
      if (root.requestFullscreen) {
        await root.requestFullscreen();
      } else if (root.webkitRequestFullscreen) {
        await root.webkitRequestFullscreen();
      } else {
        toast("Use F11 no teclado para alternar tela cheia neste navegador.");
      }
    } else if (document.exitFullscreen) {
      await document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      await document.webkitExitFullscreen();
    }
  } catch (e) {
    toast("Use F11 no teclado para alternar tela cheia.");
  } finally {
    syncFullscreenButtonLabel();
  }
}

document.addEventListener("fullscreenchange", syncFullscreenButtonLabel);
document.addEventListener("webkitfullscreenchange", syncFullscreenButtonLabel);

function saveActiveMatchContext(extra = {}) {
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
  if (titleEl) titleEl.textContent = gateSignupMode ? "✨ Criar uma Conta" : "🔐 Fazer Login";
  if (btnEl) btnEl.textContent = gateSignupMode ? "Criar Conta e Entrar" : "Entrar na Conta";
}

async function submitGateQuickCode() {
  const nick = String(document.getElementById("gateCodeName")?.value || "").trim();
  const cls = String(document.getElementById("gateCodeClass")?.value || "Geral").trim() || "Geral";
  const pin = String(document.getElementById("gateCodePin")?.value || "").trim().toUpperCase();
  if (!nick) return toast("Digite seu nome.");
  if (!/^[A-Z0-9]{4}$/.test(pin)) return toast("Digite o PIN de 4 letras.");

  await enterRoomByQuickCode({ nick, cls, pin });
}

async function submitGateAccount() {
  const email = String(document.getElementById("gateAuthEmail")?.value || "").trim().toLowerCase();
  const password = String(document.getElementById("gateAuthPassword")?.value || "");
  if (!email || password.length < 6) return toast("Informe e-mail e senha (mínimo 6 caracteres).");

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
  toast(gateSignupMode ? "Conta criada com sucesso!" : "Login realizado com sucesso!");
  await navigateToRoute("/");
}

function getHeaders(json = false) {
  const h = { "apikey": SUPABASE_KEY };
  if (authSession?.access_token) h["Authorization"] = `Bearer ${authSession.access_token}`;
  if (json) h["Content-Type"] = "application/json";
  return h;
}

function isAdminUser() {
  return !!(authSession && currentProfile && currentProfile.role === "admin");
}

function isModUser() {
  if (!authSession) return false;
  if (isAdminUser()) return true;
  const em = String(currentProfile?.email || authSession.user?.email || "").trim().toLowerCase();
  return !!(em && moderatorsEmails.includes(em));
}

function canAccessControlPanel() {
  return isAdminUser() || isModUser();
}

function canAccessTeacherGenerator() {
  if (!authSession) return false;
  if (isAdminUser() || isModUser()) return true;
  return currentProfile?.role === "teacher" || currentProfile?.subscription_status === "active" || currentProfile?.subscription_status === "trial";
}

function isMasterBlockedRoom(meta = activeRoomMeta, state = activeRoomState) {
  return !!(meta?.admin_deleted || meta?.admin_locked || state?.adminDeleted || state?.adminLocked);
}

function canTeacherManageRoom(row) {
  if (!authSession || !row) return false;
  if (isAdminUser()) return true;
  const myId = authSession.user?.id;
  if (!myId || row.owner_id !== myId) return false;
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
    return false;
  }
  return true;
}

function kickStudentToCodeLobby(reasonMsg = "A sala foi encerrada pelo professor.") {
  if (twoMinTimerInterval) clearInterval(twoMinTimerInterval);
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
  openGateQuickCode(lastPin);
  toast(reasonMsg);
}

function syncEliminationPenaltyUi() {
  const banner = document.getElementById("arenaElimPenaltyBanner");
  const playable = document.getElementById("arenaPlayableContent");
  const clockEl = document.getElementById("arenaElimClock");
  const descEl = document.getElementById("arenaElimPenaltyDesc");
  const recompBtn = document.getElementById("btnStartRecomposition");

  const me = getCurrentPlayerRecord();
  if (!me) {
    banner?.classList.add("hidden");
    playable?.classList.remove("arena-locked-overlay");
    return;
  }

  if (me.eliminatedPermanent) {
    banner?.classList.remove("hidden");
    playable?.classList.add("arena-locked-overlay");
    if (clockEl) clockEl.textContent = "ELIMINADO";
    if (descEl) {
      descEl.textContent = "Você falhou na recomposição de 3 exercícios e foi eliminado definitivamente desta partida.";
    }
    recompBtn?.classList.add("hidden");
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
      descEl.textContent = `Você entrou em recomposição/recuperação. Resolva 3 exercícios de matemática para voltar ao jogo (tempo restante: ${mm}:${ss}). Se errar, será eliminado definitivamente.`;
    }
    recompBtn?.classList.remove("hidden");
  } else {
    banner?.classList.add("hidden");
    playable?.classList.remove("arena-locked-overlay");
    recompBtn?.classList.add("hidden");
  }
}

function updateNavVisibility() {
  const canCtrl = canAccessControlPanel();
  document.getElementById("navControlPanelBtn")?.classList.toggle("hidden", !canCtrl);
  const homeAdminCard = document.getElementById("homeAdminCard");
  if (homeAdminCard) homeAdminCard.style.display = canCtrl ? "flex" : "none";
}

function normalizePath(pathname) {
  const p = String(pathname || "/").replace(/\/+$/, "") || "/";
  if (p === "/index.html") return "/";
  if (extractRoomSlugInfo(p)) return p;
  if (VALID_ROUTES.includes(p)) return p;
  return "/";
}

function readInitialRoute() {
  const rawPath = String(window.location.pathname || "/").replace(/\/+$/, "") || "/";
  if (extractRoomSlugInfo(rawPath)) {
    return rawPath;
  }
  if (rawPath === "/") {
    try {
      const saved = normalizePath(localStorage.getItem(LAST_ROUTE_KEY) || "/login");
      if (saved && saved !== "/" && saved !== "/login" && !extractRoomSlugInfo(saved)) {
        return saved;
      }
    } catch (e) {}
    return "/login";
  }
  return normalizePath(rawPath);
}

function showRouteSection(route) {
  toggleMobileNavDrawer(true);
  const isRoomSlugRoute = !!extractRoomSlugInfo(route);
  document.body.classList.toggle("login-gate-active", route === "/login");
  document.querySelectorAll(".route-view").forEach(sec => sec.classList.add("hidden"));
  if (!isRoomSlugRoute) {
    document.getElementById("activeArenaSection")?.classList.add("hidden");
  }

  document.getElementById("navLoginBtn")?.classList.toggle("active", route === "/login");
  document.getElementById("navHomeBtn")?.classList.toggle("active", route === "/");
  document.getElementById("navSalas24hBtn")?.classList.toggle("active", route === "/salas-online" || isRoomSlugRoute);
  document.getElementById("navCreateClassBtn")?.classList.toggle("active", route === "/gerador-de-salas");
  document.getElementById("navControlPanelBtn")?.classList.toggle("active", route === "/painel-de-controle");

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
  } else if (route === "/painel-de-controle") {
    document.getElementById("routeControlPanel")?.classList.remove("hidden");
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

async function navigateToRoute(targetPath, replaceState = false) {
