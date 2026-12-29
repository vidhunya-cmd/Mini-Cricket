(function (global) {
  "use strict";

  const MC = (global.MiniCricket = global.MiniCricket || {});

  MC.CONFIG = {
    CANVAS_WIDTH: 960,
    CANVAS_HEIGHT: 600,
    MAX_DT: 0.033,

    // Top-level game states
    STATES: {
      MENU: "MENU",
      PLAYING: "PLAYING",
      PAUSED: "PAUSED",
      WIN: "WIN",
      LOSE: "LOSE"
    },

    // Single active phase states (within PLAYING)
    PHASES: {
      TITLE: "title",
      READY: "ready",
      BOWLING: "bowling",
      BALL_IN_PLAY: "ball_in_play",
      BALL_RESULT: "ball_result",
      LEVEL_COMPLETE: "level_complete",
      GAME_OVER: "game_over",
      VICTORY: "victory"
    },

    // Field geometry (2D top-down oval)
    FIELD: {
      CENTER_X: 480,
      CENTER_Y: 300,
      RX: 430,
      RY: 260,
      INNER_RX: 205,
      INNER_RY: 125
    },

    // Pitch & crease
    PITCH: {
      X: 444,
      Y: 165,
      WIDTH: 72,
      HEIGHT: 270,
      BATSMAN_Y: 408,
      BOWLER_Y: 185,
      STUMP_Y_TOP: 175,
      STUMP_Y_BOTTOM: 425
    },

    BAT: {
      MIN_X: 444,
      MAX_X: 516,
      SPEED: 290,
      SWING_DURATION: 0.22,
      HIT_RADIUS_Y: 28,
      HIT_RADIUS_X: 34,
      POWER: 1.0
    },

    BALL: {
      RADIUS: 6,
      GRAVITY_Z: 720,
      MAX_BOUNCE: 0.55,
      GROUND_FRICTION: 0.985,
      STOP_SPEED: 18
    },

    TIMINGS: {
      READY_DELAY: 0.75,
      RESULT_DELAY: 1.15
    },

    // 5 outfield aim zones (left to right)
    AIM_ZONES: [
      { label: "1", runs: 1, x: 185, y: 225, color: "#94a3b8" },
      { label: "2", runs: 2, x: 315, y: 120, color: "#38bdf8" },
      { label: "4", runs: 4, x: 480, y: 82, color: "#4ade80" },
      { label: "6", runs: 6, x: 645, y: 120, color: "#facc15" },
      { label: "2", runs: 2, x: 775, y: 225, color: "#38bdf8" }
    ]
  };
})(window);
