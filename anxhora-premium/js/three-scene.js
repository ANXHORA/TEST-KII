// ========================================
// ANXHORA Premium - Three.js 3D Scene
// Created by ANSHPREET SINGH
// ========================================

let scene, camera, renderer, particles, geometry, material;
let mouseX = 0, mouseY = 0;
let windowHalfX = window.innerWidth / 2;
let windowHalfY = window.innerHeight / 2;
let isDarkTheme = true;

init();
animate();

function init() {
    const canvas = document.getElementById('webgl-canvas');
    
    // Scene
    scene = new THREE.Scene();
    
    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 500;
    
    // Renderer
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    
    // Create Particles
    createParticles();
    
    // Create Floating Geometries
    createFloatingGeometries();
    
    // Event Listeners
    document.addEventListener('mousemove', onDocumentMouseMove);
    window.addEventListener('resize', onWindowResize);
    
    // Listen for theme changes
    window.addEventListener('themeChanged', updateSceneColors);
}

function createParticles() {
    const particleCount = 2000;
    geometry = new THREE.BufferGeometry();
    
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    const color1 = new THREE.Color(0xffd700); // Gold
    const color2 = new THREE.Color(0xff6b35); // Orange
    
    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        
        positions[i3] = (Math.random() - 0.5) * 2000;
        positions[i3 + 1] = (Math.random() - 0.5) * 2000;
        positions[i3 + 2] = (Math.random() - 0.5) * 2000;
        
        // Mix colors
        const mixedColor = Math.random() > 0.5 ? color1 : color2;
        colors[i3] = mixedColor.r;
        colors[i3 + 1] = mixedColor.g;
        colors[i3 + 2] = mixedColor.b;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    material = new THREE.PointsMaterial({
        size: 3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}

function createFloatingGeometries() {
    // Create floating geometric shapes
    const geometries = [
        new THREE.IcosahedronGeometry(30, 0),
        new THREE.OctahedronGeometry(25, 0),
        new THREE.TetrahedronGeometry(20, 0),
        new THREE.TorusGeometry(25, 8, 16, 50),
        new THREE.TorusKnotGeometry(20, 6, 100, 16)
    ];
    
    const material = new THREE.MeshPhongMaterial({
        color: 0xffd700,
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });
    
    geometries.forEach((geo, index) => {
        const mesh = new THREE.Mesh(geo, material.clone());
        
        mesh.position.x = (Math.random() - 0.5) * 800;
        mesh.position.y = (Math.random() - 0.5) * 800;
        mesh.position.z = (Math.random() - 0.5) * 400;
        
        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;
        
        mesh.userData = {
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02
            },
            floatSpeed: Math.random() * 0.5 + 0.5,
            floatOffset: Math.random() * Math.PI * 2,
            initialY: mesh.position.y
        };
        
        scene.add(mesh);
    });
}

function onDocumentMouseMove(event) {
    mouseX = event.clientX - windowHalfX;
    mouseY = event.clientY - windowHalfY;
}

function onWindowResize() {
    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;
    
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function updateSceneColors() {
    const body = document.body;
    isDarkTheme = body.classList.contains('dark-theme');
    
    if (isDarkTheme) {
        material.color.setHex(0xffd700);
        scene.background = null;
    } else {
        material.color.setHex(0x3498db);
        scene.background = new THREE.Color(0xf8f9fa);
    }
}

function animate() {
    requestAnimationFrame(animate);
    
    // Rotate particles
    if (particles) {
        particles.rotation.y += 0.0005;
        particles.rotation.x += 0.0002;
    }
    
    // Animate floating geometries
    scene.children.forEach(child => {
        if (child instanceof THREE.Mesh && child.userData.rotationSpeed) {
            child.rotation.x += child.userData.rotationSpeed.x;
            child.rotation.y += child.userData.rotationSpeed.y;
            
            // Floating motion
            const time = Date.now() * 0.001;
            child.position.y = child.userData.initialY + 
                Math.sin(time * child.userData.floatSpeed + child.userData.floatOffset) * 50;
        }
    });
    
    // Camera movement based on mouse
    camera.position.x += (mouseX - camera.position.x) * 0.05;
    camera.position.y += (-mouseY - camera.position.y) * 0.05;
    camera.lookAt(scene.position);
    
    renderer.render(scene, camera);
}

// Scroll-based animations with GSAP
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    
    // Animate 3D objects on scroll
    ScrollTrigger.create({
        trigger: '#about',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
            if (particles) {
                particles.rotation.y += self.direction * 0.01;
            }
        }
    });
    
    ScrollTrigger.create({
        trigger: '#products',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
            scene.children.forEach(child => {
                if (child instanceof THREE.Mesh) {
                    child.rotation.z += self.direction * 0.005;
                }
            });
        }
    });
}

// Export function for theme updates
window.updateSceneColors = updateSceneColors;
