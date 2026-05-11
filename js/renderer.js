"use strict";

(function initRenderer(namespace) {
  const {
    simulationCtx,
    scene
  } = namespace.dom;
  const state = namespace.state;
  const slingshotImage = new Image();

  slingshotImage.src = "img/sling-shot.png";
  slingshotImage.addEventListener("load", () => {
    if (namespace.drawAll) {
      namespace.drawAll();
    }
  });

  function drawSimulation() {
    simulationCtx.clearRect(0, 0, scene.width, scene.height);
    drawBackground();
    drawFieldRegion();
    drawTrajectory();
    drawLaunchPoint();
    drawTarget();
    drawVectors();
    drawProton();
  }

  function drawBackground() {
    const ctx = simulationCtx;
    ctx.fillStyle = "#f9fbff";
    ctx.fillRect(0, 0, scene.width, scene.height);

    ctx.strokeStyle = "#e7eef7";
    ctx.lineWidth = 1;
    for (let x = 0; x <= scene.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, scene.height);
      ctx.stroke();
    }
    for (let y = 0; y <= scene.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(scene.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#6b7280";
    ctx.font = "14px Segoe UI, Arial, sans-serif";
    ctx.fillText("x", scene.width - 26, scene.height - 20);
    ctx.fillText("y", 20, 26);
  }

  function drawFieldRegion() {
    const ctx = simulationCtx;
    const field = scene.field;
    const { b } = namespace.ui.readParams();
    const strength = Math.min(1, Math.abs(b));

    ctx.save();
    ctx.fillStyle = `rgba(56, 189, 248, ${0.12 + strength * 0.12})`;
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2;
    ctx.fillRect(field.x, field.y, field.w, field.h);
    ctx.strokeRect(field.x, field.y, field.w, field.h);

    ctx.fillStyle = "#075985";
    ctx.font = "700 15px Segoe UI, Arial, sans-serif";
    ctx.fillText("Магнитное поле", field.x + 14, field.y + 24);
    ctx.font = "13px Segoe UI, Arial, sans-serif";

    if (Math.abs(b) < 0.001) {
      ctx.fillText("B = 0", field.x + 14, field.y + 45);
    } else {
      const direction = b > 0 ? "B в экран" : "B из экрана";
      ctx.fillText(direction, field.x + 14, field.y + 45);
      drawFieldSymbols(ctx, field, b);
    }

    ctx.restore();
  }

  function drawFieldSymbols(ctx, field, b) {
    ctx.strokeStyle = "rgba(2, 132, 199, 0.65)";
    ctx.fillStyle = "rgba(2, 132, 199, 0.8)";
    ctx.lineWidth = 1.7;

    for (let x = field.x + 35; x < field.x + field.w - 10; x += 44) {
      for (let y = field.y + 72; y < field.y + field.h - 24; y += 44) {
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.stroke();

        if (b < 0) {
          ctx.beginPath();
          ctx.arc(x, y, 2.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(x - 5, y - 5);
          ctx.lineTo(x + 5, y + 5);
          ctx.moveTo(x + 5, y - 5);
          ctx.lineTo(x - 5, y + 5);
          ctx.stroke();
        }
      }
    }
  }

  function drawLaunchPoint() {
    const ctx = simulationCtx;
    const launch = scene.launch;

    ctx.save();
    if (slingshotImage.complete && slingshotImage.naturalWidth > 0) {
      const imageWidth = 46;
      const imageHeight = imageWidth * slingshotImage.naturalHeight / slingshotImage.naturalWidth;
      const imageTop = launch.y - 24;
      ctx.drawImage(
        slingshotImage,
        launch.x - imageWidth / 2,
        imageTop,
        imageWidth,
        imageHeight
      );
    } else {
      drawLaunchFallback(ctx, launch);
    }

    ctx.fillStyle = "#334155";
    ctx.font = "700 14px Segoe UI, Arial, sans-serif";
    ctx.fillText("Старт", launch.x - 22, scene.height - 12);
    ctx.restore();
  }

  function drawLaunchFallback(ctx, launch) {
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(launch.x - 22, launch.y + 38);
    ctx.lineTo(launch.x, launch.y);
    ctx.lineTo(launch.x + 22, launch.y + 38);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(launch.x, launch.y, launch.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawTarget() {
    const ctx = simulationCtx;
    const target = scene.target;

    ctx.save();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#16a34a";
    ctx.fillStyle = "rgba(22, 163, 74, 0.12)";
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.r * 0.58, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(target.x, target.y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#166534";
    ctx.font = "700 14px Segoe UI, Arial, sans-serif";
    ctx.fillText("Цель", target.x - 18, target.y + target.r + 24);
    ctx.restore();
  }

  function drawTrajectory() {
    if (state.trajectory.length < 2) {
      return;
    }

    const ctx = simulationCtx;
    ctx.save();
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(state.trajectory[0].x, state.trajectory[0].y);

    for (let i = 1; i < state.trajectory.length; i += 1) {
      ctx.lineTo(state.trajectory[i].x, state.trajectory[i].y);
    }

    ctx.stroke();
    ctx.restore();
  }

  function drawProton() {
    const ctx = simulationCtx;
    const { x, y } = state.position;
    const gradient = ctx.createRadialGradient(x - 3, y - 3, 2, x, y, scene.protonRadius + 4);

    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.25, "#ff6b6b");
    gradient.addColorStop(1, "#2563eb");

    ctx.save();
    ctx.fillStyle = gradient;
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, scene.protonRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1f2937";
    ctx.font = "700 13px Segoe UI, Arial, sans-serif";
    ctx.fillText("p+", x + 12, y - 12);
    ctx.restore();
  }

  function drawVectors() {
    drawVector(state.position, state.velocity, 0.23, 82, "#2563eb", "v");
    drawVector(state.position, state.acceleration, 0.18, 72, "#f59e0b", "a");
  }

  function drawVector(origin, vector, scale, maxLength, color, label) {
    const length = namespace.physics.vectorLength(vector.x, vector.y);
    if (length < 0.001) {
      return;
    }

    const ctx = simulationCtx;
    const displayLength = Math.min(length * scale, maxLength);
    const ux = vector.x / length;
    const uy = vector.y / length;
    const endX = origin.x + ux * displayLength;
    const endY = origin.y + uy * displayLength;
    const angle = Math.atan2(uy, ux);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - 10 * Math.cos(angle - 0.45), endY - 10 * Math.sin(angle - 0.45));
    ctx.lineTo(endX - 10 * Math.cos(angle + 0.45), endY - 10 * Math.sin(angle + 0.45));
    ctx.closePath();
    ctx.fill();

    ctx.font = "700 14px Segoe UI, Arial, sans-serif";
    ctx.fillText(label, endX + 6, endY - 6);
    ctx.restore();
  }

  namespace.renderer = {
    drawSimulation
  };
})(window.AngryProtons);
