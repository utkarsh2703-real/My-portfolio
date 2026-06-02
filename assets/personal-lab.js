import * as THREE from './vendor/three.module.min.js';

const canvas = document.querySelector('.personal-lab-canvas');
const caption = document.querySelector('.personal-lab-caption strong');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function makePortalTexture(title, subtitle, accent) {
    const c = document.createElement('canvas');
    c.width = 680;
    c.height = 360;
    const ctx = c.getContext('2d');

    ctx.fillStyle = 'rgba(255, 250, 240, 0.94)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, c.width - 24, c.height - 24);

    ctx.fillStyle = '#16201d';
    ctx.font = '700 62px Courier New, monospace';
    ctx.fillText(title, 44, 120);
    ctx.fillStyle = 'rgba(22, 32, 29, 0.66)';
    ctx.font = '700 28px Courier New, monospace';
    wrapText(ctx, subtitle, 44, 188, 540, 40);

    ctx.fillStyle = accent;
    ctx.fillRect(44, 300, 220, 10);

    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    words.forEach((word) => {
        const test = `${line}${word} `;
        if (ctx.measureText(test).width > maxWidth && line) {
            ctx.fillText(line, x, y);
            line = `${word} `;
            y += lineHeight;
        } else {
            line = test;
        }
    });
    ctx.fillText(line, x, y);
}

function makeGlowMaterial(color, opacity = 0.18) {
    return new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
        depthWrite: false
    });
}

