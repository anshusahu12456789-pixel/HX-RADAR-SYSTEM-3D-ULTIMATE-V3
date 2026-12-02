import * as THREE from "three";

export function createFighterJetSystem(container) {
  if (!container) {
    throw new Error("Aircraft container not found");
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020711);

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 2.2, 8);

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
    new THREE.AmbientLight(0x899bb5, 1.4)
  );

  const keyLight = new THREE.DirectionalLight(
    0xffffff,
    2.2
  );

  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(
    0x00aaff,
    1.5
  );

  fillLight.position.set(-5, 2, -4);
  scene.add(fillLight);

  const aircraft = new THREE.Group();
  scene.add(aircraft);

  const aircraftMaterial = new THREE.MeshStandardMaterial({
    color: 0x778b91,
    metalness: 0.75,
    roughness: 0.35
  });

  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x26383f,
    metalness: 0.8,
    roughness: 0.4
  });

  const cockpitMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x071d35,
    metalness: 0.65,
    roughness: 0.12,
    transparent: true,
    opacity: 0.9,
    clearcoat: 1
  });

  // Fuselage
  const fuselage = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.32,
      0.48,
      3.5,
      24,
      1,
      false
    ),
    aircraftMaterial
  );

  fuselage.rotation.x = Math.PI / 2;
  fuselage.rotation.z = Math.PI;
  aircraft.add(fuselage);

  // Pointed nose
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.31, 1.25, 24),
    darkMaterial
  );

  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -2.25;
  aircraft.add(nose);

  // Main wings
  function createWing(side) {
    const shape = new THREE.Shape();

    shape.moveTo(0, 0);
    shape.lineTo(side * 0.45, -0.2);
    shape.lineTo(side * 2.65, 1.15);
    shape.lineTo(side * 2.9, 1.35);
    shape.lineTo(side * 1.45, -0.85);
    shape.lineTo(0, -0.55);
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(
      shape,
      {
        depth: 0.09,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.04,
        bevelThickness: 0.04
      }
    );

    const wing = new THREE.Mesh(
      geometry,
      aircraftMaterial
    );

    wing.rotation.x = Math.PI / 2;
    wing.position.z = -0.25;

    return wing;
  }

  aircraft.add(createWing(-1));
  aircraft.add(createWing(1));

  // Twin vertical tail fins
  function createTailFin(x) {
    const shape = new THREE.Shape();

    shape.moveTo(0, 0);
    shape.lineTo(0.65, 0.1);
    shape.lineTo(0.9, 1.05);
    shape.lineTo(0.25, 0.85);
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(
      shape,
      {
        depth: 0.1,
        bevelEnabled: true,
        bevelSize: 0.025,
        bevelThickness: 0.025
      }
    );

    const fin = new THREE.Mesh(
      geometry,
      darkMaterial
    );

    fin.position.set(x, 0.25, 1.15);
    fin.rotation.x = -0.1;

    return fin;
  }

  aircraft.add(createTailFin(-0.48));
  aircraft.add(createTailFin(0.48));

  // Cockpit
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.48,
      32,
      24,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2
    ),
    cockpitMaterial
  );

  cockpit.scale.set(0.75, 0.65, 1.4);
  cockpit.position.set(0, 0.32, -0.7);
  aircraft.add(cockpit);

  // Twin engine exhaust sections
  for (const x of [-0.38, 0.38]) {
    const engine = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.19,
        0.25,
        0.75,
        20
      ),
      darkMaterial
    );

    engine.rotation.x = Math.PI / 2;
    engine.position.set(x, -0.12, 1.75);
    aircraft.add(engine);

    const exhaust = new THREE.Mesh(
      new THREE.CircleGeometry(0.17, 24),
      new THREE.MeshBasicMaterial({
        color: 0x167b9d
      })
    );

    exhaust.position.set(x, -0.12, 2.14);
    aircraft.add(exhaust);
  }

  // Stabilizers
  for (const side of [-1, 1]) {
    const stabilizer = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.07, 0.45),
      aircraftMaterial
    );

    stabilizer.position.set(
      side * 0.45,
      0.05,
      1.25
    );

    stabilizer.rotation.y = side * 0.18;
    aircraft.add(stabilizer);
  }

  let rotationTarget = 0;
  let zoomTarget = 8;
  let automaticRotation = true;

  aircraft.rotation.y = 0.35;

  function update(deltaTime) {
    if (automaticRotation) {
      aircraft.rotation.y += deltaTime * 0.12;
    }

    aircraft.rotation.y +=
      (rotationTarget - aircraft.rotation.y) *
      Math.min(deltaTime * 2, 1);

    camera.position.z +=
      (zoomTarget - camera.position.z) *
      Math.min(deltaTime * 2, 1);

    renderer.render(scene, camera);
  }

  function setView(direction) {
    automaticRotation = false;

    if (direction === "left") {
      rotationTarget = -0.8;
    }

    if (direction === "right") {
      rotationTarget = 0.8;
    }

    if (direction === "center") {
      rotationTarget = 0;
    }
  }

  function setAutoRotation(enabled) {
    automaticRotation = Boolean(enabled);
  }

  function zoomIn() {
    zoomTarget = Math.max(3.5, zoomTarget - 0.7);
  }

  function zoomOut() {
    zoomTarget = Math.min(15, zoomTarget + 0.7);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
  }

  function dispose() {
    scene.traverse(object => {
      if (object.geometry) {
        object.geometry.dispose();
      }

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
    setAutoRotation,
    zoomIn,
    zoomOut,
    dispose
  };
      }
