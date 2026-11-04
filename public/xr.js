// request data from the server (GET requests) here, periodically

import * as THREE from 'three';
// Import the AR button helper utility instead of VR
import { ARButton } from 'three/addons/webxr/ARButton.js';

// 1. Core Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20);

// 2. Initialize Renderer for AR
// CRITICAL CHANGE: alpha: true allows the browser's camera feed to show behind the canvas
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Enable WebXR 
renderer.xr.enabled = true; 

document.body.appendChild(renderer.domElement);

// CRITICAL CHANGE: Inject the AR button with session options
// 'hit-test' can be added later, but an empty object works for basic floating objects
document.body.appendChild(ARButton.createButton(renderer, { requiredFeatures: ['local'] }));

// 3. Add an Object
// In AR, units are strictly meters. 0.2 means a 20cm cube.
const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2); 
let material = new THREE.MeshStandardMaterial({ color: 0xa83232 });
const cube = new THREE.Mesh(geometry, material);

// Place it 0.5 meters (50cm) in front of the phone's starting camera position
cube.position.set(0, 0, -0.5); 
scene.add(cube);

// 4. Lighting (Crucial for AR objects to look like they belong in the real world)
const ambientLight = new THREE.AmbientLight(0xffffff, 1.0); // Brighter ambient for real-world blending
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(2, 4, 2);
scene.add(directionalLight);

// 5. WebXR Animation Loop
function animate() {
    // Spin the cube in mid-air
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;

    // Three.js automatically syncs the virtual camera with your phone's physical movements
    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

// 6. Handle Browser Window Resizing
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});





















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
        material = new THREE.MeshStandardMaterial({ color: 0xd426e0 }); // pink
    } else {
        material = new THREE.MeshStandardMaterial({ color: 0xe83a3a }); // red
    }

    await sleep(100);
}




