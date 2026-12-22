import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'
import {
  closeDatabase,
  createFocusSession,
  endFocusSession,
  getFocusSessions,
  getWeeklyFocusStats,
  initDatabase,
  type CreateFocusSessionInput,
  type EndFocusSessionInput
} from './database'

const isDev = !app.isPackaged
let databaseHandlersRegistered = false

function registerDatabaseHandlers(): void {
  if (databaseHandlersRegistered) return
  databaseHandlersRegistered = true

  ipcMain.handle('focus-sessions:list', (_event, limit?: unknown) => getFocusSessions(limit))
  ipcMain.handle('focus-sessions:create', (_event, input?: CreateFocusSessionInput) =>
    createFocusSession(input ?? {})
  )
  ipcMain.handle('focus-sessions:end', (_event, input: EndFocusSessionInput) =>
    endFocusSession(input)
  )
  ipcMain.handle('focus-stats:weekly', () => getWeeklyFocusStats())
}

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    title: 'FocusTracker Pro',
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    try {
      const url = new URL(details.url)
      if (url.protocol === 'https:' || url.protocol === 'http:') {
        void shell.openExternal(url.toString())
      }
    } catch {
      // Ignore malformed external URLs.
    }
    return { action: 'deny' }
  })

  if (isDev && process.env['ELECTRON_RENDERER_URL']) {
    void mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    void mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.focustracker.pro')
  }

  const databasePath = join(app.getPath('userData'), 'data', 'focustracker.db')
  initDatabase(databasePath)
  registerDatabaseHandlers()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('before-quit', () => {
  closeDatabase()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
