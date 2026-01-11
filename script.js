import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// ========================================
// DOM Elements
// ========================================
const form = document.getElementById('frustum-form');
const calcMode = document.getElementById('calc-mode');
const canvas = document.getElementById('frustum-canvas');
const container = document.getElementById('canvas-container');

// Input groups
const heightGroup = document.getElementById('height-group');
const topWidthGroup = document.getElementById('top-width-group');
const topLengthGroup = document.getElementById('top-length-group');
const angleGroup = document.getElementById('angle-group');
const slantGroup = document.getElementById('slant-group');

// Input elements
const bottomWidthInput = document.getElementById('bottom-width');
const bottomLengthInput = document.getElementById('bottom-length');
const heightInput = document.getElementById('height');
const topWidthInput = document.getElementById('top-width');
const topLengthInput = document.getElementById('top-length');
const slopeAngleInput = document.getElementById('slope-angle');
const slantHeightInput = document.getElementById('slant-height');

// Result elements
const calcTopWidth = document.getElementById('calc-top-width');
const calcTopLength = document.getElementById('calc-top-length');
const calcHeight = document.getElementById('calc-height');
const calcSlantW = document.getElementById('calc-slant-w');
const calcSlantL = document.getElementById('calc-slant-l');
const calcEdge = document.getElementById('calc-edge');
const calcSurface = document.getElementById('calc-surface');
const calcVolume = document.getElementById('calc-volume');

// Control buttons
const resetViewBtn = document.getElementById('reset-view');
const toggleLabelsBtn = document.getElementById('toggle-labels');
const toggleWireframeBtn = document.getElementById('toggle-wireframe');

// ========================================
// Three.js Setup
// ========================================
let scene, camera, renderer, labelRenderer, controls;
let frustumMesh, wireframeMesh, edgesGroup, labelsGroup;
let showLabels = true;
let showWireframe = false;

function initThreeJS() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0f);
    
    // Camera
    const aspect = container.clientWidth / container.clientHeight;
    camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 2000);
    camera.position.set(150, 120, 200);
    
    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // CSS2D Renderer for labels
    labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(container.clientWidth, container.clientHeight);
    labelRenderer.domElement.style.position = 'absolute';
    labelRenderer.domElement.style.top = '0';
    labelRenderer.domElement.style.left = '0';
    labelRenderer.domElement.style.pointerEvents = 'none';
    container.appendChild(labelRenderer.domElement);
    
    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 50;
    controls.maxDistance = 800;
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(100, 150, 100);
    scene.add(directionalLight);
    
    const directionalLight2 = new THREE.DirectionalLight(0x6366f1, 0.3);
    directionalLight2.position.set(-100, 50, -100);
    scene.add(directionalLight2);
    
    // Grid helper
    const gridHelper = new THREE.GridHelper(300, 30, 0x2a2a35, 0x1a1a25);
    gridHelper.position.y = -0.5;
    scene.add(gridHelper);
    
    // Groups
    edgesGroup = new THREE.Group();
    labelsGroup = new THREE.Group();
    scene.add(edgesGroup);
    scene.add(labelsGroup);
    
    // Initial render
    animate();
    
    // Handle resize
    window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    
    renderer.setSize(width, height);
    labelRenderer.setSize(width, height);
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
}

