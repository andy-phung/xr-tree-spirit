// request data from the server (GET requests) here, periodically

import * as THREE from 'three';
import { ArToolkitSource, ArToolkitContext, ArMarkerControls } from 'ar-js';

// 1. Establish module base dependencies pathing 
ArToolkitContext.baseURL = 'https://githack.com';

// 2. Core Three.js Canvas Scene Elements
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.01, 20);
scene.add(camera);

// 3. Setup WebGL Canvas Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(new THREE.Color('lightgrey'), 0); // Keep background transparent for camera stream
renderer.xr.enabled = false; 
document.getElementById('ar-container').appendChild(renderer.domElement);

// 4. Initialize Source (Webcam Feed) based on official docs
const arToolkitSource = new ArToolkitSource({
    sourceType: 'webcam',
    sourceWidth: 640,   // Resetting to documentation default 4:3 ratios for stable mobile aspect calculation
    sourceHeight: 480,
    displayWidth: 640,
    displayHeight: 480
});

arToolkitSource.init(() => {
    setTimeout(() => onResize(), 1500);
});

// 5. Initialize Context Engine based on official docs
const arToolkitContext = new ArToolkitContext({
    cameraParametersUrl: 'https://githack.com',
    detectionMode: 'mono_and_matrix', 
    matrixCodeType: '4x4_BCH_13_5_5',   // Explicit structure mapping for your target tracking matrix
    canvasWidth: 640,
    canvasHeight: 480
});

arToolkitContext.init(() => {
    camera.projectionMatrix.copy(arToolkitContext.getProjectionMatrix());
});

// 6. Setup Tracking Controls Anchor Node Groups
const markerGroup = new THREE.Group();
scene.add(markerGroup);

new ArMarkerControls(arToolkitContext, markerGroup, {
    type: 'barcode',
    barcodeValue: 17,                    // 👈 Updated to marker #17 per your layout selection
    changeMatrixMode: 'cameraTransformMatrix' // Forces active camera tracking space mapping updates
});

// 7. Render target mesh
const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2); 
const material = new THREE.MeshStandardMaterial({ color: 0xa83232 });
const cube = new THREE.Mesh(geometry, material);
cube.position.set(0, 0.1, 0); 
markerGroup.add(cube);

// 8. Lighting System
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(2, 4, 2);
scene.add(directionalLight);

// 9. Frame Processing States Tracking Flags
let wasMarkerVisible = false;

// 10. Core Run Loop Execution Tick
function animate() {
    requestAnimationFrame(animate);

    if (arToolkitSource.ready !== false) {
        arToolkitContext.update(arToolkitSource.domElement);
    }

    // Evaluate current frame matrix visibility state changes to cleanly update developer console logs
    if (markerGroup.visible) {
        if (!wasMarkerVisible) {
            console.log("👉 BARCODE MARKER #17 DETECTED");
            wasMarkerVisible = true;
        }
        cube.rotation.x += 0.02;
        cube.rotation.y += 0.02;
    } else {
        if (wasMarkerVisible) {
            console.log("❌ BARCODE MARKER #17 LOST");
            wasMarkerVisible = false;
        }
    }

    renderer.render(scene, camera);
}
animate();

// 11. Coordinate Array Sizing Synchronization Handles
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




