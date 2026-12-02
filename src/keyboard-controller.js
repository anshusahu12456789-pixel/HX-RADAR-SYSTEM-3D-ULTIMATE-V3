export function createKeyboardController(options = {}) {
  const actions = options.actions || {};

  const shortcuts = {
    "1": "airforce",
    "2": "navy",
    "3": "thermal",
    "4": "robotic"
  };

  function callAction(name, ...args) {
    const action = actions[name];

    if (typeof action === "function") {
      action(...args);
    }
  }

  function handleKeydown(event) {
    const target = event.target;

    if (
      target instanceof HTMLElement &&
      (
        target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      )
    ) {
      return;
    }

    const key = event.key.toLowerCase();

    if (shortcuts[key]) {
      callAction("setDisplayMode", shortcuts[key]);
      return;
    }

    switch (key) {
      case "d":
        callAction("toggleTheme");
        break;

      case "r":
        callAction("radarAuto");
        break;

      case "s":
        callAction("radarStop");
        break;

      case "arrowleft":
        event.preventDefault();
        callAction("cameraLeft");
        break;

      case "arrowright":
        event.preventDefault();
        callAction("cameraRight");
        break;

      case "c":
        callAction("cameraCentre");
        break;

      case "+":
      case "=":
        callAction("zoomIn");
        break;

      case "-":
        callAction("zoomOut");
        break;

      case "escape":
        callAction("closeActivePanel");
        break;
    }
  }

  function initialize() {
    window.addEventListener("keydown", handleKeydown);
  }

  function dispose() {
    window.removeEventListener("keydown", handleKeydown);
  }

  initialize();

  return {
    initialize,
    dispose
  };
          }
