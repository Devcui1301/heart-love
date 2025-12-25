// Scene setup
let scene, camera, renderer, heart;
let controls;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let lastClickTime = 0;
let clickCount = 0;

// Initialize Three.js scene
function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = null; // Transparent background
    
    // Camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 5;
    
    // Renderer
    const container = document.getElementById('canvas-container');
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    // Create 3D Heart
    createHeart();
    
    // Add lights for better 3D depth perception
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    // Strong directional lights to create shadows and depth
    const directionalLight1 = new THREE.DirectionalLight(0xff3333, 1.5);
    directionalLight1.position.set(5, 5, 5);
    directionalLight1.castShadow = true;
    scene.add(directionalLight1);
    
    const directionalLight2 = new THREE.DirectionalLight(0xcc0000, 1.0);
    directionalLight2.position.set(-5, -5, -5);
    scene.add(directionalLight2);
    
    // Point lights for 3D highlights
    const pointLight1 = new THREE.PointLight(0xff0000, 2.0, 100);
    pointLight1.position.set(0, 0, 5);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xff3333, 1.2, 100);
    pointLight2.position.set(4, -4, 4);
    scene.add(pointLight2);
    
    const pointLight3 = new THREE.PointLight(0xcc0000, 1.0, 100);
    pointLight3.position.set(-4, 4, -4);
    scene.add(pointLight3);
    
    // Additional light from side for depth
    const pointLight4 = new THREE.PointLight(0xff6666, 0.8, 100);
    pointLight4.position.set(0, 5, 0);
    scene.add(pointLight4);
    
    // Mouse controls
    setupControls();
    
    // Event listeners
    window.addEventListener('resize', onWindowResize);
    renderer.domElement.addEventListener('mousedown', onMouseDown);
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('mouseup', onMouseUp);
    renderer.domElement.addEventListener('click', onHeartClick);
    renderer.domElement.addEventListener('dblclick', onDoubleClick);
    
    // Special button
    document.getElementById('special-button').addEventListener('click', onSpecialButtonClick);
    
    // Close explosion overlay on click
    document.getElementById('explosion-overlay').addEventListener('click', closeExplosionOverlay);
    
    // Start animation loop
    animate();
}

// Create 3D Heart from small spheres
function createHeart() {
    // Create a group to hold all spheres
    heart = new THREE.Group();
    
    // Sphere geometry (reused for all spheres) - slightly larger for better overlap
    const sphereGeometry = new THREE.SphereGeometry(0.09, 16, 16);
    
    // Material with red color and glow
    const sphereMaterial = new THREE.MeshPhongMaterial({
        color: 0xff0000, // Red
        emissive: 0xcc0000, // Dark red glow
        emissiveIntensity: 0.5,
        shininess: 150,
        specular: 0xff3333, // Light red specular
        transparent: true,
        opacity: 0.98
    });
    
    // Parameters for heart shape
    const scale = 0.12;
    const density = 0.06; // Much smaller distance = spheres very close together
    const depthLayers = 30; // More layers for better 3D depth
    
    // Create spheres in heart shape with better 3D volume
    for (let layer = 0; layer < depthLayers; layer++) {
        const z = (layer / depthLayers - 0.5) * 0.7; // Increased depth range for more 3D
        const layerThickness = Math.cos((layer / depthLayers) * Math.PI) * 0.25; // Increased thickness
        
        // Create points in heart shape
        for (let t = 0; t <= Math.PI * 2; t += density) {
            // Heart parametric equations
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            
            // Apply scale and thickness with better 3D distribution
            const posX = x * scale * (1 + layerThickness);
            const posY = y * scale * (1 + layerThickness);
            const posZ = z + Math.sin(t * 2) * layerThickness * 0.3;
            
            // Create sphere at this position
            const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial.clone());
            sphere.position.set(posX, posY, posZ);
            
            // Minimal random variation to keep spheres close
            const variation = 0.01;
            sphere.position.x += (Math.random() - 0.5) * variation;
            sphere.position.y += (Math.random() - 0.5) * variation;
            sphere.position.z += (Math.random() - 0.5) * variation;
            
            // Store reference to sphere material for later use
            sphere.userData.originalOpacity = 0.98;
            
            // Add slight size variation for more natural 3D look
            const sizeVariation = 0.95 + Math.random() * 0.1;
            sphere.scale.set(sizeVariation, sizeVariation, sizeVariation);
            
            heart.add(sphere);
        }
    }
    
    // Fill interior with additional spheres for solid 3D volume
    for (let layer = 0; layer < depthLayers; layer++) {
        const z = (layer / depthLayers - 0.5) * 0.7;
        const layerThickness = Math.cos((layer / depthLayers) * Math.PI) * 0.2;
        
        // Inner points - more dense for solid appearance
        for (let t = 0; t <= Math.PI * 2; t += density * 1.2) {
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            
            // Inner position (scaled down but still substantial)
            const innerScale = 0.65;
            const posX = x * scale * innerScale * (1 + layerThickness);
            const posY = y * scale * innerScale * (1 + layerThickness);
            const posZ = z + Math.sin(t * 2) * layerThickness * 0.25;
            
            const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial.clone());
            sphere.position.set(posX, posY, posZ);
            
            const variation = 0.008;
            sphere.position.x += (Math.random() - 0.5) * variation;
            sphere.position.y += (Math.random() - 0.5) * variation;
            sphere.position.z += (Math.random() - 0.5) * variation;
            
            sphere.userData.originalOpacity = 0.95;
            
            // Size variation for inner spheres
            const sizeVariation = 0.92 + Math.random() * 0.12;
            sphere.scale.set(sizeVariation, sizeVariation, sizeVariation);
            
            heart.add(sphere);
        }
    }
    
    // Add even more inner layers for maximum 3D solidity
    for (let layer = 0; layer < depthLayers; layer++) {
        const z = (layer / depthLayers - 0.5) * 0.7;
        const layerThickness = Math.cos((layer / depthLayers) * Math.PI) * 0.15;
        
        for (let t = 0; t <= Math.PI * 2; t += density * 1.8) {
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            
            const innerScale = 0.4;
            const posX = x * scale * innerScale * (1 + layerThickness);
            const posY = y * scale * innerScale * (1 + layerThickness);
            const posZ = z + Math.sin(t * 2) * layerThickness * 0.2;
            
            const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial.clone());
            sphere.position.set(posX, posY, posZ);
            
            sphere.userData.originalOpacity = 0.92;
            
            // Size variation for innermost spheres
            const sizeVariation = 0.9 + Math.random() * 0.15;
            sphere.scale.set(sizeVariation, sizeVariation, sizeVariation);
            
            heart.add(sphere);
        }
    }
    
    // Rotate heart to correct orientation
    heart.rotation.x = Math.PI;
    
    // Add red glow effect spheres for extra 3D depth
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        transparent: true,
        opacity: 0.3
    });
    
    // Add glow spheres around the heart for extra 3D effect
    const originalSpheres = heart.children.length;
    for (let i = 0; i < originalSpheres; i += 5) { // Every 5th sphere gets a glow
        const sphere = heart.children[i];
        if (sphere && sphere.position) {
            const glowSphere = new THREE.Mesh(
                new THREE.SphereGeometry(0.12, 12, 12),
                glowMaterial.clone()
            );
            glowSphere.position.copy(sphere.position);
            glowSphere.position.multiplyScalar(1.06);
            heart.add(glowSphere);
        }
    }
    
    scene.add(heart);
}

