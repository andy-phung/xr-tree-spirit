// request data from the server (GET requests) here, periodically

import * as THREE from 'three';
import { ArToolkitSource, ArToolkitContext, ArMarkerControls } from 'ar-js';

ArToolkitContext.baseURL = 'https://raw.githack.com/AR-js-org/AR.js/master/three.js/';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.01, 20);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.xr.enabled = false; 
document.body.appendChild(renderer.domElement);

const arToolkitSource = new ArToolkitSource({ sourceType: 'webcam' });
arToolkitSource.init(() => {
    setTimeout(() => onResize(), 2000);
});

const arToolkitContext = new ArToolkitContext({
    cameraParametersUrl: 'https://githack.com',
    detectionMode: 'mono_and_matrix', 
    matrixCodeType: '4x4_BCH_13_5_5'
});

arToolkitContext.init(() => {
    camera.projectionMatrix.copy(arToolkitContext.getProjectionMatrix());
});

const markerGroup = new THREE.Group();
scene.add(markerGroup);

new ArMarkerControls(arToolkitContext, markerGroup, {
    type: 'barcode',
    barcodeValue: 0 
});

const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2); 
const material = new THREE.MeshStandardMaterial({ color: 0xa83232 });
const cube = new THREE.Mesh(geometry, material);
cube.position.set(0, 0, 0); 
markerGroup.add(cube);

scene.add(new THREE.AmbientLight(0xffffff, 1.0));
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(2, 4, 2);
scene.add(directionalLight);

function animate() {
    requestAnimationFrame(animate);
    if (markerGroup.visible) {
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
    }
    if (arToolkitSource.ready !== false) {
        arToolkitContext.update(arToolkitSource.domElement);
    }
    renderer.render(scene, camera);
}
animate();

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




