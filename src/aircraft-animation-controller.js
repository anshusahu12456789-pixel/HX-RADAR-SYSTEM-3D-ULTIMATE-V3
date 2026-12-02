import * as THREE from "three";

export function createAircraftAnimationController(options = {}) {
  const aircraft = options.aircraft;

  if (!aircraft || !aircraft.rotation) {
    throw new TypeError(
      "A 3D aircraft object is required"
    );
  }

  let direction = 0;
  let speed = options.speed ?? 0.5;
  let running = true;

  let targetBank = 0;
  let targetHeading = 0;

  const initialRotation = aircraft.rotation.clone();

  const turnLimit = options.turnLimit ?? 0.45;
  const smoothing = options.smoothing ?? 4;

  function turnLeft() {
    direction = -1;
  }

  function turnRight() {
    direction = 1;
  }

  function centre() {
    direction = 0;
    targetBank = 0;
    targetHeading = 0;
  }

  function setSpeed(value) {
    if (!Number.isFinite(value)) return;

    speed = THREE.MathUtils.clamp(
      value,
      0,
      3
    );
  }

  function update(deltaTime) {
    if (!running) return;

    const delta = Math.max(0, deltaTime);

    targetBank = -direction * turnLimit;
    targetHeading = direction * turnLimit * 0.5;

    const alpha = 1 - Math.exp(
      -smoothing * delta
    );

    aircraft.rotation.z = THREE.MathUtils.lerp(
      aircraft.rotation.z,
      targetBank,
      alpha
    );

    aircraft.rotation.y = THREE.MathUtils.lerp(
      aircraft.rotation.y,
      targetHeading,
      alpha
    );

    aircraft.position.x +=
      direction * speed * delta;
  }

  function pause() {
    running = false;
  }

  function resume() {
    running = true;
  }

  function reset() {
    direction = 0;

    aircraft.rotation.copy(initialRotation);
    aircraft.position.x = 0;

    targetBank = 0;
    targetHeading = 0;
  }

  return {
    turnLeft,
    turnRight,
    centre,
    setSpeed,
    update,
    pause,
    resume,
    reset,

    getState() {
      return {
        direction,
        speed,
        running
      };
    }
  };
      }
