export function createSceneQualityController(options = {}) {
  const renderer = options.renderer;
  const scene = options.scene;

  if (!renderer || !scene) {
    throw new TypeError(
      "A Three.js renderer and scene are required"
    );
  }

  const settings = {
    quality: "HIGH",
    shadows: true,
    pixelRatio: Math.min(
      window.devicePixelRatio || 1,
      2
    ),
    ambientIntensity: 0.65
  };

  function applyQuality(level) {
    const value = String(level).toUpperCase();

    const presets = {
      LOW: {
        pixelRatio: 1,
        shadows: false,
        ambientIntensity: 0.8
      },

      MEDIUM: {
        pixelRatio: Math.min(
          window.devicePixelRatio || 1,
          1.5
        ),
        shadows: true,
        ambientIntensity: 0.7
      },

      HIGH: {
        pixelRatio: Math.min(
          window.devicePixelRatio || 1,
          2
        ),
        shadows: true,
        ambientIntensity: 0.65
      },

      ULTRA: {
        pixelRatio: Math.min(
          window.devicePixelRatio || 1,
          2.5
        ),
        shadows: true,
        ambientIntensity: 0.55
      }
    };

    const preset = presets[value];

    if (!preset) {
      throw new Error("Invalid scene quality level");
    }

    settings.quality = value;
    settings.pixelRatio = preset.pixelRatio;
    settings.shadows = preset.shadows;
    settings.ambientIntensity = preset.ambientIntensity;

    renderer.setPixelRatio(settings.pixelRatio);

    renderer.shadowMap.enabled = settings.shadows;

    scene.traverse(object => {
      if (object.isLight && object.isAmbientLight) {
        object.intensity = settings.ambientIntensity;
      }
    });
  }

  function setShadows(enabled) {
    settings.shadows = Boolean(enabled);
    renderer.shadowMap.enabled = settings.shadows;
  }

  function getSettings() {
    return { ...settings };
  }

  applyQuality("HIGH");

  return {
    applyQuality,
    setShadows,
    getSettings
  };
}
