const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('calendarStore', {
  loadData: () => ipcRenderer.invoke('calendar:loadData'),
  saveData: (data) => ipcRenderer.invoke('calendar:saveData', data),
  loadIcs: () => ipcRenderer.invoke('calendar:loadIcs'),
  showDataFile: () => ipcRenderer.invoke('calendar:showDataFile'),
  getPaths: () => ipcRenderer.invoke('calendar:getPaths')
});
