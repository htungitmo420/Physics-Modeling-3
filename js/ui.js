"use strict";

(function initUi(namespace) {
  const { controls, numberControls, targetControls, labels, scene } = namespace.dom;
  const state = namespace.state;

  function readParams() {
    return {
      v0: readNumberValue("v0"),
      angle: readNumberValue("angle"),
      b: readNumberValue("b"),
      k: readNumberValue("k"),
      dt: readNumberValue("dt")
    };
  }

  function updateControlLabels() {
    const params = readParams();
    labels.v0.textContent = `${params.v0.toFixed(0)} ед/с`;
    labels.angle.textContent = `${params.angle.toFixed(0)}°`;
    labels.b.textContent = params.b.toFixed(2);
    labels.k.textContent = params.k.toFixed(2);
    labels.dt.textContent = `${params.dt.toFixed(3)} с`;
  }

  function updateReadout() {
    const { vectorLength } = namespace.physics;

    labels.time.textContent = `${state.time.toFixed(2)} с`;
    labels.speed.textContent = vectorLength(state.velocity.x, state.velocity.y).toFixed(1);
    labels.accel.textContent = vectorLength(state.acceleration.x, state.acceleration.y).toFixed(1);
  }

  function setMessage(message) {
    labels.message.textContent = message;
  }

  function bindControlInputs(handler) {
    Object.keys(controls).forEach(key => {
      controls[key].addEventListener("input", event => {
        numberControls[key].value = controls[key].value;
        handler(event);
      });

      numberControls[key].addEventListener("input", event => {
        if (numberControls[key].value === "") {
          return;
        }

        const value = capToMax(numberControls[key]);
        if (value === null) {
          return;
        }

        numberControls[key].value = value;
        controls[key].value = value;
        handler(event);
      });
    });

    Object.values(targetControls).forEach(input => {
      input.addEventListener("input", event => {
        if (input.value === "") {
          return;
        }

        updateTargetFromInputs();
        handler(event);
      });
    });
  }

  function updateTargetFromInputs() {
    const x = capToMax(targetControls.x);
    const y = capToMax(targetControls.y);

    if (x !== null) {
      scene.target.x = x;
      targetControls.x.value = x;
    }
    if (y !== null) {
      scene.target.y = y;
      targetControls.y.value = y;
    }
  }

  function readNumberValue(key) {
    const value = Number.parseFloat(numberControls[key].value);

    if (!Number.isNaN(value)) {
      return value;
    }

    return Number.parseFloat(controls[key].value);
  }

  function capToMax(input) {
    const value = Number.parseFloat(input.value);
    const max = Number.parseFloat(input.max);

    if (Number.isNaN(value)) {
      return null;
    }

    if (!Number.isNaN(max) && value > max) {
      return max;
    }

    return value;
  }

  namespace.ui = {
    readParams,
    updateControlLabels,
    updateReadout,
    setMessage,
    bindControlInputs,
    updateTargetFromInputs
  };
})(window.AngryProtons);
