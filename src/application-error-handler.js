export function createApplicationErrorHandler(options = {}) {
  const {
    eventBus,
    logEvent,
    maximumErrors = 200
  } = options;

  const errors = [];

  function report(error, category = "APPLICATION") {
    const message = error instanceof Error
      ? error.message
      : String(error);

    const record = {
      id: crypto.randomUUID(),
      category,
      message,
      timestamp: new Date().toISOString()
    };

    errors.push(record);

    while (errors.length > maximumErrors) {
      errors.shift();
    }

    if (typeof logEvent === "function") {
      logEvent(
        `[${category}] ${message}`,
        "ERROR"
      );
    }

    if (eventBus && typeof eventBus.emit === "function") {
      eventBus.emit("application:error", record);
    }

    return record;
  }

  function getErrors() {
    return errors.map(error => ({ ...error }));
  }

  function getLatest() {
    const latest = errors[errors.length - 1];

    return latest ? { ...latest } : null;
  }

  function getCount() {
    return errors.length;
  }

  function clear() {
    errors.length = 0;
  }

  function handlePromise(promise, category = "ASYNC") {
    return Promise.resolve(promise).catch(error => {
      report(error, category);
      throw error;
    });
  }

  return {
    report,
    getErrors,
    getLatest,
    getCount,
    clear,
    handlePromise
  };
}
