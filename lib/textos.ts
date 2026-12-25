import type { Lang } from "./idiomas";

const es = {
  siteTitle: "Zentux | Herramientas de juego para Windows",
  siteDescription:
    "Autoclicker, optimizador y cursores gratis para Windows. Pruébalos en la página y descarga Zentux v7, Optimizer Pro, Zentux v6 y Zentux Cursor.",
  shareDescription: "Autoclicker, optimizador y cursores gratis para Windows. Pruébalos en la propia página.",
  shareAlt: "Carrete de hilo rojo de Zentux con las cajas de sus programas",
  productsTitle: "Productos | Zentux",
  productsDescription: "Los programas gratis de Zentux para Windows: autoclicker, optimizador, macros y cursores.",
  signInDescription: "Entra con Discord para usar Zentux v7 y Optimizer Pro gratis.",

  mainNav: "Principal",
  language: "Idioma",
  products: "Productos",
  questions: "Preguntas",
  team: "Equipo",
  help: "Ayuda",
  menu: "Menú",
  close: "Cerrar",
  signIn: "Entrar",
  terms: "Términos",
  privacy: "Privacidad",
  footer: "Marca independiente de programas para Windows. No está afiliada a Microsoft, Roblox, Intel, AMD ni NVIDIA.",

  homeTitle: "Programas gratis para jugar mejor en Windows",
  homeText: "Toca uno para verlo y probarlo.",
  download: "Descargar",
  soon: "Próximamente",
  notYet: "Todavía no disponible",
  details: "Ver detalles",
  detailsVideo: "Ver detalles y video",
  allProducts: "Ver todos los productos",
  boxOf: (name: string) => `Caja de ${name}`,
  demoOf: (name: string) => `Demostración de ${name}`,
  freeLater: "Será gratis cuando salga",
  freeMembers: "Gratis para miembros de nuestro Discord",
  freeNoAccount: "Gratis, sin cuenta",
  version: (version: string) => `Versión ${version}`,

  ask: {
    title: "Pregunta lo que quieras",
    placeholder: "Escribe tu pregunta",
    send: "Enviar",
    thinking: "Pensando",
    note: "Responde una IA y puede equivocarse. Para hablar con el equipo:",
    limite: "Hiciste muchas preguntas seguidas. Espera un poco y vuelve a intentarlo.",
    diario: "Llegaste al máximo de preguntas de hoy. Vuelve mañana.",
    agotado: "Por hoy se acabaron las respuestas. Vuelve mañana o mira estas.",
    error: "No llegó la respuesta. Prueba otra vez.",
  },
  faq: [
    { q: "¿Zentux es gratis?", a: "Sí, todos los programas. No hay licencias ni pagos." },
    {
      q: "¿Qué necesito para abrir v7 y Optimizer Pro?",
      a: "Estar en el Discord de Zentux, que también es gratis. La primera vez, el programa abre esta página, entras con tu cuenta de Discord y listo. Zentux v6 y Cursor no piden cuenta.",
    },
    {
      q: "Tenía una licencia de pago, ¿qué hago?",
      a: "Ya no la necesitas. Si todavía te llega algún cobro, escríbenos por Discord para cancelarlo.",
    },
    {
      q: "¿Zentux siempre sube los FPS?",
      a: "No. Ninguna herramienta puede garantizarlo en todos los juegos. Zentux ayuda a preparar el equipo y a reducir lo que le quita recursos.",
    },
    {
      q: "¿Dónde pido ayuda?",
      a: "En nuestro Discord. Ahí te ayudamos con la instalación y cualquier problema con los programas.",
    },
  ],

  termsText: [
    {
      title: "Uso gratuito",
      text: "Los programas de Zentux son gratis. No necesitas licencia ni pago. Para usar Zentux v7 y Optimizer Pro tienes que iniciar sesión con Discord y ser miembro del servidor de Zentux. Podemos dejar de ofrecer o desactivar un programa en cualquier momento.",
    },
    {
      title: "Resultados",
      text: "Los resultados cambian según el equipo, el juego, los drivers y la versión de Windows. Zentux no garantiza un aumento concreto de FPS ni un resultado en el juego.",
    },
    {
      title: "Uso responsable",
      text: "No uses Zentux para dañar equipos, saltarte medidas de seguridad, atacar servicios o incumplir las normas de otros. Algunos juegos no permiten autoclickers ni macros: revisa sus reglas antes de usarlos.",
    },
    { title: "Ayuda", text: "Te ayudamos por los enlaces oficiales de esta página. El tiempo de respuesta puede variar." },
  ],
  privacyText: [
    {
      title: "Entrar con Discord",
      text: "Al entrar con Discord recibimos tu ID, tu nombre, tu foto y tus datos de miembro en el servidor de Zentux, solo para comprobar que estás en él. No vemos tu contraseña, tu correo ni tus otros servidores, y no guardamos esos datos en una base de datos: tu ID, nombre y foto quedan en una sesión de 30 días en tu navegador y en el programa.",
    },
    {
      title: "Servicios que usamos",
      text: "La página está alojada en Cloudflare y las descargas en GitHub. Los dos reciben datos técnicos de la conexión, como tu dirección IP. Zentux v7 y Optimizer Pro consultan GitHub para saber si hay una versión nueva y si el programa sigue disponible.",
    },
    {
      title: "Preguntas a la IA",
      text: "Lo que escribes se envía a la IA de Cloudflare para responderte. Zentux no guarda tus preguntas. Para limitar cuántas hace cada persona, guardamos durante un día un código creado a partir de tu dirección IP, no la dirección.",
    },
    {
      title: "Si antes compraste una licencia",
      text: "Los pagos los procesaron Stripe o PayPal, y ellos conservan el registro. Zentux no guarda los datos completos de tu tarjeta. Si tienes dudas sobre un cobro, escríbenos.",
    },
  ],

  groups: { direction: "Dirección", moderation: "Moderación" },
  roles: { director: "Director", headModerator: "Moderador principal" },
  bios: {
    CeroCee:
      "Decide el rumbo de Zentux y de cada programa. Convierte lo que pide la comunidad en prioridades y da el visto bueno a cada versión.",
    BeltranCee: "Organiza el trabajo del equipo, ayuda a definir las prioridades y cuida el crecimiento de Zentux a largo plazo.",
    DorixmCee: "Coordina a los moderadores, ayuda a los clientes y lleva las opiniones de la comunidad al equipo.",
  },
  personOn: (name: string, site: string) => `${name} en ${site}`,

  account: {
    doneTitle: "Listo, ya puedes jugar",
    doneText: "Entraste con Discord. Cierra esta pestaña y vuelve al programa.",
    joinTitle: "Te falta un paso",
    joinText: (app: string) =>
      `${app} es gratis para quienes están en nuestro Discord, y esta cuenta todavía no está. Únete y vuelve a esta página.`,
    join: "Unirme al Discord",
    joined: "Ya me uní",
    otherAccount: "Usar otra cuenta de Discord",
    member: "Miembro del Discord de Zentux",
    yourApps: "Tus programas",
    latest: (version: string) => `Última versión: ${version}`,
    signOut: "Cerrar sesión",
    title: "Entra con Discord",
    errorTitle: "No se pudo entrar",
    cancelledTitle: "No llegaste a entrar",
    text: "Zentux v7 y Optimizer Pro son gratis para quienes están en nuestro Discord.",
    errorText: "Discord no respondió como esperábamos. Prueba otra vez; si sigue igual, vuelve a abrir el programa.",
    go: "Continuar con Discord",
    again: "Probar otra vez",
    note: "Solo vemos tu nombre, tu foto y si estás en el servidor de Zentux.",
  },

  click: {
    title: "Pruébalo: cada clic es una puntada",
    restart: "Volver a empezar",
    hold: "Mantén pulsado",
    stop: "Parar",
    once: "Pulsa una vez",
    mode: "Modo",
    holdMode: "Mantener",
    toggleMode: "Alternar",
    speed: (n: number) => `${n} clics por segundo`,
    count: (n: number) => `${n} clics`,
    stitches: (n: number, total: number) => `${n} de ${total} puntadas bordadas`,
  },
  macro: {
    title: "Pruébalo: tú lo haces una vez y se repite solo",
    idle: "Dibuja en el recuadro y suelta",
    recording: "Grabando",
    playing: (n: number, total: number) => `Repitiendo ${n} de ${total}`,
    done: "Listo. Dibuja otra cosa cuando quieras",
    example: "Ver un ejemplo",
  },
  cursor: {
    title: "Pruébalo: elige un cursor de ejemplo y muévelo por aquí",
    legend: "Cursor de ejemplo",
    names: { aguja: "Aguja", mira: "Mira", boton: "Botón", flecha: "Flecha" } as Record<string, string>,
  },

  catalog: {
    v7: {
      title: "Zentux v7 | Autoclicker gratis para Windows",
      short: "Hace clic por ti",
      summary: "Un autoclicker que se adapta a cómo juegas: mantén pulsado o alterna, con las teclas que tú elijas.",
      details: [
        "Al abrirla, pulsa M para ver los controles.",
        "Modos Mantener y Alternar, con la tecla o el botón del mouse que elijas.",
        "Filtro para que solo haga clic en las aplicaciones que elijas.",
        "Modo Ahorro para que cargue menos el PC mientras juegas.",
        "Un perfil para cada juego, y perfiles que puedes compartir.",
      ],
    },
    optimizer: {
      title: "Zentux Optimizer Pro | Prepara tu PC para jugar",
      short: "Prepara tu PC para jugar",
      summary: "Prepara Windows antes de jugar. Limpia, revisa la memoria y controla qué se abre al encender el PC.",
      details: [
        "Limpieza y revisión de RAM.",
        "Control de los programas de inicio.",
        "Preparación del equipo antes de abrir un juego.",
        "Diagnóstico del sistema.",
      ],
    },
    macro: {
      title: "Zentux Macro | Grabador de macros para Windows",
      short: "Repite lo que haces",
      summary: "Graba lo que haces con el mouse y el teclado, y lo repite por ti. Lo estamos terminando.",
      details: [
        "Graba acciones de mouse y teclado.",
        "Las repite con más control que una macro básica.",
        "También será gratis cuando salga.",
      ],
    },
    v6: {
      title: "Zentux v6",
      short: "Autoclicker sencillo",
      summary: "El autoclicker sencillo. Lo descargas, lo abres y ya funciona.",
      details: ["Autoclick básico para tareas simples.", "No pide pago ni cuenta."],
    },
    cursor: {
      title: "Zentux Cursor",
      short: "Cambia tu cursor",
      summary: "Cambia el cursor en tus juegos y guarda tus favoritos en perfiles.",
      details: ["Cursores personalizados para tus juegos.", "Perfiles guardados y configuración rápida.", "No pide pago ni cuenta."],
    },
  },
};

