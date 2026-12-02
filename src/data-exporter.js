export function createDataExporter() {
  function escapeCSV(value) {
    const text = String(value ?? "");

    return `"${text.replace(/"/g, '""')}"`;
  }

  function createCSV(headers, rows) {
    const lines = [
      headers.map(escapeCSV).join(",")
    ];

    for (const row of rows) {
      lines.push(
        headers.map(header => escapeCSV(row[header])).join(",")
      );
    }

    return lines.join("\r\n");
  }

  function downloadFile(content, filename, type) {
    const blob = new Blob(
      [content],
      { type }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function exportRadarReadings(readings = []) {
    const headers = [
      "timestamp",
      "distance",
      "angle",
      "detection"
    ];

    const rows = readings.map(reading => ({
      timestamp: new Date(
        reading.timestamp
      ).toISOString(),

      distance: reading.distance,
      angle: reading.angle,
      detection: reading.detection
    }));

    const csv = createCSV(headers, rows);

    downloadFile(
      csv,
      "HX-RADAR-READINGS.csv",
      "text/csv;charset=utf-8"
    );
  }

  function exportEvents(events = []) {
    const headers = [
      "timestamp",
      "type",
      "message"
    ];

    const rows = events.map(event => ({
      timestamp: new Date(
        event.timestamp
      ).toISOString(),

      type: event.type,
      message: event.message
    }));

    const csv = createCSV(headers, rows);

    downloadFile(
      csv,
      "HX-RADAR-EVENTS.csv",
      "text/csv;charset=utf-8"
    );
  }

  function exportJSON(data, filename = "HX-RADAR-DATA.json") {
    const json = JSON.stringify(data, null, 2);

    downloadFile(
      json,
      filename,
      "application/json;charset=utf-8"
    );
  }

  return {
    exportRadarReadings,
    exportEvents,
    exportJSON
  };
}
