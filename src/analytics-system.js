import Chart from "chart.js/auto";

export function createAnalyticsSystem(getElement) {
  const charts = {};
  const maxPoints = 50;

  const history = {
    distance: [],
    angle: [],
    signal: [],
    detection: []
  };

  function createChart(id, label, color) {
    const canvas = getElement(id);

    if (!canvas) return null;

    return new Chart(canvas, {
      type: "line",

      data: {
        labels: [],

        datasets: [{
          label,
          data: [],
          borderColor: color,
          backgroundColor: color + "22",
          borderWidth: 2,
          pointRadius: 2,
          tension: 0.3,
          fill: true
        }]
      },

      options: {
        responsive: true,
        maintainAspectRatio: false,

        animation: false,

        plugins: {
          legend: {
            display: true
          }
        },

        scales: {
          x: {
            ticks: {
              maxTicksLimit: 6
            }
          },

          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  function initialize() {
    charts.distance = createChart(
      "distance-chart",
      "Distance (cm)",
      "#00ff99"
    );

    charts.angle = createChart(
      "angle-chart",
      "Angle (degrees)",
      "#00c8ff"
    );

    charts.signal = createChart(
      "signal-chart",
      "Signal Strength",
      "#ffad33"
    );

    charts.detection = createChart(
      "detection-chart",
      "Detection Events",
      "#bd78ff"
    );
  }

  function addPoint(name, value, timestamp) {
    if (value === null || value === undefined) return;

    if (!Number.isFinite(value)) return;

    const time = new Date(timestamp).toLocaleTimeString(
      "en-IN"
    );

    history[name].push({
      time,
      value
    });

    if (history[name].length > maxPoints) {
      history[name].shift();
    }

    updateChart(name);
  }

  function updateChart(name) {
    const chart = charts[name];

    if (!chart) return;

    const points = history[name];

    chart.data.labels = points.map(item => item.time);

    chart.data.datasets[0].data = points.map(
      item => item.value
    );

    chart.update("none");
  }

  function updateTelemetry(reading) {
    if (!reading) return;

    const timestamp = reading.timestamp || Date.now();

    addPoint(
      "distance",
      reading.distance,
      timestamp
    );

    addPoint(
      "angle",
      reading.angle,
      timestamp
    );

    if (reading.detection !== null) {
      addPoint(
        "detection",
        reading.detection ? 1 : 0,
        timestamp
      );
    }
  }

  function updateSignalStrength(value, timestamp = Date.now()) {
    if (value === null || value === undefined) return;

    addPoint("signal", value, timestamp);
  }

  function clearHistory() {
    for (const name of Object.keys(history)) {
      history[name].length = 0;
      updateChart(name);
    }
  }

  function resize() {
    for (const chart of Object.values(charts)) {
      if (chart) chart.resize();
    }
  }

  function dispose() {
    for (const chart of Object.values(charts)) {
      if (chart) chart.destroy();
    }

    Object.keys(charts).forEach(name => {
      delete charts[name];
    });
  }

  initialize();

  return {
    updateTelemetry,
    updateSignalStrength,
    clearHistory,
    resize,
    dispose
  };
        }
