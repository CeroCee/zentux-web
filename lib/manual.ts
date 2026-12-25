import type { Lang } from "./idiomas";

/**
 * Cómo se usan de verdad los programas, sacado de su código (v7 1.1.4 y Optimizer 1.0.81).
 * Si cambia una pantalla o un botón en una versión nueva, hay que cambiarlo también aquí.
 * Los nombres de los botones van en el idioma de quien pregunta; el resto, en inglés para la IA.
 */
const names = (lang: Lang) => (es: string, en: string, pt: string) => `"${{ es, en, pt }[lang]}"`;

export function manualV7(lang: Lang) {
  const n = names(lang);
  const settings = n("Ajustes", "Settings", "Ajustes");
  const change = n("Cambiar", "Change", "Mudar");
  const remove = n("Quitar", "Remove", "Remover");
  const games = n("Juegos", "Games", "Jogos");
  const screen = n("Pantalla", "Screen", "Tela");
  const music = n("Música", "Music", "Música");
  const saver = n("Modo Ahorro", "Saver Mode", "Modo Economia");
  return `ZENTUX V7, HOW IT WORKS
Two places in the app:
- Controls: press the M key with the Zentux window in front (or ${n("Ver controles", "Show controls", "Ver controles")}). M again hides them.
- ${settings}: click the word "Zentux" at the top center of the window. Esc goes back or closes.
First steps: 1. Open v7 and press ${n("Entrar con Discord", "Sign in with Discord", "Entrar com o Discord")}; finish in the browser. You must be in the Zentux Discord. 2. Press M. 3. Set the speed, the mode and the key. 4. Go to the game and press the key.
Controls:
- ${n("Clics por segundo", "Clicks per second", "Cliques por segundo")}: type a number or use the arrows. From 1 to 250. Default 12. Always left click. More clicks than the game has frames are wasted and lower its FPS.
- Mode ${n("Mantener", "Hold", "Segurar")}: clicks while the key is held down. Mode ${n("Alternar", "Toggle", "Alternar")} (default): press once to start, again to stop.
- ${n("Tecla para clicar", "Click key", "Tecla para clicar")}: default F6. ${change}, then press a key or mouse button. ${remove} leaves it with none.
- ${n("Estado", "Status", "Estado")}: the main switch that turns the autoclicker on or off. It can have its own key (keyboard or side mouse button), different from the click key; none by default.
It never clicks while the Zentux window is in front: that's normal, switch to the game.
${settings} > ${n("Clics", "Clicks", "Cliques")}:
- ${n("Velocidad inteligente", "Smart speed", "Velocidade inteligente")}: best answer for "faster without losing FPS". Turn it on and choose the FPS you play at (60, 120, 144 or 240). Zentux uses half that many clicks per second, the most a game can notice, and hides the badge while clicking. Typing another speed turns it off. Many weapons have their own fire rate: no autoclicker can beat it.
- ${n("Movimiento del ratón", "Mouse movement", "Movimento do mouse")}: moves the mouse side to side while clicking. Distance 5 to 160, smoothness 1 to 10.
- ${n("Desatascar el arma", "Unjam the gun", "Destravar a arma")}: for South Bronx, also presses F while clicking.
${settings} > ${games}:
- ${n("Perfil por juego", "Profile per game", "Perfil por jogo")}: tick an open game and it keeps the current speed, mode, keys, movement and cursor. They load when the game opens and the usual ones return when it closes.
- ${n("Dónde hace clic", "Where it clicks", "Onde ele clica")}: tick the only apps where it may click. None ticked = all of them.
- ${n("Guardar y compartir", "Save and share", "Salvar e compartilhar")}: saves settings, background and cursor to a .zentux file to share, or opens someone else's.
${settings} > ${music} (also a card under the account): shows what's playing on Spotify, YouTube or another app, with previous, pause, next, a bar to move through the song and volume. ${n("Panel en la pantalla", "Panel on the screen", "Painel na tela")} shows a music panel along with the M controls. The volume bar can move just the music or all of Windows.
${settings} > ${screen}:
- Background or wallpaper of the app: ${n("Fondo", "Background", "Fundo")} > ${n("Elegir una imagen", "Choose an image", "Escolher uma imagem")}, pick a PNG, JPG, WEBP or BMP, drag it into place, adjust the zoom and press ${n("Usar fondo", "Use this one", "Usar fundo")}. ${n("Volver al fondo de Zentux", "Back to the Zentux background", "Voltar ao fundo da Zentux")} removes it. Shortcut: right-click an empty part of the window > ${n("Cambiar fondo", "Change background", "Mudar fundo")}. Videos and moving GIFs don't work.
- ${n("Cursor", "Cursor", "Cursor")}: your own image as the in-game cursor. Choose the image, turn on ${n("Usar en el juego", "Use in games", "Usar no jogo")}, set size (16 to 128) and position.
- ${n("Resolución", "Resolution", "Resolução")}: changes the monitor's resolution and refresh rate. If you don't confirm in 15 seconds it goes back.
- ${n("Cartel en el juego", "In-game badge", "Aviso no jogo")}: small sign showing whether it's clicking.
- ${n("Mover paneles", "Move panels", "Mover painéis")}: drag the control panels anywhere, then press M to finish.
${settings} > "Zentux": startup sound, language (Español, English, Português), ${n("Actualizaciones", "Updates", "Atualizações")} (checks and installs the new version, settings are kept) and a link to the website.
${saver} (in ${settings}): for PCs that struggle. Small window without background, fewer Windows effects, and it slows clicks above 45 per second when the CPU is loaded. It can lower the resolution to 80, 70 or 60%. ${settings}, M controls and the in-game badge aren't available until you press ${n("Volver a Normal", "Back to Normal", "Voltar ao Normal")}.
Account: in ${settings}, the ··· button next to your name: see profile, switch account, sign out.
If it doesn't click, check: ${n("Estado", "Status", "Estado")} is on; there is a click key; the game is in front, not Zentux; ${n("Dónde hace clic", "Where it clicks", "Onde ele clica")} is empty or includes the game; try Mode ${n("Alternar", "Toggle", "Alternar")}; if the game runs as administrator, open Zentux as administrator too.`;
}