// ========================================
// Frustum Geometry Calculations
// ========================================
function calculateFrustum() {
    const mode = calcMode.value;
    const bottomWidth = parseFloat(bottomWidthInput.value) || 100;
    const bottomLength = parseFloat(bottomLengthInput.value) || 100;
    
    let height, topWidth, topLength;
    
    if (mode === 'height-top') {
        // Height and top dimensions given directly
        height = parseFloat(heightInput.value) || 50;
        topWidth = parseFloat(topWidthInput.value) || 50;
        topLength = parseFloat(topLengthInput.value) || 50;
    } 
    else if (mode === 'height-angle') {
        // Height and slope angle given
        height = parseFloat(heightInput.value) || 50;
        const angle = parseFloat(slopeAngleInput.value) || 60;
        const angleRad = angle * Math.PI / 180;
        
        // For a frustum with slope angle, the horizontal inset is: height / tan(angle)
        const inset = height / Math.tan(angleRad);
        topWidth = Math.max(0, bottomWidth - 2 * inset);
        topLength = Math.max(0, bottomLength - 2 * inset);
    }
    else if (mode === 'slant-angle') {
        // Slant height and slope angle given
        const slantHeight = parseFloat(slantHeightInput.value) || 60;
        const angle = parseFloat(slopeAngleInput.value) || 60;
        const angleRad = angle * Math.PI / 180;
        
        // Height = slant * sin(angle), horizontal inset = slant * cos(angle)
        height = slantHeight * Math.sin(angleRad);
        const inset = slantHeight * Math.cos(angleRad);
        topWidth = Math.max(0, bottomWidth - 2 * inset);
        topLength = Math.max(0, bottomLength - 2 * inset);
    }
    
    // Validate that we have a valid frustum (top smaller than bottom)
    if (topWidth < 0) topWidth = 0;
    if (topLength < 0) topLength = 0;
    
    // Calculate derived values
    const insetW = (bottomWidth - topWidth) / 2;
    const insetL = (bottomLength - topLength) / 2;
    
    // Slant heights along width and length directions
    const slantHeightW = Math.sqrt(height * height + insetW * insetW);
    const slantHeightL = Math.sqrt(height * height + insetL * insetL);
    
    // Edge length (corner to corner)
    const edgeLength = Math.sqrt(height * height + insetW * insetW + insetL * insetL);
    
    // Surface area calculation
    const bottomArea = bottomWidth * bottomLength;
    const topArea = topWidth * topLength;
    
    // Trapezoidal side areas
    const sideAreaW = ((bottomWidth + topWidth) / 2) * slantHeightW * 2; // 2 sides
    const sideAreaL = ((bottomLength + topLength) / 2) * slantHeightL * 2; // 2 sides
    
    const totalSurface = bottomArea + topArea + sideAreaW + sideAreaL;
    
    // Volume using frustum formula
    const volume = (height / 3) * (bottomArea + topArea + Math.sqrt(bottomArea * topArea));
    
    return {
        bottomWidth,
        bottomLength,
        topWidth,
        topLength,
        height,
        slantHeightW,
        slantHeightL,
        edgeLength,
        surfaceArea: totalSurface,
        volume
    };
}

// ========================================
// Create Frustum 3D Geometry
// ========================================
function createFrustumGeometry(dims) {
    const { bottomWidth, bottomLength, topWidth, topLength, height } = dims;
    
    const bw = bottomWidth / 2;
    const bl = bottomLength / 2;
    const tw = topWidth / 2;
    const tl = topLength / 2;
    const h = height;
    
    // Define 8 vertices of the frustum
    // Bottom face (y = 0)
    const v0 = new THREE.Vector3(-bw, 0, -bl); // back-left
    const v1 = new THREE.Vector3(bw, 0, -bl);  // back-right
    const v2 = new THREE.Vector3(bw, 0, bl);   // front-right
    const v3 = new THREE.Vector3(-bw, 0, bl);  // front-left
    
    // Top face (y = height)
    const v4 = new THREE.Vector3(-tw, h, -tl); // back-left
    const v5 = new THREE.Vector3(tw, h, -tl);  // back-right
    const v6 = new THREE.Vector3(tw, h, tl);   // front-right
    const v7 = new THREE.Vector3(-tw, h, tl);  // front-left
    
    // Create geometry using BufferGeometry
    const geometry = new THREE.BufferGeometry();
    
    // Define vertices for all faces
    const vertices = new Float32Array([
        // Bottom face
        ...v0.toArray(), ...v1.toArray(), ...v2.toArray(),
        ...v0.toArray(), ...v2.toArray(), ...v3.toArray(),
        
        // Top face
        ...v4.toArray(), ...v6.toArray(), ...v5.toArray(),
        ...v4.toArray(), ...v7.toArray(), ...v6.toArray(),
        
        // Front face (z positive)
        ...v3.toArray(), ...v2.toArray(), ...v6.toArray(),
        ...v3.toArray(), ...v6.toArray(), ...v7.toArray(),
        
        // Back face (z negative)
        ...v0.toArray(), ...v5.toArray(), ...v1.toArray(),
        ...v0.toArray(), ...v4.toArray(), ...v5.toArray(),
        
        // Right face (x positive)
        ...v1.toArray(), ...v5.toArray(), ...v6.toArray(),
        ...v1.toArray(), ...v6.toArray(), ...v2.toArray(),
        
        // Left face (x negative)
        ...v0.toArray(), ...v7.toArray(), ...v4.toArray(),
        ...v0.toArray(), ...v3.toArray(), ...v7.toArray(),
    ]);
    
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geometry.computeVertexNormals();
    
    return {
        geometry,
        vertices: [v0, v1, v2, v3, v4, v5, v6, v7]
    };
}

