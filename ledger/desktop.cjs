const { app, BrowserWindow, protocol, net } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const origin = 'sh-accounts://ledger';
const assets = new Set(['index.html', 'style.css', 'mark.webp', 'store.js',
  'reports.js', 'workbook.js', 'app.js']);

protocol.registerSchemesAsPrivileged([{
  scheme: 'sh-accounts',
  privileges: { standard: true, secure: true, supportFetchAPI: true }
}]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let window;
  app.on('second-instance', () => {
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });
  app.whenReady().then(() => {
    protocol.handle('sh-accounts', request => {
      const url = new URL(request.url);
      const name = url.pathname.slice(1);
      if (url.host !== 'ledger' || !assets.has(name)) {
        return new Response(null, { status: 404 });
      }
      return net.fetch(pathToFileURL(path.join(__dirname, name)).href);
    });
    window = new BrowserWindow({
      width: 1240,
      height: 860,
      minWidth: 420,
      minHeight: 620,
      title: 'SH Daily Accounts',
      backgroundColor: '#0f100e',
      icon: path.join(__dirname, "app.ico"),
      autoHideMenuBar: true,
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false }
    });
    window.webContents.on('will-navigate', event => event.preventDefault());
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.loadURL(origin + '/index.html');
  });
  app.on('window-all-closed', () => app.quit());
}