export type Texts = typeof es;

const en: Texts = {
  siteTitle: "Zentux | Gaming tools for Windows",
  siteDescription:
    "Free autoclicker, optimizer and cursors for Windows. Try them on the page and download Zentux v7, Optimizer Pro, Zentux v6 and Zentux Cursor.",
  shareDescription: "Free autoclicker, optimizer and cursors for Windows. Try them right on the page.",
  shareAlt: "Zentux red thread spool with the boxes of its apps",
  productsTitle: "Products | Zentux",
  productsDescription: "Zentux's free apps for Windows: autoclicker, optimizer, macros and cursors.",
  signInDescription: "Sign in with Discord to use Zentux v7 and Optimizer Pro for free.",

  mainNav: "Main",
  language: "Language",
  products: "Products",
  questions: "Ask",
  team: "Team",
  help: "Help",
  menu: "Menu",
  close: "Close",
  signIn: "Sign in",
  terms: "Terms",
  privacy: "Privacy",
  footer: "Independent brand of apps for Windows. Not affiliated with Microsoft, Roblox, Intel, AMD or NVIDIA.",

  homeTitle: "Free apps for better gaming on Windows",
  homeText: "Tap one to see it and try it.",
  download: "Download",
  soon: "Coming soon",
  notYet: "Not available yet",
  details: "See details",
  detailsVideo: "See details and video",
  allProducts: "See all products",
  boxOf: (name) => `${name} box`,
  demoOf: (name) => `${name} demo`,
  freeLater: "It will be free when it comes out",
  freeMembers: "Free for members of our Discord",
  freeNoAccount: "Free, no account needed",
  version: (version) => `Version ${version}`,

  ask: {
    title: "Ask anything",
    placeholder: "Type your question",
    send: "Send",
    thinking: "Thinking",
    note: "Answers come from an AI and can be wrong. To talk to the team:",
    limite: "That's a lot of questions. Wait a bit and try again.",
    diario: "You've reached today's limit. Come back tomorrow.",
    agotado: "No more answers for today. Come back tomorrow or check these.",
    error: "The answer didn't arrive. Try again.",
  },
  faq: [
    { q: "Is Zentux free?", a: "Yes, every app. There are no licenses and no payments." },
    {
      q: "What do I need to open v7 and Optimizer Pro?",
      a: "To be in the Zentux Discord, which is also free. The first time, the app opens this page, you sign in with your Discord account and you're set. Zentux v6 and Cursor don't ask for an account.",
    },
    {
      q: "I had a paid license. What do I do?",
      a: "You don't need it anymore. If you're still being charged, message us on Discord so we can cancel it.",
    },
    {
      q: "Does Zentux always raise FPS?",
      a: "No. No tool can guarantee that in every game. Zentux helps you get your PC ready and cut down on what's using its resources.",
    },
    { q: "Where do I get help?", a: "On our Discord. We'll help you there with installing and with any problem with the apps." },
  ],

  termsText: [
    {
      title: "Free to use",
      text: "Zentux apps are free. You don't need a license or a payment. To use Zentux v7 and Optimizer Pro you have to sign in with Discord and be a member of the Zentux server. We can stop offering or disable an app at any time.",
    },
    {
      title: "Results",
      text: "Results vary depending on your PC, the game, the drivers and the version of Windows. Zentux doesn't guarantee a specific FPS increase or any result in the game.",
    },
    {
      title: "Responsible use",
      text: "Don't use Zentux to damage computers, bypass security measures, attack services or break other people's rules. Some games don't allow autoclickers or macros: check their rules before using them.",
    },
    { title: "Help", text: "We help you through the official links on this page. Response times may vary." },
  ],
  privacyText: [
    {
      title: "Signing in with Discord",
      text: "When you sign in with Discord we receive your ID, your name, your picture and your member details in the Zentux server, only to check that you're in it. We don't see your password, your email or your other servers, and we don't store that data in a database: your ID, name and picture stay in a 30-day session in your browser and in the app.",
    },
    {
      title: "Services we use",
      text: "The site is hosted on Cloudflare and the downloads on GitHub. Both receive technical connection data, such as your IP address. Zentux v7 and Optimizer Pro check GitHub to find out if there's a new version and if the app is still available.",
    },
    {
      title: "Questions to the AI",
      text: "What you type is sent to Cloudflare's AI to answer you. Zentux doesn't store your questions. To limit how many each person asks, we keep a code made from your IP address for one day, not the address itself.",
    },
    {
      title: "If you bought a license before",
      text: "Payments were processed by Stripe or PayPal, and they keep the records. Zentux doesn't store your full card details. If you have questions about a charge, message us.",
    },
  ],

  groups: { direction: "Leadership", moderation: "Moderation" },
  roles: { director: "Director", headModerator: "Head moderator" },
  bios: {
    CeroCee: "Decides where Zentux and each app are headed. Turns what the community asks for into priorities and signs off on every version.",
    BeltranCee: "Organizes the team's work, helps set priorities and looks after Zentux's long-term growth.",
    DorixmCee: "Coordinates the moderators, helps customers and brings the community's feedback to the team.",
  },
  personOn: (name, site) => `${name} on ${site}`,

  account: {
    doneTitle: "Done, you're ready to play",
    doneText: "You signed in with Discord. Close this tab and go back to the app.",
    joinTitle: "One step left",
    joinText: (app) => `${app} is free for people in our Discord, and this account isn't there yet. Join and come back to this page.`,
    join: "Join the Discord",
    joined: "I've joined",
    otherAccount: "Use another Discord account",
    member: "Member of the Zentux Discord",
    yourApps: "Your apps",
    latest: (version) => `Latest version: ${version}`,
    signOut: "Sign out",
    title: "Sign in with Discord",
    errorTitle: "Couldn't sign in",
    cancelledTitle: "You didn't finish signing in",
    text: "Zentux v7 and Optimizer Pro are free for people in our Discord.",
    errorText: "Discord didn't respond as expected. Try again; if it keeps happening, reopen the app.",
    go: "Continue with Discord",
    again: "Try again",
    note: "We only see your name, your picture and whether you're in the Zentux server.",
  },

  click: {
    title: "Try it: every click is a stitch",
    restart: "Start over",
    hold: "Press and hold",
    stop: "Stop",
    once: "Press once",
    mode: "Mode",
    holdMode: "Hold",
    toggleMode: "Toggle",
    speed: (n) => `${n} clicks per second`,
    count: (n) => `${n} clicks`,
    stitches: (n, total) => `${n} of ${total} stitches sewn`,
  },
  macro: {
    title: "Try it: do it once and it repeats by itself",
    idle: "Draw in the box and let go",
    recording: "Recording",
    playing: (n, total) => `Repeating ${n} of ${total}`,
    done: "Done. Draw something else whenever you like",
    example: "See an example",
  },
  cursor: {
    title: "Try it: pick a sample cursor and move it around here",
    legend: "Sample cursor",
    names: { aguja: "Needle", mira: "Crosshair", boton: "Button", flecha: "Arrow" },
  },

  catalog: {
    v7: {
      title: "Zentux v7 | Free autoclicker for Windows",
      short: "Clicks for you",
      summary: "An autoclicker that adapts to how you play: hold or toggle, with the keys you choose.",
      details: [
        "When you open it, press M to see the controls.",
        "Hold and Toggle modes, with the key or mouse button you choose.",
        "Filter so it only clicks in the apps you choose.",
        "Saver mode so it's lighter on your PC while you play.",
        "A profile for each game, and profiles you can share.",
      ],
    },
    optimizer: {
      title: "Zentux Optimizer Pro | Get your PC ready to play",
      short: "Gets your PC ready to play",
      summary: "Gets Windows ready before you play. Clean up, check memory and control what opens when you turn on your PC.",
      details: ["RAM cleanup and check.", "Control over startup apps.", "Gets your PC ready before you open a game.", "System diagnostics."],
    },
    macro: {
      title: "Zentux Macro | Macro recorder for Windows",
      short: "Repeats what you do",
      summary: "Records what you do with your mouse and keyboard, and repeats it for you. We're finishing it up.",
      details: ["Records mouse and keyboard actions.", "Repeats them with more control than a basic macro.", "It will also be free when it comes out."],
    },
    v6: {
      title: "Zentux v6",
      short: "Simple autoclicker",
      summary: "The simple autoclicker. Download it, open it and it just works.",
      details: ["Basic autoclicking for simple tasks.", "No payment or account needed."],
    },
    cursor: {
      title: "Zentux Cursor",
      short: "Change your cursor",
      summary: "Change the cursor in your games and save your favorites in profiles.",
      details: ["Custom cursors for your games.", "Saved profiles and quick setup.", "No payment or account needed."],
    },
  },
};