// ========================================
// Create Edge Labels
// ========================================
function createLabel(text, position) {
    const div = document.createElement('div');
    div.className = 'dimension-label';
    div.textContent = text;
    div.style.cssText = `
        background: rgba(99, 102, 241, 0.9);
        color: white;
        padding: 3px 8px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 600;
        font-family: 'Inter', sans-serif;
        white-space: nowrap;
        pointer-events: none;
    `;
    
    const label = new CSS2DObject(div);
    label.position.copy(position);
    return label;
}

function createEdgeLine(start, end) {
    const material = new THREE.LineBasicMaterial({ color: 0x6366f1, linewidth: 2 });
    const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
    return new THREE.Line(geometry, material);
}

function updateLabels(dims, vertices) {
    // Clear existing labels
    while (labelsGroup.children.length > 0) {
        const child = labelsGroup.children[0];
        if (child.element) child.element.remove();
        labelsGroup.remove(child);
    }
    
    if (!showLabels) return;
    
    const [v0, v1, v2, v3, v4, v5, v6, v7] = vertices;
    
    // Bottom edges
    labelsGroup.add(createLabel(
        dims.bottomWidth.toFixed(1),
        new THREE.Vector3(0, 0, v2.z + 10)
    ));
    labelsGroup.add(createLabel(
        dims.bottomLength.toFixed(1),
        new THREE.Vector3(v1.x + 15, 0, 0)
    ));
    
    // Top edges (if top width > 0)
    if (dims.topWidth > 0) {
        labelsGroup.add(createLabel(
            dims.topWidth.toFixed(1),
            new THREE.Vector3(0, dims.height, v6.z + 10)
        ));
        labelsGroup.add(createLabel(
            dims.topLength.toFixed(1),
            new THREE.Vector3(v5.x + 15, dims.height, 0)
        ));
    }
    
    // Height label
    labelsGroup.add(createLabel(
        'H: ' + dims.height.toFixed(1),
        new THREE.Vector3(v1.x + 20, dims.height / 2, v1.z)
    ));
    
    // Slant height label
    const midSlant = new THREE.Vector3().addVectors(v2, v6).multiplyScalar(0.5);
    midSlant.z += 15;
    labelsGroup.add(createLabel(
        'S: ' + dims.slantHeightW.toFixed(1),
        midSlant
    ));
    
    // Edge length label
    const midEdge = new THREE.Vector3().addVectors(v1, v5).multiplyScalar(0.5);
    midEdge.x += 10;
    midEdge.z -= 10;
    labelsGroup.add(createLabel(
        'E: ' + dims.edgeLength.toFixed(1),
        midEdge
    ));
}

