"use strict";

window.AngryProtons = window.AngryProtons || {};

(function initDom(namespace) {
  const simulationCanvas = document.getElementById("simulationCanvas");
  const speedCanvas = document.getElementById("speedCanvas");
  const accelCanvas = document.getElementById("accelCanvas");

  const controls = {
    v0: document.getElementById("v0Input"),
    angle: document.getElementById("angleInput"),
    b: document.getElementById("bInput"),
    k: document.getElementById("kInput"),
    dt: document.getElementById("dtInput")
  };

  const numberControls = {
    v0: document.getElementById("v0Number"),
    angle: document.getElementById("angleNumber"),
    b: document.getElementById("bNumber"),
    k: document.getElementById("kNumber"),
    dt: document.getElementById("dtNumber")
  };

  const labels = {
    v0: document.getElementById("v0Value"),
    angle: document.getElementById("angleValue"),
    b: document.getElementById("bValue"),
    k: document.getElementById("kValue"),
    dt: document.getElementById("dtValue"),
    message: document.getElementById("message"),
    time: document.getElementById("timeReadout"),
    speed: document.getElementById("speedReadout"),
    accel: document.getElementById("accelReadout")
  };

  const buttons = {
    start: document.getElementById("startButton"),
    pause: document.getElementById("pauseButton"),
    reset: document.getElementById("resetButton"),
    clear: document.getElementById("clearButton")
  };

  const targetControls = {
    x: document.getElementById("targetXInput"),
    y: document.getElementById("targetYInput")
  };

  const scene = {
    width: simulationCanvas.width,
    height: simulationCanvas.height,
    protonRadius: 8,
    launch: { x: 78, y: 430, r: 11 },
    field: { x: 360, y: 82, w: 360, h: 390 },
    target: { x: 955, y: 250, r: 30 }
  };

  namespace.dom = {
    simulationCanvas,
    simulationCtx: simulationCanvas.getContext("2d"),
    speedCanvas,
    speedCtx: speedCanvas.getContext("2d"),
    accelCanvas,
    accelCtx: accelCanvas.getContext("2d"),
    controls,
    numberControls,
    labels,
    buttons,
    targetControls,
    scene
  };
})(window.AngryProtons);
