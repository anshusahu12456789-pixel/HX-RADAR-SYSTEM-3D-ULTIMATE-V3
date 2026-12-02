export function createRadarRendererController(options = {}) {
  const {
    canvas,
    coordinateSystem,
    sweepController,
    visualEffects
  } = options;

  if (
    !canvas ||
    !coordinateSystem ||
    !sweepController ||
    !visualEffects
  ) {
    throw new Error(
      "Canvas and radar rendering systems are required"
    );
  }

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("2D canvas context unavailable");
  }

  let detections = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;

    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);

    context.setTransform(
      ratio,
      0,
      0,
      ratio,
      0,
      0
    );

    draw();
  }

  function addDetection(distance, angle) {
    const position = coordinateSystem.toRadarPosition(
      distance,
      angle,
      canvas.clientWidth,
      canvas.clientHeight
    );

    if (!position || !position.withinRange) {
      return false;
    }

    detections.push(position);

    if (detections.length > 100) {
      detections.shift();
    }

    visualEffects.addDetection(position);

    return true;
  }

  function drawGrid(width, height) {
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 4;

    context.strokeStyle = "rgba(0,255,150,0.35)";
    context.lineWidth = 1;

    for (let ring = 1; ring <= 4; ring++) {
      context.beginPath();

      context.arc(
        centerX,
        centerY,
        radius * ring / 4,
        0,
        Math.PI * 2
      );

      context.stroke();
    }

    context.beginPath();
    context.moveTo(centerX - radius, centerY);
    context.lineTo(centerX + radius, centerY);
    context.moveTo(centerX, centerY - radius);
    context.lineTo(centerX, centerY + radius);
    context.stroke();
  }

  function drawSweep(width, height) {
    const angle = sweepController.getAngle();

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2;

    context.save();

    context.translate(centerX, centerY);
    context.rotate(angle);

    const gradient = context.createLinearGradient(
      0,
      0,
      0,
      -radius
    );

    gradient.addColorStop(0, "rgba(0,255,150,0.35)");
    gradient.addColorStop(1, "rgba(0,255,150,0)");

    context.fillStyle = gradient;

    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(-radius * 0.25, -radius);
    context.lineTo(radius * 0.25, -radius);
    context.closePath();
    context.fill();

    context.strokeStyle = "#00ff99";
    context.lineWidth = 2;

    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -radius);
    context.stroke();

    context.restore();
  }

  function drawDetections(width, height) {
    context.fillStyle = "#ff4545";

    for (const detection of detections) {
      context.beginPath();

      context.arc(
        detection.x,
        detection.y,
        4,
        0,
        Math.PI * 2
      );

      context.fill();
    }

    for (const effect of visualEffects.getEffects()) {
      context.globalAlpha = effect.opacity;

      context.strokeStyle = "#00ff99";
      context.lineWidth = 2;

      context.beginPath();

      context.arc(
        effect.x,
        effect.y,
        5 + effect.pulse * 12,
        0,
        Math.PI * 2
      );

      context.stroke();
    }

    context.globalAlpha = 1;
  }

  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    context.clearRect(0, 0, width, height);

    drawGrid(width, height);
    drawSweep(width, height);
    drawDetections(width, height);
  }

  function update(deltaTime) {
    sweepController.update(deltaTime);
    visualEffects.update(deltaTime);
    draw();
  }

  function clearDetections() {
    detections = [];
    visualEffects.clear();
    draw();
  }

  function dispose() {
    detections = [];
    visualEffects.clear();
    context.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );
  }

  resize();

  return {
    addDetection,
    update,
    resize,
    draw,
    clearDetections,
    dispose
  };
}
