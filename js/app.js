"use strict";

(function initApp(namespace) {
  const state = namespace.state;

  function drawAll() {
    namespace.renderer.drawSimulation();
    namespace.graphs.drawGraphs();
  }

  function animationLoop() {
    if (state.running) {
      const result = namespace.physics.updatePhysics();
      namespace.ui.updateReadout();
      namespace.controller.handlePhysicsResult(result);
    }

    drawAll();
    requestAnimationFrame(animationLoop);
  }

  namespace.drawAll = drawAll;

  namespace.ui.updateControlLabels();
  namespace.controller.bindButtonEvents();
  namespace.ui.bindControlInputs(namespace.controller.handleControlInput);
  namespace.controller.resetSimulation();
  requestAnimationFrame(animationLoop);
})(window.AngryProtons);
