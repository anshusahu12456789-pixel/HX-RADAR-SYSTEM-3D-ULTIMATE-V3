export function createRadarScene(canvas) {
  if (!canvas) {
    throw new Error("Radar canvas not found");
  }

  const context = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let sweepAngle = 0;
  let detections = [];

  const maxDistance = 200;

  function resize() {
    const rect = canvas.getBoundingClientRect();

    const size = Math.max(
      1,
      Math.min(rect.width, rect.height)
    );

    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    width = size;
    height = size;

    canvas.width = Math.round(size * pixelRatio);
    canvas.height = Math.round(size * pixelRatio);

    context.setTransform(
      pixelRatio,
      0,
      0,
      pixelRatio,
      0,
      0
    );
  }

  function drawGrid(centerX, centerY, radius) {
    context.strokeStyle = "rgba(0,255,140,0.35)";
    context.lineWidth = 1;

    for (let i = 1; i <= 4; i++) {
      context.beginPath();

      context.arc(
        centerX,
        centerY,
        radius * i / 4,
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

    context.strokeStyle = "rgba(0,255,140,0.12)";

    for (let angle = 0; angle < 360; angle += 30) {
      const radians = angle * Math.PI / 180;

      context.beginPath();
      context.moveTo(centerX, centerY);

      context.lineTo(
        centerX + Math.cos(radians) * radius,
        centerY + Math.sin(radians) * radius
      );

      context.stroke();
    }
  }

  function drawSweep(centerX, centerY, radius) {
    const gradient = context.createConicGradient(
      sweepAngle,
      centerX,
      centerY
    );

    gradient.addColorStop(0, "rgba(0,255,120,0.38)");
    gradient.addColorStop(0.25, "rgba(0,255,120,0.12)");
    gradient.addColorStop(0.65, "rgba(0,255,120,0.02)");
    gradient.addColorStop(1, "rgba(0,255,120,0)");

    context.fillStyle = gradient;
    context.beginPath();

    context.moveTo(centerX, centerY);
    context.arc(
      centerX,
      centerY,
      radius,
      sweepAngle,
      sweepAngle + Math.PI * 2
    );

    context.closePath();
    context.fill();

    context.strokeStyle = "#00ff99";
    context.lineWidth = 2;

    context.beginPath();
    context.moveTo(centerX, centerY);

    context.lineTo(
      centerX + Math.cos(sweepAngle) * radius,
      centerY + Math.sin(sweepAngle) * radius
    );

    context.stroke();
  }

  function drawDetections(centerX, centerY, radius) {
    for (const detection of detections) {
      const distance = Math.max(
        0,
        Math.min(Number(detection.distance) || 0, maxDistance)
      );

      const angle = Number(detection.angle) || 0;

      const distanceRadius =
        radius * (distance / maxDistance);

      const radians = (
        angle - 90
      ) * Math.PI / 180;

      const x =
        centerX + Math.cos(radians) * distanceRadius;

      const y =
        centerY + Math.sin(radians) * distanceRadius;

      context.fillStyle = "#ffcc33";
      context.shadowColor = "#ffcc33";
      context.shadowBlur = 12;

      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fill();

      context.shadowBlur = 0;
    }
  }

  function draw() {
    if (!width || !height) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.43;

    context.clearRect(0, 0, width, height);

    context.fillStyle = "#020d0a";
    context.fillRect(0, 0, width, height);

    drawGrid(centerX, centerY, radius);
    drawSweep(centerX, centerY, radius);
    drawDetections(centerX, centerY, radius);

    context.fillStyle = "#00ff99";

    context.beginPath();
    context.arc(centerX, centerY, 3, 0, Math.PI * 2);
    context.fill();
  }

  function update(deltaTime) {
    sweepAngle += deltaTime * 1.2;

    if (sweepAngle >= Math.PI * 2) {
      sweepAngle -= Math.PI * 2;
    }

    draw();
  }

  function addDetection(distance, angle) {
    if (
      !Number.isFinite(Number(distance)) ||
      !Number.isFinite(Number(angle))
    ) {
      return;
    }

    detections.push({
      distance: Number(distance),
      angle: Number(angle),
      timestamp: Date.now()
    });

    if (detections.length > 100) {
      detections.shift();
    }
  }

  function clearDetections() {
    detections = [];
    draw();
  }

  function dispose() {
    detections = [];
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  resize();
  draw();

  return {
    update,
    resize,
    addDetection,
    clearDetections,
    dispose,

    get detectionCount() {
      return detections.length;
    }
  };
}
