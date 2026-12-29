(function (global) {
  "use strict";

  const MC = (global.MiniCricket = global.MiniCricket || {});

  class Game {
    constructor(canvas, input) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.input = input;

      this.states = MC.CONFIG.STATES;
      this.state = this.states.MENU;
      this.phases = MC.CONFIG.PHASES;
      this.phase = this.phases.TITLE;

      this.levelIndex = 0;
      this.runs = 0;
      this.wicketsLost = 0;
      this.ballsUsed = 0;
      this.elapsedTime = 0;
      this.lastTimingLabel = "-";
      this.selectedZoneIndex = 2;
      this.targetZone = null;
      this.guardedZoneIndices = new Set();
      this.swungThisBall = false;
      this.swingQuality = "perfect";
      this.totalRuns = 0;
      this.elapsedTime = 0;
      this.lastTimingLabel = "-";

      this.batsman = new MC.Batsman();
      this.ball = new MC.Ball();
      this.fielders = [];
      this.particles = [];

      this.phaseTimer = 0;
      this.resultText = "";
      this.resultColor = "#ffffff";
      this.bounceMarker = null;
      this.swungThisBall = false;
      this.swingQuality = "perfect";
      this.selectedZoneIndex = 2;
      this.targetZone = null;
      this.guardedZoneIndices = new Set();
      this.progress = this._loadProgress();
      this.batFlashTimer = 0;
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.floatingTexts = [];
      this.audioCtx = null;
      this.muted = false;
      this.showHelp = false;
      this.lastTime = 0;
      this.running = false;
      this._rafId = 0;

      this._loop = this._loop.bind(this);
      this.loadLevel(0, true);
    }

    _loadProgress() {
      const defaults = {
        unlockedLevel: 1,
        bestScores: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
      try {
        const raw = window.localStorage.getItem("mini_cricket_progress_v1");
        if (!raw) {
          return defaults;
        }
        const parsed = JSON.parse(raw);
        const unlocked = Math.max(
          1,
          Math.min(MC.LEVELS.length, Number(parsed.unlockedLevel) || 1)
        );
        const bestScores = Object.assign({}, defaults.bestScores);
        if (parsed.bestScores && typeof parsed.bestScores === "object") {
          for (let i = 1; i <= MC.LEVELS.length; i += 1) {
            bestScores[i] = Math.max(0, Number(parsed.bestScores[i]) || 0);
          }
        }
        return { unlockedLevel: unlocked, bestScores: bestScores };
      } catch (err) {
        return defaults;
      }
    }

    _saveProgress() {
      try {
        window.localStorage.setItem(
          "mini_cricket_progress_v1",
          JSON.stringify(this.progress)
        );
      } catch (err) {
        // Ignore storage errors (e.g. private browsing / quota)
      }
    }

    _handleLevelSelectKeys() {
      for (let i = 0; i < MC.LEVELS.length; i += 1) {
        const code = "Digit" + (i + 1);
        if (this.input.wasPressed(code) && i + 1 <= this.progress.unlockedLevel) {
          this.loadLevel(i, false);
          return true;
        }
      }
      return false;
    }

    _unlockAudio() {
      if (this.audioCtx) {
        if (this.audioCtx.state === "suspended") {
          this.audioCtx.resume().catch(function () {});
        }
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.audioCtx = new AudioCtx();
        }
      } catch (err) {
        this.audioCtx = null;
      }
    }

    _playBeep(type) {
      if (this.muted || !this.audioCtx) {
        return;
      }
      try {
        const ctx = this.audioCtx;
        const now = ctx.currentTime;
        const tone = (freq, endFreq, dur, wave, vol, offset) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = wave || "sine";
          osc.frequency.setValueAtTime(freq, now + (offset || 0));
          if (endFreq && endFreq !== freq) {
            osc.frequency.exponentialRampToValueAtTime(
              endFreq,
              now + (offset || 0) + dur
            );
          }
          gain.gain.setValueAtTime(vol || 0.08, now + (offset || 0));
          gain.gain.exponentialRampToValueAtTime(
            0.001,
            now + (offset || 0) + dur
          );
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + (offset || 0));
          osc.stop(now + (offset || 0) + dur);
        };

        if (type === "action") {
          tone(420, 520, 0.06, "triangle", 0.07, 0);
        } else if (type === "success") {
          tone(520, 740, 0.12, "sine", 0.09, 0);
        } else if (type === "damage") {
          tone(220, 110, 0.2, "sawtooth", 0.07, 0);
        } else if (type === "win") {
          tone(523, 523, 0.1, "sine", 0.08, 0);
          tone(659, 659, 0.1, "sine", 0.08, 0.11);
          tone(784, 784, 0.18, "sine", 0.09, 0.22);
        }
      } catch (err) {
        // Ignore audio errors
      }
    }

    currentLevel() {
      return MC.LEVELS[this.levelIndex] || MC.LEVELS[0];
    }

    loadLevel(index, keepTitle) {
      this.levelIndex = Math.max(0, Math.min(MC.LEVELS.length - 1, index));
      const lvl = this.currentLevel();

      this.runs = 0;
      this.wicketsLost = 0;
      this.ballsUsed = 0;
      this.elapsedTime = 0;
      this.lastTimingLabel = "-";
      this.selectedZoneIndex = 2;
      this.targetZone = null;
      this.guardedZoneIndices = new Set();
      this.swungThisBall = false;
      this.swingQuality = "perfect";
      this.particles = [];
      this.batsman.reset();
      this.ball.reset();
      this.fielders = lvl.fielders.map(
        (f) => new MC.Fielder(f.x, f.y, lvl.fielderSpeed, 17)
      );

      this.resultText = "";
      if (keepTitle) {
        this.state = this.states.MENU;
        this.phase = this.phases.TITLE;
      } else {
        this.state = this.states.PLAYING;
        this.phase = this.phases.READY;
        this.phaseTimer = MC.CONFIG.TIMINGS.READY_DELAY;
      }
    }

    start() {
      if (this.running) {
        return;
      }
      this.running = true;
      this.lastTime = performance.now();
      this._rafId = requestAnimationFrame(this._loop);
    }

    stop() {
      this.running = false;
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = 0;
      }
    }

    _loop(now) {
      if (!this.running) {
        return;
      }
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(MC.CONFIG.MAX_DT, Math.max(0, rawDt));

      this.update(dt);
      this.render();
      this.input.endFrame();

      this._rafId = requestAnimationFrame(this._loop);
    }

    update(dt) {
      if (this.input.wasPressed("KeyM")) {
        this.muted = !this.muted;
      }
      if (this.input.wasPressed("KeyH")) {
        this.showHelp = !this.showHelp;
        return;
      }
      if (this.showHelp) {
        if (this.input.wasPressed("Escape")) {
          this.showHelp = false;
        }
        return;
      }

      // Toggle pause with P during gameplay
      if (this.input.wasPressed("KeyP")) {
        if (this.state === this.states.PLAYING) {
          this.state = this.states.PAUSED;
          return;
        }
        if (this.state === this.states.PAUSED) {
          this.state = this.states.PLAYING;
          return;
        }
      }

      // Restart current level with R (outside MENU)
      if (this.input.wasPressed("KeyR") && this.state !== this.states.MENU) {
        this.loadLevel(this.levelIndex, false);
        return;
      }

      if (this._handleLevelSelectKeys()) {
        return;
      }

      if (this.state === this.states.PAUSED) {
        return;
      }

      if (this.state === this.states.MENU) {
        if (this.input.wasPressed("Enter") || this.input.consumeAction()) {
          this._unlockAudio();
          this._playBeep("action");
          this.totalRuns = 0;
          this.elapsedTime = 0;
          this.lastTimingLabel = "-";
          this.loadLevel(0, false);
        }
        return;
      }

      if (this.state === this.states.WIN || this.state === this.states.LOSE) {
        if (this.input.wasPressed("Enter")) {
          const nextIdx = (this.levelIndex + 1) % MC.LEVELS.length;
          this.progress.unlockedLevel = Math.max(
            this.progress.unlockedLevel,
            nextIdx + 1
          );
          this._saveProgress();
          this.loadLevel(nextIdx, false);
        } else if (this.input.consumeAction()) {
          this.loadLevel(this.levelIndex, false);
        }
        return;
      }

      if (this.state === this.states.PLAYING) {
        this.elapsedTime += dt;
        const lvl = this.currentLevel();
        if (
          typeof lvl.countdownSeconds === "number" &&
          lvl.countdownSeconds > 0 &&
          this.elapsedTime >= lvl.countdownSeconds
        ) {
          this.elapsedTime = lvl.countdownSeconds;
          this.state = this.states.LOSE;
          this.phase = this.phases.GAME_OVER;
          return;
        }
      }

      this._updateParticles(dt);
      this._updateEffects(dt);

      switch (this.phase) {
        case this.phases.READY:
          this._updateAimZoneSelection();
          this.batsman.update(dt, this.input);
          this.phaseTimer -= dt;
          if (this.phaseTimer <= 0) {
            this._bowlNextBall();
          }
          break;

        case this.phases.BOWLING:
          this._updateBowling(dt);
          break;

        case this.phases.BALL_IN_PLAY:
          this._updateBallInPlay(dt);
          break;

        case this.phases.BALL_RESULT:
          this.phaseTimer -= dt;
          if (this.phaseTimer <= 0) {
            this._advanceAfterResult();
          }
          break;

        case this.phases.LEVEL_COMPLETE:
          if (this.input.consumeAction()) {
            this.loadLevel(this.levelIndex + 1, false);
          }
          break;

        default:
          this.state = this.states.MENU;
          this.phase = this.phases.TITLE;
          break;
      }
    }

    _bowlNextBall() {
      const lvl = this.currentLevel();
      this.ball.reset();
      this.fielders.forEach((f) => f.reset());
      this.swungThisBall = false;
      this.swingQuality = "perfect";
      this.targetZone = null;
      this._assignGuardedZones();

      const spreadRange = typeof lvl.spread === "number" ? lvl.spread : 38;
      const spread = (Math.random() - 0.5) * spreadRange;
      const spin = (Math.random() - 0.5) * 2 * lvl.swingRange;
      const vy = lvl.randomPace
        ? lvl.minSpeed + Math.random() * (lvl.maxSpeed - lvl.minSpeed)
        : lvl.mixSpeeds
          ? Math.random() < 0.5
            ? lvl.slowSpeed
            : lvl.fastSpeed
          : lvl.bowlerSpeed;
      const vz = lvl.lateBounce
        ? 265 + Math.random() * 45
        : 185 + Math.random() * 55;

      this.ball.x = MC.CONFIG.FIELD.CENTER_X + spread * 0.4;
      this.ball.y = MC.CONFIG.PITCH.BOWLER_Y;
      this.ball.z = 22;
      this.ball.launch(spread, vy, vz, spin);

      // Predict bounce spot on pitch (z(t) = z0 + vz*t - 0.5*g*t^2 = 0)
      const g = MC.CONFIG.BALL.GRAVITY_Z;
      const tBounce = (vz + Math.sqrt(vz * vz + 2 * g * this.ball.z)) / g;
      this.bounceMarker = {
        x: this.ball.x + spread * tBounce + 0.5 * (spin * 0.45) * tBounce * tBounce,
        y: this.ball.y + vy * tBounce
      };

      this.phase = this.phases.BOWLING;
    }

    _assignGuardedZones() {
      const total = MC.CONFIG.AIM_ZONES.length;
      const lvl = this.currentLevel();
      const shiftEvery =
        typeof lvl.shiftEveryBalls === "number" && lvl.shiftEveryBalls > 0
          ? lvl.shiftEveryBalls
          : 1;
      if (this.guardedZoneIndices.size > 0 && this.ballsUsed % shiftEvery !== 0) {
        return;
      }
      const desired =
        typeof lvl.guardedZones === "number"
          ? lvl.guardedZones
          : Math.max(1, Math.ceil(lvl.id / 2));
      const count = Math.min(total - 2, Math.max(0, desired));
      const set = new Set();
      while (set.size < count) {
        set.add(Math.floor(Math.random() * total));
      }
      this.guardedZoneIndices = set;
    }

    _updateAimZoneSelection() {
      const zones = MC.CONFIG.AIM_ZONES;
      if (this.input.wasPressed("ArrowLeft") || this.input.wasPressed("KeyA")) {
        this.selectedZoneIndex = Math.max(0, this.selectedZoneIndex - 1);
      } else if (
        this.input.wasPressed("ArrowRight") ||
        this.input.wasPressed("KeyD")
      ) {
        this.selectedZoneIndex = Math.min(
          zones.length - 1,
          this.selectedZoneIndex + 1
        );
      }
    }

    _updateBowling(dt) {
      this._updateAimZoneSelection();
      this.batsman.update(dt, this.input);

      if (this.currentLevel().movingFielders) {
        const t = this.elapsedTime * 2.2;
        for (let i = 0; i < this.fielders.length; i += 1) {
          const f = this.fielders[i];
          f.x = f.homeX + Math.sin(t + i * 1.1) * 28;
        }
      }

      if (!this.swungThisBall && this.input.consumeAction()) {
        this._unlockAudio();
        this._playBeep("action");
        this.swungThisBall = true;
        let dir = 0;
        if (this.input.isDown("ArrowLeft") || this.input.isDown("KeyA")) {
          dir = -1;
        } else if (this.input.isDown("ArrowRight") || this.input.isDown("KeyD")) {
          dir = 1;
        } else {
          dir = (this.ball.x - this.batsman.x) / 30;
        }
        this.batsman.swing(Math.max(-1, Math.min(1, dir)));

        // Evaluate swing timing in ms against ideal contact at BATSMAN_Y
        const dx = this.ball.x - this.batsman.x;
        const dy = this.ball.y - this.batsman.y;
        const timeErrorMs =
          (Math.abs(dy) / Math.max(1, Math.abs(this.ball.vy))) * 1000;

        if (Math.abs(dx) <= MC.CONFIG.BAT.HIT_RADIUS_X && timeErrorMs <= 40) {
          this.swingQuality = "perfect";
          this.lastTimingLabel = "PERFECT";
          this._hitBall(dx, dy, 1.0);
          return;
        }
        if (Math.abs(dx) <= MC.CONFIG.BAT.HIT_RADIUS_X && timeErrorMs <= 100) {
          this.swingQuality = "good";
          this.lastTimingLabel = "GOOD";
          this._hitBall(dx, dy, 0.72);
          return;
        }

        // Else: Miss
        this.swingQuality = "miss";
        this.lastTimingLabel = "MISS";
        this.resultText = "MISS!";
        this.resultColor = "#94a3b8";
      }

      this.ball.update(dt);

      // Check bowled (ball hits stumps or passes crease)
      if (this.ball.y >= MC.CONFIG.PITCH.STUMP_Y_BOTTOM) {
        const stumpDist = Math.abs(this.ball.x - MC.CONFIG.FIELD.CENTER_X);
        if (stumpDist <= 18) {
          this._spawnBurst(this.ball.x, MC.CONFIG.PITCH.STUMP_Y_BOTTOM, "#ff5252", 14);
          this._recordResult("BOWLED!", "#ff6b6b", 0, true);
        } else {
          this._recordResult("DOT BALL", "#dfe6e9", 0, false);
        }
      }
    }

    _hitBall(dx, dy, timing) {
      this.batsman.hitCooldown = 0.25;
      this.ball.hit = true;
      this.batFlashTimer = 0.14;

      const quality = typeof timing === "number" ? timing : 0.72;
      const zone = MC.CONFIG.AIM_ZONES[this.selectedZoneIndex] || MC.CONFIG.AIM_ZONES[2];
      this.targetZone = zone;

      // Fly directly toward the chosen aim zone
      const toX = zone.x - this.ball.x;
      const toY = zone.y - this.ball.y;
      const dist = Math.max(1, Math.hypot(toX, toY));
      const speed = 410 + quality * 150;

      this.ball.vx = (toX / dist) * speed;
      this.ball.vy = (toY / dist) * speed;
      this.ball.vz = zone.runs === 6 ? 320 : 140 + quality * 90;
      this.ball.spin = 0;

      this._spawnBurst(
        this.ball.x,
        this.ball.y,
        quality >= 0.95 ? "#4ade80" : "#ffe066",
        12
      );
      this.phase = this.phases.BALL_IN_PLAY;
    }

    _updateBallInPlay(dt) {
      this.ball.update(dt);

      // Award runs or catch when ball reaches the chosen aim zone
      if (this.targetZone) {
        const zDist = Math.hypot(
          this.ball.x - this.targetZone.x,
          this.ball.y - this.targetZone.y
        );
        if (zDist <= 26) {
          if (this.guardedZoneIndices.has(this.selectedZoneIndex)) {
            this._spawnBurst(this.ball.x, this.ball.y, "#ef4444", 18);
            this._recordResult("CAUGHT OUT!", "#ff6b6b", 0, true);
            return;
          }
          const runs = this.targetZone.runs;
          const color = "#22c55e";
          const label =
            runs === 6
              ? "SIX! +6"
              : runs === 4
                ? "FOUR! +4"
                : runs + (runs === 1 ? " RUN" : " RUNS");
          this._spawnBurst(this.ball.x, this.ball.y, color, runs >= 4 ? 20 : 12);
          this._recordResult(label, color, runs, false);
          return;
        }
      }

      for (let i = 0; i < this.fielders.length; i += 1) {
        const f = this.fielders[i];
        f.update(dt, this.ball, true);

        const dist = Math.hypot(this.ball.x - f.x, this.ball.y - f.y);
        if (dist <= f.catchRadius) {
          if (!this.ball.bounced && this.ball.z > 8) {
            this._spawnBurst(f.x, f.y, "#ff5252", 14);
            this._recordResult("CAUGHT OUT!", "#ff6b6b", 0, true);
          } else {
            const runs = this._runsByDistance(this.ball.x, this.ball.y, false);
            const label = runs === 0 ? "FIELDED" : runs + (runs === 1 ? " RUN" : " RUNS");
            this._recordResult(label, "#7bed9f", runs, false);
          }
          return;
        }
      }

      // Check boundary
      const field = MC.CONFIG.FIELD;
      const nx = (this.ball.x - field.CENTER_X) / field.RX;
      const ny = (this.ball.y - field.CENTER_Y) / field.RY;
      if (nx * nx + ny * ny >= 1) {
        if (this.ball.z > 14 && !this.ball.bounced) {
          this._spawnBurst(this.ball.x, this.ball.y, "#ffd43b", 22);
          this._recordResult("SIX! +6", "#ffd43b", 6, false);
        } else {
          this._spawnBurst(this.ball.x, this.ball.y, "#4dabf7", 18);
          this._recordResult("FOUR! +4", "#4dabf7", 4, false);
        }
        return;
      }

      // Check ball stopped
      if (this.ball.z <= 1 && this.ball.speed() < MC.CONFIG.BALL.STOP_SPEED) {
        const runs = this._runsByDistance(this.ball.x, this.ball.y, true);
        const label = runs === 0 ? "DOT BALL" : runs + (runs === 1 ? " RUN" : " RUNS");
        this._recordResult(label, "#a3e635", runs, false);
      }
    }

    _runsByDistance(x, y, stopped) {
      const d = Math.hypot(x - MC.CONFIG.FIELD.CENTER_X, y - MC.CONFIG.PITCH.BATSMAN_Y);
      if (d > 260) {
        return stopped ? 3 : 2;
      }
      if (d > 165) {
        return 2;
      }
      if (d > 95) {
        return 1;
      }
      return 0;
    }

    _recordResult(text, color, runs, wicket) {
      const adjustedRuns =
        !wicket && this.swingQuality === "good"
          ? Math.ceil(runs / 2)
          : runs;
      const suffix =
        !wicket && adjustedRuns > 0
          ? this.swingQuality === "perfect"
            ? " (PERFECT)"
            : this.swingQuality === "good"
              ? " (GOOD)"
              : ""
          : "";
      const displayText =
        !wicket && adjustedRuns !== runs
          ? adjustedRuns + (adjustedRuns === 1 ? " RUN" : " RUNS") + suffix
          : text + suffix;

      this.ballsUsed += 1;
      this.runs += adjustedRuns;
      this.totalRuns += adjustedRuns;
      if (wicket) {
        this.wicketsLost += 1;
      }
      const lvlId = this.currentLevel().id;
      if (this.runs > (this.progress.bestScores[lvlId] || 0)) {
        this.progress.bestScores[lvlId] = this.runs;
        this._saveProgress();
      }
      if (wicket) {
        this._playBeep("damage");
      } else if (adjustedRuns >= 6) {
        this._playBeep("win");
      } else if (adjustedRuns > 0) {
        this._playBeep("success");
      }
      if (!wicket && adjustedRuns > 0) {
        this.floatingTexts.push({
          x: this.ball.x,
          y: this.ball.y - 12,
          text: "+" + adjustedRuns,
          color: adjustedRuns === 6 ? "#facc15" : color,
          life: 0.95,
          maxLife: 0.95
        });
      }
      if (!wicket && adjustedRuns === 6) {
        this.shakeTimer = 0.28;
        this.shakeIntensity = 7;
      }
      this.resultText = displayText;
      this.resultColor = color;
      this.phase = this.phases.BALL_RESULT;
      this.phaseTimer = MC.CONFIG.TIMINGS.RESULT_DELAY;
    }

    _advanceAfterResult() {
      const lvl = this.currentLevel();

      if (this.runs >= lvl.target) {
        this.state = this.states.LOSE;
        this.phase = this.phases.GAME_OVER;
        return;
      }

      if (this.wicketsLost >= lvl.wickets || this.ballsUsed >= lvl.balls) {
        this.state = this.states.LOSE;
        this.phase = this.phases.GAME_OVER;
        return;
      }

      this.phase = this.phases.READY;
      this.phaseTimer = MC.CONFIG.TIMINGS.READY_DELAY;
    }

    _spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 50 + Math.random() * 140;
        this.particles.push(
          new MC.Particle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            color,
            0.35 + Math.random() * 0.25,
            2.5 + Math.random() * 2.5
          )
        );
      }
    }

    _updateEffects(dt) {
      if (this.batFlashTimer > 0) {
        this.batFlashTimer = Math.max(0, this.batFlashTimer - dt);
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i -= 1) {
        const ft = this.floatingTexts[i];
        ft.y -= 42 * dt;
        ft.life -= dt;
        if (ft.life <= 0) {
          this.floatingTexts.splice(i, 1);
        }
      }
    }

    _updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        const p = this.particles[i];
        p.update(dt);
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }

    render() {
      const ctx = this.ctx;
      const W = MC.CONFIG.CANVAS_WIDTH;
      const H = MC.CONFIG.CANVAS_HEIGHT;

      ctx.clearRect(0, 0, W, H);

      if (this.state === this.states.MENU) {
        this._renderTitleOnly(ctx, W, H);
        return;
      }

      ctx.save();
      if (this.shakeTimer > 0) {
        const mag = this.shakeIntensity * (this.shakeTimer / 0.28);
        const ox = (Math.random() - 0.5) * 2 * mag;
        const oy = (Math.random() - 0.5) * 2 * mag;
        ctx.translate(ox, oy);
      }

      this._renderField(ctx, W, H);
      this._renderAimZones(ctx);
      this._renderPitchMarkers(ctx);
      this._renderStumps(ctx);
      this._renderBowler(ctx);
      this._renderFielders(ctx);
      this._renderBatsman(ctx);
      this._renderBall(ctx);
      this._renderParticles(ctx);
      this._renderFloatingTexts(ctx);
      ctx.restore();

      this._renderHud(ctx, W);
      this._renderLevelHint(ctx, W, H);
      this._renderPhaseOverlay(ctx, W, H);

      if (this.showHelp) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 2.5;
        ctx.fillRect(W / 2 - 210, H / 2 - 145, 420, 290);
        ctx.strokeRect(W / 2 - 210, H / 2 - 145, 420, 290);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "900 28px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = "#4ade80";
        ctx.fillText("HOW TO PLAY", W / 2, H / 2 - 102);

        ctx.font = "600 18px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = "#f8fafc";
        const lines = [
          "Left / Right (A / D)  —  Aim zone",
          "Space or Click  —  Swing bat",
          "P  —  Pause / Resume",
          "R  —  Restart level",
          "M  —  Mute / Unmute audio"
        ];
        for (let i = 0; i < lines.length; i += 1) {
          ctx.fillText(lines[i], W / 2, H / 2 - 48 + i * 34);
        }

        ctx.font = "600 14px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = "#94a3b8";
        ctx.fillText("Press H or Esc to close", W / 2, H / 2 + 118);
        ctx.restore();
      }

      if (this.state === this.states.PAUSED) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "900 54px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = "#f8fafc";
        ctx.fillText("PAUSED", W / 2, H / 2 - 16);
        ctx.font = "600 20px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText("Press P to resume", W / 2, H / 2 + 32);
        ctx.restore();
      }
    }

    _renderTitleOnly(ctx, W, H) {
      // Rich green cricket outfield backdrop with title only
      const grad = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 560);
      grad.addColorStop(0, "#2f8a3c");
      grad.addColorStop(1, "#14421d");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle oval boundary rope for visual framing
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(
        MC.CONFIG.FIELD.CENTER_X,
        MC.CONFIG.FIELD.CENTER_Y,
        MC.CONFIG.FIELD.RX,
        MC.CONFIG.FIELD.RY,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();

      // Title only
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 76px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillText("MINI CRICKET", W / 2 + 4, H / 2 + 6);
      ctx.fillStyle = "#f8f9fa";
      ctx.fillText("MINI CRICKET", W / 2, H / 2);
      ctx.restore();
    }

    _renderField(ctx, W, H) {
      const f = MC.CONFIG.FIELD;
      const p = MC.CONFIG.PITCH;

      // Outer grass
      ctx.fillStyle = "#194d23";
      ctx.fillRect(0, 0, W, H);

      // Outfield oval with stripes
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(f.CENTER_X, f.CENTER_Y, f.RX, f.RY, 0, 0, Math.PI * 2);
      ctx.clip();

      const stripeW = 48;
      for (let x = 0; x < W; x += stripeW) {
        ctx.fillStyle = (x / stripeW) % 2 === 0 ? "#2e7d32" : "#28722c";
        ctx.fillRect(x, 0, stripeW, H);
      }
      ctx.restore();

      // Boundary rope
      ctx.strokeStyle = "#f1f5f9";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(f.CENTER_X, f.CENTER_Y, f.RX, f.RY, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 30-yard circle
      ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.ellipse(f.CENTER_X, f.CENTER_Y, f.INNER_RX, f.INNER_RY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Pitch
      ctx.fillStyle = "#d4b483";
      ctx.fillRect(p.X, p.Y, p.WIDTH, p.HEIGHT);
      ctx.strokeStyle = "#b79563";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.X, p.Y, p.WIDTH, p.HEIGHT);

      // Crease lines
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.X - 6, p.STUMP_Y_TOP + 12);
      ctx.lineTo(p.X + p.WIDTH + 6, p.STUMP_Y_TOP + 12);
      ctx.moveTo(p.X - 6, p.STUMP_Y_BOTTOM - 12);
      ctx.lineTo(p.X + p.WIDTH + 6, p.STUMP_Y_BOTTOM - 12);
      ctx.stroke();
    }

    _renderAimZones(ctx) {
      const zones = MC.CONFIG.AIM_ZONES;
      for (let i = 0; i < zones.length; i += 1) {
        const z = zones[i];
        const selected = i === this.selectedZoneIndex;
        const guarded = this.guardedZoneIndices.has(i);
        const zoneColor = guarded ? "#ef4444" : "#22c55e";
        ctx.save();
        ctx.beginPath();
        ctx.arc(z.x, z.y, selected ? 26 : 21, 0, Math.PI * 2);
        ctx.fillStyle = selected
          ? guarded
            ? "rgba(239, 68, 68, 0.35)"
            : "rgba(34, 197, 94, 0.35)"
          : guarded
            ? "rgba(127, 29, 29, 0.55)"
            : "rgba(20, 83, 45, 0.55)";
        ctx.fill();
        ctx.lineWidth = selected ? 3.5 : 1.8;
        ctx.strokeStyle = zoneColor;
        ctx.stroke();

        ctx.fillStyle = selected ? "#ffffff" : guarded ? "#fecaca" : "#bbf7d0";
        ctx.font = selected
          ? "900 18px 'Segoe UI', system-ui, sans-serif"
          : "700 15px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(z.label, z.x, z.y);
        ctx.restore();
      }
    }

    _renderPitchMarkers(ctx) {
      if (this.phase !== this.phases.BOWLING || !this.ball.active) {
        return;
      }

      // Bounce marker on the pitch before the ball pitches
      if (this.bounceMarker && !this.ball.bounced) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.fillStyle = "rgba(250, 204, 21, 0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(this.bounceMarker.x, this.bounceMarker.y, 11, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Timing marker ring near the batting crease
      const dy = Math.abs(this.ball.y - MC.CONFIG.PITCH.BATSMAN_Y);
      const maxRange = 110;
      if (dy <= maxRange && this.ball.y <= MC.CONFIG.PITCH.BATSMAN_Y + 24) {
        const closeness = Math.max(0, 1 - dy / maxRange);
        const radius = 16 + (1 - closeness) * 18;
        const inSweetSpot = dy <= MC.CONFIG.BAT.HIT_RADIUS_Y;
        ctx.save();
        ctx.strokeStyle = inSweetSpot
          ? "rgba(74, 222, 128, 0.95)"
          : "rgba(250, 204, 21, " + (0.35 + closeness * 0.5).toFixed(2) + ")";
        ctx.lineWidth = inSweetSpot ? 3 : 2;
        ctx.beginPath();
        ctx.arc(this.batsman.x, this.batsman.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    _renderStumps(ctx) {
      const cx = MC.CONFIG.FIELD.CENTER_X;
      const drawSet = (y) => {
        // Bails
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 9, y);
        ctx.lineTo(cx + 9, y);
        ctx.stroke();

        // Three wooden stumps
        ctx.fillStyle = "#fef08a";
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 1.2;
        for (let i = -1; i <= 1; i += 1) {
          ctx.beginPath();
          ctx.arc(cx + i * 9, y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      };
      drawSet(MC.CONFIG.PITCH.STUMP_Y_TOP);
      drawSet(MC.CONFIG.PITCH.STUMP_Y_BOTTOM);
    }

    _renderBowler(ctx) {
      const bx = MC.CONFIG.FIELD.CENTER_X;
      const by = MC.CONFIG.PITCH.BOWLER_Y - 12;

      ctx.save();
      ctx.translate(bx, by);

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 9, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shoulders
      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bowling arm animation when bowling
      let armAngle = 0.6;
      if (this.phase === this.phases.BOWLING && this.ball.active) {
        const progress = Math.min(1, Math.max(0, (this.ball.y - MC.CONFIG.PITCH.BOWLER_Y) / 90));
        armAngle = -1.1 + progress * 2.2;
      }
      ctx.save();
      ctx.rotate(armAngle);
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(18, 8);
      ctx.stroke();
      ctx.restore();

      // Head / cap
      ctx.fillStyle = "#991b1b";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    _renderFielders(ctx) {
      for (let i = 0; i < this.fielders.length; i += 1) {
        const f = this.fielders[i];
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath();
        ctx.ellipse(f.x, f.y + 8, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ef4444";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    _renderBatsman(ctx) {
      const b = this.batsman;
      ctx.save();
      ctx.translate(b.x, b.y);

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(0, 9, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle left/right aim indicator
      if (this.phase === this.phases.READY || this.phase === this.phases.BOWLING) {
        let aim = 0;
        if (this.input.isDown("ArrowLeft") || this.input.isDown("KeyA")) {
          aim = -1;
        } else if (this.input.isDown("ArrowRight") || this.input.isDown("KeyD")) {
          aim = 1;
        }
        const aimAngle = -Math.PI / 2 + aim * 0.6;
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(Math.cos(aimAngle) * 58, Math.sin(aimAngle) * 58);
        ctx.stroke();
        ctx.restore();
      }

      // Bat swing arc trail & blade
      let batAngle = -0.35;
      if (b.isSwinging()) {
        const t = 1 - b.swingTimer / MC.CONFIG.BAT.SWING_DURATION;
        batAngle = -1.35 + t * 2.4 + b.swingDir * 0.4;

        ctx.save();
        ctx.strokeStyle = "rgba(255, 240, 150, " + ((1 - t) * 0.55).toFixed(2) + ")";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, 0, 26, -Math.PI / 2 - 1.2 + b.swingDir * 0.4, -Math.PI / 2 + batAngle);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.rotate(batAngle);
      // Bat handle
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(-1.5, -8, 3, 9);
      // Bat blade
      ctx.fillStyle = this.batFlashTimer > 0 ? "#fef08a" : "#e9c46a";
      ctx.strokeStyle = this.batFlashTimer > 0 ? "#ffffff" : "#6c4b23";
      ctx.lineWidth = this.batFlashTimer > 0 ? 2.5 : 1.5;
      ctx.fillRect(-3.5, -32, 7, 25);
      ctx.strokeRect(-3.5, -32, 7, 25);
      if (this.batFlashTimer > 0) {
        ctx.fillStyle = "rgba(255, 255, 255, " + (this.batFlashTimer / 0.14 * 0.7).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(0, -20, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Shoulders / jersey
      ctx.fillStyle = "#2563eb";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Helmet & visor
      ctx.fillStyle = "#1d4ed8";
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -1, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(-5, -8, 10, 3);

      ctx.restore();
    }

    _renderBall(ctx) {
      const ball = this.ball;
      if (!ball.active) {
        return;
      }

      // Trail
      for (let i = 0; i < ball.trail.length; i += 1) {
        const t = ball.trail[i];
        const alpha = (i + 1) / (ball.trail.length + 1);
        ctx.fillStyle = "rgba(255, 255, 255, " + (alpha * 0.35).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(t.x, t.y - t.z * 0.35, 3 * alpha, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground shadow
      const shadowScale = Math.max(0.4, 1 - ball.z / 240);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(ball.x, ball.y + 3, 6 * shadowScale, 3.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ball body
      const r = MC.CONFIG.BALL.RADIUS + ball.z * 0.025;
      ctx.fillStyle = "#dc2626";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y - ball.z * 0.35, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    _renderFloatingTexts(ctx) {
      for (let i = 0; i < this.floatingTexts.length; i += 1) {
        const ft = this.floatingTexts[i];
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.font = "900 26px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillText(ft.text, ft.x + 2, ft.y + 2);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }

    _renderParticles(ctx) {
      for (let i = 0; i < this.particles.length; i += 1) {
        const p = this.particles[i];
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    _renderHud(ctx, W) {
      const lvl = this.currentLevel();
      const ballsLeft = Math.max(0, lvl.balls - this.ballsUsed);
      const wicketsLeft = Math.max(0, lvl.wickets - this.wicketsLost);
      const displayTime =
        typeof lvl.countdownSeconds === "number" && lvl.countdownSeconds > 0
          ? Math.max(0, lvl.countdownSeconds - this.elapsedTime)
          : this.elapsedTime;
      const mins = Math.floor(displayTime / 60);
      const secs = Math.floor(displayTime % 60);
      const timeStr = mins + ":" + (secs < 10 ? "0" : "") + secs;

      ctx.fillStyle = "rgba(10, 22, 14, 0.78)";
      ctx.fillRect(0, 0, W, 46);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
      ctx.textBaseline = "middle";

      ctx.textAlign = "left";
      ctx.fillText("LVL " + lvl.id + "/5", 16, 23);

      ctx.textAlign = "center";
      ctx.fillText(
        "RUNS " +
          this.runs +
          "  |  TARGET " +
          lvl.target +
          "  |  WKTS " +
          wicketsLeft +
          "  |  BALLS " +
          ballsLeft +
          "  |  TIME " +
          timeStr,
        W / 2,
        23
      );

      const timingColor =
        this.lastTimingLabel === "PERFECT"
          ? "#4ade80"
          : this.lastTimingLabel === "GOOD"
            ? "#facc15"
            : this.lastTimingLabel === "MISS"
              ? "#f87171"
              : "#cbd5e1";
      ctx.textAlign = "right";
      ctx.fillStyle = timingColor;
      ctx.fillText("LAST: " + this.lastTimingLabel, W - 16, 23);
    }

    _renderLevelHint(ctx, W, H) {
      const lvl = this.currentLevel();
      if (
        lvl.zoneWarningSeconds &&
        this.phase === this.phases.READY &&
        this.phaseTimer <= lvl.zoneWarningSeconds
      ) {
        ctx.save();
        ctx.fillStyle = "rgba(185, 28, 28, 0.85)";
        ctx.fillRect(W / 2 - 120, 56, 240, 28);
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 13px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("ZONES SHIFTING!", W / 2, 70);
        ctx.restore();
      }
      if (
        !lvl.showHints ||
        !lvl.hint ||
        (this.phase !== this.phases.READY && this.phase !== this.phases.BOWLING)
      ) {
        return;
      }

      ctx.save();
      ctx.fillStyle = "rgba(10, 22, 14, 0.72)";
      ctx.fillRect(0, H - 34, W, 34);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lvl.hint, W / 2, H - 17);
      ctx.restore();
    }

    _renderPhaseOverlay(ctx, W, H) {
      if (this.phase === this.phases.BALL_RESULT) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "900 48px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillText(this.resultText, W / 2 + 3, H / 2 + 3);
        ctx.fillStyle = this.resultColor;
        ctx.fillText(this.resultText, W / 2, H / 2);
        ctx.restore();
        return;
      }

      if (
        this.phase === this.phases.LEVEL_COMPLETE ||
        this.phase === this.phases.GAME_OVER ||
        this.phase === this.phases.VICTORY
      ) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        let heading = "LEVEL COMPLETE";
        let sub = "Press Space or Click for next level";
        let color = "#4ade80";

        if (this.state === this.states.LOSE || this.phase === this.phases.GAME_OVER) {
          heading = "INNINGS OVER";
          sub = "Runs: " + this.runs + " | Enter: Next Level  |  R: Restart";
          color = "#f87171";
        } else if (this.state === this.states.WIN || this.phase === this.phases.VICTORY) {
          heading = "CHAMPION!";
          sub = "Total Runs: " + this.totalRuns + " | Enter: Next Level  |  R: Restart";
          color = "#facc15";
        } else if (this.phase === this.phases.LEVEL_COMPLETE) {
          heading = "LEVEL COMPLETE";
          sub = "Enter: Next Level  |  R: Restart";
          color = "#4ade80";
        }

        ctx.font = "900 54px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = color;
        ctx.fillText(heading, W / 2, H / 2 - 20);

        ctx.font = "600 22px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(sub, W / 2, H / 2 + 34);

        const bestParts = [];
        for (let i = 0; i < MC.LEVELS.length; i += 1) {
          const id = i + 1;
          const unlocked = id <= this.progress.unlockedLevel;
          bestParts.push(
            unlocked
              ? "[" + id + "] Best " + (this.progress.bestScores[id] || 0)
              : "[" + id + "] Locked"
          );
        }
        ctx.font = "600 14px 'Segoe UI', system-ui, sans-serif";
        ctx.fillStyle = "#cbd5e1";
        ctx.fillText(bestParts.join("   "), W / 2, H / 2 + 78);
        ctx.restore();
      }
    }
  }

  MC.Game = Game;
})(window);
