// Escena 3D del museo interactivo

let scene, camera, renderer;
let models = [];
let keys = {};
let player = { 
    position: new THREE.Vector3(0, 1, 3), 
    velocity: new THREE.Vector3(),
    direction: new THREE.Vector3(),
    onFloor: true 
};

function init3DScene() {
    setTimeout(() => {
        document.getElementById('loading-screen').style.display = 'none';
    }, 800);

    // Configuración básica de Three.js
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    
    camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 50);
    camera.position.copy(player.position);

    const canvas = document.getElementById('threejs-canvas');
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas,
        antialias: false,
        powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = false;

    // Configuración de luces
    const ambientLight = new THREE.AmbientLight(0x404040, 0.7);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.9);
    directionalLight.position.set(5, 8, 5);
    scene.add(directionalLight);

    // Crear entorno del museo
    createSmallMuseum();
    loadLocalModels();
    setupControls();

    // Bucle de animación
    function animate() {
        requestAnimationFrame(animate);
        updatePlayer();
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', onWindowResize);
}

function createSmallMuseum() {
    // Crear piso
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 20),
        new THREE.MeshLambertMaterial({ color: 0x222222 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Crear paredes
    const wallMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
    
    const walls = [
        { position: [0, 2.5, -10], size: [20, 5, 0.3] },
        { position: [-10, 2.5, 0], size: [0.3, 5, 20] },
        { position: [10, 2.5, 0], size: [0.3, 5, 20] },
        { position: [0, 2.5, 10], size: [20, 5, 0.3] }
    ];

    walls.forEach(wall => {
        const wallMesh = new THREE.Mesh(
            new THREE.BoxGeometry(...wall.size),
            wallMaterial
        );
        wallMesh.position.set(...wall.position);
        scene.add(wallMesh);
    });

    createSmallExhibitionSpots();
}

function createSmallExhibitionSpots() {
    // Posiciones para los modelos
    const spots = [
        { position: [-4, 0, -4], color: 0x4a90e2 },
        { position: [4, 0, -4], color: 0xff6b6b }
    ];

    spots.forEach(spot => {
        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(1.2, 1.2, 0.1, 12),
            new THREE.MeshLambertMaterial({ color: 0x444444 })
        );
        base.position.set(spot.position[0], 0.05, spot.position[2]);
        scene.add(base);

        const marker = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 0.08, 0.2),
            new THREE.MeshLambertMaterial({ color: spot.color })
        );
        marker.position.set(spot.position[0], 0.25, spot.position[2]);
        scene.add(marker);
    });
}

function loadLocalModels() {
    // Configuración de modelos 3D
    const modelList = [
        {
            name: "Esnupi 3D",
            path: "./assets/models/esnupi3d.glb",
            position: [-4, 0.8, -4],
            scale: 27.0
        },
        {
            name: "Esnupi Jaus", 
            path: "./assets/models/esnupijaus.glb",
            position: [4, 1.4, -4],
            scale: 25.0
        }
    ];

    const loader = new THREE.GLTFLoader();

    modelList.forEach(modelInfo => {
        loader.load(
            modelInfo.path,
            (gltf) => {
                console.log("Modelo cargado: " + modelInfo.name);
                
                const model = gltf.scene;
                model.position.set(modelInfo.position[0], modelInfo.position[1], modelInfo.position[2]);
                model.scale.set(modelInfo.scale, modelInfo.scale, modelInfo.scale);
                
                // Optimizar materiales para mejor rendimiento
                model.traverse(child => {
                    if (child.isMesh) {
                        if (child.material) {
                            child.material = new THREE.MeshLambertMaterial({
                                color: child.material.color || 0x888888
                            });
                        }
                    }
                });

                scene.add(model);
                models.push(model);
                animateModelSmooth(model);
            },
            (progress) => {
                const percent = (progress.loaded / progress.total * 100) || 0;
                if (percent % 20 === 0) {
                    console.log(`${modelInfo.name}: ${percent.toFixed(0)}% cargado`);
                }
            },
            (error) => {
                console.error("Error cargando modelo:", error);
                createSimplePlaceholder(modelInfo.position, modelInfo.name);
            }
        );
    });
}

function createSimplePlaceholder(position, name) {
    // Crear objeto temporal si falla la carga
    const geometry = new THREE.SphereGeometry(0.5, 8, 6);
    const material = new THREE.MeshLambertMaterial({ 
        color: 0x666666
    });
    const sphere = new THREE.Mesh(geometry, material);
    sphere.position.set(position[0], position[1] + 0.5, position[2]);
    scene.add(sphere);

    function rotate() {
        sphere.rotation.y += 0.015;
        requestAnimationFrame(rotate);
    }
    rotate();
}

function animateModelSmooth(model) {
    let rotationSpeed = 0.008;
    
    function rotate() {
        model.rotation.y += rotationSpeed;
        requestAnimationFrame(rotate);
    }
    rotate();
}

function setupControls() {
    // Configurar controles de teclado
    document.addEventListener('keydown', (event) => {
        keys[event.key.toLowerCase()] = true;
    });

    document.addEventListener('keyup', (event) => {
        keys[event.key.toLowerCase()] = false;
    });

    // Configurar controles de ratón
    let isMouseLocked = false;
    const canvas = renderer.domElement;

    canvas.addEventListener('click', () => {
        canvas.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', () => {
        isMouseLocked = document.pointerLockElement === canvas;
    });

    let yaw = 0;
    let pitch = 0;

    document.addEventListener('mousemove', (event) => {
        if (!isMouseLocked) return;

        const sensitivity = 0.0015;
        yaw -= event.movementX * sensitivity;
        pitch -= event.movementY * sensitivity;

        pitch = Math.max(-Math.PI/2, Math.min(Math.PI/2, pitch));

        camera.rotation.order = 'YXZ';
        camera.rotation.y = yaw;
        camera.rotation.x = pitch;
    });
}

function updatePlayer() {
    const speed = 0.12;
    const direction = new THREE.Vector3();

    // Controles de movimiento
    if (keys['w'] || keys['arrowup']) direction.z -= 1;
    if (keys['s'] || keys['arrowdown']) direction.z += 1;
    if (keys['a'] || keys['arrowleft']) direction.x -= 1;
    if (keys['d'] || keys['arrowright']) direction.x += 1;

    if (keys[' '] && player.onFloor) {
        player.velocity.y = 0.12;
        player.onFloor = false;
    }

    if (direction.length() > 0) {
        direction.normalize();
        direction.applyEuler(camera.rotation);
        
        player.position.x += direction.x * speed;
        player.position.z += direction.z * speed;
    }

    // Sistema de gravedad
    player.velocity.y -= 0.008;
    player.position.y += player.velocity.y;

    if (player.position.y < 1) {
        player.position.y = 1;
        player.velocity.y = 0;
        player.onFloor = true;
    }

    // Limites del museo
    const bounds = 8;
    player.position.x = Math.max(-bounds, Math.min(bounds, player.position.x));
    player.position.z = Math.max(-bounds, Math.min(bounds, player.position.z));

    camera.position.copy(player.position);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}