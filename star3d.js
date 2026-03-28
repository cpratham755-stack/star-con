/* ============================================================
   STAR3D.JS — Three.js Volumetric Star + Ambient BG
   Star Confectionery POS 2026
   ============================================================ */
function initStar3D() {
    const container = document.getElementById('star-wrap');
    if (!container || !window.THREE) return;

    const W = 68, H = 68;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.6;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.z = 5.6;

    // 1. Crystal Star
    const g1 = new THREE.OctahedronGeometry(1.0, 0); // Inner Golden Core
    const g2 = new THREE.OctahedronGeometry(1.5, 1); // Transparent crystal shell

    const matCore = new THREE.MeshPhysicalMaterial({
        color: 0xffd700, emissive: 0xffaa00, emissiveIntensity: 1.5, 
        metalness: 1.0, roughness: 0.1
    });
    
    const matCrystal = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, metalness: 0.9, roughness: 0.05,
        transmission: 1.0, thickness: 0.8, transparent: true, opacity: 0.45, side: THREE.DoubleSide
    });
    
    const starCore = new THREE.Mesh(g1, matCore);
    const starCrystal = new THREE.Mesh(g2, matCrystal);
    
    // Glowing Chrome edges via wireframe
    const edges = new THREE.EdgesGeometry(g2);
    const matEdges = new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.8 });
    const starEdges = new THREE.LineSegments(edges, matEdges);
    starCrystal.add(starEdges);
    
    scene.add(starCore); 
    scene.add(starCrystal);

    // 2. JARVIS HUD Rings
    const ringGroup = new THREE.Group();
    const matRing1 = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    const matRing2 = new THREE.LineDashedMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.6, dashSize: 0.05, gapSize: 0.08 });
    const matRing3 = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.2, side: THREE.DoubleSide });
    const matRing4 = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.3 });
    
    // Outer Thin Ring (Dashed)
    const geoRing2 = new THREE.EdgesGeometry(new THREE.RingGeometry(2.3, 2.32, 48));
    const r2 = new THREE.LineSegments(geoRing2, matRing2);
    r2.computeLineDistances();
    ringGroup.add(r2);
    
    // Inner Rings
    const r1 = new THREE.Mesh(new THREE.RingGeometry(1.85, 1.88, 64), matRing1);
    const r3 = new THREE.Mesh(new THREE.RingGeometry(2.7, 2.72, 64), matRing3);
    
    // Extra Orbiting Thin Ring
    const geoRing4 = new THREE.EdgesGeometry(new THREE.RingGeometry(3.0, 3.01, 64));
    const r4 = new THREE.LineSegments(geoRing4, matRing4);

    ringGroup.add(r1);
    ringGroup.add(r3);
    ringGroup.add(r4);
    
    // Store r4 externally so we can rotate it differently
    scene.userData.r4 = r4;
    scene.add(ringGroup);

    // 3. Subtle Particle Sparks
    const pCount = 50;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for(let i=0; i<pCount*3; i++) { pPos[i] = (Math.random() - 0.5) * 5; }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x22d3ee, size: 0.08, transparent: true, opacity: 0.9 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const pL1 = new THREE.PointLight(0x3b82f6, 6, 12);
    pL1.position.set(2, 3, 2); scene.add(pL1);

    // States: normal (blue), syncing (green), processing (amber)
    let currentState = navigator.onLine ? 'normal' : 'offline';
    window.setStarState = function(state) {
        if (state === 'live') state = 'normal';
        currentState = state;
        let col = 0x3b82f6; // blue
        if (state === 'offline') { col = 0x64748b; }
        else if (state === 'syncing') { col = 0x10b981; } // green
        else if (state === 'processing') { col = 0xf59e0b; } // amber
        
        // Update Edge, Rings, Particles, Light colors
        matEdges.color.setHex(col);
        matRing1.color.setHex(col);
        matRing2.color.setHex(col);
        matRing3.color.setHex(col);
        pMat.color.setHex(col);
        pL1.color.setHex(col);

        const el = document.getElementById('sync-status');
        if (el) {
            if (state === 'normal') el.textContent = '● SYSTEM ONLINE';
            else if (state === 'offline') el.textContent = '◑ OFFLINE-READY';
            else if (state === 'syncing') el.textContent = '▣ DB SYNC ...';
            else el.textContent = '◐ PROCESSING';
        }
    };
    
    window.addEventListener('online', () => { if(currentState !== 'processing' && currentState !== 'syncing') setStarState('normal'); });
    window.addEventListener('offline', () => { if(currentState !== 'processing') setStarState('offline'); });
    setStarState(currentState);

    let t = 0;
    function animate() {
        requestAnimationFrame(animate);
        t += 0.016;
        
        // Rotation
        starCore.rotation.y += 0.01;
        starCore.rotation.x += 0.005;
        starCrystal.rotation.y -= 0.005;
        starCrystal.rotation.z += 0.01;
        r1.rotation.y += 0.02;
        r2.rotation.y += 0.015;
        r2.rotation.x += 0.005;
        r3.rotation.z += 0.008;
        if(scene.userData.r4) {
            scene.userData.r4.rotation.x -= 0.012;
            scene.userData.r4.rotation.y += 0.006;
        }

        // Pulse
        const pulse = 1 + Math.sin(t * 2) * 0.04;
        starCore.scale.setScalar(pulse);
        starCrystal.scale.setScalar(1 + Math.sin(t * 1.5) * 0.02);
        
        // Particles
        const positions = pGeo.attributes.position.array;
        for(let i=0; i<pCount; i++) {
            positions[i*3 + 1] += 0.015; // move up
            if (positions[i*3 + 1] > 2.5) {
                positions[i*3 + 1] = -2.5;
                positions[i*3] = (Math.random() - 0.5) * 4;
                positions[i*3 + 2] = (Math.random() - 0.5) * 4;
            }
        }
        pGeo.attributes.position.needsUpdate = true;
        
        // Scan line pulse
        matRing1.opacity = 0.2 + Math.sin(t * 6) * 0.3;

        renderer.render(scene, camera);
    }
    animate();
}

/* ---- Ambient Canvas BG ---- */
function initBgCanvas() {
    const cvs = document.getElementById('bg-canvas');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    let W, H;

    const ORBS = [
        { rx: 0.15, ry: 0.25, r: 0.38, c: '#1d4ed8', spd: 0.00035 },
        { rx: 0.82, ry: 0.72, r: 0.42, c: '#7c3aed', spd: 0.00028 },
        { rx: 0.5, ry: 0.5, r: 0.28, c: '#0e7490', spd: 0.00055 },
        { rx: 0.1, ry: 0.85, r: 0.22, c: '#065f46', spd: 0.00042 },
    ];
    let t = 0;

    function resize() {
        W = cvs.width = window.innerWidth;
        H = cvs.height = window.innerHeight;
    }

    function draw() {
        t++;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#080810'; ctx.fillRect(0, 0, W, H);
        ORBS.forEach(o => {
            const x = W * (o.rx + Math.sin(t * o.spd * 1.2) * 0.06);
            const y = H * (o.ry + Math.cos(t * o.spd) * 0.06);
            const r = Math.min(W, H) * o.r;
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, o.c + '32');
            g.addColorStop(1, o.c + '00');
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = g; ctx.fill();
        });
        requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    resize(); draw();
}
