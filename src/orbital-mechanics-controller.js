import * as THREE from "three";

export function createOrbitalMechanicsController(options = {}) {
  const satellite = options.satellite;

  if (!satellite) {
    throw new TypeError(
      "A satellite object is required"
    );
  }

  let radius = options.radius ?? 2.2;
  let speed = options.speed ?? 0.25;
  let inclination = options.inclination ?? 0.25;

  let angle = options.initialAngle ?? 0;
  let running = true;

  const earthPosition = new THREE.Vector3(
    0,
    0,
    0
  );

  function updatePosition() {
    const x = radius * Math.cos(angle);
    const z = radius * Math.sin(angle);

    satellite.position.set(
      x,
      z * Math.sin(inclination),
      z * Math.cos(inclination)
    );

    satellite.lookAt(earthPosition);
  }

  function update(deltaTime) {
    if (!running) return;

    angle += speed * Math.max(0, deltaTime);

    if (angle > Math.PI * 2) {
      angle %= Math.PI * 2;
    }

    updatePosition();
  }

  function setSpeed(value) {
    if (!Number.isFinite(value)) return;

    speed = THREE.MathUtils.clamp(
      value,
      -2,
      2
    );
  }

  function setRadius(value) {
    if (!Number.isFinite(value)) return;

    radius = THREE.MathUtils.clamp(
      value,
      1.2,
      10
    );

    updatePosition();
  }

  function setInclination(value) {
    if (!Number.isFinite(value)) return;

    inclination = THREE.MathUtils.clamp(
      value,
      -Math.PI / 2,
      Math.PI / 2
    );

    updatePosition();
  }

  function pause() {
    running = false;
  }

  function resume() {
    running = true;
  }

  function reset() {
    angle = 0;
    updatePosition();
  }

  updatePosition();

  return {
    update,
    setSpeed,
    setRadius,
    setInclination,
    pause,
    resume,
    reset,

    getState() {
      return {
        radius,
        speed,
        inclination,
        angle,
        running
      };
    }
  };
      }
