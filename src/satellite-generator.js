import * as THREE from "three";

export function createSatelliteSystem(container) {
  if (!container) {
    throw new Error("Satellite container not found");
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020711);

  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 2.5, 8);

  const renderer = new THREE.WebGLRenderer({
    antialias: true
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );

  container.replaceChildren(renderer.domElement);

  scene.add(
    new THREE.AmbientLight(0x8aaacc, 1.5)
  );

  const sunlight = new THREE.DirectionalLight(
    0xffffff,
    2.5
  );

  sunlight.position.set(5, 5, 6);
  scene.add(sunlight);

  const satellite = new THREE.Group();
  scene.add(satellite);

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xb8c2c9,
    metalness: 0.85,
    roughness: 0.3
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.65, 0.65),
    bodyMaterial
  );

  satellite.add(body);

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xc89b38,
    metalness: 0.8,
    roughness: 0.35
  });

  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.025,
      0.025,
      0.85,
      16
    ),
    goldMaterial
  );

  antenna.position.y = 0.65;
  satellite.add(antenna);

  const panelMaterial = new THREE.MeshStandardMaterial({
    color: 0x123d85,
    metalness: 0.65,
    roughness: 0.3,
    emissive: 0x071a40
  });

  const panelGeometry = new THREE.BoxGeometry(
    1.8,
    0.06,
    1.1
  );

  const leftPanel = new THREE.Mesh(
    panelGeometry,
    panelMaterial
  );

  leftPanel.position.x = -1.35;
  satellite.add(leftPanel);

  const rightPanel = new THREE.Mesh(
    panelGeometry,
    panelMaterial
  );

  rightPanel.position.x = 1.35;
  satellite.add(rightPanel);

  function addPanelGrid(panel, direction) {
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x4faaff
    });

    for (let i = -2; i <= 2; i++) {
      const x = i * 0.3;

      const points = [
        new THREE.Vector3(x, 0.04, -0.52),
        new THREE.Vector3(x, 0.04, 0.52)
      ];

      const geometry = new THREE.BufferGeometry()
        .setFromPoints(points);

      panel.add(
        new THREE.Line(geometry, lineMaterial)
      );
    }

    for (let i = -1; i <= 1; i++) {
      const z = i * 0.3;

      const points = [
        new THREE.Vector3(-0.85, 0.04, z),
        new THREE.Vector3(0.85, 0.04, z)
      ];

      const geometry = new THREE.BufferGeometry()
        .setFromPoints(points);

      panel.add(
        new THREE.Line(geometry, lineMaterial)
      );
    }
  }

  addPanelGrid(leftPanel);
  addPanelGrid(rightPanel);

  const orbitGeometry = new THREE.EllipseCurve(
    0,
    0,
    3.3,
    1.6,
    0,
    Math.PI * 2,
    false,
    0
  );

  const orbitPoints = orbitGeometry
    .getPoints(150)
    .map(point => new THREE.Vector3(
      point.x,
      point.y,
      0
    ));

  const orbitPath = new THREE.BufferGeometry()
    .setFromPoints(orbitPoints);

  const orbitLine = new THREE.LineLoop(
    orbitPath,
    new THREE.LineBasicMaterial({
      color: 0x1679bb,
      transparent: true,
      opacity: 0.6
    })
  );

  scene.add(orbitLine);

  let orbitAngle = 0;
  let orbitSpeed = 0.35;
  let cameraTarget = 0;
  let zoomTarget = 8;

  function update(deltaTime) {
    orbitAngle += deltaTime * orbitSpeed;

    satellite.position.set(
      Math.cos(orbitAngle) * 3.3,
      Math.sin(orbitAngle) * 1.6,
      0
    );

    satellite.rotation.y += deltaTime * 0.3;
    satellite.rotation.z =
      Math.sin(orbitAngle) * 0.15;

    camera.position.x +=
      (cameraTarget - camera.position.x) *
      Math.min(deltaTime * 2, 1);

    camera.position.z +=
      (zoomTarget - camera.position.z) *
      Math.min(deltaTime * 2, 1);

    camera.lookAt(0, 0, 0);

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
    if (direction === "left") cameraTarget = -2;
    if (direction === "right") cameraTarget = 2;
    if (direction === "center") cameraTarget = 0;
  }

  function zoomIn() {
    zoomTarget = Math.max(3.5, zoomTarget - 0.7);
  }

  function zoomOut() {
    zoomTarget = Math.min(15, zoomTarget + 0.7);
  }

  function setOrbitSpeed(speed) {
    orbitSpeed = Math.max(
      0,
      Math.min(Number(speed) || 0, 2)
    );
  }

  function dispose() {
    scene.traverse(object => {
      if (object.geometry) object.geometry.dispose();

      if (object.material) {
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(material => material.dispose());
      }
    });

    renderer.dispose();
    container.replaceChildren();
  }

  return {
    update,
    resize,
    setView,
    zoomIn,
    zoomOut,
    setOrbitSpeed,
    dispose
  };
}
