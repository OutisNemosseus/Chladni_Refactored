// main.js - Application entry point and module orchestration

/**
 * Main application class that wires together all modules
 */
class ChladniApp {
  constructor() {
    // Initialize modules
    this.ui = createUI();
    this.highlighter = createHighlighter("py-code", "copy-btn");
    this.waiter = createKernelWaiter(kernel);

    this._setupCallbacks();
    this._displayPythonCode();
  }

  _setupCallbacks() {
    // Kernel status updates -> UI
    kernel.setCallbacks({
      onStatusChange: (status) => this.ui.setStatus(status),
      onReady: () => this._onKernelReady(),
      onError: (err) => console.error("Kernel error:", err)
    });

    // UI events -> rendering
    this.ui.setCallbacks({
      onParameterChange: (params, fromAnimation) => this._render(params, fromAnimation),
      onGenerateClick: () => this._render(this.ui.getParameters(), false)
    });
  }

  _displayPythonCode() {
    // Display the Python code in the highlighter
    this.highlighter.setCode(pythonCode);
  }

  async _onKernelReady() {
    this.ui.enableControls();
    // Initial render
    await this._render(this.ui.getParameters(), false);
  }

  async _render(params, fromAnimation = false) {
    if (!kernel.isReady) return;

    const { a, n, m, b } = params;
    const description = CodeGenerator.describeParams(params);

    if (!fromAnimation) {
      this.ui.setStatus(`Rendering ${description} …`);
    }

    try {
      const code = CodeGenerator.generateChladniPattern(params);
      const imgSrc = await this.waiter.executeImmediate("render", code, fromAnimation);
      
      if (imgSrc) {
        this.ui.setPlotImage(imgSrc);
        if (!fromAnimation) {
          this.ui.setStatus(`Rendered ${description}.`);
        }
      }
    } catch (err) {
      console.error(err);
      this.ui.setStatus("Error updating plot: " + err);
    }
  }

  /**
   * Start the application
   */
  async start() {
    await kernel.initialize(pythonCode);
  }
}

// Initialize and start the application
const app = new ChladniApp();
app.start();
