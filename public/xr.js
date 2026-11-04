// request data from the server (GET requests) here, periodically

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ArToolkitSource, ArToolkitContext, ArMarkerControls } from 'ar-js';

const textureLoader = new THREE.TextureLoader();
function loadTexture(path) {
    const texture = textureLoader.load(path, undefined, undefined, (error) => {
        console.error(`Failed to load texture ${path}:`, error);
    });
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

const textures = {
    variantA: loadTexture('textures/notstressed_goodsoil_awake_notnearby.png'),
    variantB: loadTexture('textures/modstressed_goodsoil_awake_notnearby.png')
};

let model = null;

const gltfLoader = new GLTFLoader();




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

// 5. Matrix Code Context Configuration
const contextParameters = {
    detectionMode: 'mono_and_matrix', 
    matrixCodeType: '4x4_BCH_13_5_5' // Targeting the 4x4 BCH collection
};

const arToolkitContext = new ArToolkitContext(contextParameters);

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

gltfLoader.load('spirit_model.glb', (gltf) => {
    model = gltf.scene;
    markerGroup.add(model);

    model.traverse((child) => {
        if (!child.isMesh) return;

        const materials = Array.isArray(child.material) ? child.material : [child.material];
        const texturedMaterials = materials.map((material) => {
            const texturedMaterial = material.clone();
            texturedMaterial.map = textures.variantA;
            texturedMaterial.needsUpdate = true;
            return texturedMaterial;
        });
        child.material = Array.isArray(child.material) ? texturedMaterials : texturedMaterials[0];
    });
}, undefined, (error) => {
    console.error('Failed to load spirit_model.glb:', error);
});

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
        if (model) {
            model.rotation.x += 0.02;
            model.rotation.y += 0.02;
        }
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

    await sleep(100);
}