export function manualOptimizer(lang: Lang) {
  // Esta app todavía no está en portugués: ahí los botones se ven en inglés.
  const n = (es: string, en: string) => names(lang)(es, en, en);
  return `ZENTUX OPTIMIZER PRO, HOW IT WORKS (made mainly for Roblox; interface in English or Spanish, changed in ${n("Inicio", "Dashboard")} > ${n("Idioma", "Language")})
Open it, go to ${n("Cuenta", "Account")} and press ${n("Continuar con Discord", "Continue with Discord")}. Side menu:
- ${n("Inicio", "Dashboard")}: CPU, RAM, disk and GPU usage. ${n("Optimizar ahora", "Optimize Now")} shows what it will do first: clean temporary files, close the memory-heavy apps you leave ticked (untick what you want to keep, such as Chrome or Spotify) and switch Windows to a high performance power plan. Press ${n("Aceptar y optimizar", "Accept & Optimize")}. To undo the power plan: ${n("Volver al plan de energía anterior", "Restore previous power plan")}.
- "Roblox": works on "Zentux Roblox", a separate copy of Roblox that needs the official one installed once. Choose anti-aliasing (MSAA), texture quality and maximum FPS (60, 120, 144, 165 or 240), then ${n("Cerrar Roblox y aplicar", "Close Roblox & Apply Settings")}, and open it with ${n("Iniciar Zentux Roblox", "Launch Zentux Roblox")}. It also cleans logs, repairs Roblox, creates a desktop shortcut, changes the cursor (classic ones or your PNG/JPG/BMP) and the font (TTF/OTF), installs Bloxshade shaders, and has a Fast Flag editor with ready-made presets (TitanBoost, NetRusher, ShadowStrike). ${n("Restablecer valores predeterminados", "Reset All to Default Values")} undoes the settings.
- ${n("Mejora visual", "Visual Enhancer")}: screen color profiles (Zelda Vibrant, Crystal Clear, Cinematic, Cold Competitive, Natural or Custom) with brightness, contrast, gamma and RGB. ${n("Vista previa", "Preview Colors")} tries it, ${n("Activar con Roblox", "Activate with Roblox")} applies it only while Roblox is open, ${n("Restaurar colores originales", "Restore Original Colors")} undoes it. If it fails, turn off HDR in Windows.
- ${n("Optimizador de RAM", "RAM Optimizer")}: lists the apps using the most memory. Tick what to close and press ${n("Liberar RAM", "Free RAM")}; save your work first, because it closes them.
- ${n("Actualizaciones", "Updates")}: checks and installs the new version. ${n("Soporte", "Support")}: Discord and website.
It doesn't manage Windows startup apps.`;
}
