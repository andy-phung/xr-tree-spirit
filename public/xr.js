// request data from the server (GET requests) here, periodically

import * as THREE from 'three';
import { ArToolkitSource, ArToolkitContext, ArMarkerControls } from 'ar-js';

// 1. Core Module Worker Asset Paths
ArToolkitContext.baseURL = 'https://githack.com';

// 2. Clear Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.01, 20);
scene.add(camera);

// 3. Renderer Initializations
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(new THREE.Color('lightgrey'), 0); 
renderer.xr.enabled = false; 
document.getElementById('ar-container').appendChild(renderer.domElement);

// 4. Toolkit Source Mapping (Webcam parameters)
const sourceParameters = {
    sourceType: 'webcam',
    sourceWidth: 640,
    sourceHeight: 480,
    displayWidth: 640,
    displayHeight: 480
};

const arToolkitSource = new ArToolkitSource(sourceParameters);

arToolkitSource.init(() => {
    setTimeout(() => onResize(), 1500);
});

// 5. Matrix Code Context Configuration (Separated into strict multi-argument signatures)
const contextParameters = {
    cameraParametersUrl: 'https://githack.com',
    detectionMode: 'mono_and_matrix', 
    matrixCodeType: '4x4_BCH_13_5_5' // Targeting the 4x4 BCH collection
};

// CRITICAL HOOK FIX: Pass parameters and source sizing separately into the constructor
const arToolkitContext = new ArToolkitContext(contextParameters, sourceParameters);

arToolkitContext.init(() => {
    camera.projectionMatrix.copy(arToolkitContext.getProjectionMatrix());
    console.log("✅ AR.js Context initialized and waiting for patterns...");
});

// 6. Anchor Groups Definitions 
const markerGroup = new THREE.Group();
scene.add(markerGroup);

// Native AR.js implementation settings for direct anchor attachments
new ArMarkerControls(arToolkitContext, markerGroup, {
    type: 'barcode',
    barcodeValue: 17,                  // Captures marker #17 file configuration matches
    changeMatrixMode: 'modelViewMatrix' 
});

// 7. Base Mesh Object Setup
const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2); 
const material = new THREE.MeshStandardMaterial({ color: 0xa83232 });
const cube = new THREE.Mesh(geometry, material);
cube.position.set(0, 0.1, 0); // Position box centered right over surface plane 
markerGroup.add(cube);

// 8. Dynamic Scene Lighting Systems
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(2, 4, 2);
scene.add(directionalLight);

// 9. Frame Flag Interceptors
let wasMarkerVisible = false;

// 10. Frame Tick Update Loop
function animate() {
    requestAnimationFrame(animate);

    if (arToolkitSource.ready !== false) {
        arToolkitContext.update(arToolkitSource.domElement);
    }

    // Now accurately evaluates matrix transformations on every layout pass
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

// 11. Viewport Boundaries Management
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




