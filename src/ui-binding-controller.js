export function createUIBindingController(options = {}) {
  const root = options.root || document;

  const actions = options.actions || {};

  const allowedActions = new Set([
    "setDisplayMode",
    "toggleTheme",
    "cameraLeft",
    "cameraRight",
    "cameraCentre",
    "zoomIn",
    "zoomOut",
    "radarAuto",
    "radarManual",
    "radarLeft",
    "radarRight",
    "radarCentre",
    "radarStop",
    "redOn",
    "redOff",
    "greenOn",
    "greenOff",
    "yellowOn",
    "yellowOff",
    "buzzerOn",
    "buzzerOff",
    "servoLeft",
    "servoRight",
    "servoCentre",
    "servoStop",
    "fullscreen",
    "clearLog",
    "clearDetections",
    "refreshPorts",
    "connectSerial",
    "disconnectSerial",
    "exportRadarData",
    "exportEvents"
  ]);

  function handleClick(event) {
    const button = event.target.closest("[data-action]");

    if (!button || !root.contains(button)) {
      return;
    }

    const actionName = button.dataset.action;

    if (!allowedActions.has(actionName)) {
      return;
    }

    const action = actions[actionName];

    if (typeof action !== "function") {
      console.warn(`Dashboard action not connected: ${actionName}`);
      return;
    }

    Promise.resolve(
      action(button.dataset.value || null)
    ).catch(error => {
      console.error(
        `Dashboard action failed: ${actionName}`,
        error
      );
    });
  }

  function initialize() {
    root.addEventListener("click", handleClick);
  }

  function dispose() {
    root.removeEventListener("click", handleClick);
  }

  initialize();

  return {
    initialize,
    dispose
  };
}
