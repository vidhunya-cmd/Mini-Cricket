(function (global) {
  "use strict";

  const MC = (global.MiniCricket = global.MiniCricket || {});

  MC.LEVELS = [
    {
      id: 1,
      name: "Village Green",
      target: 12,
      balls: 12,
      wickets: 3,
      bowlerSpeed: 185,
      spread: 0,
      swingRange: 0,
      guardedZones: 1,
      fielderSpeed: 95,
      showHints: true,
      hint: "A/D or Arrows: Aim zone  |  Space/Click: Swing in green ring  |  Avoid red zone",
      fielders: [
        { x: 320, y: 310 },
        { x: 640, y: 310 },
        { x: 380, y: 175 },
        { x: 580, y: 175 },
        { x: 480, y: 120 }
      ]
    },
    {
      id: 2,
      name: "Club Ground",
      target: 24,
      balls: 12,
      wickets: 3,
      bowlerSpeed: 265,
      spread: 24,
      swingRange: 45,
      guardedZones: 2,
      shiftEveryBalls: 3,
      countdownSeconds: 60,
      fielderSpeed: 112,
      showHints: false,
      hint: "",
      fielders: [
        { x: 295, y: 350 },
        { x: 665, y: 350 },
        { x: 300, y: 215 },
        { x: 660, y: 215 },
        { x: 410, y: 118 },
        { x: 550, y: 118 }
      ]
    },
    {
      id: 3,
      name: "County Oval",
      target: 30,
      balls: 18,
      wickets: 3,
      bowlerSpeed: 275,
      mixSpeeds: true,
      slowSpeed: 195,
      fastSpeed: 315,
      spread: 30,
      swingRange: 65,
      guardedZones: 2,
      shiftEveryBalls: 2,
      fielderSpeed: 128,
      showHints: false,
      hint: "",
      fielders: [
        { x: 250, y: 330 },
        { x: 710, y: 330 },
        { x: 270, y: 200 },
        { x: 690, y: 200 },
        { x: 385, y: 105 },
        { x: 575, y: 105 },
        { x: 480, y: 495 }
      ]
    },
    {
      id: 4,
      name: "Test Arena",
      target: 45,
      balls: 20,
      wickets: 3,
      bowlerSpeed: 305,
      spread: 36,
      swingRange: 115,
      lateBounce: true,
      guardedZones: 3,
      movingFielders: true,
      fielderSpeed: 145,
      showHints: false,
      hint: "",
      fielders: [
        { x: 210, y: 310 },
        { x: 750, y: 310 },
        { x: 275, y: 170 },
        { x: 685, y: 170 },
        { x: 380, y: 98 },
        { x: 580, y: 98 },
        { x: 320, y: 465 },
        { x: 640, y: 465 }
      ]
    },
    {
      id: 5,
      name: "World Final",
      target: 45,
      balls: 24,
      wickets: 3,
      bowlerSpeed: 335,
      randomPace: true,
      minSpeed: 185,
      maxSpeed: 365,
      spread: 42,
      swingRange: 135,
      guardedZones: 3,
      shiftEveryBalls: 1,
      zoneWarningSeconds: 0.8,
      countdownSeconds: 90,
      fielderSpeed: 162,
      showHints: false,
      hint: "",
      fielders: [
        { x: 180, y: 300 },
        { x: 780, y: 300 },
        { x: 250, y: 165 },
        { x: 710, y: 165 },
        { x: 365, y: 90 },
        { x: 595, y: 90 },
        { x: 480, y: 78 },
        { x: 310, y: 475 },
        { x: 650, y: 475 }
      ]
    }
  ];
})(window);
