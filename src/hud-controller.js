export function createHUDController(getElement) {
  const startTime = Date.now();

  const state = {
    systemOnline: false,
    bluetoothConnected: false,
    telemetryReceived: false,
    detectionCount: 0,
    errorCount: 0,
    lastReceived: null
  };

  function setText(id, value) {
    const element = getElement(id);

    if (element) {
      element.textContent = String(value);
    }
  }

  function setStatus(id, value, status) {
    const element = getElement(id);

    if (!element) return;

    element.textContent = value;
    element.dataset.status = status;
  }

  function setSystemOnline(online) {
    state.systemOnline = Boolean(online);

    setStatus(
      "system-status",
      online ? "ONLINE" : "OFFLINE",
      online ? "online" : "offline"
    );
  }

  function setBluetoothConnected(connected) {
    state.bluetoothConnected = Boolean(connected);

    setStatus(
      "bluetooth-status",
      connected ? "CONNECTED" : "DISCONNECTED",
      connected ? "online" : "offline"
    );
  }

  function setTelemetryReceived(received) {
    state.telemetryReceived = Boolean(received);

    setStatus(
      "telemetry-status",
      received ? "DATA RECEIVED" : "WAITING FOR DATA",
      received ? "online" : "offline"
    );
  }

  function setDetectionCount(count) {
    state.detectionCount = Math.max(0, Number(count) || 0);

    setText(
      "detection-count",
      state.detectionCount
    );
  }

  function incrementErrorCount() {
    state.errorCount++;

    setText(
      "error-count",
      state.errorCount
    );
  }

  function updateLastReceived(timestamp = Date.now()) {
    state.lastReceived = timestamp;

    setText(
      "last-received",
      new Date(timestamp).toLocaleTimeString("en-IN")
    );
  }

  function updateUptime() {
    const seconds = Math.floor(
      (Date.now() - startTime) / 1000
    );

    const hours = String(
      Math.floor(seconds / 3600)
    ).padStart(2, "0");

    const minutes = String(
      Math.floor((seconds % 3600) / 60)
    ).padStart(2, "0");

    const remainingSeconds = String(
      seconds % 60
    ).padStart(2, "0");

    setText(
      "system-uptime",
      `${hours}:${minutes}:${remainingSeconds}`
    );
  }

  function getState() {
    return {
      ...state,
      uptimeMilliseconds: Date.now() - startTime
    };
  }

  const uptimeTimer = setInterval(updateUptime, 1000);

  updateUptime();

  function dispose() {
    clearInterval(uptimeTimer);
  }

  return {
    setSystemOnline,
    setBluetoothConnected,
    setTelemetryReceived,
    setDetectionCount,
    incrementErrorCount,
    updateLastReceived,
    updateUptime,
    getState,
    dispose
  };
      }
