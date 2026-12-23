/* Caja Fabiola para Windows: abre la caja web en su propia ventana.
   - Imprime directo a la impresora predeterminada de Windows (sin cuadro de impresión).
   - Los enlaces externos (WhatsApp, etc.) se abren en el navegador.
   - Una sola ventana a la vez. */
const { app, BrowserWindow, shell, Menu } = require("electron");
const path = require("path");

const URL_CAJA = "https://fabiolacotillon.com.ar/caja-fabiola-151415/";
const ORIGEN = "https://fabiolacotillon.com.ar";

/* impresión silenciosa: imprime en la impresora predeterminada sin preguntar */
app.commandLine.appendSwitch("kiosk-printing");

const unica = app.requestSingleInstanceLock();
if (!unica) {
  app.quit();
} else {
  let win = null;
  app.on("second-instance", () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });

  function crear() {
    Menu.setApplicationMenu(null);
    win = new BrowserWindow({
      width: 1280,
      height: 800,
      minWidth: 900,
      minHeight: 600,
      title: "Caja Fabiola",
      icon: path.join(__dirname, "build", "icon.png"),
      autoHideMenuBar: true,
      backgroundColor: "#ffffff",
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    win.maximize();

    /* enlaces: lo propio queda en la app; lo externo va al navegador */
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (url.indexOf(ORIGEN) === 0 || url === "about:blank") return { action: "allow" };
      if (/^https?:/i.test(url)) shell.openExternal(url);
      return { action: "deny" };
    });
    win.webContents.on("will-navigate", (e, url) => {
      if (url.indexOf(ORIGEN) !== 0 && url.indexOf("file:") !== 0) {
        e.preventDefault();
        if (/^https?:/i.test(url)) shell.openExternal(url);
      }
    });

    /* si no hay internet y la caja no está guardada, muestra un aviso con reintento */
    win.webContents.on("did-fail-load", (e, code, desc, url, isMain) => {
      if (isMain && code !== -3) win.loadFile(path.join(__dirname, "sin-conexion.html"));
    });

    win.loadURL(URL_CAJA);
    win.on("closed", () => { win = null; });
  }

  app.whenReady().then(crear);
  app.on("window-all-closed", () => app.quit());
}