// Setup mouse controls for rotation
function setupControls() {
    // Manual rotation controls
}

// Mouse event handlers
function onMouseDown(event) {
    isDragging = true;
    previousMousePosition = {
        x: event.clientX,
        y: event.clientY
    };
}

function onMouseMove(event) {
    if (!isDragging) return;
    
    const deltaX = event.clientX - previousMousePosition.x;
    const deltaY = event.clientY - previousMousePosition.y;
    
    if (heart) {
        heart.rotation.y += deltaX * 0.01;
        heart.rotation.x += deltaY * 0.01;
    }
    
    previousMousePosition = {
        x: event.clientX,
        y: event.clientY
    };
}

function onMouseUp() {
    isDragging = false;
}

// Double click - Bubble pop effect
function onDoubleClick(event) {
    event.preventDefault();
    createBubblePopEffect(event.clientX, event.clientY);
}

function createBubblePopEffect(x, y) {
    const bubblesContainer = document.getElementById('bubbles-container');
    const numBubbles = 40;
    
    for (let i = 0; i < numBubbles; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        
        // Random size (bigger bubbles)
        const size = Math.random() * 50 + 25;
        bubble.style.width = size + 'px';
        bubble.style.height = size + 'px';
        
        // Random position around click point with explosion effect
        const angle = (Math.PI * 2 * i) / numBubbles + (Math.random() - 0.5) * 0.5;
        const distance = Math.random() * 150 + 30;
        const startX = x + Math.cos(angle) * distance;
        const startY = y + Math.sin(angle) * distance;
        
        bubble.style.left = startX + 'px';
        bubble.style.top = startY + 'px';
        
        // Random animation duration (faster fall)
        const duration = Math.random() * 1.5 + 0.8;
        bubble.style.animationDuration = duration + 's';
        
        // Random delay for staggered effect
        bubble.style.animationDelay = Math.random() * 0.2 + 's';
        
        // Random horizontal drift
        const drift = (Math.random() - 0.5) * 200;
        bubble.style.setProperty('--drift', drift + 'px');
        
        bubblesContainer.appendChild(bubble);
        
        // Remove bubble after animation
        setTimeout(() => {
            if (bubble.parentNode) {
                bubble.parentNode.removeChild(bubble);
            }
        }, (duration + 0.2) * 1000);
    }
}

