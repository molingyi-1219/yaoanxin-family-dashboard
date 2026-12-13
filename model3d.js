(() => {
  'use strict';

  const section = document.createElement('section');
  section.className = 'model3d-device-map';
  section.id = 'deviceMap';
  section.setAttribute('aria-labelledby', 'model3dTitle');
  section.innerHTML = `
    <div class="model3d-copy">
      <p class="eyebrow">SMART DISPENSER · 3D MODEL</p>
      <h2 id="model3dTitle">药安心 · 智能药盒</h2>
      <p>这不是产品照片，而是可以实时交互的三维模型。拖动模型可 360° 查看外观，滚轮或按钮可缩放；点击三个药仓即可拉开抽屉，查看当前药盒中的药品与库存。</p>
      <div class="model3d-note"><i></i> 三维产品演示 · 不连接真实硬件</div>
    </div>
    <div class="model3d-view">
      <div class="model3d-stage" id="model3dStage" aria-label="可旋转、缩放并打开抽屉的智能药盒三维模型">
        <div class="model3d-badge">拖动旋转 · 滚轮缩放 · 点击药仓</div>
        <div class="model3d-loading" id="model3dLoading" role="status">正在加载三维模型…</div>
      </div>
      <div class="model3d-toolbar">
        <div class="model3d-toolbar-group">
          <button type="button" id="model3dReset">重置视角</button>
          <button type="button" id="model3dZoomOut" aria-label="缩小模型">−</button>
          <button type="button" id="model3dZoomIn" aria-label="放大模型">＋</button>
        </div>
        <button type="button" class="structure-toggle" id="model3dStructure" aria-pressed="false">查看内部结构</button>
      </div>
      <div class="model3d-quick" aria-label="选择药仓">
        <button type="button" data-model-drawer="A" aria-expanded="false">A · 左侧药仓</button>
        <button type="button" data-model-drawer="B" aria-expanded="false">B · 中间药仓</button>
        <button type="button" data-model-drawer="C" aria-expanded="false">C · 右侧药仓</button>
      </div>
      <div class="model3d-contents" id="model3dContents" aria-live="polite" aria-atomic="true"><p>选择一个药仓，查看格内药品。</p></div>
      <p id="deviceCaption" class="section-subline" style="margin:9px 2px 0">选择一种药品，可在三维模型中定位对应药仓。</p>
    </div>`;
  document.querySelector('.photo-device-map')?.remove();
  document.querySelector('.device-map')?.remove();
  document.querySelector('.content-grid')?.after(section);

  const stage = section.querySelector('#model3dStage');
  const loading = section.querySelector('#model3dLoading');
  const contents = section.querySelector('#model3dContents');
  const caption = section.querySelector('#deviceCaption');
  const activeBox = () => window.yaoanxinGetActiveBox?.() || { id: '', medicines: [] };
  const groupForSlot = slot => String(slot || '').trim().toUpperCase().startsWith('A') ? 'A' :
    String(slot || '').trim().toUpperCase().startsWith('B') ? 'B' : 'C';
  const defaults = { A: ['A1', 'A2'], B: ['B1', 'B2'], C: ['C3', 'D1'] };
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  async function start() {
    try {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xeaf3f0);
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      const initialCamera = new THREE.Vector3(7.1, 5.0, 8.8);
      camera.position.copy(initialCamera);
      camera.lookAt(0, 1.85, 0);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.setAttribute('aria-label', '药安心智能药盒三维模型，可拖动旋转');
      stage.insertBefore(renderer.domElement, loading);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 1.9, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.065;
      controls.enablePan = false;
      controls.minDistance = 5.4;
      controls.maxDistance = 13.5;
      controls.minPolarAngle = 0.38;
      controls.maxPolarAngle = 1.48;
      controls.update();

      scene.add(new THREE.HemisphereLight(0xf5fffc, 0x718b84, 2.05));
      const keyLight = new THREE.DirectionalLight(0xfff7e9, 3.1);
      keyLight.position.set(5, 8, 6);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -7;
      keyLight.shadow.camera.right = 7;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
      scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight(0xd6f5ef, 1.25);
      fillLight.position.set(-5, 4, -4);
      scene.add(fillLight);
      const rimLight = new THREE.PointLight(0xffe6c4, 55, 13);
      rimLight.position.set(-3, 4, 4);
      scene.add(rimLight);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200),
        new THREE.MeshStandardMaterial({ color: 0xeaf3f0, roughness: 0.92 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.03;
      floor.receiveShadow = true;
      scene.add(floor);

      const model = new THREE.Group();
      scene.add(model);
      const mat = {
        teal: new THREE.MeshStandardMaterial({ color: 0x43877f, roughness: 0.31, metalness: 0.08 }),
        tealDark: new THREE.MeshStandardMaterial({ color: 0x245d5b, roughness: 0.42, metalness: 0.12 }),
        tealLight: new THREE.MeshStandardMaterial({ color: 0x8dbeb1, roughness: 0.35 }),
        ceramic: new THREE.MeshPhysicalMaterial({ color: 0xf7f5ec, roughness: 0.2, metalness: 0.02, clearcoat: 0.55, clearcoatRoughness: 0.18 }),
        ceramicShade: new THREE.MeshStandardMaterial({ color: 0xe2eae3, roughness: 0.26 }),
        brass: new THREE.MeshStandardMaterial({ color: 0xc99b61, roughness: 0.25, metalness: 0.72 }),
        wood: new THREE.MeshStandardMaterial({ color: 0xb98a5b, roughness: 0.36, metalness: 0.04 }),
        screen: new THREE.MeshStandardMaterial({ color: 0x102e38, roughness: 0.22, metalness: 0.12 }),
        tray: new THREE.MeshStandardMaterial({ color: 0x244f4c, roughness: 0.5 }),
        pcb: new THREE.MeshStandardMaterial({ color: 0x236b58, roughness: 0.48 }),
        battery: new THREE.MeshStandardMaterial({ color: 0xd7ded8, roughness: 0.4 }),
        pillWhite: new THREE.MeshStandardMaterial({ color: 0xf4f1e5, roughness: 0.25 }),
        pillPeach: new THREE.MeshStandardMaterial({ color: 0xe9b77e, roughness: 0.3 }),
        pillMint: new THREE.MeshStandardMaterial({ color: 0x9bcfc0, roughness: 0.3 })
      };

      function rounded(parent, w, h, d, radius, material, x, y, z) {
        const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, radius), material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
      }
      function cylinder(parent, radiusTop, radiusBottom, height, material, x, y, z, radial = 48) {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radial), material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
      }
      function tube(parent, points, radius, material, segments = 48) {
        const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
        const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 12, false), material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
      }
      function textTexture(label) {
        const canvas = document.createElement('canvas');
        canvas.width = 256; canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#52756e';
        ctx.font = 'bold 72px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 128, 65);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
      }

      // Main teal cabinet and its rounded trim.
      const shellMaterial = mat.teal.clone();
      const shell = rounded(model, 4.85, 1.62, 2.72, 0.18, shellMaterial, 0, 0.91, 0);
      rounded(model, 4.93, 0.12, 2.79, 0.055, mat.tealLight, 0, 1.76, 0);
      rounded(model, 4.58, 0.055, 2.52, 0.025, mat.tealDark, 0, 0.105, 0);
      for (const x of [-1.95, 1.95]) {
        for (const z of [-0.98, 0.98]) cylinder(model, 0.13, 0.15, 0.18, mat.tealDark, x, 0.02, z, 28);
      }
      // Front display.
      rounded(model, 0.92, 0.28, 0.055, 0.055, mat.brass, 0, 1.46, 1.39);
      rounded(model, 0.84, 0.205, 0.035, 0.035, mat.screen, 0, 1.47, 1.425);
      const displayCanvas = document.createElement('canvas');
      displayCanvas.width = 512; displayCanvas.height = 128;
      const displayCtx = displayCanvas.getContext('2d');
      displayCtx.fillStyle = '#102e38'; displayCtx.fillRect(0, 0, 512, 128);
      displayCtx.fillStyle = '#b9f0d9'; displayCtx.font = 'bold 68px monospace';
      displayCtx.textAlign = 'center'; displayCtx.textBaseline = 'middle';
      displayCtx.fillText('20:00', 256, 62);
      const displayTexture = new THREE.CanvasTexture(displayCanvas);
      displayTexture.colorSpace = THREE.SRGBColorSpace;
      const displayFace = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.16), new THREE.MeshBasicMaterial({ map: displayTexture }));
      displayFace.position.set(0, 1.47, 1.449);
      model.add(displayFace);
      for (let i = 0; i < 3; i++) {
        const indicator = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: i === 2 ? 0x63d9a7 : 0xd6bd82, emissive: i === 2 ? 0x176b4e : 0x34230d, emissiveIntensity: 0.4 }));
        indicator.position.set(0.52 + i * 0.13, 1.46, 1.43);
        model.add(indicator);
      }

      // Three pull-out medicine drawers, each with a visible tray and pills.
      const drawers = {};
      const drawerSpecs = [
        { id: 'A', x: -1.55, slots: ['A1', 'A2'] },
        { id: 'B', x: 0, slots: ['B1', 'B2'] },
        { id: 'C', x: 1.55, slots: ['C3', 'D1'] }
      ];
      for (const spec of drawerSpecs) {
        const root = new THREE.Group();
        root.position.set(spec.x, 0.79, 0.82);
        root.userData.drawerId = spec.id;
        model.add(root);
        const trayBase = rounded(root, 1.34, 0.11, 1.12, 0.045, mat.tray, 0, -0.31, 0.02);
        rounded(root, 0.09, 0.25, 1.08, 0.035, mat.tealDark, -0.63, -0.16, -0.01);
        rounded(root, 0.09, 0.25, 1.08, 0.035, mat.tealDark, 0.63, -0.16, -0.01);
        rounded(root, 1.25, 0.25, 0.09, 0.03, mat.tealDark, 0, -0.16, -0.50);
        rounded(root, 1.25, 0.25, 0.09, 0.03, mat.tealDark, 0, -0.16, 0.48);
        const frontMaterial = mat.ceramic.clone();
        const front = rounded(root, 1.39, 0.91, 0.16, 0.085, frontMaterial, 0, 0, 0.65);
        rounded(root, 0.52, 0.09, 0.085, 0.04, mat.brass, 0, 0.02, 0.755);
        rounded(root, 0.12, 0.08, 0.09, 0.035, mat.brass, -0.58, 0.02, 0.73);
        rounded(root, 0.12, 0.08, 0.09, 0.035, mat.brass, 0.58, 0.02, 0.73);
        const label = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.09), new THREE.MeshBasicMaterial({ map: textTexture(spec.id), transparent: true }));
        label.position.set(0, 0.28, 0.736);
        root.add(label);
        const pillMaterials = [mat.pillWhite, mat.pillPeach, mat.pillMint, mat.pillWhite, mat.pillPeach, mat.pillMint];
        for (let i = 0; i < 6; i++) {
          const pill = rounded(root, 0.25, 0.095, 0.12, 0.045, pillMaterials[i], -0.39 + (i % 3) * 0.39, -0.245, -0.31 + Math.floor(i / 3) * 0.36);
          pill.rotation.y = (i % 2 ? 0.22 : -0.18);
        }
        root.traverse(child => { if (child.isMesh) child.userData.drawerId = spec.id; });
        drawers[spec.id] = { root, front, frontMaterial, baseZ: 0.82, targetZ: 0, slots: spec.slots };
      }

      // Teapot base, ceramic vessel, spout, wooden arch handle and lid.
      cylinder(model, 0.92, 0.98, 0.13, mat.tealDark, 0, 1.88, -0.08);
      cylinder(model, 0.86, 0.90, 0.045, mat.brass, 0, 1.965, -0.08);
      const potPoints = [
        new THREE.Vector2(0, 0), new THREE.Vector2(0.54, 0), new THREE.Vector2(0.79, 0.13),
        new THREE.Vector2(0.96, 0.43), new THREE.Vector2(1.02, 0.82), new THREE.Vector2(0.99, 1.13),
        new THREE.Vector2(0.84, 1.43), new THREE.Vector2(0.58, 1.59), new THREE.Vector2(0.0, 1.62)
      ];
      const pot = new THREE.Mesh(new THREE.LatheGeometry(potPoints, 72), mat.ceramic);
      pot.position.set(0, 1.98, -0.08);
      pot.castShadow = true; pot.receiveShadow = true; model.add(pot);
      cylinder(model, 0.62, 0.66, 0.075, mat.ceramicShade, 0, 3.59, -0.08);
      cylinder(model, 0.55, 0.59, 0.045, mat.ceramic, 0, 3.64, -0.08);
      const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 24), mat.ceramic);
      lidKnob.scale.set(1, 0.72, 1); lidKnob.position.set(0, 3.76, -0.08); lidKnob.castShadow = true; model.add(lidKnob);
      tube(model, [[-0.78, 2.86, 0.02], [-1.08, 2.94, 0.1], [-1.32, 3.12, 0.16], [-1.56, 3.34, 0.16]], 0.17, mat.ceramic, 40);
      const spoutTip = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 12, 32), mat.ceramicShade);
      spoutTip.position.set(-1.56, 3.34, 0.16); spoutTip.rotation.y = Math.PI / 2; spoutTip.rotation.z = -0.35; model.add(spoutTip);
      tube(model, [[-0.55, 3.12, -0.2], [-0.7, 3.55, -0.22], [-0.47, 3.91, -0.22], [0.28, 3.94, -0.22], [0.66, 3.57, -0.2], [0.58, 3.12, -0.18]], 0.095, mat.wood, 64);
      tube(model, [[-0.55, 3.12, -0.25], [-0.7, 3.55, -0.27], [-0.47, 3.91, -0.27], [0.28, 3.94, -0.27], [0.66, 3.57, -0.25], [0.58, 3.12, -0.23]], 0.025, mat.brass, 64);

      // Internal components, revealed by the structure switch.
      const internals = new THREE.Group();
      internals.visible = false;
      model.add(internals);
      rounded(internals, 1.45, 0.12, 0.88, 0.04, mat.pcb, -0.1, 0.72, -0.16);
      rounded(internals, 0.75, 0.28, 0.62, 0.07, mat.battery, 1.42, 0.69, -0.15);
      rounded(internals, 0.48, 0.2, 0.48, 0.06, mat.screen, -1.52, 0.72, -0.16);
      for (let i = 0; i < 5; i++) {
        const chip = rounded(internals, 0.16, 0.06, 0.16, 0.025, mat.brass, -0.58 + i * 0.25, 0.82, -0.12);
      }
      cylinder(internals, 0.22, 0.22, 0.08, mat.screen, -1.52, 0.91, -0.16, 36);
      const wireMaterial = new THREE.MeshStandardMaterial({ color: 0xd9b36f, roughness: 0.35, metalness: 0.3 });
      tube(internals, [[-0.9, 0.78, -0.1], [-0.7, 0.95, 0.1], [-0.3, 0.88, 0.12], [0.25, 0.9, 0.1], [0.9, 0.76, -0.1]], 0.025, wireMaterial, 32);

      let selected = null;
      let structureMode = false;
      let lastBoxId = activeBox().id;
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let pointerDown = null;

      function medicinesFor(id) {
        return (activeBox().medicines || []).filter(m => groupForSlot(m.slot) === id);
      }
      function renderContents() {
        contents.replaceChildren();
        if (!selected) {
          contents.append(make('p', '選擇一個藥仓，查看格內藥品與庫存。'));
          return;
        }
        const meds = medicinesFor(selected);
        contents.append(make('strong', selected + ' 药仓 · ' + (drawers[selected].root.position.z > 1.2 ? '已拉开' : '已定位')));
        const list = make('ul', '');
        const slots = [...new Set([...defaults[selected], ...meds.map(m => String(m.slot || '').toUpperCase())])];
        for (const slot of slots) {
          const matches = meds.filter(m => String(m.slot || '').toUpperCase() === slot);
          const row = make('li', '');
          row.append(make('b', slot));
          row.append(make('span', matches.length ? matches.map(m => m.name + ' · 余 ' + m.count + ' 片/粒').join('；') : '空格'));
          if (matches.some(m => Number(m.count) <= Number(m.threshold))) row.append(make('small', '低库存', 'low-stock'));
          list.append(row);
        }
        contents.append(list);
      }
      function setOpen(id) {
        selected = selected === id ? null : id;
        for (const key of Object.keys(drawers)) {
          drawers[key].targetZ = selected === key ? 0.68 : 0;
        }
        section.querySelectorAll('[data-model-drawer]').forEach(button => {
          button.setAttribute('aria-expanded', String(button.dataset.modelDrawer === selected));
        });
        renderContents();
      }
      function highlight(slotName) {
        const key = groupForSlot(slotName);
        for (const id of Object.keys(drawers)) {
          const active = id === key;
          drawers[id].frontMaterial.emissive = new THREE.Color(active ? 0x2caa91 : 0x000000);
          drawers[id].frontMaterial.emissiveIntensity = active ? 0.22 : 0;
        }
        caption.textContent = slotName ? ('已定位 ' + slotName + ' 格：' + ((activeBox().medicines || []).find(m => String(m.slot).toUpperCase() === String(slotName).toUpperCase())?.name || '当前未放置药品')) : '选择一种药品，可在三维模型中定位对应药仓。';
      }

      section.querySelectorAll('[data-model-drawer]').forEach(button => {
        button.addEventListener('click', () => setOpen(button.dataset.modelDrawer));
      });
      section.querySelector('#model3dReset').addEventListener('click', () => {
        camera.position.copy(initialCamera); controls.target.set(0, 1.9, 0); controls.update();
        model.rotation.set(0, 0, 0);
      });
      section.querySelector('#model3dZoomIn').addEventListener('click', () => {
        camera.position.sub(controls.target).multiplyScalar(0.88).add(controls.target); controls.update();
      });
      section.querySelector('#model3dZoomOut').addEventListener('click', () => {
        camera.position.sub(controls.target).multiplyScalar(1.13).add(controls.target); controls.update();
      });
      section.querySelector('#model3dStructure').addEventListener('click', event => {
        structureMode = !structureMode;
        internals.visible = structureMode;
        shellMaterial.transparent = structureMode;
        shellMaterial.opacity = structureMode ? 0.2 : 1;
        shellMaterial.depthWrite = !structureMode;
        event.currentTarget.textContent = structureMode ? '返回产品外观' : '查看内部结构';
        event.currentTarget.setAttribute('aria-pressed', String(structureMode));
        for (const id of Object.keys(drawers)) drawers[id].targetZ = structureMode ? 0.34 : (selected === id ? 0.68 : 0);
        if (structureMode) {
          selected = null;
          section.querySelectorAll('[data-model-drawer]').forEach(button => button.setAttribute('aria-expanded', 'false'));
          renderContents();
          contents.replaceChildren(make('p', '内部结构示意：已展示控制电路板、电池、扬声器与连接线路。'));
        } else {
          selected = null;
          renderContents();
        }
      });

      renderer.domElement.addEventListener('pointerdown', event => {
        pointerDown = { x: event.clientX, y: event.clientY };
      });
      renderer.domElement.addEventListener('pointerup', event => {
        if (!pointerDown) return;
        const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
        pointerDown = null;
        if (moved > 5) return;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(Object.values(drawers).map(d => d.root), true);
        const hit = hits.find(item => item.object.userData.drawerId);
        if (hit) setOpen(hit.object.userData.drawerId);
      });

      window.addEventListener('yao:highlight-slot', event => highlight(event.detail?.slot || ''));
      window.addEventListener('yao:box-render', () => {
        const current = activeBox().id;
        if (current !== lastBoxId) {
          lastBoxId = current;
          selected = null;
          for (const id of Object.keys(drawers)) drawers[id].targetZ = 0;
          section.querySelectorAll('[data-model-drawer]').forEach(button => button.setAttribute('aria-expanded', 'false'));
        }
        renderContents();
        if (selected) highlight(defaults[selected][0]);
      });

      const resize = () => {
        const width = Math.max(280, stage.clientWidth);
        const height = Math.max(300, stage.clientHeight);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(stage);
      resize();

      const clock = new THREE.Clock();
      function animate() {
        requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), 0.04);
        for (const drawer of Object.values(drawers)) {
          drawer.root.position.z += (drawer.baseZ + drawer.targetZ - drawer.root.position.z) * Math.min(1, delta * 12);
        }
        controls.update();
        renderer.render(scene, camera);
      }
      animate();
      loading.hidden = true;
      renderContents();
      const firstPending = (activeBox().medicines || []).find(m => m.status !== 'complete');
      if (firstPending?.slot) highlight(firstPending.slot);
    } catch (error) {
      console.error('3D pillbox could not be initialized:', error);
      loading.textContent = '三维模型暂时无法加载。请检查网络后刷新页面。';
      loading.classList.add('model3d-load-error');
    }
  }

  window.addEventListener('yao:highlight-slot', event => {
    const slot = event.detail?.slot;
    if (slot) caption.textContent = '正在定位 ' + slot + ' 格…';
  });
  window.addEventListener('yao:box-render', () => {
    if (!contents.querySelector('ul')) contents.querySelector('p')?.replaceWith(make('p', '药盒信息已更新，选择药仓查看药品。'));
  });
  start();
})();
