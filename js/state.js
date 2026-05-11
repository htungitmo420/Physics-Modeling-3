"use strict";

(function initState(namespace) {
  const { scene } = namespace.dom;

  namespace.state = {
    running: false,
    finished: false,
    time: 0,
    position: { x: scene.launch.x, y: scene.launch.y },
    velocity: { x: 0, y: 0 },
    acceleration: { x: 0, y: 0 },
    trajectory: [],
    history: []
  };
})(window.AngryProtons);
