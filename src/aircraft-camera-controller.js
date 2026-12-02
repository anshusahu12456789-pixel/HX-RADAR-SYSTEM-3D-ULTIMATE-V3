import * as THREE from "three";

export function createAircraftCameraController(options = {}) {
  const camera = options.camera;
  const aircraft = options.aircraft;

  if (!camera || !camera.position || !aircraft) {
    throw new TypeError(
      "A camera and aircraft object are required"
    );
  }

  const offsets = {
    LEFT: new THREE.Vector3(-4, 1.5, 3),
    RIGHT: new THREE.Vector3(4, 1.5, 3),
    CENTRE: new THREE.Vector3(0, 2, 6)
  };

  const currentOffset = offsets.CENTRE.clone();
  const targetOffset = offsets.CENTRE.clone();

  const aircraftPosition = new THREE.Vector3();
  const desiredPosition = new THREE.Vector3();

  let zoomDistance = 6;

  const minZoom = options.minZoom || 2;
  const maxZoom = options.maxZoom || 14;

  const movementSpeed = options.movementSpeed || 4;

  function moveTo(direction) {
    const offset = offsets[
      String(direction).toUpperCase()
    ];

    if (!offset) {
      throw new Error(
        "Invalid aircraft camera direction"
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

    aircraft.getWorldPosition(aircraftPosition);

    desiredPosition
      .copy(aircraftPosition)
      .add(currentOffset);

    camera.position.lerp(
      desiredPosition,
      alpha
    );

    camera.lookAt(aircraftPosition);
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