// ========================================
// Update Frustum Visualization
// ========================================
function updateFrustum() {
    const dims = calculateFrustum();
    
    // Update result display
    calcTopWidth.textContent = dims.topWidth.toFixed(2) + ' units';
    calcTopLength.textContent = dims.topLength.toFixed(2) + ' units';
    calcHeight.textContent = dims.height.toFixed(2) + ' units';
    calcSlantW.textContent = dims.slantHeightW.toFixed(2) + ' units';
    calcSlantL.textContent = dims.slantHeightL.toFixed(2) + ' units';
    calcEdge.textContent = dims.edgeLength.toFixed(2) + ' units';
    calcSurface.textContent = dims.surfaceArea.toFixed(2) + ' sq units';
    calcVolume.textContent = dims.volume.toFixed(2) + ' cu units';
    
    // Remove existing mesh
    if (frustumMesh) scene.remove(frustumMesh);
    if (wireframeMesh) scene.remove(wireframeMesh);
    while (edgesGroup.children.length > 0) {
        edgesGroup.remove(edgesGroup.children[0]);
    }
    
    // Create new geometry
    const { geometry, vertices } = createFrustumGeometry(dims);
    
    // Solid mesh with gradient-like material
    const material = new THREE.MeshPhongMaterial({
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        flatShading: true
    });
    
    frustumMesh = new THREE.Mesh(geometry, material);
    scene.add(frustumMesh);
    
    // Wireframe/edges
    const edgeGeometry = new THREE.EdgesGeometry(geometry, 1);
    const edgeMaterial = new THREE.LineBasicMaterial({ 
        color: showWireframe ? 0x00ff88 : 0x818cf8, 
        linewidth: 2 
    });
    wireframeMesh = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    scene.add(wireframeMesh);
    
    // Create edge measurements
    const [v0, v1, v2, v3, v4, v5, v6, v7] = vertices;
    
    // Add edge lines (visible edges)
    edgesGroup.add(createEdgeLine(v0, v1));
    edgesGroup.add(createEdgeLine(v1, v2));
    edgesGroup.add(createEdgeLine(v2, v3));
    edgesGroup.add(createEdgeLine(v3, v0));
    
    edgesGroup.add(createEdgeLine(v4, v5));
    edgesGroup.add(createEdgeLine(v5, v6));
    edgesGroup.add(createEdgeLine(v6, v7));
    edgesGroup.add(createEdgeLine(v7, v4));
    
    edgesGroup.add(createEdgeLine(v0, v4));
    edgesGroup.add(createEdgeLine(v1, v5));
    edgesGroup.add(createEdgeLine(v2, v6));
    edgesGroup.add(createEdgeLine(v3, v7));
    
    // Update labels
    updateLabels(dims, vertices);
    
    // Adjust camera to fit
    const maxDim = Math.max(dims.bottomWidth, dims.bottomLength, dims.height);
    controls.minDistance = maxDim * 0.5;
    controls.maxDistance = maxDim * 5;
}

// ========================================
// Input Mode Handling
// ========================================
function updateInputVisibility() {
    const mode = calcMode.value;
    
    // Hide all optional inputs first
    heightGroup.classList.add('hidden');
    topWidthGroup.classList.add('hidden');
    topLengthGroup.classList.add('hidden');
    angleGroup.classList.add('hidden');
    slantGroup.classList.add('hidden');
    
    if (mode === 'height-top') {
        heightGroup.classList.remove('hidden');
        topWidthGroup.classList.remove('hidden');
        topLengthGroup.classList.remove('hidden');
    } 
    else if (mode === 'height-angle') {
        heightGroup.classList.remove('hidden');
        angleGroup.classList.remove('hidden');
    }
    else if (mode === 'slant-angle') {
        slantGroup.classList.remove('hidden');
        angleGroup.classList.remove('hidden');
    }
}

// ========================================
// Event Listeners
// ========================================
form.addEventListener('submit', (e) => {
    e.preventDefault();
    updateFrustum();
});

calcMode.addEventListener('change', () => {
    updateInputVisibility();
    updateFrustum();
});

// Real-time update on input change
const allInputs = [
    bottomWidthInput, bottomLengthInput, heightInput,
    topWidthInput, topLengthInput, slopeAngleInput, slantHeightInput
];

allInputs.forEach(input => {
    input.addEventListener('input', () => {
        updateFrustum();
    });
});

// Control buttons
resetViewBtn.addEventListener('click', () => {
    camera.position.set(150, 120, 200);
    controls.target.set(0, 25, 0);
    controls.update();
});

toggleLabelsBtn.addEventListener('click', () => {
    showLabels = !showLabels;
    toggleLabelsBtn.classList.toggle('active', showLabels);
    updateFrustum();
});

toggleWireframeBtn.addEventListener('click', () => {
    showWireframe = !showWireframe;
    toggleWireframeBtn.classList.toggle('active', showWireframe);
    
    if (frustumMesh) {
        frustumMesh.material.opacity = showWireframe ? 0.3 : 0.85;
        frustumMesh.material.wireframe = false;
    }
    if (wireframeMesh) {
        wireframeMesh.material.color.setHex(showWireframe ? 0x00ff88 : 0x818cf8);
    }
});

// ========================================
// Initialize
// ========================================
initThreeJS();
updateInputVisibility();
updateFrustum();

// Set initial camera target
controls.target.set(0, 25, 0);
controls.update();
