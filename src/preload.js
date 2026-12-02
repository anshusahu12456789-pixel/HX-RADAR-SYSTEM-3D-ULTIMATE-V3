const {
  contextBridge,
  ipcRenderer
} = require("electron");

const allowedEvents = [
  "serial:data",
  "serial:status",
  "serial:error",
  "serial:sent"
];

function subscribe(channel, callback) {
  if (!allowedEvents.includes(channel)) {
    throw new Error("Unsupported event channel");
  }

  if (typeof callback !== "function") {
    throw new TypeError("Callback must be a function");
  }

  const listener = (_event, data) => {
    callback(data);
  };

  ipcRenderer.on(channel, listener);

  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
}

contextBridge.exposeInMainWorld("hxRadar", {
  serial: {
    listPorts: () =>
      ipcRenderer.invoke("serial:list-ports"),

    connect: (options) =>
      ipcRenderer.invoke("serial:connect", options),

    disconnect: () =>
      ipcRenderer.invoke("serial:disconnect"),

    write: (command) =>
      ipcRenderer.invoke("serial:write", command),

    onData: (callback) =>
      subscribe("serial:data", callback),

    onStatus: (callback) =>
      subscribe("serial:status", callback),

    onError: (callback) =>
      subscribe("serial:error", callback),

    onSent: (callback) =>
      subscribe("serial:sent", callback)
  }
});
