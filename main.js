const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');

const appDir = __dirname;
const dataDir = app.isPackaged ? path.dirname(app.getPath('exe')) : appDir;
const dataPath = path.join(dataDir, 'calendar-cards.json');
const icsPath = path.join(appDir, 'bangladesh_holidays_FY2026-27.ics');

async function ensureDataFile() {
  try {
    await fs.access(dataPath);
  } catch {
    await fs.writeFile(dataPath, JSON.stringify({ version: 1, cards: {} }, null, 2), 'utf8');
  }
}

async function readJsonFile() {
  await ensureDataFile();
  const raw = await fs.readFile(dataPath, 'utf8');
  return JSON.parse(raw || '{"version":1,"cards":{}}');
}

async function writeJsonFile(data) {
  const payload = {
    version: 1,
    cards: data && typeof data.cards === 'object' && data.cards ? data.cards : {}
  };
  await fs.writeFile(dataPath, JSON.stringify(payload, null, 2), 'utf8');
  return payload;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1240,
    height: 900,
    minWidth: 980,
    minHeight: 680,
    title: 'Bangladesh Ops Calendar',
    backgroundColor: '#faf8f6',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile(path.join(__dirname, 'bangladesh_ops_calendar_fy2026_27.html'));
}

app.whenReady().then(async () => {
  await ensureDataFile();

  ipcMain.handle('calendar:loadData', readJsonFile);
  ipcMain.handle('calendar:saveData', (_event, data) => writeJsonFile(data));
  ipcMain.handle('calendar:loadIcs', async () => {
    try {
      return await fs.readFile(icsPath, 'utf8');
    } catch {
      return '';
    }
  });
  ipcMain.handle('calendar:showDataFile', async () => {
    await ensureDataFile();
    shell.showItemInFolder(dataPath);
    return dataPath;
  });
  ipcMain.handle('calendar:getPaths', () => ({ appDir, dataPath, icsPath }));

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
