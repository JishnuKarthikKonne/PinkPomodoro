const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, Notification } = require('electron');
const path = require('path');
const zlib = require('zlib');

let mainWindow = null;
let tray = null;
let isMiniMode = false;
let userPinnedAlwaysOnTop = false;
let savedNormalBounds = { width: 960, height: 680 };

const isDev = !app.isPackaged;

/**
 * Generate a crisp 32x32 RGBA pixel-art strawberry PNG in memory using Node's built-in zlib
 * so the Windows Tray and Window icon never fail due to missing asset files.
 */
function createPixelStrawberryIcon(size = 32) {
  const width = size;
  const height = size;
  // 16x16 pixel art template scaled 2x to 32x32
  // . = transparent, G = leaf green (#5CC87B), D = dark green (#2E7D4F),
  // O = berry outline (#9E1946), P = pink body (#FF4D8D), L = highlight (#FFB3D1), S = seed (#FFF0F5)
  const sprite16 = [
    '......GGGG......',
    '....GGDDDDGG....',
    '...GDDGGGGDDG...',
    '....OOOOOOOO....',
    '..OOPPPPPPPPOO..',
    '.OOPLLLPPPPPPPO.',
    '.OPLLPPPSPPPPPO.',
    '.OPPPPSPPPPPSPO.',
    '.OPPPPPPPPPPPPO.',
    '..OPPSPPPPSPPPO.',
    '..OPPPPPPPPPPO..',
    '...OPPPSSPPPO...',
    '....OPPPPPPO....',
    '.....OPPPPO.....',
    '......OOOO......',
    '................',
  ];

  const palette = {
    '.': [0, 0, 0, 0],
    G: [92, 200, 123, 255],
    D: [46, 125, 79, 255],
    O: [158, 25, 70, 255],
    P: [255, 77, 141, 255],
    L: [255, 179, 209, 255],
    S: [255, 240, 245, 255],
  };

  const scale = Math.max(1, Math.floor(size / 16));
  const rawData = Buffer.alloc((width * 4 + 1) * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    rawData[rowStart] = 0; // PNG filter type 0
    const sy = Math.min(15, Math.floor(y / scale));
    const rowStr = sprite16[sy];
    for (let x = 0; x < width; x++) {
      const sx = Math.min(15, Math.floor(x / scale));
      const ch = rowStr[sx] || '.';
      const rgba = palette[ch] || palette['.'];
      const idx = rowStart + 1 + x * 4;
      rawData[idx] = rgba[0];
      rawData[idx + 1] = rgba[1];
      rawData[idx + 2] = rgba[2];
      rawData[idx + 3] = rgba[3];
    }
  }

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let k = 0; k < 8; k++) {
        c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
      }
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcInput = Buffer.concat([typeBuf, data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(crcInput), 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(rawData);
  const pngBuffer = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);

  return nativeImage.createFromBuffer(pngBuffer);
}

function getAppIcon(size) {
  const iconPath = path.join(__dirname, '../build/icon.png');
  const loaded = nativeImage.createFromPath(iconPath);
  if (!loaded.isEmpty()) {
    return size ? loaded.resize({ width: size, height: size }) : loaded;
  }
  return createPixelStrawberryIcon(size || 32);
}

function createWindow() {
  const appIcon = getAppIcon();

  mainWindow = new BrowserWindow({
    width: 960,
    height: 680,
    minWidth: 760,
    minHeight: 560,
    frame: false,
    transparent: false,
    backgroundColor: '#FFD6E7',
    icon: appIcon,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('maximize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:maximize-changed', true);
    }
  });

  mainWindow.on('unmaximize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window:maximize-changed', false);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  const trayIcon = getAppIcon(16);
  tray = new Tray(trayIcon);
  tray.setToolTip('Pixel Pomodoro');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Pixel Pomodoro',
      click: () => {
        if (!mainWindow) return;
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      },
    },
    {
      label: 'Start / Pause Timer',
      click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('tray:toggle-timer');
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });
}

function registerIpcHandlers() {
  ipcMain.handle('window:minimize', () => {
    if (mainWindow) mainWindow.minimize();
  });

  ipcMain.handle('window:maximize', () => {
    if (!mainWindow || isMiniMode) return false;
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
      return false;
    } else {
      mainWindow.maximize();
      return true;
    }
  });

  ipcMain.handle('window:isMaximized', () => {
    return mainWindow ? mainWindow.isMaximized() : false;
  });

  ipcMain.handle('window:close', () => {
    if (mainWindow) mainWindow.close();
  });

  ipcMain.handle('window:toggleAlwaysOnTop', () => {
    if (!mainWindow) return false;
    userPinnedAlwaysOnTop = !userPinnedAlwaysOnTop;
    if (!isMiniMode) {
      mainWindow.setAlwaysOnTop(userPinnedAlwaysOnTop, 'floating');
    }
    return userPinnedAlwaysOnTop;
  });

  ipcMain.handle('window:getAlwaysOnTop', () => {
    return userPinnedAlwaysOnTop;
  });

  ipcMain.handle('window:setMiniMode', (_event, enable) => {
    if (!mainWindow) return false;
    const nextMini = Boolean(enable);
    if (nextMini === isMiniMode) return isMiniMode;

    if (nextMini) {
      if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
      }
      const bounds = mainWindow.getBounds();
      savedNormalBounds = {
        width: Math.max(760, bounds.width),
        height: Math.max(560, bounds.height),
        x: bounds.x,
        y: bounds.y,
      };
      isMiniMode = true;
      mainWindow.setResizable(true);
      mainWindow.setMinimumSize(260, 110);
      mainWindow.setMaximumSize(260, 110);
      mainWindow.setSize(260, 110);
      mainWindow.setResizable(false);
      mainWindow.setAlwaysOnTop(true, 'floating');
    } else {
      isMiniMode = false;
      mainWindow.setResizable(true);
      mainWindow.setMaximumSize(10000, 10000);
      mainWindow.setMinimumSize(760, 560);
      const targetWidth = savedNormalBounds.width || 960;
      const targetHeight = savedNormalBounds.height || 680;
      mainWindow.setSize(targetWidth, targetHeight);
      if (typeof savedNormalBounds.x === 'number' && typeof savedNormalBounds.y === 'number') {
        mainWindow.setPosition(savedNormalBounds.x, savedNormalBounds.y);
      } else {
        mainWindow.center();
      }
      mainWindow.setAlwaysOnTop(userPinnedAlwaysOnTop, 'floating');
    }

    mainWindow.webContents.send('window:mini-mode-changed', isMiniMode);
    return isMiniMode;
  });

  ipcMain.handle('app:showNotification', (_event, { title, body }) => {
    if (Notification.isSupported()) {
      const notif = new Notification({
        title: String(title || 'Pixel Pomodoro'),
        body: String(body || ''),
        icon: getAppIcon(32),
        silent: true,
      });
      notif.show();
      return true;
    }
    return false;
  });
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.pixelpomodoro.desktop');
  }
  registerIpcHandlers();
  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (tray) {
    tray.destroy();
    tray = null;
  }
});
