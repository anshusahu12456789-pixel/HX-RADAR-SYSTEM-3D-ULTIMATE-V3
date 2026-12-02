import * as THREE from "three";

export function createSceneTransitionController(options = {}) {
  const camera = options.camera;

  if (!camera || !camera.position) {
    throw new TypeError(
      "A Three.js camera is required"
    );
  }

  let activeTransition = null;

  function smoothStep(value) {
    return value * value * (3 - 2 * value);
  }

  function transitionTo(destination, duration = 1) {
    if (
      !destination ||
      !destination.position
    ) {
      throw new TypeError(
        "A destination camera position is required"
      );
    }

    const startPosition = camera.position.clone();

    const endPosition = new THREE.Vector3(
      destination.position.x,
      destination.position.y,
      destination.position.z
    );

    const startTarget = new THREE.Vector3();
    const endTarget = new THREE.Vector3(
      destination.target?.x ?? 0,
      destination.target?.y ?? 0,
      destination.target?.z ?? 0
    );

    camera.getWorldDirection(startTarget);
    startTarget.add(camera.position);

    activeTransition = {
      elapsed: 0,
      duration: Math.max(0.01, duration),
      startPosition,
      endPosition,
      startTarget,
      endTarget,
      onComplete: destination.onComplete
    };
  }

  function update(deltaTime) {
    if (!activeTransition) return;

    const transition = activeTransition;

    transition.elapsed += Math.max(0, deltaTime);

    const progress = Math.min(
      transition.elapsed / transition.duration,
      1
    );

    const eased = smoothStep(progress);

    camera.position.lerpVectors(
      transition.startPosition,
      transition.endPosition,
      eased
    );

    const currentTarget = new THREE.Vector3().lerpVectors(
      transition.startTarget,
      transition.endTarget,
      eased
    );

    camera.lookAt(currentTarget);

    if (progress >= 1) {
      activeTransition = null;

      if (typeof transition.onComplete === "function") {
        transition.onComplete();
      }
    }
  }

  function cancel() {
    activeTransition = null;
  }

  function isTransitioning() {
    return activeTransition !== null;
  }

  return {
    transitionTo,
    update,
    cancel,
    isTransitioning
  };
}
