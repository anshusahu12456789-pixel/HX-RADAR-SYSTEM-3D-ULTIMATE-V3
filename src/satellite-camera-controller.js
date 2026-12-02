import * as THREE from "three";

export function createSatelliteCameraController(options = {}) {
  const camera = options.camera;
  const satellite = options.satellite;

  if (!camera || !camera.position || !satellite) {
    throw new TypeError(
      "A camera and satellite object are required"
    );
  }

  const offsets = {
    LEFT: new THREE.Vector3(-3, 1.5, 3),
    RIGHT: new THREE.Vector3(3, 1.5, 3),
    CENTRE: new THREE.Vector3(0, 2, 5)
  };

  const currentOffset = offsets.CENTRE.clone();
  const targetOffset = offsets.CENTRE.clone();

  const targetPosition = new THREE.Vector3();
  const desiredPosition = new THREE.Vector3();

  let zoomDistance = 5;

  const minZoom = options.minZoom || 1.5;
  const maxZoom = options.maxZoom || 12;

  const movementSpeed = options.movementSpeed || 4;

  function moveTo(direction) {
    const offset = offsets[
      String(direction).toUpperCase()
    ];

    if (!offset) {
      throw new Error(
        "Invalid satellite camera direction"
      );
    }

    targetOffset.copy(offset);
    zoomDistance = offset.length();
  }

  function zoomIn(amount = 0.5) {
    zoomDistance = Math.max(
      minZoom,
      zoomDistance - amount
    );

    updateZoom();
  }

  function zoomOut(amount = 0.5) {
    zoomDistance = Math.min(
      maxZoom,
      zoomDistance + amount
    );

    updateZoom();
  }

  function updateZoom() {
    const direction = targetOffset.clone().normalize();

    targetOffset.copy(
      direction.multiplyScalar(zoomDistance)
    );
  }

  function update(deltaTime) {
    const alpha = 1 - Math.exp(
      -movementSpeed * Math.max(0, deltaTime)
    );

    currentOffset.lerp(targetOffset, alpha);

    satellite.getWorldPosition(targetPosition);

    desiredPosition
      .copy(targetPosition)
      .add(currentOffset);

    camera.position.lerp(
      desiredPosition,
      alpha
    );

    camera.lookAt(targetPosition);
  }

  function reset() {
    targetOffset.copy(offsets.CENTRE);
    currentOffset.copy(offsets.CENTRE);
    zoomDistance = offsets.CENTRE.length();
  }

  return {
    moveTo,
    zoomIn,
    zoomOut,
    update,
    reset
  };
    }
