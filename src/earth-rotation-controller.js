export function createEarthRotationController(options = {}) {
  const earth = options.earth;
  const cloudLayer = options.cloudLayer;

  if (!earth || !earth.rotation) {
    throw new TypeError(
      "A rotating Earth object is required"
    );
  }

  let rotationSpeed = options.rotationSpeed ?? 0.04;
  let cloudSpeed = options.cloudSpeed ?? 0.055;

  let direction = 1;
  let running = true;

  const initialEarthRotation = earth.rotation.y;
  const initialCloudRotation = cloudLayer
    ? cloudLayer.rotation.y
    : 0;

  function update(deltaTime) {
    if (!running) return;

    const delta = Math.max(0, deltaTime);

    earth.rotation.y +=
      rotationSpeed * direction * delta;

    if (cloudLayer) {
      cloudLayer.rotation.y +=
        cloudSpeed * delta;
    }
  }

  function rotateLeft() {
    direction = -1;
  }

  function rotateRight() {
    direction = 1;
  }

  function setSpeed(value) {
    if (!Number.isFinite(value)) return;

    rotationSpeed = Math.max(
      0,
      Math.min(value, 1)
    );
  }

  function setCloudSpeed(value) {
    if (!Number.isFinite(value)) return;

    cloudSpeed = Math.max(
      0,
      Math.min(value, 1)
    );
  }

  function pause() {
    running = false;
  }

  function resume() {
    running = true;
  }

  function reset() {
    earth.rotation.y = initialEarthRotation;

    if (cloudLayer) {
      cloudLayer.rotation.y = initialCloudRotation;
    }

    direction = 1;
  }

  return {
    update,
    rotateLeft,
    rotateRight,
    setSpeed,
    setCloudSpeed,
    pause,
    resume,
    reset,

    getState() {
      return {
        rotationSpeed,
        cloudSpeed,
        direction,
        running
      };
    }
  };
    }