if (canvas) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 120);
    camera.position.set(0, 2.6, 7.6);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const root = new THREE.Group();
    scene.add(root);

    const pointer = new THREE.Vector2(0, 0);
    const targetPointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let activeIndex = 0;
    let hoverIndex = -1;

    const modes = [
        {
            title: 'BOOKS',
            subtitle: 'shelves of ideas that change how I build',
            caption: 'Books / Reading list',
            color: '#f0d58b',
            angle: -Math.PI * 0.55
        },
        {
            title: 'QUOTES',
            subtitle: 'small sentences that keep echoing',
            caption: 'Quotes / Saved lines',
            color: '#8ee2c6',
            angle: 0
        },
        {
            title: 'IDEAS',
            subtitle: 'loose notes before they become projects',
            caption: 'Ideas / Life notes',
            color: '#e85e49',
            angle: Math.PI * 0.55
        }
    ];

    const constellation = new THREE.Group();
    root.add(constellation);

    const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.82, 2),
        new THREE.MeshPhysicalMaterial({
            color: 0xfffaf0,
            roughness: 0.12,
            metalness: 0.18,
            transmission: 0.45,
            thickness: 0.9,
            clearcoat: 1,
            clearcoatRoughness: 0.12
        })
    );
    core.position.y = 0.16;
    constellation.add(core);

    const coreWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.9, 1)),
        new THREE.LineBasicMaterial({ color: 0xf0d58b, transparent: true, opacity: 0.72 })
    );
    coreWire.position.copy(core.position);
    constellation.add(coreWire);

    const portalGeometry = new THREE.PlaneGeometry(1.55, 0.82);
    const glowGeometry = new THREE.PlaneGeometry(1.78, 1.02);
    const portals = modes.map((mode, index) => {
        const group = new THREE.Group();
        const glow = new THREE.Mesh(glowGeometry, makeGlowMaterial(mode.color, 0.16));
        const portal = new THREE.Mesh(
            portalGeometry,
            new THREE.MeshBasicMaterial({
                map: makePortalTexture(mode.title, mode.subtitle, mode.color),
                transparent: true,
                side: THREE.DoubleSide
            })
        );
        group.add(glow, portal);
        group.userData = { index, baseAngle: mode.angle, radius: 2.65 };
        portal.userData = { index };
        constellation.add(group);
        return { group, portal, glow };
    });

    const nodePositions = [];
    for (let i = 0; i < 54; i += 1) {
        const angle = i * 0.72;
        const radius = 1.2 + (i % 7) * 0.18;
        nodePositions.push(new THREE.Vector3(
            Math.cos(angle) * radius,
            -0.9 + (i % 9) * 0.22,
            Math.sin(angle) * radius
        ));
    }

    const nodes = new THREE.Points(
        new THREE.BufferGeometry().setFromPoints(nodePositions),
        new THREE.PointsMaterial({
            color: 0xfffaf0,
            size: 0.045,
            transparent: true,
            opacity: 0.6
        })
    );
    constellation.add(nodes);

    const linePositions = [];
    nodePositions.forEach((point, index) => {
        const next = nodePositions[(index + 9) % nodePositions.length];
        linePositions.push(point.x, point.y, point.z, next.x, next.y, next.z);
    });
    const lines = new THREE.LineSegments(
        new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3)),
        new THREE.LineBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: 0.12 })
    );
    constellation.add(lines);

    const shardGeometry = new THREE.BoxGeometry(0.18, 0.03, 0.42);
    const shards = [];
    for (let i = 0; i < 32; i += 1) {
        const color = modes[i % modes.length].color;
        const shard = new THREE.Mesh(
            shardGeometry,
            new THREE.MeshStandardMaterial({
                color: new THREE.Color(color),
                emissive: new THREE.Color(color),
                emissiveIntensity: 0.18,
                roughness: 0.42,
                metalness: 0.12
            })
        );
        const angle = i * 0.55;
        const radius = 1.55 + (i % 5) * 0.25;
        shard.position.set(Math.cos(angle) * radius, -0.95 + (i % 8) * 0.24, Math.sin(angle) * radius);
        shard.rotation.set(i * 0.18, i * 0.27, i * 0.12);
        shard.userData = { angle, radius, phase: i * 0.43 };
        constellation.add(shard);
        shards.push(shard);
    }

    const floor = new THREE.Mesh(
        new THREE.RingGeometry(1.1, 3.25, 96),
        new THREE.MeshBasicMaterial({
            color: 0x8ee2c6,
            transparent: true,
            opacity: 0.1,
            side: THREE.DoubleSide
        })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.1;
    root.add(floor);

    scene.add(new THREE.AmbientLight(0xfffaf0, 0.85));
    const key = new THREE.PointLight(0xf0d58b, 14, 14);
    key.position.set(2.8, 3.2, 4.6);
    scene.add(key);
    const rim = new THREE.PointLight(0x8ee2c6, 14, 14);
    rim.position.set(-3.6, 1.8, 3.4);
    scene.add(rim);

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const width = Math.max(1, Math.floor(rect.width));
        const height = Math.max(1, Math.floor(rect.height));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    }

    function setActive(index) {
        activeIndex = index;
        if (caption) caption.textContent = modes[index].caption;
    }

    function updatePointer(event) {
        const rect = canvas.getBoundingClientRect();
        targetPointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        targetPointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    }

    canvas.addEventListener('pointermove', (event) => {
        updatePointer(event);
        raycaster.setFromCamera(targetPointer, camera);
        const hits = raycaster.intersectObjects(portals.map((item) => item.portal), false);
        hoverIndex = hits.length ? hits[0].object.userData.index : -1;
    });

    canvas.addEventListener('pointerleave', () => {
        hoverIndex = -1;
        targetPointer.set(0, 0);
    });

    canvas.addEventListener('click', () => {
        setActive(hoverIndex >= 0 ? hoverIndex : (activeIndex + 1) % modes.length);
    });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas.parentElement);
    resize();
    setActive(0);

    function render(time = 0) {
        const t = time * 0.001;
        pointer.lerp(targetPointer, 0.06);
        camera.position.x = pointer.x * 0.55;
        camera.position.y = 2.6 + pointer.y * 0.32;
        camera.lookAt(pointer.x * 0.25, pointer.y * 0.16, 0);

        constellation.rotation.y = t * 0.13 + pointer.x * 0.22;
        constellation.rotation.x = pointer.y * 0.1;
        core.rotation.x = t * 0.5;
        core.rotation.y = t * 0.74;
        coreWire.rotation.copy(core.rotation);
        nodes.rotation.y = -t * 0.11;
        lines.rotation.y = -t * 0.11;
        floor.rotation.z = t * 0.16;

        portals.forEach(({ group, glow }, index) => {
            const mode = modes[index];
            const angle = group.userData.baseAngle + t * 0.18;
            const active = index === activeIndex;
            const hovered = index === hoverIndex;
            const radius = group.userData.radius - (active ? 0.32 : 0);
            group.position.set(
                Math.sin(angle) * radius,
                0.22 + Math.sin(t * 1.1 + index) * 0.16 + (active ? 0.16 : 0),
                Math.cos(angle) * radius
            );
            group.lookAt(camera.position);
            const scale = active ? 1.24 : hovered ? 1.14 : 1;
            group.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.08);
            glow.material.opacity = active ? 0.34 : hovered ? 0.28 : 0.13;
            glow.material.color.set(mode.color);
        });

        shards.forEach((shard, index) => {
            const modeBoost = index % modes.length === activeIndex ? 0.18 : 0;
            const angle = shard.userData.angle + t * (0.18 + modeBoost);
            shard.position.x = Math.cos(angle) * shard.userData.radius;
            shard.position.z = Math.sin(angle) * shard.userData.radius;
            shard.position.y = -0.95 + (index % 8) * 0.24 + Math.sin(t * 1.4 + shard.userData.phase) * 0.08;
            shard.rotation.x += 0.004 + modeBoost * 0.01;
            shard.rotation.y += 0.006;
        });

        renderer.render(scene, camera);
        if (!reduceMotion) requestAnimationFrame(render);
    }

    render();
}
