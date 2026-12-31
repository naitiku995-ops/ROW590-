
import * as THREE from "three";

const container = document.getElementById("game-container");
const loading = document.getElementById("loading-screen");
const menu = document.getElementById("main-menu");
const playButton = document.getElementById("play-button");

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101b2c);
scene.fog = new THREE.Fog(0x101b2c, 35, 180);

// CAMERA
const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(0, 7, 14);

// RENDERER
const renderer = new THREE.WebGLRenderer({
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// LIGHTS
const ambient = new THREE.HemisphereLight(
  0x9bb8df,
  0x20202b,
  2
);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffd5a0, 2.5);
sun.position.set(-30, 50, 20);
sun.castShadow = true;
scene.add(sun);

// GROUND
const groundGeometry = new THREE.PlaneGeometry(250, 250);
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x303943,
  roughness: 0.9
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ROAD
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 250),
  new THREE.MeshStandardMaterial({ color: 0x171b21 })
);
road.rotation.x = -Math.PI / 2;
road.position.y = 0.03;
road.receiveShadow = true;
scene.add(road);

// ROAD LINES
for (let z = -120; z < 120; z += 10) {
  const line = new THREE.Mesh(
    new THREE.PlaneGeometry(0.25, 5),
    new THREE.MeshBasicMaterial({ color: 0xe3d8a9 })
  );
  line.rotation.x = -Math.PI / 2;
  line.position.set(0, 0.06, z);
  scene.add(line);
}

// BUILDINGS
function createBuilding(x, z, width, height, depth, color) {
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.7
    })
  );

  building.position.set(x, height / 2, z);
  building.castShadow = true;
  building.receiveShadow = true;
  scene.add(building);

  // WINDOWS
  const windowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd88a
  });

  for (let y = 2; y < height - 1; y += 3) {
    for (let wx = -width / 2 + 1; wx < width / 2 - 0.5; wx += 2) {
      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 1.1, 0.08),
        windowMaterial
      );
      windowMesh.position.set(
        x + wx,
        y,
        z + depth / 2 + 0.05
      );
      scene.add(windowMesh);
    }
  }
}

// CITY BLOCKS
for (let i = 0; i < 12; i++) {
  const z = -100 + i * 18;
  const h1 = 12 + Math.random() * 28;
  const h2 = 15 + Math.random() * 25;

  createBuilding(-17, z, 12, h1, 12, 0x263444);
  createBuilding(17, z, 12, h2, 12, 0x354253);
}

// PLAYER CAR
const car = new THREE.Group();

const body = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 0.8, 4.2),
  new THREE.MeshStandardMaterial({
    color: 0x171c27,
    metalness: 0.8,
    roughness: 0.25
  })
);
body.position.y = 0.9;
body.castShadow = true;
car.add(body);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.7, 0.75, 2),
  new THREE.MeshStandardMaterial({
    color: 0x263c50,
    metalness: 0.5,
    roughness: 0.2
  })
);
cabin.position.set(0, 1.65, -0.2);
car.add(cabin);

// WHEELS
const wheels = [];

for (const x of [-1.15, 1.15]) {
  for (const z of [-1.35, 1.35]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 0.3, 20),
      new THREE.MeshStandardMaterial({ color: 0x080808 })
    );

    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.45, z);
    car.add(wheel);
    wheels.push(wheel);
  }
}

car.position.set(0, 0, 5);
scene.add(car);

// HEADLIGHTS
const headlightMaterial = new THREE.MeshBasicMaterial({
  color: 0xfff0c0
});

for (const x of [-0.7, 0.7]) {
  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.2, 0.08),
    headlightMaterial
  );
  light.position.set(x, 1, 2.13);
  car.add(light);
}

// CONTROLS
const keys = {};
let speed = 0;
let started = false;

window.addEventListener("keydown", (event) => {
  keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (event) => {
  keys[event.key.toLowerCase()] = false;
});

// MOBILE CONTROLS
const controls = document.createElement("div");
controls.id = "mobile-controls";
controls.innerHTML = `
  <button id="left">◀</button>
  <button id="right">▶</button>
  <button id="brake">BRAKE</button>
  <button id="accelerate">GO</button>
`;
document.body.appendChild(controls);

const mobileKeys = {};

["left", "right", "brake", "accelerate"].forEach(id => {
  const button = document.getElementById(id);

  button.addEventListener("touchstart", e => {
    e.preventDefault();
    mobileKeys[id] = true;
  }, { passive: false });

  button.addEventListener("touchend", () => {
    mobileKeys[id] = false;
  });

  button.addEventListener("mousedown", () => {
    mobileKeys[id] = true;
  });

  button.addEventListener("mouseup", () => {
    mobileKeys[id] = false;
  });

  button.addEventListener("mouseleave", () => {
    mobileKeys[id] = false;
  });
});

// START GAME
playButton.addEventListener("click", () => {
  started = true;
  menu.style.display = "none";
  controls.style.display = "flex";
});

// HIDE LOADING
setTimeout(() => {
  loading.style.display = "none";
}, 1200);

// GAME LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (started) {
    if (keys["w"] || keys["arrowup"] || mobileKeys.accelerate) {
      speed += 12 * delta;
    }

    if (keys["s"] || keys["arrowdown"] || mobileKeys.brake) {
      speed -= 18 * delta;
    }

    speed *= 0.985;
    speed = THREE.MathUtils.clamp(speed, -12, 35);

    if (keys["a"] || keys["arrowleft"] || mobileKeys.left) {
      car.rotation.y += 1.8 * delta;
    }

    if (keys["d"] || keys["arrowright"] || mobileKeys.right) {
      car.rotation.y -= 1.8 * delta;
    }

    car.translateZ(speed * delta);

    wheels.forEach(wheel => {
      wheel.rotation.x += speed * delta;
    });

    const cameraOffset = new THREE.Vector3(0, 6, -11);
    cameraOffset.applyQuaternion(car.quaternion);
    camera.position.copy(car.position).add(cameraOffset);
    camera.lookAt(car.position.x, car.position.y + 1, car.position.z);
  }

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
