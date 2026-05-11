"use strict";

(function initController(namespace) {
  const { buttons, controls, numberControls, targetControls, scene } = namespace.dom;
  const state = namespace.state;

  function resetSimulation(message = "Настройте запуск и нажмите «Старт».") {
    state.running = false;
    state.finished = false;
    state.time = 0;
    state.position = { x: scene.launch.x, y: scene.launch.y };
    state.velocity = namespace.physics.getInitialVelocity();
    state.acceleration = { x: 0, y: 0 };
    state.trajectory = [{ ...state.position }];
    state.history = [];
    namespace.ui.setMessage(message);
    namespace.ui.updateReadout();
    namespace.drawAll();
  }

  function startSimulation() {
    if (state.finished) {
      resetSimulation("Протон запущен.");
    }

    if (state.history.length === 0) {
      const speed = namespace.physics.vectorLength(state.velocity.x, state.velocity.y);
      state.history.push({ t: 0, speed, accel: 0 });
    }

    state.running = true;
    state.finished = false;
    namespace.ui.setMessage("Протон летит. Следите за векторами v и a.");
  }

  function pauseSimulation() {
    state.running = false;
    namespace.ui.setMessage("Пауза.");
  }

  function clearTrajectory() {
    state.trajectory = [{ ...state.position }];
    state.history = [];
    namespace.ui.setMessage("Траектория очищена.");
    namespace.drawAll();
  }

  function handlePhysicsResult(result) {
    if (result === "hit") {
      state.running = false;
      state.finished = true;
      namespace.ui.setMessage("Цель поражена!");
      return;
    }

    if (result === "miss") {
      state.running = false;
      state.finished = true;
      namespace.ui.setMessage("Попробуйте изменить угол или скорость");
    }
  }

  function handleControlInput(event) {
    namespace.ui.updateControlLabels();

    const isInitialControl =
      event.target === controls.v0 ||
      event.target === controls.angle ||
      event.target === numberControls.v0 ||
      event.target === numberControls.angle;
    const isTargetControl =
      event.target === targetControls.x ||
      event.target === targetControls.y;

    if (isTargetControl) {
      namespace.drawAll();
      return;
    }

    if (!state.running && (state.time === 0 || state.finished || isInitialControl)) {
      resetSimulation("Параметры обновлены. Можно запускать.");
      return;
    }

    namespace.drawAll();
  }

  function bindButtonEvents() {
    buttons.start.addEventListener("click", startSimulation);
    buttons.pause.addEventListener("click", pauseSimulation);
    buttons.reset.addEventListener("click", () => {
      resetSimulation("Симуляция сброшена. Можно запускать снова.");
    });
    buttons.clear.addEventListener("click", clearTrajectory);
  }

  namespace.controller = {
    resetSimulation,
    handlePhysicsResult,
    handleControlInput,
    bindButtonEvents
  };
})(window.AngryProtons);
