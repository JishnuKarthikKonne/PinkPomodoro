const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  minimize: () => ipcRenderer.invoke('window:minimize'),
  maximize: () => ipcRenderer.invoke('window:maximize'),
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  close: () => ipcRenderer.invoke('window:close'),
  toggleAlwaysOnTop: () => ipcRenderer.invoke('window:toggleAlwaysOnTop'),
  getAlwaysOnTop: () => ipcRenderer.invoke('window:getAlwaysOnTop'),
  setMiniMode: (enabled) => ipcRenderer.invoke('window:setMiniMode', enabled),
  showNativeNotification: (title, body) =>
    ipcRenderer.invoke('app:showNotification', { title, body }),
  onMaximizeChange: (callback) => {
    const handler = (_event, isMax) => callback(isMax);
    ipcRenderer.on('window:maximize-changed', handler);
    return () => ipcRenderer.removeListener('window:maximize-changed', handler);
  },
  onMiniModeChange: (callback) => {
    const handler = (_event, isMini) => callback(isMini);
    ipcRenderer.on('window:mini-mode-changed', handler);
    return () => ipcRenderer.removeListener('window:mini-mode-changed', handler);
  },
  onTrayToggleTimer: (callback) => {
    const handler = () => callback();
    ipcRenderer.on('tray:toggle-timer', handler);
    return () => ipcRenderer.removeListener('tray:toggle-timer', handler);
  },
});
