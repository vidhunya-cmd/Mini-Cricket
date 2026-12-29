(function (global) {
  "use strict";

  const MC = (global.MiniCricket = global.MiniCricket || {});

  class InputManager {
    constructor(canvas) {
      this.canvas = canvas;
      this.keys = Object.create(null);
      this.justPressed = Object.create(null);
      this.pointerClicked = false;
      this.pointerX = MC.CONFIG.FIELD.CENTER_X;
      this.pointerY = MC.CONFIG.FIELD.CENTER_Y;

      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onBlur = this._onBlur.bind(this);
      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);

      window.addEventListener("keydown", this._onKeyDown, { passive: false });
      window.addEventListener("keyup", this._onKeyUp);
      window.addEventListener("blur", this._onBlur);
      if (this.canvas) {
        this.canvas.addEventListener("pointerdown", this._onPointerDown);
        this.canvas.addEventListener("pointermove", this._onPointerMove);
      }
    }

    _onKeyDown(event) {
      const code = event.code;
      if (
        code === "Space" ||
        code === "ArrowLeft" ||
        code === "ArrowRight" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "PageUp" ||
        code === "PageDown" ||
        code === "Home" ||
        code === "End"
      ) {
        event.preventDefault();
      }
      if (!code) {
        return;
      }
      if (!this.keys[code]) {
        this.justPressed[code] = true;
      }
      this.keys[code] = true;
    }

    _onKeyUp(event) {
      if (event.code) {
        this.keys[event.code] = false;
      }
    }

    _onBlur() {
      this.keys = Object.create(null);
      this.justPressed = Object.create(null);
      this.pointerClicked = false;
    }

    _toCanvasCoords(event) {
      if (!this.canvas) {
        return { x: MC.CONFIG.FIELD.CENTER_X, y: MC.CONFIG.FIELD.CENTER_Y };
      }
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return { x: MC.CONFIG.FIELD.CENTER_X, y: MC.CONFIG.FIELD.CENTER_Y };
      }
      const scaleX = MC.CONFIG.CANVAS_WIDTH / rect.width;
      const scaleY = MC.CONFIG.CANVAS_HEIGHT / rect.height;
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY
      };
    }

    _onPointerDown(event) {
      const pos = this._toCanvasCoords(event);
      this.pointerX = pos.x;
      this.pointerY = pos.y;
      this.pointerClicked = true;
    }

    _onPointerMove(event) {
      const pos = this._toCanvasCoords(event);
      this.pointerX = pos.x;
      this.pointerY = pos.y;
    }

    isDown(code) {
      return Boolean(this.keys[code]);
    }

    wasPressed(code) {
      return Boolean(this.justPressed[code]);
    }

    consumeAction() {
      const pressed =
        this.justPressed.Space ||
        this.justPressed.Enter ||
        this.pointerClicked;
      return Boolean(pressed);
    }

    endFrame() {
      this.justPressed = Object.create(null);
      this.pointerClicked = false;
    }

    destroy() {
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      window.removeEventListener("blur", this._onBlur);
      if (this.canvas) {
        this.canvas.removeEventListener("pointerdown", this._onPointerDown);
        this.canvas.removeEventListener("pointermove", this._onPointerMove);
      }
    }
  }

  MC.InputManager = InputManager;
})(window);