const pt: Texts = {
  siteTitle: "Zentux | Ferramentas de jogo para Windows",
  siteDescription:
    "Autoclicker, otimizador e cursores grátis para Windows. Teste na página e baixe o Zentux v7, o Optimizer Pro, o Zentux v6 e o Zentux Cursor.",
  shareDescription: "Autoclicker, otimizador e cursores grátis para Windows. Teste na própria página.",
  shareAlt: "Carretel de linha vermelha da Zentux com as caixas dos programas",
  productsTitle: "Produtos | Zentux",
  productsDescription: "Os programas grátis da Zentux para Windows: autoclicker, otimizador, macros e cursores.",
  signInDescription: "Entre com o Discord para usar o Zentux v7 e o Optimizer Pro de graça.",

  mainNav: "Principal",
  language: "Idioma",
  products: "Produtos",
  questions: "Perguntas",
  team: "Equipe",
  help: "Ajuda",
  menu: "Menu",
  close: "Fechar",
  signIn: "Entrar",
  terms: "Termos",
  privacy: "Privacidade",
  footer: "Marca independente de programas para Windows. Não é afiliada à Microsoft, Roblox, Intel, AMD nem NVIDIA.",

  homeTitle: "Programas grátis para jogar melhor no Windows",
  homeText: "Toque em um para ver e testar.",
  download: "Baixar",
  soon: "Em breve",
  notYet: "Ainda não disponível",
  details: "Ver detalhes",
  detailsVideo: "Ver detalhes e vídeo",
  allProducts: "Ver todos os produtos",
  boxOf: (name) => `Caixa do ${name}`,
  demoOf: (name) => `Demonstração do ${name}`,
  freeLater: "Será grátis quando sair",
  freeMembers: "Grátis para membros do nosso Discord",
  freeNoAccount: "Grátis, sem conta",
  version: (version) => `Versão ${version}`,

  ask: {
    title: "Pergunte o que quiser",
    placeholder: "Escreva sua pergunta",
    send: "Enviar",
    thinking: "Pensando",
    note: "Quem responde é uma IA e ela pode errar. Para falar com a equipe:",
    limite: "Você fez muitas perguntas seguidas. Espere um pouco e tente de novo.",
    diario: "Você chegou ao limite de perguntas de hoje. Volte amanhã.",
    agotado: "As respostas de hoje acabaram. Volte amanhã ou veja estas.",
    error: "A resposta não chegou. Tente de novo.",
  },
  faq: [
    { q: "A Zentux é grátis?", a: "Sim, todos os programas. Não há licenças nem pagamentos." },
    {
      q: "O que preciso para abrir o v7 e o Optimizer Pro?",
      a: "Estar no Discord da Zentux, que também é grátis. Na primeira vez, o programa abre esta página, você entra com sua conta do Discord e pronto. O Zentux v6 e o Cursor não pedem conta.",
    },
    {
      q: "Eu tinha uma licença paga. O que faço?",
      a: "Você não precisa mais dela. Se ainda chegar alguma cobrança, fale com a gente no Discord para cancelar.",
    },
    {
      q: "A Zentux sempre aumenta o FPS?",
      a: "Não. Nenhuma ferramenta pode garantir isso em todos os jogos. A Zentux ajuda a preparar o PC e a reduzir o que consome os recursos dele.",
    },
    { q: "Onde peço ajuda?", a: "No nosso Discord. Lá ajudamos com a instalação e com qualquer problema nos programas." },
  ],

  termsText: [
    {
      title: "Uso gratuito",
      text: "Os programas da Zentux são grátis. Você não precisa de licença nem de pagamento. Para usar o Zentux v7 e o Optimizer Pro, é preciso entrar com o Discord e ser membro do servidor da Zentux. Podemos deixar de oferecer ou desativar um programa a qualquer momento.",
    },
    {
      title: "Resultados",
      text: "Os resultados variam conforme o PC, o jogo, os drivers e a versão do Windows. A Zentux não garante um aumento específico de FPS nem um resultado no jogo.",
    },
    {
      title: "Uso responsável",
      text: "Não use a Zentux para danificar computadores, burlar medidas de segurança, atacar serviços ou descumprir as regras de outros. Alguns jogos não permitem autoclickers nem macros: confira as regras deles antes de usar.",
    },
    { title: "Ajuda", text: "Ajudamos pelos links oficiais desta página. O tempo de resposta pode variar." },
  ],
  privacyText: [
    {
      title: "Entrar com o Discord",
      text: "Quando você entra com o Discord, recebemos seu ID, seu nome, sua foto e seus dados de membro no servidor da Zentux, só para confirmar que você está nele. Não vemos sua senha, seu e-mail nem seus outros servidores, e não guardamos esses dados em um banco de dados: seu ID, nome e foto ficam em uma sessão de 30 dias no seu navegador e no programa.",
    },
    {
      title: "Serviços que usamos",
      text: "A página está hospedada na Cloudflare e os downloads no GitHub. Os dois recebem dados técnicos da conexão, como seu endereço IP. O Zentux v7 e o Optimizer Pro consultam o GitHub para saber se há uma versão nova e se o programa continua disponível.",
    },
    {
      title: "Perguntas para a IA",
      text: "O que você escreve é enviado para a IA da Cloudflare para responder. A Zentux não guarda suas perguntas. Para limitar quantas cada pessoa faz, guardamos por um dia um código criado a partir do seu endereço IP, não o endereço.",
    },
    {
      title: "Se você já comprou uma licença",
      text: "Os pagamentos foram processados pela Stripe ou pelo PayPal, e eles mantêm o registro. A Zentux não guarda os dados completos do seu cartão. Se tiver dúvidas sobre uma cobrança, fale com a gente.",
    },
  ],

  groups: { direction: "Direção", moderation: "Moderação" },
  roles: { director: "Diretor", headModerator: "Moderador principal" },
  bios: {
    CeroCee: "Define o rumo da Zentux e de cada programa. Transforma o que a comunidade pede em prioridades e aprova cada versão.",
    BeltranCee: "Organiza o trabalho da equipe, ajuda a definir as prioridades e cuida do crescimento da Zentux a longo prazo.",
    DorixmCee: "Coordena os moderadores, ajuda os clientes e leva as opiniões da comunidade para a equipe.",
  },
  personOn: (name, site) => `${name} no ${site}`,

  account: {
    doneTitle: "Pronto, já pode jogar",
    doneText: "Você entrou com o Discord. Feche esta aba e volte para o programa.",
    joinTitle: "Falta um passo",
    joinText: (app) => `O ${app} é grátis para quem está no nosso Discord, e esta conta ainda não está. Entre no servidor e volte para esta página.`,
    join: "Entrar no servidor",
    joined: "Já entrei",
    otherAccount: "Usar outra conta do Discord",
    member: "Membro do Discord da Zentux",
    yourApps: "Seus programas",
    latest: (version) => `Última versão: ${version}`,
    signOut: "Sair da conta",
    title: "Entre com o Discord",
    errorTitle: "Não foi possível entrar",
    cancelledTitle: "Você não terminou de entrar",
    text: "O Zentux v7 e o Optimizer Pro são grátis para quem está no nosso Discord.",
    errorText: "O Discord não respondeu como esperado. Tente de novo; se continuar, abra o programa outra vez.",
    go: "Continuar com o Discord",
    again: "Tentar de novo",
    note: "Só vemos seu nome, sua foto e se você está no servidor da Zentux.",
  },

  click: {
    title: "Teste: cada clique é um ponto",
    restart: "Começar de novo",
    hold: "Segure pressionado",
    stop: "Parar",
    once: "Pressione uma vez",
    mode: "Modo",
    holdMode: "Segurar",
    toggleMode: "Alternar",
    speed: (n) => `${n} cliques por segundo`,
    count: (n) => `${n} cliques`,
    stitches: (n, total) => `${n} de ${total} pontos bordados`,
  },
  macro: {
    title: "Teste: você faz uma vez e ele repete sozinho",
    idle: "Desenhe no quadro e solte",
    recording: "Gravando",
    playing: (n, total) => `Repetindo ${n} de ${total}`,
    done: "Pronto. Desenhe outra coisa quando quiser",
    example: "Ver um exemplo",
  },
  cursor: {
    title: "Teste: escolha um cursor de exemplo e mova por aqui",
    legend: "Cursor de exemplo",
    names: { aguja: "Agulha", mira: "Mira", boton: "Botão", flecha: "Seta" },
  },

  catalog: {
    v7: {
      title: "Zentux v7 | Autoclicker grátis para Windows",
      short: "Clica por você",
      summary: "Um autoclicker que se adapta ao seu jeito de jogar: segure ou alterne, com as teclas que você escolher.",
      details: [
        "Ao abrir, pressione M para ver os controles.",
        "Modos Segurar e Alternar, com a tecla ou o botão do mouse que você escolher.",
        "Filtro para clicar só nos aplicativos que você escolher.",
        "Modo Economia para pesar menos no PC enquanto você joga.",
        "Um perfil para cada jogo, e perfis que você pode compartilhar.",
      ],
    },
    optimizer: {
      title: "Zentux Optimizer Pro | Prepare seu PC para jogar",
      short: "Prepara seu PC para jogar",
      summary: "Prepara o Windows antes de jogar. Limpe, verifique a memória e controle o que abre ao ligar o PC.",
      details: [
        "Limpeza e verificação de RAM.",
        "Controle dos programas de inicialização.",
        "Preparação do PC antes de abrir um jogo.",
        "Diagnóstico do sistema.",
      ],
    },
    macro: {
      title: "Zentux Macro | Gravador de macros para Windows",
      short: "Repete o que você faz",
      summary: "Grava o que você faz com o mouse e o teclado, e repete por você. Estamos finalizando.",
      details: ["Grava ações de mouse e teclado.", "Repete com mais controle que uma macro básica.", "Também será grátis quando sair."],
    },
    v6: {
      title: "Zentux v6",
      short: "Autoclicker simples",
      summary: "O autoclicker simples. É só baixar, abrir e usar.",
      details: ["Autoclique básico para tarefas simples.", "Não pede pagamento nem conta."],
    },
    cursor: {
      title: "Zentux Cursor",
      short: "Mude seu cursor",
      summary: "Mude o cursor nos seus jogos e salve seus favoritos em perfis.",
      details: ["Cursores personalizados para seus jogos.", "Perfis salvos e configuração rápida.", "Não pede pagamento nem conta."],
    },
  },
};

export const texts: Record<Lang, Texts> = { es, en, pt };
