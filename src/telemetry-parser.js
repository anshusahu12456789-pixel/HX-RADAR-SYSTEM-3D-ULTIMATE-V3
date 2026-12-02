export function createTelemetryParser() {
  let buffer = "";

  function parseLine(line) {
    const message = line.trim();

    if (!message) return null;

    if (message.startsWith("COMMAND_RECEIVED:")) {
      return {
        type: "acknowledgement",
        command: message.substring(
          "COMMAND_RECEIVED:".length
        ).trim()
      };
    }

    if (message === "HX_RADAR_READY") {
      return {
        type: "ready"
      };
    }

    if (message.startsWith("STATUS:")) {
      return {
        type: "status",
        value: message.substring(7).trim()
      };
    }

    const distanceMatch = message.match(
      /DISTANCE\s*:\s*(-?\d+(?:\.\d+)?)/i
    );

    const angleMatch = message.match(
      /ANGLE\s*:\s*(-?\d+(?:\.\d+)?)/i
    );

    const detectionMatch = message.match(
      /DETECTION\s*:\s*([01])/i
    );

    if (
      distanceMatch ||
      angleMatch ||
      detectionMatch
    ) {
      const distance = distanceMatch
        ? Number(distanceMatch[1])
        : null;

      const angle = angleMatch
        ? Number(angleMatch[1])
        : null;

      const detection = detectionMatch
        ? Number(detectionMatch[1]) === 1
        : null;

      if (
        distance !== null &&
        (!Number.isFinite(distance) || distance < 0)
      ) {
        return {
          type: "error",
          message: "Invalid distance reading"
        };
      }

      if (
        angle !== null &&
        (!Number.isFinite(angle) || angle < 0 || angle > 180)
      ) {
        return {
          type: "error",
          message: "Invalid angle reading"
        };
      }

      return {
        type: "telemetry",
        distance,
        angle,
        detection,
        timestamp: Date.now()
      };
    }

    return {
      type: "message",
      value: message
    };
  }

  function push(chunk) {
    buffer += String(chunk);

    const lines = buffer.split(/\r?\n/);

    buffer = lines.pop() || "";

    return lines
      .map(parseLine)
      .filter(Boolean);
  }

  function flush() {
    if (!buffer.trim()) {
      buffer = "";
      return [];
    }

    const result = parseLine(buffer);
    buffer = "";

    return result ? [result] : [];
  }

  function reset() {
    buffer = "";
  }

  return {
    push,
    flush,
    reset
  };
}
