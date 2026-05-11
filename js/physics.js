"use strict";

(function initPhysics(namespace) {
  const { scene } = namespace.dom;
  const state = namespace.state;

  function vectorLength(x, y) {
    return Math.hypot(x, y);
  }

  function getInitialVelocity() {
    const { v0, angle } = namespace.ui.readParams();
    const angleRad = angle * Math.PI / 180;

    return {
      x: v0 * Math.cos(angleRad),
      y: -v0 * Math.sin(angleRad)
    };
  }

  function isInsideField(x, y) {
    const field = scene.field;
    return x >= field.x && x <= field.x + field.w && y >= field.y && y <= field.y + field.h;
  }

  function updatePhysics() {
    const params = namespace.ui.readParams();
    let ax = 0;
    let ay = 0;
    const oldVelocity = { ...state.velocity };

    // Физика: в области магнитного поля действует сила Лоренца.
    // B направлено перпендикулярно экрану, поэтому ускорение перпендикулярно скорости.
    if (isInsideField(state.position.x, state.position.y)) {
      ax = params.k * state.velocity.y * params.b;
      ay = -params.k * state.velocity.x * params.b;

      // Для магнитной силы скорость должна менять направление, но не модуль.
      // Поэтому поворачиваем вектор скорости на малый угол вместо обычного Euler-шага,
      // который искусственно увеличивает скорость на графике v(t).
      rotateVelocity(params.k * params.b * params.dt);
    } else {
      state.velocity.x += ax * params.dt;
      state.velocity.y += ay * params.dt;
    }

    state.acceleration = { x: ax, y: ay };
    state.position.x += ((oldVelocity.x + state.velocity.x) / 2) * params.dt;
    state.position.y += ((oldVelocity.y + state.velocity.y) / 2) * params.dt;
    state.time += params.dt;

    state.trajectory.push({ ...state.position });
    if (state.trajectory.length > 6000) {
      state.trajectory.shift();
    }

    state.history.push({
      t: state.time,
      speed: vectorLength(state.velocity.x, state.velocity.y),
      accel: vectorLength(ax, ay)
    });
    if (state.history.length > 6000) {
      state.history.shift();
    }

    return checkTargetAndBounds();
  }

  function rotateVelocity(angle) {
    const vx = state.velocity.x;
    const vy = state.velocity.y;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    state.velocity.x = vx * cos + vy * sin;
    state.velocity.y = -vx * sin + vy * cos;
  }

  function checkTargetAndBounds() {
    const distanceToTarget = vectorLength(
      state.position.x - scene.target.x,
      state.position.y - scene.target.y
    );

    if (distanceToTarget <= scene.target.r + scene.protonRadius) {
      return "hit";
    }

    const margin = 80;
    const isOut =
      state.position.x > scene.width + margin ||
      state.position.x < -margin ||
      state.position.y > scene.height + margin ||
      state.position.y < -margin;

    if (isOut) {
      return "miss";
    }

    return null;
  }

  namespace.physics = {
    vectorLength,
    getInitialVelocity,
    isInsideField,
    updatePhysics
  };
})(window.AngryProtons);
