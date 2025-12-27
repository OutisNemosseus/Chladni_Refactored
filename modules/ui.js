// ui.js - Handles all UI interactions, sliders, and animations

class ChladniUI {
  constructor(config = {}) {
    // Element IDs configuration
    this.config = {
      statusId: "status",
      plotId: "plot",
      runButtonId: "run-btn",
      sliderIds: ["a", "n", "m", "b"],
      ...config
    };

    // DOM elements
    this.elements = {
      status: document.getElementById(this.config.statusId),
      plot: document.getElementById(this.config.plotId),
      runButton: document.getElementById(this.config.runButtonId),
      sliders: {},
      labels: {},
      playButtons: {}
    };

    // Initialize slider elements
    this.config.sliderIds.forEach(name => {
      this.elements.sliders[name] = document.getElementById(name);
      this.elements.labels[name] = document.getElementById(`${name}-value`);
      this.elements.playButtons[name] = document.getElementById(`play-${name}`);
    });

    // Animation state for each parameter
    this.animState = {};
    this.config.sliderIds.forEach(name => {
      this.animState[name] = { playing: false, dir: 1, timer: null };
    });

    // Callbacks
    this.onParameterChange = null;  // callback: (params) => void
    this.onGenerateClick = null;    // callback: () => void

    this._setupEventListeners();
  }

  /**
   * Set callback functions
   */
  setCallbacks({ onParameterChange, onGenerateClick }) {
    if (onParameterChange) this.onParameterChange = onParameterChange;
    if (onGenerateClick) this.onGenerateClick = onGenerateClick;
  }

  /**
   * Get current parameter values from sliders
   * @returns {Object} { a, n, m, b }
   */
  getParameters() {
    const params = {};
    this.config.sliderIds.forEach(name => {
      params[name] = parseFloat(this.elements.sliders[name].value);
    });
    return params;
  }

  /**
   * Update status text
   * @param {string} message
   */
  setStatus(message) {
    if (this.elements.status) {
      this.elements.status.textContent = message;
    }
  }

  /**
   * Update the plot image
   * @param {string} src - Image source (data URL)
   */
  setPlotImage(src) {
    if (this.elements.plot) {
      this.elements.plot.src = src;
    }
  }

  /**
   * Enable all interactive controls
   */
  enableControls() {
    if (this.elements.runButton) {
      this.elements.runButton.disabled = false;
    }
    Object.values(this.elements.playButtons).forEach(btn => {
      if (btn) btn.disabled = false;
    });
  }

  /**
   * Disable all interactive controls
   */
  disableControls() {
    if (this.elements.runButton) {
      this.elements.runButton.disabled = true;
    }
    Object.values(this.elements.playButtons).forEach(btn => {
      if (btn) btn.disabled = true;
    });
  }

  _setupEventListeners() {
    // Slider input handlers
    this.config.sliderIds.forEach(name => {
      const slider = this.elements.sliders[name];
      if (slider) {
        slider.addEventListener("input", () => {
          this._updateLabel(name);
          if (this.onParameterChange) {
            this.onParameterChange(this.getParameters());
          }
        });
      }
    });

    // Run button handler
    if (this.elements.runButton) {
      this.elements.runButton.addEventListener("click", () => {
        if (this.onGenerateClick) {
          this.onGenerateClick();
        }
      });
    }

    // Play button handlers
    this.config.sliderIds.forEach(name => {
      const playBtn = this.elements.playButtons[name];
      if (playBtn) {
        playBtn.addEventListener("click", () => {
          this._toggleAnimation(name);
        });
      }
    });
  }

  _updateLabel(name) {
    const slider = this.elements.sliders[name];
    const label = this.elements.labels[name];
    if (slider && label) {
      const v = parseFloat(slider.value);
      label.textContent = Number.isInteger(v) ? String(v) : v.toFixed(1);
    }
  }

  _toggleAnimation(name) {
    const state = this.animState[name];
    const slider = this.elements.sliders[name];
    const btn = this.elements.playButtons[name];

    if (state.playing) {
      // Stop animation
      this._stopAnimation(name);
    } else {
      // Start animation
      this._startAnimation(name);
    }
  }

  _startAnimation(name) {
    const state = this.animState[name];
    const slider = this.elements.sliders[name];
    const btn = this.elements.playButtons[name];

    state.playing = true;
    state.dir = 1;
    if (btn) btn.textContent = "⏸";

    const step = parseFloat(slider.step) || 0.5;
    const min = parseFloat(slider.min);
    const max = parseFloat(slider.max);

    state.timer = setInterval(() => {
      let v = parseFloat(slider.value);
      v += state.dir * step;

      if (v > max) {
        v = max;
        state.dir = -1;
      } else if (v < min) {
        v = min;
        state.dir = 1;
      }

      slider.value = v;
      this._updateLabel(name);

      if (this.onParameterChange) {
        this.onParameterChange(this.getParameters(), true); // true = fromAnimation
      }
    }, 700);
  }

  _stopAnimation(name) {
    const state = this.animState[name];
    const btn = this.elements.playButtons[name];

    clearInterval(state.timer);
    state.timer = null;
    state.playing = false;
    if (btn) btn.textContent = "▶";
  }

  /**
   * Stop all running animations
   */
  stopAllAnimations() {
    this.config.sliderIds.forEach(name => {
      if (this.animState[name].playing) {
        this._stopAnimation(name);
      }
    });
  }

  /**
   * Check if any animation is currently playing
   * @returns {boolean}
   */
  isAnimating() {
    return this.config.sliderIds.some(name => this.animState[name].playing);
  }
}

/**
 * Factory function to create UI controller
 * @param {Object} config - Optional configuration overrides
 * @returns {ChladniUI}
 */
function createUI(config) {
  return new ChladniUI(config);
}
