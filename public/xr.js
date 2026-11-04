// request data from the server (GET requests) here, periodically

import * as THREE from 'three';
import { ArToolkitSource, ArToolkitContext, ArMarkerControls } from 'ar-js';

// 1. Tell AR.js exactly where to source its tracking thread workers
ArToolkitContext.baseURL = 'https://raw.githack.com/AR-js-org/AR.js/master/three.js/';

// 2. Core Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.01, 20);
scene.add(camera);

// 3. Initialize Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// 👈 ADD THIS LINE: Keeps the rendering canvas background 100% transparent!
renderer.setClearColor(new THREE.Color('lightgrey'), 0); 

renderer.xr.enabled = false; 
document.getElementById('ar-container').appendChild(renderer.domElement);

// 4. Initialize Toolkit Source (Let it read clean window layout references)
const arToolkitSource = new ArToolkitSource({
    sourceType: 'webcam'
});

arToolkitSource.init(() => {
    // Give mobile webcams a brief moment to stabilize focus before syncing view bounds
    setTimeout(() => onResize(), 1000);
});

// 5. Initialize Tracking Context Matrix
const arToolkitContext = new ArToolkitContext({
    cameraParametersUrl: 'https://githack.com',
    detectionMode: 'mono_and_matrix', 
    matrixCodeType: '4x4_BCH_13_5_5' // Matches 4x4 BCH target folder
});

arToolkitContext.init(() => {
    camera.projectionMatrix.copy(arToolkitContext.getProjectionMatrix());
});

// 6. Setup Marker Anchors
const markerGroup = new THREE.Group();
scene.add(markerGroup);

new ArMarkerControls(arToolkitContext, markerGroup, {
    type: 'barcode',
    barcodeValue: 17
});

// 7. Render Target Object (Keep it dead center at local origin!)
const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2); 
const material = new THREE.MeshStandardMaterial({ color: 0xa83232 });
const cube = new THREE.Mesh(geometry, material);
cube.position.set(0, 0.1, 0); // Sits resting naturally on marker center plane
markerGroup.add(cube);

// 8. Lighting System
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(2, 4, 2);
scene.add(directionalLight);


// 10. Animation & Processing Frame Cycle
function animate() {
    requestAnimationFrame(animate);

    if (arToolkitSource.ready !== false) {
        arToolkitContext.update(arToolkitSource.domElement);
    }

    // Dynamic UI feedback loop based on marker group view visibility
    if (markerGroup.visible) {
        console.log("Marker Found!");
        cube.rotation.x += 0.02;
        cube.rotation.y += 0.02;
    } else {
        console.log("Searching for Barcode #0...");
    }

    renderer.render(scene, camera);
}
animate();

// 11. Handle Full Bleed Layout Alignment Rules
window.addEventListener('resize', onResize);

function onResize() {
    arToolkitSource.onResizeElement();
    arToolkitSource.copyElementSizeTo(renderer.domElement);
    if (arToolkitContext.arController) {
        arToolkitSource.copyElementSizeTo(arToolkitContext.arController.canvas);
    }
}




















async function get_data() {
    let output = ""
    try {
        const response = await fetch("/api/get_sensor_data");

        const result = await response.json();

        output = result.data;

    } catch (error) {
        console.error("error fetching sensor data:", error);
    }

    return output;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const target = document.querySelector('#test-receive');

let latest_data;

while(true) {
    latest_data = await get_data();
    latest_data = latest_data.plant_temp
    target.textContent = String(latest_data);

    if(parseInt(latest_data) > 2100) {
        cube.material.color.setHex(0xd426e0); // pink
    } else {
        cube.material.color.setHex(0xe83a3a); // red
    }

    await sleep(100);
}




