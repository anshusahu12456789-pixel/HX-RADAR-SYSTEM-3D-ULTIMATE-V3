export function createRadarReplayController(options = {}) {
  let observations = [];
  let index = 0;
  let playing = false;
  let speed = 1;
  let elapsed = 0;

  const listeners = new Set();

  function notify() {
    const state = getState();

    for (const listener of listeners) {
      try {
        listener(state);
      } catch (error) {
        console.error("Replay listener failed:", error);
      }
    }
  }

  function load(records = []) {
    observations = records
      .filter(item =>
        item &&
        Number.isFinite(item.distance) &&
        Number.isFinite(item.angle)
      )
      .map(item => ({ ...item }))
      .sort((a, b) => a.timestamp - b.timestamp);

    index = 0;
    elapsed = 0;
    playing = false;

    notify();

    return observations.length;
  }

  function play() {
    if (observations.length === 0) return false;

    if (index >= observations.length) {
      index = 0;
      elapsed = 0;
    }

    playing = true;
    notify();

    return true;
  }

  function pause() {
    playing = false;
    notify();
  }

  function stop() {
    playing = false;
    index = 0;
    elapsed = 0;
    notify();
  }

  function setSpeed(value) {
    if (!Number.isFinite(value) || value <= 0) {
      return false;
    }

    speed = Math.min(value, 10);
    notify();

    return true;
  }

  function update(deltaTime) {
    if (!playing || !Number.isFinite(deltaTime)) return;

    elapsed += Math.max(0, deltaTime) * speed;

    while (
      index < observations.length - 1 &&
      elapsed >= getNextDelay()
    ) {
      elapsed -= getNextDelay();
      index++;
      notify();
    }

    if (index >= observations.length - 1) {
      playing = false;
      notify();
    }
  }

  function getNextDelay() {
    const current = observations[index];
    const next = observations[index + 1];

    if (!current || !next) return Infinity;

    const difference =
      (next.timestamp - current.timestamp) / 1000;

    return Math.max(0.05, difference);
  }

  function next() {
    if (index < observations.length - 1) {
      index++;
      elapsed = 0;
      notify();
    }

    return getCurrent();
  }

  function previous() {
    if (index > 0) {
      index--;
      elapsed = 0;
      notify();
    }

    return getCurrent();
  }

  function getCurrent() {
    const item = observations[index];

    return item ? { ...item } : null;
  }

  function getState() {
    return {
      playing,
      speed,
      index,
      total: observations.length,
      current: getCurrent()
    };
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  function dispose() {
    playing = false;
    observations = [];
    listeners.clear();
  }

  return {
    load,
    play,
    pause,
    stop,
    setSpeed,
    update,
    next,
    previous,
    getCurrent,
    getState,
    subscribe,
    dispose
  };
    }
