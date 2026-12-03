const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('shule', {
  state: () => ipcRenderer.invoke('state'),
  verifyPin: pin => ipcRenderer.invoke('verifyPin', pin),
  lock: () => ipcRenderer.invoke('lock'),
  setPin: pin => ipcRenderer.invoke('setPin', pin),
  save: patch => ipcRenderer.invoke('save', patch),
  quit: () => ipcRenderer.invoke('quit'),
  openExternal: url => ipcRenderer.invoke('openExternal', url),
  power: what => ipcRenderer.invoke('power', what),
  wifiList: () => ipcRenderer.invoke('wifiList'),
  wifiConnect: (ssid, password) => ipcRenderer.invoke('wifiConnect', { ssid, password }),
  disks: () => ipcRenderer.invoke('disks'),
  install: disk => ipcRenderer.invoke('install', disk),
  verifyStudentPin: pin => ipcRenderer.invoke('verifyStudentPin', pin),
  setStudentPin: pin => ipcRenderer.invoke('setStudentPin', pin),
  office: (kind, text) => ipcRenderer.invoke('office', { kind, text }),
  files: () => ipcRenderer.invoke('files'),
  openFile: f => ipcRenderer.invoke('openFile', f),
  savePhoto: (name, data) => ipcRenderer.invoke('savePhoto', { name, data }),
  onBlocked: cb => ipcRenderer.on('blocked', (e, d) => cb(d)),
  onInstallLog: cb => ipcRenderer.on('installLog', (e, d) => cb(d))
});
