/**
 * =====================================================
 * BOMB3D.JS — Bomba 3D con Three.js
 * =====================================================
 * Crea y gestiona la bomba 3D interactiva con cables,
 * botones y panel de símbolos.
 */

// ============================================
// CLASE BOMBA 3D
// ============================================
class Bomb3D {
    constructor(container, callbacks) {
        this.container = container;
        this.callbacks = callbacks || {};
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.cameraAngle = { theta: 0.5, phi: 1.2, radius: 5 };

        // Elementos interactivos
        this.wires = [];
        this.buttons = [];
        this.symbolButtons = [];
        this.interactiveObjects = [];

        // Estado del juego
        this.gameState = {
            wiresCut: [],
            buttonsPressed: [],
            symbolsPressed: [],
            correctWireIndex: -1,
            correctButton: -1,
            correctSymbolOrder: [],
            currentSymbolIndex: 0,
            modulesCompleted: 0,
            totalModules: 4 // cables, button, symbols, wire sequence
        };

        this.init();
    }

    // ============================================
    // INICIALIZACIÓN DE THREE.JS
    // ============================================
    init() {
        // Escena
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e17);

        // Cámara
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
        this.updateCameraPosition();

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);

        // Luces
        this.setupLights();

        // Construir bomba
        this.buildBomb();

        // Eventos
        this.setupEvents();

        // Iniciar loop
        this.animate();

        // Responsive
        window.addEventListener('resize', () => this.onResize());
    }

    setupLights() {
        // Luz ambiental más fuerte
        const ambient = new THREE.AmbientLight(0xccddee, 0.8);
        this.scene.add(ambient);

        // Luz direccional principal más intensa
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
        dirLight.position.set(5, 8, 5);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        this.scene.add(dirLight);

        // Luz de relleno azul
        const fillLight = new THREE.PointLight(0x60a5fa, 0.6, 20);
        fillLight.position.set(-3, 3, -3);
        this.scene.add(fillLight);

        // Luz adicional para destacar cables
        const cableLight = new THREE.PointLight(0xfbbf24, 0.5, 15);
        cableLight.position.set(2, 2, 3);
        this.scene.add(cableLight);

        // Luz roja de emergencia
        this.emergencyLight = new THREE.PointLight(0xef4444, 0, 10);
        this.emergencyLight.position.set(0, 2, 0);
        this.scene.add(this.emergencyLight);
    }

    // ============================================
    // CONSTRUCCIÓN DE LA BOMBA
    // ============================================
    buildBomb() {
        this.bombGroup = new THREE.Group();

        // 1. Cuerpo principal
        this.buildBody();

        // 2. Cables
        this.buildWires();

        // 3. Botón grande
        this.buildButton();

        // 4. Panel de símbolos
        this.buildSymbolPanel();

        // 5. Display del timer en la bomba
        this.buildTimerDisplay();

        this.scene.add(this.bombGroup);
    }

    buildBody() {
        // Cuerpo principal (caja metálica)
        const bodyGeo = new THREE.BoxGeometry(2.5, 1.5, 1.2);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x2a2a3a,
            metalness: 0.7,
            roughness: 0.3
        });
        this.body = new THREE.Mesh(bodyGeo, bodyMat);
        this.body.castShadow = true;
        this.body.receiveShadow = true;
        this.body.position.set(0, 0, 0);
        this.bombGroup.add(this.body);

        // Panel frontal (donde van los módulos)
        const panelGeo = new THREE.BoxGeometry(2.3, 1.3, 0.05);
        const panelMat = new THREE.MeshStandardMaterial({
            color: 0x1a1a2e,
            metalness: 0.5,
            roughness: 0.5
        });
        this.frontPanel = new THREE.Mesh(panelGeo, panelMat);
        this.frontPanel.position.set(0, 0.05, 0.63);
        this.bombGroup.add(this.frontPanel);

        // Bordes metálicos
        const edgeGeo = new THREE.BoxGeometry(2.55, 1.55, 0.02);
        const edgeMat = new THREE.MeshStandardMaterial({
            color: 0x555566,
            metalness: 0.8,
            roughness: 0.2
        });
        const edge = new THREE.Mesh(edgeGeo, edgeMat);
        edge.position.set(0, 0.05, 0.66);
        this.bombGroup.add(edge);

        // Antena
        const antennaGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8);
        const antennaMat = new THREE.MeshStandardMaterial({
            color: 0x888899,
            metalness: 0.9,
            roughness: 0.1
        });
        this.antenna = new THREE.Mesh(antennaGeo, antennaMat);
        this.antenna.position.set(0.8, 1.15, -0.2);
        this.bombGroup.add(this.antenna);

        // Luz de la antena
        const antennaLightGeo = new THREE.SphereGeometry(0.04, 8, 8);
        const antennaLightMat = new THREE.MeshStandardMaterial({
            color: 0xef4444,
            emissive: 0xef4444,
            emissiveIntensity: 1
        });
        this.antennaLight = new THREE.Mesh(antennaLightGeo, antennaLightMat);
        this.antennaLight.position.set(0.8, 1.55, -0.2);
        this.bombGroup.add(this.antennaLight);
    }

    buildWires() {
        const wireColors = [
            { name: 'Rojo', hex: 0xef4444 },
            { name: 'Azul', hex: 0x3b82f6 },
            { name: 'Verde', hex: 0x22c55e },
            { name: 'Amarillo', hex: 0xeab308 },
            { name: 'Blanco', hex: 0xf1f5f9 },
            { name: 'Negro', hex: 0x334155 }
        ];

        // Mezclar y seleccionar 4-6 cables
        const shuffled = [...wireColors].sort(() => Math.random() - 0.5);
        const numWires = 4 + Math.floor(Math.random() * 3); // 4-6
        const selectedWires = shuffled.slice(0, numWires);

        // Determinar cable correcto
        this.gameState.correctWireIndex = Math.floor(Math.random() * numWires);

        const startX = -0.8;
        const spacing = 0.35;

        selectedWires.forEach((color, index) => {
            const wire = this.createWire(color, index, startX + index * spacing);
            this.wires.push(wire);
            this.interactiveObjects.push(wire);
            this.bombGroup.add(wire);
        });
    }

    createWire(color, index, x) {
        const group = new THREE.Group();
        group.userData = { type: 'wire', color: color.name, index: index, cut: false };

        // Cable principal (curva)
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, -0.3, 0),
            new THREE.Vector3(0.05, -0.1, 0.02),
            new THREE.Vector3(-0.03, 0.1, -0.01),
            new THREE.Vector3(0.02, 0.25, 0.01),
            new THREE.Vector3(0, 0.4, 0)
        ]);

        const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.04, 8, false);
        const wireMat = new THREE.MeshStandardMaterial({
            color: color.hex,
            metalness: 0.6,
            roughness: 0.3,
            emissive: color.hex,
            emissiveIntensity: 0.3
        });
        const wireMesh = new THREE.Mesh(tubeGeo, wireMat);
        wireMesh.castShadow = true;
        group.add(wireMesh);

        // Conector superior
        const connGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.08, 8);
        const connMat = new THREE.MeshStandardMaterial({
            color: 0x666677,
            metalness: 0.8,
            roughness: 0.2
        });
        const connector = new THREE.Mesh(connGeo, connMat);
        connector.position.set(0, 0.42, 0);
        group.add(connector);

        // Conector inferior
        const conn2 = new THREE.Mesh(connGeo, connMat);
        conn2.position.set(0, -0.32, 0);
        group.add(conn2);

        group.position.set(x, -0.1, 0.65);

        return group;
    }

    buildButton() {
        const btnGroup = new THREE.Group();
        btnGroup.userData = { type: 'button', pressed: false };

        // Base del botón
        const baseGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16);
        const baseMat = new THREE.MeshStandardMaterial({
            color: 0x444455,
            metalness: 0.7,
            roughness: 0.3
        });
        const base = new THREE.Mesh(baseGeo, baseMat);
        btnGroup.add(base);

        // Botón principal
        const btnColors = [0xef4444, 0x3b82f6, 0xeab308, 0x22c55e];
        const btnColor = btnColors[Math.floor(Math.random() * btnColors.length)];
        this.gameState.correctButton = btnColors.indexOf(btnColor);

        const buttonGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16);
        const buttonMat = new THREE.MeshStandardMaterial({
            color: btnColor,
            metalness: 0.5,
            roughness: 0.4,
            emissive: btnColor,
            emissiveIntensity: 0.4
        });
        this.mainButton = new THREE.Mesh(buttonGeo, buttonMat);
        this.mainButton.position.y = 0.06;
        this.mainButton.userData = {
            type: 'button',
            color: btnColor,
            pressed: false
        };
        btnGroup.add(this.mainButton);
        this.interactiveObjects.push(this.mainButton);

        // Etiqueta
        const labelGeo = new THREE.PlaneGeometry(0.3, 0.08);
        const labelCanvas = document.createElement('canvas');
        labelCanvas.width = 128;
        labelCanvas.height = 32;
        const ctx = labelCanvas.getContext('2d');
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, 128, 32);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PRESS', 64, 22);

        const labelTexture = new THREE.CanvasTexture(labelCanvas);
        const labelMat = new THREE.MeshBasicMaterial({ map: labelTexture });
        const label = new THREE.Mesh(labelGeo, labelMat);
        label.position.set(0, -0.15, 0.01);
        btnGroup.add(label);

        btnGroup.position.set(-0.6, -0.25, 0.65);
        this.buttons.push(btnGroup);
        this.bombGroup.add(btnGroup);
    }

    buildSymbolPanel() {
        const panelGroup = new THREE.Group();
        panelGroup.userData = { type: 'symbolPanel' };

        // Fondo del panel (m\u00e1s claro)
        const bgGeo = new THREE.BoxGeometry(0.8, 0.5, 0.03);
        const bgMat = new THREE.MeshStandardMaterial({
            color: 0x1f2937,
            metalness: 0.6,
            roughness: 0.4,
            emissive: 0x3b82f6,
            emissiveIntensity: 0.1
        });
        const bg = new THREE.Mesh(bgGeo, bgMat);
        panelGroup.add(bg);

        // Símbolos
        const symbols = ['⬡', '★', '⚡', '☯', '♦', '✦', '⊕', '♢', '⬢', '⊗'];
        // Seleccionar 6 símbolos aleatorios
        const selectedSymbols = [];
        const shuffled = [...symbols].sort(() => Math.random() - 0.5);
        for (let i = 0; i < 6; i++) {
            selectedSymbols.push(shuffled[i % symbols.length]);
        }

        // Determinar orden correcto
        this.gameState.correctSymbolOrder = [0, 2, 4, 1, 3, 5].slice(0, 3 + Math.floor(Math.random() * 2));
        this.gameState.currentSymbolIndex = 0;

        for (let i = 0; i < selectedSymbols.length; i++) {
            const col = i % 3;
            const row = Math.floor(i / 3);

            const symGroup = new THREE.Group();

            // Fondo del símbolo (más claro y brillante)
            const symBgGeo = new THREE.BoxGeometry(0.22, 0.22, 0.02);
            const symBgMat = new THREE.MeshStandardMaterial({
                color: 0x374151,
                metalness: 0.7,
                roughness: 0.3,
                emissive: 0x60a5fa,
                emissiveIntensity: 0.2
            });
            const symBg = new THREE.Mesh(symBgGeo, symBgMat);
            symGroup.add(symBg);

            // Texto del símbolo (más grande y brillante)
            const symCanvas = document.createElement('canvas');
            symCanvas.width = 128;
            symCanvas.height = 128;
            const symCtx = symCanvas.getContext('2d');
            // Fondo brillante
            symCtx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            symCtx.fillRect(0, 0, 128, 128);
            // Texto blanco brillante
            symCtx.fillStyle = '#ffffff';
            symCtx.font = 'bold 80px serif';
            symCtx.textAlign = 'center';
            symCtx.textBaseline = 'middle';
            symCtx.shadowColor = '#60a5fa';
            symCtx.shadowBlur = 10;
            symCtx.shadowOffsetX = 0;
            symCtx.shadowOffsetY = 0;
            symCtx.fillText(selectedSymbols[i], 64, 64);

            const symTexture = new THREE.CanvasTexture(symCanvas);
            const symMat = new THREE.MeshBasicMaterial({ map: symTexture, transparent: true });
            const symMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), symMat);
            symMesh.position.z = 0.015;
            symGroup.add(symMesh);

            symGroup.position.set(
                -0.25 + col * 0.25,
                0.12 - row * 0.25,
                0.02
            );

            symGroup.userData = {
                type: 'symbol',
                symbol: selectedSymbols[i],
                index: i,
                pressed: false,
                order: this.gameState.correctSymbolOrder.indexOf(i)
            };

            panelGroup.add(symGroup);
            this.symbolButtons.push(symGroup);
            this.interactiveObjects.push(symMesh);
            symMesh.userData.parentGroup = symGroup;
        }

        panelGroup.position.set(0.6, -0.25, 0.65);
        this.bombGroup.add(panelGroup);
    }

    buildTimerDisplay() {
        // Display digital en la bomba
        const displayGroup = new THREE.Group();

        const dispGeo = new THREE.BoxGeometry(0.6, 0.2, 0.02);
        const dispMat = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            emissive: 0x001100,
            emissiveIntensity: 0.3
        });
        const disp = new THREE.Mesh(dispGeo, dispMat);
        displayGroup.add(disp);

        // Canvas para el texto del timer
        this.timerCanvas = document.createElement('canvas');
        this.timerCanvas.width = 256;
        this.timerCanvas.height = 64;
        this.timerCtx = this.timerCanvas.getContext('2d');

        this.timerTexture = new THREE.CanvasTexture(this.timerCanvas);
        const textMat = new THREE.MeshBasicMaterial({ map: this.timerTexture, transparent: true });
        this.timerTextMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.15), textMat);
        this.timerTextMesh.position.z = 0.015;
        displayGroup.add(this.timerTextMesh);

        this.updateTimerDisplay(600); // 10:00

        displayGroup.position.set(0, 0.45, 0.65);
        this.bombGroup.add(displayGroup);
    }

    updateTimerDisplay(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        const timeStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        this.timerCtx.fillStyle = '#0a0a0a';
        this.timerCtx.fillRect(0, 0, 256, 64);

        // Color según tiempo
        if (seconds < 60) {
            this.timerCtx.fillStyle = '#ef4444';
            this.timerCtx.shadowColor = '#ef4444';
        } else if (seconds < 180) {
            this.timerCtx.fillStyle = '#eab308';
            this.timerCtx.shadowColor = '#eab308';
        } else {
            this.timerCtx.fillStyle = '#22c55e';
            this.timerCtx.shadowColor = '#22c55e';
        }

        this.timerCtx.shadowBlur = 10;
        this.timerCtx.font = 'bold 40px monospace';
        this.timerCtx.textAlign = 'center';
        this.timerCtx.textBaseline = 'middle';
        this.timerCtx.fillText(timeStr, 128, 32);

        if (this.timerTexture) {
            this.timerTexture.needsUpdate = true;
        }
    }

    // ============================================
    // EVENTOS E INTERACCIÓN
    // ============================================
    setupEvents() {
        const canvas = this.renderer.domElement;

        // Mouse down
        canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        // Mouse move (rotación)
        canvas.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const deltaX = e.clientX - this.previousMousePosition.x;
                const deltaY = e.clientY - this.previousMousePosition.y;

                this.cameraAngle.theta -= deltaX * 0.005;
                this.cameraAngle.phi = Math.max(0.3, Math.min(2.5, this.cameraAngle.phi - deltaY * 0.005));

                this.updateCameraPosition();
                this.previousMousePosition = { x: e.clientX, y: e.clientY };
            }
        });

        // Mouse up
        canvas.addEventListener('mouseup', (e) => {
            this.isDragging = false;
        });

        // Click (interacción)
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            this.handleClick();
        });

        // Touch support
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                const touch = e.touches[0];
                this.isDragging = true;
                this.previousMousePosition = { x: touch.clientX, y: touch.clientY };
            }
        });

        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (this.isDragging && e.touches.length === 1) {
                const touch = e.touches[0];
                const deltaX = touch.clientX - this.previousMousePosition.x;
                const deltaY = touch.clientY - this.previousMousePosition.y;

                this.cameraAngle.theta -= deltaX * 0.005;
                this.cameraAngle.phi = Math.max(0.3, Math.min(2.5, this.cameraAngle.phi - deltaY * 0.005));

                this.updateCameraPosition();
                this.previousMousePosition = { x: touch.clientX, y: touch.clientY };
            }
        }, { passive: false });

        canvas.addEventListener('touchend', (e) => {
            this.isDragging = false;
        });
    }

    updateCameraPosition() {
        const { theta, phi, radius } = this.cameraAngle;
        this.camera.position.x = radius * Math.sin(phi) * Math.cos(theta);
        this.camera.position.y = radius * Math.cos(phi);
        this.camera.position.z = radius * Math.sin(phi) * Math.sin(theta);
        this.camera.lookAt(0, 0, 0.3);
    }

    handleClick() {
        this.raycaster.setFromCamera(this.mouse, this.camera);

        // Recolectar todos los meshes interactivos
        const allMeshes = [];
        this.interactiveObjects.forEach(obj => {
            obj.traverse(child => {
                if (child.isMesh) {
                    // Usar el userData del objeto padre si existe
                    if (obj.userData && obj.userData.type) {
                        child.userData = { ...child.userData, ...obj.userData };
                    }
                    allMeshes.push(child);
                }
            });
        });

        const intersects = this.raycaster.intersectObjects(allMeshes, false);

        if (intersects.length > 0) {
            const hit = intersects[0];
            const obj = hit.object;
            const data = obj.userData;

            if (data.type === 'wire' && !data.cut) {
                this.cutWire(obj.parent || obj, data);
            } else if (data.type === 'button' && !data.pressed) {
                this.pressButton(obj.parent || obj, data);
            } else if (data.type === 'symbol' && !data.pressed) {
                const parentGroup = obj.parent || (obj.userData.parentGroup);
                if (parentGroup) {
                    this.pressSymbol(parentGroup, parentGroup.userData);
                }
            }
        }
    }

    // ============================================
    // ACCIONES DE JUEGO
    // ============================================
    cutWire(wireGroup, data) {
        data.cut = true;
        this.gameState.wiresCut.push(data.index);

        // Animación visual: cable se "corta"
        this.animateWireCut(wireGroup);

        // Verificar si es el correcto
        const isCorrect = data.index === this.gameState.correctWireIndex;

        if (this.callbacks.onWireCut) {
            this.callbacks.onWireCut(data.color, data.index, isCorrect);
        }
    }

    animateWireCut(wireGroup) {
        wireGroup.traverse(child => {
            if (child.isMesh && child.material) {
                const originalColor = child.material.color.clone();
                child.material.emissive = new THREE.Color(0xef4444);
                child.material.emissiveIntensity = 0.8;

                setTimeout(() => {
                    child.material.emissive = new THREE.Color(0x000000);
                    child.material.emissiveIntensity = 0;
                    child.material.transparent = true;
                    child.material.opacity = 0.3;
                }, 300);
            }
        });
    }

    pressButton(btnGroup, data) {
        data.pressed = true;

        // Animación de presión
        if (this.mainButton) {
            this.mainButton.position.y = 0.02;
            setTimeout(() => {
                this.mainButton.position.y = 0.06;
            }, 300);
        }

        if (this.callbacks.onButtonPress) {
            this.callbacks.onButtonPress(data.color, true);
        }
    }

    pressSymbol(symGroup, data) {
        const expectedIndex = this.gameState.correctSymbolOrder[this.gameState.currentSymbolIndex];

        // Verificar orden
        const isCorrectOrder = data.index === expectedIndex;

        if (isCorrectOrder) {
            data.pressed = true;
            this.gameState.currentSymbolIndex++;

            // Iluminar en verde
            symGroup.traverse(child => {
                if (child.isMesh && child.material && !child.material.map) {
                    child.material.emissive = new THREE.Color(0x22c55e);
                    child.material.emissiveIntensity = 0.5;
                }
            });

            // ¿Completó todos los símbolos?
            if (this.gameState.currentSymbolIndex >= this.gameState.correctSymbolOrder.length) {
                if (this.callbacks.onSymbolsComplete) {
                    this.callbacks.onSymbolsComplete();
                }
            }
        } else {
            // Orden incorrecto - iluminar en rojo brevemente
            symGroup.traverse(child => {
                if (child.isMesh && child.material && !child.material.map) {
                    child.material.emissive = new THREE.Color(0xef4444);
                    child.material.emissiveIntensity = 0.8;
                    setTimeout(() => {
                        child.material.emissive = new THREE.Color(0x000000);
                        child.material.emissiveIntensity = 0;
                    }, 500);
                }
            });

            if (this.callbacks.onSymbolError) {
                this.callbacks.onSymbolError(data.symbol);
            }
        }
    }

    // ============================================
    // EFECTOS
    // ============================================
    triggerExplosion() {
        this.emergencyLight.intensity = 5;
        this.antennaLight.material.emissive = new THREE.Color(0xff0000);
        this.antennaLight.material.emissiveIntensity = 3;

        // Flash rojo
        setTimeout(() => {
            this.scene.background = new THREE.Color(0x330000);
        }, 100);

        // Shake
        let shakeCount = 0;
        const shakeInterval = setInterval(() => {
            this.bombGroup.position.x = (Math.random() - 0.5) * 0.2;
            this.bombGroup.position.y = (Math.random() - 0.5) * 0.2;
            shakeCount++;
            if (shakeCount > 20) {
                clearInterval(shakeInterval);
                this.bombGroup.position.set(0, 0, 0);
            }
        }, 30);
    }

    triggerSuccess() {
        // Todo se ilumina en verde
        this.bombGroup.traverse(child => {
            if (child.isMesh && child.material && !child.material.map) {
                child.material.emissive = new THREE.Color(0x22c55e);
                child.material.emissiveIntensity = 0.3;
            }
        });

        // Luz de antena verde
        this.antennaLight.material.emissive = new THREE.Color(0x22c55e);
        this.antennaLight.material.emissiveIntensity = 2;
    }

    // ============================================
    // ANIMACIÓN PRINCIPAL
    // ============================================
    animate() {
        requestAnimationFrame(() => this.animate());

        // Parpadeo de la luz de la antena
        if (this.antennaLight) {
            this.antennaLight.material.emissiveIntensity =
                0.5 + Math.sin(Date.now() * 0.003) * 0.5;
        }

        // Emergencia: parpadeo más rápido
        if (this.emergencyLight.intensity > 0) {
            this.emergencyLight.intensity = 3 + Math.sin(Date.now() * 0.01) * 2;
        }

        this.renderer.render(this.scene, this.camera);
    }

    onResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    // ============================================
    // MÉTODOS PÚBLICOS
    // ============================================
    /**
     * Obtiene información sobre los cables para los expertos
     */
    getWireInfo() {
        return this.wires.map((w, i) => ({
            color: w.userData.color,
            index: i,
            cut: w.userData.cut
        }));
    }

    /**
     * Obtiene info del botón
     */
    getButtonInfo() {
        const btn = this.mainButton;
        return btn ? {
            color: this.getColorName(btn.userData.color),
            pressed: btn.userData.pressed
        } : null;
    }

    getColorName(colorHex) {
        const names = {
            0xef4444: 'Rojo',
            0x3b82f6: 'Azul',
            0xeab308: 'Amarillo',
            0x22c55e: 'Verde'
        };
        return names[colorHex] || 'Desconocido';
    }

    /**
     * Verificar si la bomba está desactivada
     */
    checkDefused() {
        // Debe cortar el cable correcto
        const wireDone = this.gameState.wiresCut.includes(this.gameState.correctWireIndex);
        // Debe presionar el botón
        const btnDone = this.mainButton && this.mainButton.userData.pressed;
        // Debe completar los símbolos
        const symbolsDone = this.gameState.currentSymbolIndex >= this.gameState.correctSymbolOrder.length;

        return wireDone && btnDone && symbolsDone;
    }

    /**
     * Obtener estado actual
     */
    getGameState() {
        return { ...this.gameState };
    }

    /**
     * Destruir escena
     */
    dispose() {
        this.renderer.dispose();
        if (this.renderer.domElement.parentNode) {
            this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
        }
    }
}