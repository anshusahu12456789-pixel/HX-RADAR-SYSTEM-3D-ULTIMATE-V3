export function createApplicationHealthController(options = {}) {
  const {
    diagnostics,
    errorHandler,
    getConnectionStatus,
    getSceneStatus
  } = options;

  const checks = new Map();

  function registerCheck(name, checkFunction) {
    if (
      typeof name !== "string" ||
      typeof checkFunction !== "function"
    ) {
      throw new TypeError(
        "A check name and function are required"
      );
    }

    checks.set(name, checkFunction);

    return () => checks.delete(name);
  }

  async function runCheck(name, checkFunction) {
    try {
      const result = await checkFunction();

      return {
        name,
        status: result === false ? "WARNING" : "OK",
        details: result === false
          ? "Check reported a problem"
          : "System operational"
      };
    } catch (error) {
      return {
        name,
        status: "ERROR",
        details: error.message
      };
    }
  }

  async function inspect() {
    const results = [];

    for (const [name, checkFunction] of checks) {
      results.push(
        await runCheck(name, checkFunction)
      );
    }

    if (typeof getConnectionStatus === "function") {
      results.push(
        await runCheck(
          "Serial connection",
          getConnectionStatus
        )
      );
    }

    if (typeof getSceneStatus === "function") {
      results.push(
        await runCheck(
          "3D scenes",
          getSceneStatus
        )
      );
    }

    if (diagnostics && typeof diagnostics.runAll === "function") {
      const diagnosticResults = await diagnostics.runAll();

      results.push({
        name: "System diagnostics",
        status: diagnosticResults.status || "WARNING",
        details: "Diagnostic checks completed"
      });
    }

    if (errorHandler && errorHandler.getCount() > 0) {
      results.push({
        name: "Application errors",
        status: "WARNING",
        details: `${errorHandler.getCount()} recorded errors`
      });
    }

    const status = results.some(item => item.status === "ERROR")
      ? "ERROR"
      : results.some(item => item.status === "WARNING")
        ? "WARNING"
        : "OK";

    return {
      status,
      checkedAt: new Date().toISOString(),
      checks: results
    };
  }

  return {
    registerCheck,
    inspect
  };
                          }
