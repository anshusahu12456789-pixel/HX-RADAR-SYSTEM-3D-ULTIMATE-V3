export function createSystemDiagnostics() {
  const checks = new Map();

  function register(name, checkFunction) {
    if (
      typeof name !== "string" ||
      typeof checkFunction !== "function"
    ) {
      throw new TypeError(
        "A diagnostic name and check function are required"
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
        status: result === true ? "OK" : "WARNING",
        result
      };
    } catch (error) {
      return {
        name,
        status: "ERROR",
        result: false,
        message: error.message
      };
    }
  }

  async function runAll() {
    const results = [];

    for (const [name, checkFunction] of checks) {
      results.push(
        await runCheck(name, checkFunction)
      );
    }

    const hasErrors = results.some(
      item => item.status === "ERROR"
    );

    const hasWarnings = results.some(
      item => item.status === "WARNING"
    );

    return {
      timestamp: new Date().toISOString(),

      overallStatus: hasErrors
        ? "ERROR"
        : hasWarnings
          ? "WARNING"
          : "OK",

      totalChecks: results.length,

      passed: results.filter(
        item => item.status === "OK"
      ).length,

      warnings: results.filter(
        item => item.status === "WARNING"
      ).length,

      errors: results.filter(
        item => item.status === "ERROR"
      ).length,

      results
    };
  }

  function clear() {
    checks.clear();
  }

  return {
    register,
    runAll,
    clear,

    get registeredChecks() {
      return [...checks.keys()];
    }
  };
    }
