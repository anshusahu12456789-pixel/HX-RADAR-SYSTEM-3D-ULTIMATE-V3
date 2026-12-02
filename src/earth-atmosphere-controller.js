import * as THREE from "three";

export function createEarthAtmosphereController(options = {}) {
  const earth = options.earth;
  const cloudLayer = options.cloudLayer;

  if (!earth) {
    throw new TypeError(
      "An Earth object is required"
    );
  }

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(
      options.radius || 1.035,
      96,
      96
    ),
    new THREE.MeshBasicMaterial({
      color: 0x278cff,
      transparent: true,
      opacity: options.intensity ?? 0.18,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );

  earth.add(atmosphere);

  let intensity = options.intensity ?? 0.18;
  let rotationSpeed = options.rotationSpeed ?? 0.025;
  let cloudOpacity = options.cloudOpacity ?? 0.65;
  let cloudSpeed = options.cloudSpeed ?? 0.012;

  if (cloudLayer && cloudLayer.material) {
    cloudLayer.material.transparent = true;
    cloudLayer.material.opacity = cloudOpacity;
  }

  function setIntensity(value) {
    intensity = THREE.MathUtils.clamp(
      value,
      0,
      1
    );

    atmosphere.material.opacity = intensity;
  }

  function setCloudOpacity(value) {
    cloudOpacity = THREE.MathUtils.clamp(
      value,
      0,
      1
    );

    if (cloudLayer && cloudLayer.material) {
      cloudLayer.material.opacity = cloudOpacity;
    }
  }

  function setRotationSpeed(value) {
    rotationSpeed = Number.isFinite(value)
      ? value
      : rotationSpeed;
  }

  function update(deltaTime) {
    const delta = Math.max(0, deltaTime);

    atmosphere.rotation.y += rotationSpeed * delta;

    if (cloudLayer) {
      cloudLayer.rotation.y += cloudSpeed * delta;
    }
  }

  function dispose() {
    earth.remove(atmosphere);

    atmosphere.geometry.dispose();
    atmosphere.material.dispose();
  }

  return {
    atmosphere,
    setIntensity,
    setCloudOpacity,
    setRotationSpeed,
    update,
    dispose,

    getSettings() {
      return {
        intensity,
        rotationSpeed,
        cloudOpacity,
        cloudSpeed
      };
    }
  };
}
