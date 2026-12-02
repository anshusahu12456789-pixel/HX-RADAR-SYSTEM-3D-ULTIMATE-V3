export function createCameraController(options = {}) {
  const minZoom = options.minZoom || 3;
  const maxZoom = options.maxZoom || 15;
  const zoomStep = options.zoomStep || 1;

  const cameras = new Map();

  function register(name, camera, target = null) {
    if (!name || !camera) {
      throw new Error("Camera name and camera are required");
    }

    if (cameras.has(name)) {
      throw new Error(`Camera already registered: ${name}`);
    }

    const centre = target || {
      x: 0,
      y: 0,
      z: 0
    };

    const entry = {
      camera,
      target: centre,
      defaultPosition: camera.position.clone(),
      desiredPosition: camera.position.clone()
    };

    cameras.set(name, entry);

    return () => cameras.delete(name);
  }

  function getCamera(name) {
    return cameras.get(name) || null;
  }

  function setView(name, view) {
    const entry = getCamera(name);

    if (!entry) return false;

    const position = entry.desiredPosition;
    const distance = Math.max(
      minZoom,
      Math.min(maxZoom, position.length())
    );

    const direction = {
      left: -1,
      centre: 0,
      right: 1
    }[view];

    if (direction === undefined) return false;

    const angle = direction * Math.PI / 4;

    position.set(
      Math.sin(angle) * distance,
      entry.defaultPosition.y,
      Math.cos(angle) * distance
    );

    return true;
  }

  function zoom(name, direction) {
    const entry = getCamera(name);

    if (!entry) return false;

    if (direction !== "in" && direction !== "out") {
      return false;
    }

    const position = entry.desiredPosition;

    const currentDistance = position.length();

    const nextDistance = Math.max(
      minZoom,
      Math.min(
        maxZoom,
        currentDistance +
          (direction === "in" ? -zoomStep : zoomStep)
      )
    );

    const scale = nextDistance / currentDistance;

    position.multiplyScalar(scale);

    return true;
  }

  function centre(name) {
    const entry = getCamera(name);

    if (!entry) return false;

    entry.desiredPosition.copy(entry.defaultPosition);

    return true;
  }

  function update(deltaTime = 0.016) {
    const smoothing = 1 - Math.exp(-8 * deltaTime);

    for (const entry of cameras.values()) {
      entry.camera.position.lerp(
        entry.desiredPosition,
        smoothing
      );

      entry.camera.lookAt(
        entry.target.x,
        entry.target.y,
        entry.target.z
      );
    }
  }

  function dispose() {
    cameras.clear();
  }

  return {
    register,
    setView,
    zoom,
    centre,
    update,
    dispose
  };
      }
