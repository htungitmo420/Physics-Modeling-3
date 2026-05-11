"use strict";

(function initGraphs(namespace) {
  const {
    speedCanvas,
    speedCtx,
    accelCanvas,
    accelCtx
  } = namespace.dom;
  const state = namespace.state;

  function drawGraphs() {
    drawGraph(speedCtx, speedCanvas, {
      yLabel: "v(t), ед/с",
      color: "#2563eb",
      valueSelector: point => point.speed,
      startFromZero: false
    });
    drawGraph(accelCtx, accelCanvas, {
      yLabel: "a(t), ед/с²",
      color: "#f59e0b",
      valueSelector: point => point.accel,
      startFromZero: true
    });
  }

  function drawGraph(ctx, canvas, options) {
    const width = canvas.width;
    const height = canvas.height;
    const margin = { top: 22, right: 22, bottom: 34, left: 58 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const data = state.history;
    const values = data.map(options.valueSelector);

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#fbfdff";
    ctx.fillRect(0, 0, width, height);

    const xMax = getTimeMax(data);
    const range = getYRange(values, options.startFromZero);

    drawGraphGrid(ctx, margin, plotWidth, plotHeight, xMax, range);

    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, margin.top + plotHeight);
    ctx.lineTo(margin.left + plotWidth, margin.top + plotHeight);
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.font = "700 12px Segoe UI, Arial, sans-serif";
    ctx.fillText(options.yLabel, 10, 15);
    ctx.fillText("t, с", margin.left + plotWidth - 10, height - 8);

    if (data.length > 1) {
      ctx.strokeStyle = options.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();

      data.forEach((point, index) => {
        const x = margin.left + (point.t / xMax) * plotWidth;
        const y = valueToY(options.valueSelector(point), range, margin, plotHeight);

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
    }

    drawLatestValue(ctx, data, options, range, margin, plotWidth, plotHeight, xMax);
  }

  function getTimeMax(data) {
    if (data.length === 0) {
      return 1;
    }

    return Math.max(0.001, data[data.length - 1].t);
  }

  function drawGraphGrid(ctx, margin, plotWidth, plotHeight, xMax, range) {
    ctx.save();
    ctx.strokeStyle = "#e2e8f0";
    ctx.fillStyle = "#64748b";
    ctx.lineWidth = 1;
    ctx.font = "11px Segoe UI, Arial, sans-serif";

    for (let i = 0; i <= 4; i += 1) {
      const x = margin.left + (plotWidth / 4) * i;
      const t = (xMax / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, margin.top + plotHeight);
      ctx.stroke();
      ctx.fillText(formatTimeValue(t), x - 9, margin.top + plotHeight + 18);
    }

    for (let i = 0; i <= 4; i += 1) {
      const y = margin.top + plotHeight - (plotHeight / 4) * i;
      const value = range.min + (range.max - range.min) * i / 4;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + plotWidth, y);
      ctx.stroke();
      ctx.fillText(formatAxisValue(value, range), 8, y + 4);
    }

    ctx.restore();
  }

  function getYRange(values, startFromZero) {
    if (values.length === 0) {
      return { min: 0, max: 1 };
    }

    let min = Math.min(...values);
    let max = Math.max(...values);

    if (startFromZero) {
      min = 0;
      max = niceAxisMax(Math.max(1, max * 1.12));
      return { min, max };
    }

    if (Math.abs(max - min) < 0.001) {
      const padding = Math.max(0.5, Math.abs(max) * 0.02);
      return {
        min: Math.max(0, min - padding),
        max: max + padding
      };
    }

    const padding = Math.max((max - min) * 0.15, Math.abs(max) * 0.005, 0.1);
    return {
      min: Math.max(0, min - padding),
      max: max + padding
    };
  }

  function valueToY(value, range, margin, plotHeight) {
    const normalized = (value - range.min) / (range.max - range.min);
    return margin.top + plotHeight - normalized * plotHeight;
  }

  function drawLatestValue(ctx, data, options, range, margin, plotWidth, plotHeight, xMax) {
    if (data.length === 0) {
      return;
    }

    const latest = data[data.length - 1];
    const value = options.valueSelector(latest);
    const x = margin.left + Math.min(1, latest.t / xMax) * plotWidth;
    const y = valueToY(value, range, margin, plotHeight);

    ctx.save();
    ctx.fillStyle = options.color;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "700 11px Segoe UI, Arial, sans-serif";
    ctx.fillText(formatAxisValue(value, range), x - 42, Math.max(14, y - 7));
    ctx.restore();
  }

  function niceAxisMax(value) {
    if (value <= 1) {
      return 1;
    }

    const exponent = Math.floor(Math.log10(value));
    const base = 10 ** exponent;
    const scaled = value / base;
    const niceScaled = scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10;

    return niceScaled * base;
  }

  function formatAxisValue(value, range) {
    const span = range.max - range.min;

    if (span < 1) {
      return value.toFixed(3);
    }
    if (span < 10) {
      return value.toFixed(2);
    }
    if (span < 100) {
      return value.toFixed(1);
    }
    if (Math.abs(value) >= 100) {
      return value.toFixed(0);
    }
    if (Math.abs(value) >= 10) {
      return value.toFixed(1);
    }
    if (Math.abs(value) >= 1) {
      return value.toFixed(2);
    }
    return value.toFixed(3);
  }

  function formatTimeValue(value) {
    if (value >= 10) {
      return value.toFixed(1);
    }
    if (value >= 1) {
      return value.toFixed(2);
    }
    return value.toFixed(3);
  }

  namespace.graphs = {
    drawGraphs
  };
})(window.AngryProtons);
