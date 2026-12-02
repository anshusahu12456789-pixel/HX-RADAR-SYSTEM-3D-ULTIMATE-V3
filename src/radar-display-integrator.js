export function createRadarDisplayIntegrator(options = {}) {
  const {
    displayController,
    canvas,
    renderer
  } = options;

  if (!displayController || !canvas || !renderer) {
    throw new Error(
      "Display controller, canvas and renderer are required"
    );
  }

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Radar canvas context unavailable");
  }

  function apply() {
    const config = displayController.getConfiguration();

    canvas.style.backgroundColor =
      config.colors.background;

    canvas.style.opacity = String(
      config.brightness
    );

    renderer.setDisplayOptions({
      gridColor: config.colors.grid,
      sweepColor: config.colors.sweep,
      detectionColor: config.colors.detection,
      showGrid: config.showGrid,
      showSweep: config.showSweep,
      showDetections: config.showDetections
    });

    renderer.draw();

    return config;
  }

  function setTheme(name) {
    if (!displayController.setTheme(name)) {
      return false;
    }

    apply();
    return true;
  }

  function setVisibility(name, visible) {
    if (
      !displayController.setVisibility(name, visible)
    ) {
      return false;
    }

    apply();
    return true;
  }

  function setBrightness(value) {
    if (!displayController.setBrightness(value)) {
      return false;
    }

    apply();
    return true;
  }

  return {
    apply,
    setTheme,
    setVisibility,
    setBrightness
  };
      }
