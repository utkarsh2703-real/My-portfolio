import * as THREE from './vendor/three.module.min.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvases = document.querySelectorAll('.portfolio-engine-canvas');

function getScrollProgress() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, window.scrollY / maxScroll));
}

function makeLabelTexture(title, subtitle, accent) {
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 720;
    labelCanvas.height = 280;
    const ctx = labelCanvas.getContext('2d');

    ctx.clearRect(0, 0, labelCanvas.width, labelCanvas.height);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
    ctx.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, labelCanvas.width - 16, labelCanvas.height - 16);

    ctx.fillStyle = '#16201d';
    ctx.font = '700 58px Courier New, monospace';
    ctx.fillText(title, 44, 112);
    ctx.fillStyle = 'rgba(22, 32, 29, 0.68)';
    ctx.font = '700 30px Courier New, monospace';
    ctx.fillText(subtitle, 44, 178);

    ctx.fillStyle = accent;
    ctx.fillRect(44, 218, 210, 10);

    const texture = new THREE.CanvasTexture(labelCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function buildScene(canvas) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
    const baseCameraY = 3.9;
    const baseCameraZ = 7.4;
    camera.position.set(0, baseCameraY, baseCameraZ);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const root = new THREE.Group();
    root.scale.setScalar(1);
    root.rotation.x = -0.08;
    scene.add(root);

    const grid = new THREE.GridHelper(7.4, 28, 0xf0d58b, 0x3d5750);
    grid.position.y = -1.1;
    grid.material.transparent = true;
    grid.material.opacity = 0.38;
    root.add(grid);

    const chip = new THREE.Mesh(
        new THREE.CylinderGeometry(1.08, 1.08, 0.34, 6, 1, false),
        new THREE.MeshStandardMaterial({
            color: 0x16201d,
            emissive: 0x132b25,
            emissiveIntensity: 0.5,
            roughness: 0.28,
            metalness: 0.7
        })
    );
    chip.position.y = -0.34;
    chip.rotation.y = Math.PI / 6;
    root.add(chip);

    const chipEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(chip.geometry),
        new THREE.LineBasicMaterial({ color: 0xf0d58b, transparent: true, opacity: 0.7 })
    );
    chipEdges.position.copy(chip.position);
    chipEdges.rotation.copy(chip.rotation);
    root.add(chipEdges);

    const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.74, 1),
        new THREE.MeshPhysicalMaterial({
            color: 0xf0d58b,
            roughness: 0.08,
            metalness: 0.16,
            transmission: 0.38,
            thickness: 0.7,
            clearcoat: 1,
            clearcoatRoughness: 0.12
        })
    );
    core.position.y = 0.34;
    root.add(core);

    const glyphTexture = makeLabelTexture('V', 'VOXIS CORE', '#f0d58b');
    const glyph = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glyphTexture,
        transparent: true,
        opacity: 0.92
    }));
    glyph.position.set(0, 1.74, 0);
    glyph.scale.set(1.28, 0.5, 1);
    root.add(glyph);

    const barGeometry = new THREE.BoxGeometry(0.18, 1, 0.18);
    const barMaterial = new THREE.MeshStandardMaterial({
        color: 0x8ee2c6,
        emissive: 0x28836f,
        emissiveIntensity: 0.34,
        roughness: 0.28,
        metalness: 0.24
    });
    const bars = [];
    for (let i = 0; i < 14; i += 1) {
        const bar = new THREE.Mesh(barGeometry, barMaterial.clone());
        bar.position.set(-1.8 + i * 0.28, -0.98, 1.9);
        bar.userData = { phase: i * 0.58, base: 0.18 + (i % 5) * 0.04 };
        root.add(bar);
        bars.push(bar);
    }

    const moduleData = [
        ['VOXIS', 'AI CFO for small business', '#f0d58b', 0],
        ['AI/ML', 'models into products', '#8ee2c6', Math.PI * 0.5],
        ['SECURITY', 'systems under pressure', '#e85e49', Math.PI],
        ['ENGINEERING', 'hardware + software thinking', '#7aa7ff', Math.PI * 1.5]
    ];

    const modules = moduleData.map(([title, subtitle, color, angle]) => {
        const texture = makeLabelTexture(title, subtitle, color);
        const card = new THREE.Mesh(
            new THREE.PlaneGeometry(1.7, 0.66),
            new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide })
        );
        const glow = new THREE.Mesh(
            new THREE.PlaneGeometry(1.86, 0.78),
            new THREE.MeshBasicMaterial({
                color: new THREE.Color(color),
                transparent: true,
                opacity: 0.16,
                side: THREE.DoubleSide
            })
        );
        const group = new THREE.Group();
        group.add(glow);
        group.add(card);
        group.userData = { angle, radius: 2.85, speed: 0.16 };
        root.add(group);
        return group;
    });

    const helixPoints = [];
    for (let i = 0; i < 160; i += 1) {
        const a = i * 0.26;
        const y = -1.12 + i * 0.014;
        const r = 1.42 + Math.sin(i * 0.18) * 0.18;
        helixPoints.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const helix = new THREE.Points(
        new THREE.BufferGeometry().setFromPoints(helixPoints),
        new THREE.PointsMaterial({
            color: 0xfffaf0,
            size: 0.04,
            transparent: true,
            opacity: 0.68
        })
    );
    root.add(helix);

    const scan = new THREE.Mesh(
        new THREE.PlaneGeometry(6.4, 0.08),
        new THREE.MeshBasicMaterial({
            color: 0x8ee2c6,
            transparent: true,
            opacity: 0.32,
            side: THREE.DoubleSide
        })
    );
    scan.rotation.x = -Math.PI / 2;
    scan.position.y = -1.04;
    root.add(scan);

    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(moduleData.length * 2 * 3);
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const connections = new THREE.LineSegments(
        lineGeometry,
        new THREE.LineBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: 0.18 })
    );
    root.add(connections);

    scene.add(new THREE.AmbientLight(0xfffaf0, 0.95));
    const key = new THREE.PointLight(0xf0d58b, 20, 18);
    key.position.set(3.2, 4.5, 4.8);
    scene.add(key);
    const rim = new THREE.PointLight(0x8ee2c6, 16, 16);
    rim.position.set(-4, 2.1, 3.2);
    scene.add(rim);

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const width = Math.max(1, Math.floor(rect.width));
        const height = Math.max(1, Math.floor(rect.height));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    }

    function updateConnections() {
        modules.forEach((module, index) => {
            const offset = index * 6;
            linePositions[offset] = 0;
            linePositions[offset + 1] = 0.2;
            linePositions[offset + 2] = 0;
            linePositions[offset + 3] = module.position.x;
            linePositions[offset + 4] = module.position.y;
            linePositions[offset + 5] = module.position.z;
        });
        lineGeometry.attributes.position.needsUpdate = true;
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas.parentElement);
    resize();

    function render(time = 0) {
        const t = time * 0.001;
        const scroll = getScrollProgress();
        root.rotation.y = Math.sin(t * 0.18) * 0.18 + (scroll - 0.5) * 0.26;
        root.rotation.z = (scroll - 0.5) * 0.08;
        camera.position.y = baseCameraY + scroll * 0.42;
        camera.position.z = baseCameraZ - scroll * 0.7;
        camera.lookAt(0, 0.25 + scroll * 0.26, 0);
        core.rotation.x = t * 0.48;
        core.rotation.y = t * 0.7;
        chip.rotation.y = Math.PI / 6 + t * 0.12;
        chipEdges.rotation.copy(chip.rotation);
        helix.rotation.y = -t * 0.34;
        scan.position.z = Math.sin(t * 0.8) * 2.6;

        bars.forEach((bar) => {
            const height = bar.userData.base + Math.abs(Math.sin(t * 1.2 + bar.userData.phase)) * 1.05;
            bar.scale.y = height;
            bar.position.y = -1.02 + height * 0.5;
        });

        modules.forEach((module, index) => {
            const angle = module.userData.angle + t * module.userData.speed;
            const radius = module.userData.radius;
            module.position.set(
                Math.cos(angle) * radius,
                0.48 + Math.sin(t * 0.9 + index) * 0.28,
                Math.sin(angle) * radius
            );
            module.lookAt(camera.position);
        });
        glyph.lookAt(camera.position);
        updateConnections();

        renderer.render(scene, camera);
        if (!reduceMotion) {
            requestAnimationFrame(render);
        }
    }

    render();
}

canvases.forEach(buildScene);
