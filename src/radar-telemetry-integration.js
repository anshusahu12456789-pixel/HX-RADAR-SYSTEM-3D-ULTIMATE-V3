export function createRadarTelemetryPipeline(options = {}) {
  const {
    parseTelemetry,
    validateReading,
    calibrateReading,
    filterReading,
    processReading,
    logEvent
  } = options;

  const requiredFunctions = {
    parseTelemetry,
    validateReading,
    processReading
  };

  for (const [name, callback] of Object.entries(
    requiredFunctions
  )) {
    if (typeof callback !== "function") {
      throw new TypeError(
        `${name} must be a function`
      );
    }
  }

  let receivedCount = 0;
  let acceptedCount = 0;
  let rejectedCount = 0;
  let errorCount = 0;

  function report(message, type = "INFO") {
    if (typeof logEvent === "function") {
      logEvent(message, type);
    }
  }

  function handleLine(rawLine) {
    receivedCount++;

    try {
      const parsed = parseTelemetry(rawLine);

      if (!parsed) {
        rejectedCount++;
        return {
          accepted: false,
          reason: "Telemetry could not be parsed"
        };
      }

      const valid = validateReading(parsed);

      if (!valid) {
        rejectedCount++;

        return {
          accepted: false,
          reason: "Invalid sensor reading"
        };
      }

      let reading = parsed;

      if (typeof calibrateReading === "function") {
        reading = calibrateReading(reading);

        if (!reading) {
          rejectedCount++;

          return {
            accepted: false,
            reason: "Calibration rejected reading"
          };
        }
      }

      if (typeof filterReading === "function") {
        reading = filterReading(reading);

        if (!reading) {
          rejectedCount++;

          return {
            accepted: false,
            reason: "Filter rejected reading"
          };
        }
      }

      processReading(reading);

      acceptedCount++;

      return {
        accepted: true,
        reading
      };
    } catch (error) {
      errorCount++;

      report(
        `Telemetry pipeline error: ${error.message}`,
        "ERROR"
      );

      return {
        accepted: false,
        reason: error.message
      };
    }
  }

  function getStatistics() {
    return {
      received: receivedCount,
      accepted: acceptedCount,
      rejected: rejectedCount,
      errors: errorCount
    };
  }

  function resetStatistics() {
    receivedCount = 0;
    acceptedCount = 0;
    rejectedCount = 0;
    errorCount = 0;
  }

  return {
    handleLine,
    getStatistics,
    resetStatistics
  };
    }
