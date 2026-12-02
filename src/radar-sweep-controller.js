export function createRadarSweepController(options = {}) {
  let angle = options.initialAngle ?? 0;
  let speed = options.speed ?? 1.2;

  let direction = 1;
  let running = true;

  function update(deltaTime) {
    if (!running) return;

    const delta = Math.max(0, deltaTime);

    angle += speed * direction * delta;

    const fullCircle = Math.PI * 2;

    angle = (
      (angle % fullCircle) + fullCircle
    ) % fullCircle;
  }

  function rotateLeft() {
    direction = -1;
  }

  function rotateRight() {
    direction = 1;
  }

  function setSpeed(value) {
    if (!Number.isFinite(value)) return;

    speed = Math.max(
      0,
      Math.min(value, 5)
    );
  }

  function pause() {
    running = false;
  }

  function resume() {
    running = true;
  }

  function reset() {
    angle = 0;
    direction = 1;
  }

  function getAngle() {
    return angle;
  }

  function getState() {
    return {
      angle,
      speed,
      direction,
      running
    };
  }

  return {
    update,
    rotateLeft,
    rotateRight,
    setSpeed,
    pause,
    resume,
    reset,
    getAngle,
    getState
  };
}
