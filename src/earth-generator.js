import * as THREE from "three";

function createEarthTexture() {
  const width = 2048;
  const height = 1024;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  context.fillStyle = "#063b75";
  context.fillRect(0, 0, width, height);

  const continents = [
    [
      [0.08, 0.25], [0.14, 0.12], [0.22, 0.16],
      [0.27, 0.28], [0.23, 0.42], [0.20, 0.58],
      [0.15, 0.67], [0.12, 0.52], [0.08, 0.40]
    ],
    [
      [0.25, 0.55], [0.31, 0.60], [0.34, 0.73],
      [0.31, 0.90], [0.27, 0.82], [0.24, 0.68]
    ],
    [
      [0.42, 0.22], [0.49, 0.16], [0.55, 0.24],
      [0.59, 0.39], [0.55, 0.48], [0.52, 0.62],
      [0.47, 0.55], [0.44, 0.40]
    ],
    [
      [0.56, 0.20], [0.67, 0.13], [0.76, 0.22],
      [0.80, 0.34], [0.74, 0.48], [0.68, 0.53],
      [0.63, 0.43], [0.58, 0.35]
    ],
    [
      [0.68, 0.57], [0.75, 0.54], [0.80, 0.66],
      [0.76, 0.83], [0.70, 0.87], [0.67, 0.72]
    ],
    [
      [0.86, 0.27], [0.91, 0.23], [0.95, 0.31],
      [0.94, 0.40], [0.89, 0.43], [0.86, 0.36]
    ]
  ];

  context.fillStyle = "#4d9b63";

  for (const polygon of continents) {
    context.beginPath();

    polygon.forEach(([x, y], index) => {
      const px = x * width;
      const py = y * height;

      if (index === 0) {
        context.moveTo(px, py);
      } else {
        context.lineTo(px, py);
      }
    });

    context.closePath();
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

function createCloudTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;

  const context = canvas.getContext("2d");

  context.clearRect(0, 0, 1024, 512);

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const radius = 8 + Math.random() * 35;

    const gradient = context.createRadialGradient(
      x, y, 0,
      x, y, radius
    );

    gradient.addColorStop(0, "rgba(255,255,255,0.55)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");

    context.fillStyle = gradient;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

export function createEarthSystem(container) {
  if (!container) {
    throw new Error("Earth container not found");
  }

  const scene = new THREE.Scene();

  scene.background = new THREE.Color(0x020711);

  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 0, 5);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  container.replaceChildren(renderer.domElement);

  const earthGroup = new THREE.Group();
  scene.add(earthGroup);

  const geometry = new THREE.SphereGeometry(1.45, 96, 96);

  const earthMaterial = new THREE.MeshPhongMaterial({
    map: createEarthTexture(),
    shininess: 18
  });

  const earth = new THREE.Mesh(
    geometry,
    earthMaterial
  );

  earthGroup.add(earth);

  const cloudGeometry = new THREE.SphereGeometry(
    1.48,
    96,
    96
  );

  const cloudMaterial = new THREE.MeshPhongMaterial({
    map: createCloudTexture(),
    transparent: true,
    opacity: 0.48,
    depthWrite: false
  });

  const clouds = new THREE.Mesh(
    cloudGeometry,
    cloudMaterial
  );

  earthGroup.add(clouds);

  const atmosphereGeometry = new THREE.SphereGeometry(
    1.56,
    64,
    64
  );

  const atmosphereMaterial = new THREE.MeshBasicMaterial({
    color: 0x168bff,
    transparent: true,
    opacity: 0.12,
    side: THREE.BackSide
  });

  const atmosphere = new THREE.Mesh(
    atmosphereGeometry,
    atmosphereMaterial
  );

  earthGroup.add(atmosphere);

  const ambientLight = new THREE.AmbientLight(
    0x8aaacc,
    1.4
  );

  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(
    0xffffff,
    2.4
  );

  sunLight.position.set(4, 2, 5);
  scene.add(sunLight);

  const starsGeometry = new THREE.BufferGeometry();
  const starPositions = [];

  for (let i = 0; i < 1200; i++) {
    starPositions.push(
      (Math.random() - 0.5) * 35,
      (Math.random() - 0.5) * 35,
      (Math.random() - 0.5) * 35
    );
  }

  starsGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      starPositions,
      3
    )
  );

  const stars = new THREE.Points(
    starsGeometry,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.035
    })
  );

  scene.add(stars);

  let cameraTarget = 0;
  let zoomTarget = 5;

  function update(deltaTime) {
    earth.rotation.y += deltaTime * 0.12;
    clouds.rotation.y += deltaTime * 0.15;

    earthGroup.rotation.y +=
      (cameraTarget - earthGroup.rotation.y) *
      Math.min(deltaTime * 2, 1);

    camera.position.z +=
      (zoomTarget - camera.position.z) *
      Math.min(deltaTime * 2, 1);

    renderer.render(scene, camera);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
  }

  function setView(direction) {
    if (direction === "left") cameraTarget = -0.65;
    if (direction === "right") cameraTarget = 0.65;
    if (direction === "center") cameraTarget = 0;
  }

  function zoomIn() {
    zoomTarget = Math.max(2.5, zoomTarget - 0.5);
  }

  function zoomOut() {
    zoomTarget = Math.min(9, zoomTarget + 0.5);
  }

  function dispose() {
    geometry.dispose();
    earthMaterial.map.dispose();
    earthMaterial.dispose();

    cloudGeometry.dispose();
    cloudMaterial.map.dispose();
    cloudMaterial.dispose();

    atmosphereGeometry.dispose();
    atmosphereMaterial.dispose();

    starsGeometry.dispose();
    stars.material.dispose();

    renderer.dispose();
    container.replaceChildren();
  }

  return {
    update,
    resize,
    setView,
    zoomIn,
    zoomOut,
    dispose
  };
          }