// Click heart - Explosion effect
function onHeartClick(event) {
    const currentTime = Date.now();
    const timeSinceLastClick = currentTime - lastClickTime;
    
    // Reset click count if too much time passed
    if (timeSinceLastClick > 300) {
        clickCount = 0;
    }
    
    clickCount++;
    lastClickTime = currentTime;
    
    // Only trigger on single click (not double click)
    setTimeout(() => {
        if (clickCount === 1) {
            triggerHeartExplosion();
        }
        clickCount = 0;
    }, 300);
}

function triggerHeartExplosion() {
    // Prevent multiple explosions
    if (heart && heart.scale.x > 2) return;
    
    // Animate heart expansion with particles
    if (heart) {
        const originalScale = heart.scale.x;
        const expandAnimation = {
            scale: originalScale,
            targetScale: 4,
            rotation: 0
        };
        
        // Create explosion particles
        createExplosionParticles();
        
        const expand = () => {
            expandAnimation.scale += (expandAnimation.targetScale - expandAnimation.scale) * 0.08;
            expandAnimation.rotation += 0.15;
            
            heart.scale.set(expandAnimation.scale, expandAnimation.scale, expandAnimation.scale);
            heart.rotation.y += 0.15;
            heart.rotation.x += 0.08;
            heart.rotation.z += 0.1;
            
            // Fade out heart spheres
            heart.children.forEach((sphere) => {
                if (sphere.material && sphere.material.opacity !== undefined) {
                    sphere.material.opacity = Math.max(0, (sphere.userData.originalOpacity || 0.95) * (1 - (expandAnimation.scale - 1) / 2));
                }
            });
            
            if (expandAnimation.scale < expandAnimation.targetScale - 0.2) {
                requestAnimationFrame(expand);
            } else {
                // Show explosion overlay
                showExplosionOverlay();
            }
        };
        
        expand();
    }
}

function createExplosionParticles() {
    const bubblesContainer = document.getElementById('bubbles-container');
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const numParticles = 50;
    
    for (let i = 0; i < numParticles; i++) {
        const particle = document.createElement('div');
        particle.className = 'bubble';
        particle.style.background = `radial-gradient(circle at 30% 30%, 
            rgba(${255 - Math.random() * 50}, ${192 - Math.random() * 50}, ${203 - Math.random() * 50}, 0.9), 
            rgba(255, 107, 157, 0.6))`;
        
        const size = Math.random() * 30 + 15;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        
        const angle = (Math.PI * 2 * i) / numParticles;
        const distance = Math.random() * 200 + 100;
        const startX = centerX + Math.cos(angle) * distance;
        const startY = centerY + Math.sin(angle) * distance;
        
        particle.style.left = startX + 'px';
        particle.style.top = startY + 'px';
        
        const duration = Math.random() * 1.5 + 1;
        particle.style.animationDuration = duration + 's';
        particle.style.animationDelay = '0s';
        
        bubblesContainer.appendChild(particle);
        
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
            }
        }, duration * 1000);
    }
}

function showExplosionOverlay() {
    const overlay = document.getElementById('explosion-overlay');
    overlay.classList.remove('hidden');
    setTimeout(() => {
        overlay.classList.add('show');
    }, 10);
    
    // Reset heart after delay
    setTimeout(() => {
        if (heart) {
            heart.scale.set(1, 1, 1);
            // Reset all sphere opacities
            heart.children.forEach((sphere) => {
                if (sphere.material && sphere.material.opacity !== undefined) {
                    sphere.material.opacity = sphere.userData.originalOpacity || 0.95;
                }
            });
        }
    }, 500);
}

function closeExplosionOverlay() {
    const overlay = document.getElementById('explosion-overlay');
    overlay.classList.remove('show');
    setTimeout(() => {
        overlay.classList.add('hidden');
    }, 500);
}

// Special button click
function onSpecialButtonClick() {
    // Trigger heart explosion
    triggerHeartExplosion();
    
    // Add button animation
    const button = document.getElementById('special-button');
    button.style.transform = 'translateX(-50%) scale(0.9)';
    setTimeout(() => {
        button.style.transform = 'translateX(-50%) scale(1)';
    }, 200);
}

// Window resize handler
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Gentle rotation when not dragging
    if (heart && !isDragging) {
        heart.rotation.y += 0.005;
        heart.rotation.x += 0.002;
    }
    
    // Pulsing effect (only when not exploded) - animate individual spheres
    if (heart && heart.scale.x < 2) {
        const pulse = Math.sin(Date.now() * 0.003) * 0.05 + 1;
        const baseScale = 1;
        heart.scale.set(baseScale * pulse, baseScale * pulse, baseScale * pulse);
        
        // Add subtle individual sphere animations for more dynamic look
        heart.children.forEach((sphere, index) => {
            if (sphere.material && sphere.material.opacity !== undefined) {
                const time = Date.now() * 0.001;
                const offset = index * 0.1;
                const twinkle = Math.sin(time + offset) * 0.1 + 0.9;
                sphere.material.opacity = (sphere.userData.originalOpacity || 0.95) * twinkle;
            }
        });
    }
    
    renderer.render(scene, camera);
}

// Initialize when page loads
window.addEventListener('load', init);

