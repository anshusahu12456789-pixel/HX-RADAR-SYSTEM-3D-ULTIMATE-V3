import * as THREE from "three";

export function createSatelliteVisualController(options = {}) {
  const satellite = options.satellite;
  const solarPanels = options.solarPanels || [];

  if (!satellite) {
    throw new TypeError(
      "A satellite object is required"
    );
  }

  const lightDirection = new THREE.Vector3(
    1,
    0.5,
    1
  ).normalize();

  const worldDirection = new THREE.Vector3();
  const panelNormal = new THREE.Vector3();

  const highlightColor = new THREE.Color(
    options.highlightColor || 0x8fdcff
  );

  const baseColor = new THREE.Color(
    options.baseColor || 0x9da9b5
  );

  let brightness = options.brightness ?? 1;
  let panelBrightness = options.panelBrightness ?? 1;

  function setBrightness(value) {
    if (!Number.isFinite(value)) return;

    brightness = THREE.MathUtils.clamp(
      value,
      0,
      2
    );
  }

  function setPanelBrightness(value) {
    if (!Number.isFinite(value)) return;

    panelBrightness = THREE.MathUtils.clamp(
      value,
      0,
      2
    );
  }

  function update() {
    satellite.updateMatrixWorld(true);

    satellite.getWorldDirection(worldDirection);

    const orientationLight = Math.max(
      0,
      worldDirection.dot(lightDirection)
    );

    satellite.traverse(object => {
      if (
        object.isMesh &&
        object.material &&
        object.material.emissive
      ) {
        object.material.emissive.copy(
          highlightColor
        );

        object.material.emissiveIntensity =
          orientationLight * brightness * 0.15;
      }
    });

    for (const panel of solarPanels) {
      if (!panel) continue;

      panel.getWorldDirection(panelNormal);

      const panelLight = Math.max(
        0,
        panelNormal.dot(lightDirection)
      );

      panel.traverse(object => {
        if (
          object.isMesh &&
          object.material &&
          object.material.color
        ) {
          object.material.color.copy(
            baseColor
          ).multiplyScalar(
            Math.max(
              0.2,
              panelLight * panelBrightness
            )
          );
        }
      });
    }
  }

  return {
    update,
    setBrightness,
    setPanelBrightness,

    getSettings() {
      return {
        brightness,
        panelBrightness
      };
    }
  };
}
