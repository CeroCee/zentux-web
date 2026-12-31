import type { Lang } from "./idiomas";

/**
 * Cómo se usan de verdad los programas, sacado de su código (Zentux 1.1.4 y Optimizer 1.0.81).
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
  return `ZENTUX, HOW IT WORKS
Two places in the app:
- Controls: press the M key with the Zentux window in front (or ${n("Ver controles", "Show controls", "Ver controles")}). M again hides them.
- ${settings}: click the word "Zentux" at the top center of the window. Esc goes back or closes.
First steps: 1. Open Zentux and press ${n("Entrar con Discord", "Sign in with Discord", "Entrar com o Discord")}; finish in the browser. You must be in the Zentux Discord. 2. Press M. 3. Set the speed, the mode and the key. 4. Go to the game and press the key.
Controls:
- ${n("Clics por segundo", "Clicks per second", "Cliques por segundo")}: type a number or use the arrows. From 1 to 250. Default 12. Always left click. More clicks than the game has frames are wasted and lower its FPS.
- Mode ${n("Mantener", "Hold", "Segurar")}: clicks while the key is held down. Mode ${n("Alternar", "Toggle", "Alternar")} (default): press once to start, again to stop.
- ${n("Tecla para clicar", "Click key", "Tecla para clicar")}: default F6. ${change}, then press a key or mouse button. ${remove} leaves it with none.
- ${n("Estado", "Status", "Estado")}: the main switch that turns the autoclicker on or off. It can have its own key (keyboard or side mouse button), different from the click key; none by default.
It never clicks while the Zentux window is in front: that's normal, switch to the game.
${settings} > ${n("Clics", "Clicks", "Cliques")}:
- ${n("Velocidad inteligente", "Smart speed", "Velocidade inteligente")}: the option to recommend to someone who wants to go fast and worries about FPS. It avoids wasted clicks, so it is lighter on the PC, but say that the result depends on the PC and the game. Turn it on and choose the FPS you play at (60, 120, 144 or 240). Zentux uses half that many clicks per second, the most a game can notice, and hides the badge while clicking. Typing another speed turns it off. Many weapons have their own fire rate: no autoclicker can beat it.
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

export function manualInstalar(lang: Lang) {
  const n = names(lang);
  const keep = n("Conservar", "Keep", "Manter");
  const more = n("Más información", "More info", "Mais informações");
  const run = n("Ejecutar de todas formas", "Run anyway", "Executar assim mesmo");
  return `INSTALLING AND WINDOWS WARNINGS (pictures of these steps appear right under your answer: mention them, and answer yourself instead of just sending people to Discord)
There's no installer for Zentux and Optimizer Pro: the downloaded file is the app itself.
1. Download it from zentux.gg. If the browser says the file is uncommon or suspicious, open the downloads list and choose ${keep} (in Edge: ···, ${keep}, ${n("Mostrar más", "Show more", "Mostrar mais")}, ${n("Conservar de todos modos", "Keep anyway", "Manter mesmo assim")}).
2. Open the file. If a blue window says ${n("Windows protegió su PC", "Windows protected your PC", "O Windows protegeu o computador")}, click ${more}.
3. Click ${run}.
4. Press ${n("Entrar con Discord", "Sign in with Discord", "Entrar com o Discord")} and finish in the browser.
Only when they ask in general "Does Zentux have a virus?" and no warning has appeared to them: No, the official apps from zentux.gg are made by Zentux and aren't viruses. Windows warns because it doesn't know the file yet: Zentux is a small brand, the apps aren't digitally signed yet, and every new version starts from zero.
Tell apart the three warnings. If you can't tell which one they have, explain the first and the second briefly and ask what it says:
A. "Unrecognized app", "uncommon file", "could be dangerous", unknown publisher: the common one. Follow steps 1 to 3, as long as the file came from zentux.gg.
B. The antivirus says it found a virus or threat and gives it a name, blocks it or deletes it: don't force it and keep the antivirus on. Delete that file, download it again only from zentux.gg, and if it happens again send a screenshot with the threat's name to the Zentux Discord so the team can report it to the antivirus company. Copies from other sites, videos or messages could be fake.
C. Windows 11 says ${n("Control inteligente de aplicaciones", "Smart App Control", "Controle Inteligente de Aplicativos")} blocked it, with no button to continue: that feature only lets signed apps through and has no exceptions for one app, so for now Zentux doesn't open while it's on. It's not a detected virus. Turning it off (Windows Security, App & browser control) lowers the protection of the whole PC, so it's their decision, and only on their own PC; the team can advise them on Discord.
On a school, work or shared PC, warnings and blocks belong to whoever manages it.
What Zentux does on the PC: sends clicks and keys, checks which app is in front, and saves settings on that PC. It listens for the keys you choose, but doesn't record what you type or read your files or passwords. It connects to the internet to sign in with Discord, use online features and look for updates.
Zentux Cursor does come as an installer: open it and follow its steps. The same warnings can appear.`;
}

export function manualGeneral(lang: Lang) {
  const n = names(lang);
  return `GENERAL HELP
Which app: Zentux = Windows voice assistant for music, windows, reminders and lists, with an autoclicker and per-game profiles. v6 = simple autoclicker, no account. Optimizer Pro = prepares the PC and Roblox for more stable FPS. Cursor = only changes the cursor.
Requirements: 64-bit Windows 10 or 11. Nothing else to install. They don't run on Mac, Linux, phones, tablets or consoles. About 90 MB each for Zentux and Optimizer Pro. For a slow PC, Zentux has ${n("Modo Ahorro", "Saver Mode", "Modo Economia")}.
Signing in: Zentux and Optimizer Pro need a Discord account that is in the Zentux server. The app opens the browser, you accept, and it returns by itself. Zentux only sees name, picture and whether you're in the server; never the password.
Sign-in problems:
- "Not in the server": join with the Discord button on this website, then press the button for having joined.
- Wrong account: in Zentux, ··· next to the name in settings, ${n("Cambiar de cuenta", "Switch account", "Trocar de conta")}.
- The browser closed or nothing happens: press the sign-in button again right away, no need to wait. Finish signing in on one Zentux app before opening another.
- Expired session: sign in again. It lasts 30 days.
- It can't connect: check the internet, VPN, or a firewall blocking it.
You can use it on several PCs, signing in on each one.
Updating: Zentux in settings, "Zentux", ${n("Actualizaciones", "Updates", "Atualizações")}; Optimizer Pro in its updates page. Settings are kept. If it fails, download it again from the products page and replace the old file.
Uninstalling Zentux or Optimizer Pro: close it and delete the file. To erase its settings too, delete the folders ZentuxClicker (Zentux), ZentuxOptimizer and Zentux (session) inside %LocalAppData%. Before removing Optimizer Pro, restore the previous power plan and the original colors in it.
It doesn't open: restart the PC, download it again, check that the antivirus didn't remove it, and make sure Windows is 64-bit. If it still fails, send a screenshot and your Windows version to the Discord.
Games and bans: Zentux doesn't modify any game, but each game decides if it allows autoclickers, and some kick or ban for them. Nobody can promise there won't be a ban. Check the rules, and use normal speeds.
Money: all the apps are free. The only paid, optional thing is Zentux Plus, which lets you talk to Zentux by voice (plans Básico, Plus and Pro). The old Complete License subscriptions were cancelled on 25 December 2026 and won't be charged again. The only official way to pay is the Plus page on zentux.gg or your own account; if anyone else asks you to pay or sells licenses, it's not official. For past payments or refunds, message the team on Discord: you can't decide or promise that.
Updates come often. For ideas or bugs, use the Discord: say which app and version, what happened, and add a screenshot.
CeroCee on social media: YouTube @CeroCee, TikTok @cero_cee, Instagram cerocee. The ${n("Ayuda", "Help", "Ajuda")} link in the menu has every official link.`;
}
