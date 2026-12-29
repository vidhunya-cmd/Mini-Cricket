(function (global) {
  "use strict";

  const MC = (global.MiniCricket = global.MiniCricket || {});

  function boot() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      return;
    }
    const input = new MC.InputManager(canvas);
    const game = new MC.Game(canvas, input);
    MC.instance = game;
    game.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
