import * as THREE from "three";

export function createEarthCameraController(options = {}) {
  const camera = options.camera;

  if (!camera || !camera.position) {
    throw new TypeError(
      "A Three.js camera is required"
    );
  }

  const target = new THREE.Vector3(0, 0, 0);

  const centrePosition = new THREE.Vector3(
    0,
    0,
    options.defaultDistance || 4
  );

  const positions = {
    LEFT: new THREE.Vector3(-2.5, 0.8, 3.5),
    RIGHT: new THREE.Vector3(2.5, 0.8, 3.5),
    CENTRE: centrePosition.clone()
  };

  const destination = centrePosition.clone();

  let zoomDistance = centrePosition.length();
  let minZoom = options.minZoom || 1.5;
  let maxZoom = options.maxZoom || 8;

  const movementSpeed = options.movementSpeed || 3;

  function moveTo(direction) {
    const position = positions[
      String(direction).toUpperCase()
    ];

    if (!position) {
      throw new Error("Invalid Earth camera direction");
    }

    destination.copy(position);
    zoomDistance = destination.length();
  }

  function zoomIn(amount = 0.4) {
    zoomDistance = Math.max(
      minZoom,
      zoomDistance - amount
    );

    updateZoomDestination();
  }

  function zoomOut(amount = 0.4) {
    zoomDistance = Math.min(
      maxZoom,
      zoomDistance + amount
    );

    updateZoomDestination();
  }

  function updateZoomDestination() {
    const direction = destination.clone().normalize();

    destination.copy(
      direction.multiplyScalar(zoomDistance)
    );
  }

  function setTarget(x, y, z) {
    target.set(x, y, z);
  }

  function update(deltaTime) {
    const alpha = 1 - Math.exp(
      -movementSpeed * Math.max(0, deltaTime)
    );

    camera.position.lerp(destination, alpha);
    camera.lookAt(target);
  }

  function reset() {
    destination.copy(centrePosition);
    zoomDistance = centrePosition.length();
    target.set(0, 0, 0);
  }

  return {
    moveTo,
    zoomIn,
    zoomOut,
    setTarget,
    update,
    reset,

    getZoomDistance() {
      return zoomDistance;
    }
  };
}
