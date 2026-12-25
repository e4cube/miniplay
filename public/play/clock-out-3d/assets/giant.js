// Map 09 only. Reuse the city's box batcher so each limb costs one draw call.
const buildings = new Set(["迷你写字楼", "模型公寓", "袖珍商铺", "星环观景塔", "小镇钟楼"]);
function blend(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}
const dust = [0xffcf66, 0xfff2d3, 0x947968];

export function createGiant({
  scene,
  level,
  sound,
  feedback,
  eye,
  aim,
  ray,
  damage,
  particles,
  world,
  grounded,
  holding,
  vector,
  Group,
  batch,
  Basic,
}) {
  function model(build, glow = false) {
    const group = new Group();
    build((...args) => level.box(group, ...args));
    const mesh = batch(group);
    mesh.castShadow = mesh.receiveShadow = false;
    if (glow) mesh.material = new Basic({ vertexColors: true, transparent: true, depthWrite: false });
    group.visible = false;
    scene.add(group);
    return group;
  }

  const ink = 0x19263e,
    red = 0xd53729,
    gold = 0xffbd2e,
    ivory = 0xfff0ce;
  const fist = model((box) => {
    box(0, -0.16, 0.51, 0.54, 0.55, 1.08, ink, 0, 0.28);
    box(0, -0.06, 0.19, 0.64, 0.56, 0.37, 0x912434);
    box(0, -0.06, 0.28, 0.66, 0.59, 0.1, gold);
    box(0, -0.03, -0.07, 0.76, 0.57, 0.44, red);
    box(0, 0.26, -0.06, 0.39, 0.043, 0.23, ivory);
    box(0, 0.29, -0.06, 0.18, 0.023, 0.13, gold);
    for (let i = 0; i < 4; i++) {
      box((i - 1.5) * 0.2, 0.04, -0.32, 0.19, 0.49, 0.31, i % 2 ? 0xff5731 : 0xe84429);
      box((i - 1.5) * 0.2, 0.29, -0.34, 0.15, 0.03, 0.13, 0xff9667);
    }
    box(-0.36, -0.135, -0.15, 0.26, 0.32, 0.41, 0xb62826, -0.32);
  });
  const palm = model((box) => {
    box(0, -0.08, 0, 0.92, 0.22, 0.8, red);
    box(0, -0.43, 0.53, 0.58, 0.43, 1.06, ink, 0, 0.5);
    box(0, -0.23, 0.42, 0.71, 0.32, 0.29, gold, 0, 0.5);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.21;
      const h = i === 0 || i === 3 ? 0.24 : 0.32;
      box(x, 0.025, 0.49, 0.199, h, 0.18, i % 2 ? 0xff623d : red, 0, -0.12);
      box(x, h / 2 + 0.026, 0.46, 0.17, 0.032, 0.15, 0xff9253);
    }
    box(-0.48, 0.08, -0.16, 0.21, 0.47, 0.29, 0xf84927, 0, 0, 0.34);
  });
  const boot = model((box) => {
    box(0, 0.65, 0.41, 0.47, 0.54, 0.57, ink, 0, 0.85);
    box(0, 0.51, 0.22, 0.58, 0.14, 0.57, gold);
    box(0, 0.29, 0.03, 0.61, 0.4, 0.86, red);
    box(0, 0.22, -0.37, 0.66, 0.28, 0.42, 0xff602c);
    box(0, 0.08, -0.07, 0.71, 0.16, 1.12, ink);
    for (let i = 0; i < 3; i++) box(0, 0.49, -0.26 + i * 0.09, 0.43, 0.04, 0.049, ivory);
  });
  const wave = model((box) => {
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18;
      box(Math.sin(a), 0, Math.cos(a), 0.16, 0.06, 0.05, i % 3 ? gold : ivory, a);
    }
  }, true);
  const marker = model((box) => {
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        box(x * 0.39, 0, z * 0.5, 0.23, 0.052, 0.04, 0x4affd9);
        box(x * 0.5, 0, z * 0.39, 0.04, 0.052, 0.23, 0x4affd9);
      }
  }, true);

  const hud = document.getElementById("hud");
  const panel = document.createElement("div");
  panel.id = "giant";
  panel.innerHTML = `
    <div id="giantTarget"></div>
    <div id="giantBar">
      <button data-move="punch"><kbd>F</kbd>出拳</button>
      <button data-move="lift"><kbd>E</kbd><span>拔楼</span></button>
      <button data-move="stomp"><kbd>Q</kbd>踩踏</button>
    </div>
    <button id="giantSwitch"><kbd>G</kbd><span>工具</span></button>`;
  const label = panel.querySelector("#giantTarget");
  const liftText = panel.querySelector("[data-move=lift] span");
  const switchButton = panel.querySelector("#giantSwitch");
  let enabled = true,
    action = "",
    elapsed = 0,
    duration = 0,
    carried = null;
  let origin,
    rotation,
    destination,
    collisionGroups,
    impact = false,
    animation = 0;
  const forward = vector(),
    side = vector();
  const zero = vector();

  function mount(switchMode) {
    hud.append(panel);
    hud.classList.add("giant");
    switchButton.onclick = switchMode;
    // Only taps that started on a button can activate it. Stick and camera
    // drags keep their original pointer capture, including with a second thumb.
    for (const button of panel.querySelectorAll("[data-move]")) {
      button.onclick = () => act(button.dataset.move);
    }
  }

  function toggle() {
    if (carried || action) {
      feedback.toast(carried ? "先放下大楼" : "动作结束后再切换", 1000);
      return false;
    }
    enabled = !enabled;
    hud.classList.toggle("giant", enabled);
    switchButton.querySelector("span").textContent = enabled ? "工具" : "巨人";
    if (!enabled) reset();
    return true;
  }

  function select() {
    const hit = ray(4.6);
    const obj = hit?.obj;
    return obj?.visible && buildings.has(obj.userData.name) ? obj : null;
  }

  // Keep the real mesh and rigid body together. Disable collisions only
  // during transport, then restore them before the next physics step.
  function moveTo(point, orientation) {
    const { rb } = carried.userData;
    rb.setTranslation(point, true);
    rb.setRotation(orientation, true);
    rb.setLinvel(zero, true);
    rb.setAngvel(zero, true);
  }
  function release() {
    const { rb } = carried.userData;
    rb.collider(0).setCollisionGroups(collisionGroups);
    rb.collider(0).setSensor(false);
    rb.setGravityScale(1, true);
    carried = null;
    liftText.textContent = "拔楼";
    palm.visible = false;
  }
  function freeSpot() {
    const { size, q, rb } = carried.userData;
    const width = Math.max(size.x, size.z);
    for (const distance of [1.6, 2.3, 3.1]) {
      for (const offset of [0, -0.65, 0.65, -1.25, 1.25]) {
        const p = eye
          .clone()
          .addScaledVector(forward, distance + width / 3)
          .addScaledVector(side, offset);
        if (Math.max(Math.abs(p.x), Math.abs(p.z)) + width / 2 > level.bounds) continue;
        p.y = size.y / 2 + 0.055;
        if (!world().intersectionWithShape(p, q, rb.collider(0).shape, undefined, undefined, undefined, rb))
          return p;
      }
    }
  }
  function act(move) {
    if (!enabled || action || holding()) return;
    sound.unlock();
    if (carried && move !== "lift") return feedback.toast("先放下大楼", 900);
    if (move === "lift") {
      if (carried) {
        destination = freeSpot();
        if (!destination) return feedback.toast("前方太挤，朝空地放下", 1250);
        move = "lower";
        origin = carried.position.clone();
        rotation = carried.quaternion.clone();
      } else {
        carried = select();
        if (!carried) return feedback.toast("靠近大楼，瞄准青色标记", 1350);
        const { rb } = carried.userData;
        origin = carried.position.clone();
        rotation = carried.quaternion.clone();
        collisionGroups = rb.collider(0).collisionGroups();
        rb.collider(0).setSensor(true);
        rb.collider(0).setCollisionGroups(0);
        rb.setGravityScale(0, true);
        carried.userData.fly = 0;
        moveTo(origin, rotation);
        sound.play("grab");
        feedback.shake(0.32);
        particles(vector(origin.x, 0.12, origin.z), 30, dust, 1.35);
      }
    } else {
      if (move === "stomp" && !grounded()) return feedback.toast("落地后再踩踏", 850);
      sound.play("swing");
    }
    action = move;
    elapsed = 0;
    impact = false;
    duration = { lift: 0.63, lower: 0.43, punch: 0.46, stomp: 0.84 }[move];
    panel.dataset.action = move;
  }

  function punch() {
    const hit = ray(4.6);
    if (!hit?.obj) return;
    particles(hit.point, 18, dust);
    damage(hit.obj, aim, 90, 1.35, hit.point);
    sound.play("slap");
    feedback.shake(0.85);
  }
  function stomp() {
    sound.play("collapse");
    feedback.shake(1.2);
    wave.position.copy(eye).addScaledVector(forward, 1.03).addScaledVector(side, 0.23);
    wave.position.y = Math.max(0.095, eye.y - 1.54);
    particles(wave.position, 48, dust, 1.65);
    for (const obj of level.items) {
      if (!obj.visible || obj.userData.cargo) continue;
      const delta = obj.position.clone().sub(wave.position);
      const distance = Math.hypot(delta.x, delta.z);
      if (distance > 3.4 || Math.abs(delta.y - obj.userData.size.y / 2) > 1.35) continue;
      delta.y = 0.8;
      const power = 105 - distance * 20;
      damage(obj, delta.normalize(), power, 1.1, obj.position);
      if (obj.visible && obj.userData.rb.isDynamic()) {
        obj.userData.rb.setLinvel(delta.multiplyScalar(3.5), true);
      }
    }
  }

  function carry(camera, pitch, t) {
    if (!carried.visible) {
      // A delayed blast from a previously equipped tool can destroy the load.
      carried = null;
      liftText.textContent = "拔楼";
      palm.visible = false;
      action = "";
      return;
    }
    const { size, q } = carried.userData;
    const reach = Math.max(2.85, size.y * 1.09, (size.x / camera.aspect) * 1.05);
    const point = eye
      .clone()
      .addScaledVector(forward, reach)
      .addScaledVector(side, Math.min(0.73, reach * camera.aspect * 0.24));
    point.y = Math.max(size.y / 2 + 0.64, eye.y + Math.max(-0.45, Math.min(0.55, pitch)) * reach + 0.12);
    if (action === "lower") point.copy(origin).lerp(destination, blend(t));
    if (action === "lift") {
      const lift = blend(t);
      point.lerp(origin, 1 - lift);
      point.y += Math.sin(Math.PI * lift) * 0.44;
    }
    moveTo(point, action ? rotation.clone().slerp(q, blend(t)) : q);
    palm.visible = true;
    palm.scale.setScalar(Math.max(1.05, size.x * 1.22));
    palm.position.copy(point);
    palm.position.y -= size.y / 2 + 0.025;
    palm.rotation.y = Math.atan2(-forward.x, -forward.z);
    if (t === 1 && action === "lift") liftText.textContent = "放下";
    if (t === 1 && action === "lower") {
      release();
      sound.play("clank");
      particles(vector(point.x, 0.1, point.z), 16, dust);
      feedback.shake(0.3);
    }
  }

  function update(dt, camera, yaw, pitch) {
    if (!enabled) return false;
    const dirty = !!(action || carried);
    elapsed += dt;
    const t = duration ? Math.min(1, elapsed / duration) : 0;
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    side.set(-forward.z, 0, forward.x);
    if (carried) carry(camera, pitch, t);
    if (action === "punch" && !impact && t >= 0.42) {
      impact = true;
      punch();
    }
    if (action === "stomp" && !impact && t >= 0.52) {
      impact = true;
      stomp();
    }
    animation = t;
    if (t === 1) {
      action = panel.dataset.action = "";
      duration = 0;
    }
    const selected = carried || (!action && select());
    const text = selected ? (carried ? "举起 · " : "可拔 · ") + selected.userData.name : "";
    if (label.textContent !== text) label.textContent = text;
    marker.visible = !!selected && !carried;
    if (marker.visible) {
      const { size } = selected.userData;
      marker.position.copy(selected.position);
      marker.position.y = Math.max(0.07, selected.position.y - size.y / 2 + 0.08);
      marker.scale.set(size.x + 0.13, 1, size.z + 0.13);
    }
    return dirty;
  }

  // Render the wind-up, contact and recovery from the player's eye.
  function pose(camera) {
    if (!enabled) return;
    const t = animation;
    const strike = action === "punch" ? blend((t - 0.1) / 0.32) * (1 - blend((t - 0.48) / 0.52)) : 0;
    const step = action === "stomp";
    const tilt = step ? blend(t / 0.35) * (1 - blend((t - 0.66) / 0.34)) : 0;
    camera.rotation.x += (-0.77 - camera.rotation.x) * tilt;
    fist.visible = !carried && !step;
    if (fist.visible) {
      const scale = Math.min(1, camera.aspect * 1.2);
      fist.scale.setScalar((0.27 + strike * 0.16) * scale);
      fist.position
        .set((1 - strike) * camera.aspect * 0.43, -0.32 + strike * 0.29, -0.91 - strike * 0.22)
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
      fist.quaternion.copy(camera.quaternion);
      fist.rotateY(0.45 - strike * 0.4);
      fist.rotateX(0.27);
      fist.rotateZ(-0.24 + strike * 0.62);
    }
    boot.visible = step;
    wave.visible = step && impact;
    if (step) {
      const raised = blend(t / 0.33) * (1 - blend((t - 0.33) / 0.19));
      const out = blend(t / 0.28) * (1 - blend((t - 0.68) / 0.23));
      boot.visible = out > 0.28;
      boot.position
        .copy(eye)
        .addScaledVector(forward, 1.03 * out)
        .addScaledVector(side, 0.23);
      boot.position.y += -1.59 + raised * 0.62;
      boot.scale.setScalar(0.84);
      boot.rotation.set(0.34 * raised, Math.atan2(-forward.x, -forward.z), 0, "YXZ");
      if (impact) {
        const ripple = (t - 0.52) / 0.48;
        const radius = 0.32 + 3.08 * (1 - (1 - ripple) ** 2);
        wave.scale.set(radius, 1, radius);
        wave.children[0].material.opacity = 1 - ripple;
      }
    }
  }

  function reset() {
    if (carried?.visible) {
      if (action === "lift") moveTo(origin, rotation);
      release();
    }
    for (const part of [fist, palm, boot, wave, marker]) part.visible = false;
    action = panel.dataset.action = label.textContent = "";
    carried = null;
    duration = animation = 0;
    liftText.textContent = "拔楼";
  }
  function dispose() {
    panel.remove();
    hud.classList.remove("giant");
    // The world teardown disposes all geometry and materials in the scene.
  }
  return {
    mount,
    dispose,
    act,
    update,
    pose,
    reset,
    toggle,
    switchMode: () => switchButton.click(),
    get enabled() {
      return enabled;
    },
  };
}
