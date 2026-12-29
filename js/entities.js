(function (global) {
  "use strict";

  const MC = (global.MiniCricket = global.MiniCricket || {});

  class Ball {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = MC.CONFIG.FIELD.CENTER_X;
      this.y = MC.CONFIG.PITCH.BOWLER_Y;
      this.z = 16;
      this.vx = 0;
      this.vy = 0;
      this.vz = 0;
      this.spin = 0;
      this.bounced = false;
      this.hit = false;
      this.active = false;
      this.trail = [];
    }

    launch(vx, vy, vz, spin) {
      this.vx = vx;
      this.vy = vy;
      this.vz = vz;
      this.spin = spin || 0;
      this.bounced = false;
      this.hit = false;
      this.active = true;
      this.trail = [];
    }

    update(dt) {
      if (!this.active) {
        return;
      }

      const cfg = MC.CONFIG.BALL;

      // Save trail point
      this.trail.push({ x: this.x, y: this.y, z: this.z });
      if (this.trail.length > 12) {
        this.trail.shift();
      }

      // Spin applies gentle lateral drift before bounce or shortly after
      if (!this.hit) {
        this.vx += this.spin * dt * (this.bounced ? 1.35 : 0.45);
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Vertical physics (height z)
      this.vz -= cfg.GRAVITY_Z * dt;
      this.z += this.vz * dt;

      if (this.z <= 0) {
        this.z = 0;
        if (Math.abs(this.vz) > 40) {
          this.vz = -this.vz * cfg.MAX_BOUNCE;
          this.bounced = true;
        } else {
          this.vz = 0;
          this.bounced = true;
        }
      }

      // Ground rolling friction once hit and low
      if (this.hit && this.z <= 1) {
        const drag = Math.pow(cfg.GROUND_FRICTION, dt * 60);
        this.vx *= drag;
        this.vy *= drag;
      }
    }

    speed() {
      return Math.hypot(this.vx, this.vy);
    }
  }

  class Batsman {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = MC.CONFIG.FIELD.CENTER_X;
      this.y = MC.CONFIG.PITCH.BATSMAN_Y;
      this.swingTimer = 0;
      this.swingDir = 0; // -1 left, 0 straight, 1 right
      this.hitCooldown = 0;
    }

    update(dt, input) {
      const cfg = MC.CONFIG.BAT;
      let move = 0;
      if (input.isDown("ArrowLeft") || input.isDown("KeyA")) {
        move -= 1;
      }
      if (input.isDown("ArrowRight") || input.isDown("KeyD")) {
        move += 1;
      }

      this.x += move * cfg.SPEED * dt;
      this.x = Math.max(cfg.MIN_X + 10, Math.min(cfg.MAX_X - 10, this.x));

      if (this.swingTimer > 0) {
        this.swingTimer = Math.max(0, this.swingTimer - dt);
      }
      if (this.hitCooldown > 0) {
        this.hitCooldown = Math.max(0, this.hitCooldown - dt);
      }
    }

    swing(dir) {
      if (this.swingTimer <= 0) {
        this.swingTimer = MC.CONFIG.BAT.SWING_DURATION;
        this.swingDir = dir;
        return true;
      }
      return false;
    }

    isSwinging() {
      return this.swingTimer > 0;
    }
  }

  class Fielder {
    constructor(x, y, speed, catchRadius) {
      this.homeX = x;
      this.homeY = y;
      this.x = x;
      this.y = y;
      this.speed = speed;
      this.catchRadius = catchRadius || 16;
    }

    reset() {
      this.x = this.homeX;
      this.y = this.homeY;
    }

    update(dt, ball, chase) {
      let targetX = this.homeX;
      let targetY = this.homeY;

      if (chase && ball.active && ball.hit) {
        const dist = Math.hypot(ball.x - this.x, ball.y - this.y);
        if (dist < 175) {
          targetX = ball.x;
          targetY = ball.y;
        }
      }

      const dx = targetX - this.x;
      const dy = targetY - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        const step = Math.min(d, this.speed * dt);
        this.x += (dx / d) * step;
        this.y += (dy / d) * step;
      }
    }
  }

  class Particle {
    constructor(x, y, vx, vy, color, life, size) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.life = life;
      this.maxLife = life;
      this.size = size || 3;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.life -= dt;
    }
  }

  MC.Ball = Ball;
  MC.Batsman = Batsman;
  MC.Fielder = Fielder;
  MC.Particle = Particle;
})(window);
