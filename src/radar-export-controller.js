export function createRadarExportController(options = {}) {
  const {
    history,
    session
  } = options;

  if (!history || !session) {
    throw new Error(
      "Radar history and session controllers are required"
    );
  }

  function createFilename(extension) {
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-");

    return `HX-RADAR-${timestamp}.${extension}`;
  }

  function download(content, filename, mimeType) {
    const blob = new Blob(
      [content],
      { type: mimeType }
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = filename;
    anchor.click();

    URL.revokeObjectURL(url);

    return filename;
  }

  function exportJSON() {
    const data = {
      exportedAt: new Date().toISOString(),
      observations: history.getHistory(),
      sessions: session.getHistory()
    };

    const filename = createFilename("json");

    return download(
      JSON.stringify(data, null, 2),
      filename,
      "application/json"
    );
  }

  function exportCSV() {
    const observations = history.getHistory();

    const columns = [
      "timestamp",
      "distance",
      "angle",
      "detection"
    ];

    const rows = observations.map(item => [
      item.timestamp,
      item.distance,
      item.angle,
      item.detection
    ]);

    const escapeCell = value => {
      const text = String(value ?? "");

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
      columns.join(","),
      ...rows.map(row => row.map(escapeCell).join(","))
    ].join("\n");

    const filename = createFilename("csv");

    return download(
      csv,
      filename,
      "text/csv;charset=utf-8"
    );
  }

  function exportSessions() {
    const filename = createFilename("json");

    return download(
      JSON.stringify(session.getHistory(), null, 2),
      filename,
      "application/json"
    );
  }

  return {
    exportJSON,
    exportCSV,
    exportSessions
  };
      }
