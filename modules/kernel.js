// kernel.js - Handles Pyodide initialization and Python code execution

class Kernel {
  constructor() {
    this.pyodide = null;
    this.isReady = false;
    this.onStatusChange = null; // callback: (status: string) => void
    this.onReady = null;        // callback: () => void
    this.onError = null;        // callback: (error: Error) => void
  }

  setCallbacks({ onStatusChange, onReady, onError }) {
    if (onStatusChange) this.onStatusChange = onStatusChange;
    if (onReady) this.onReady = onReady;
    if (onError) this.onError = onError;
  }

  _emitStatus(message) {
    if (this.onStatusChange) {
      this.onStatusChange(message);
    }
  }

  _emitError(error) {
    console.error(error);
    if (this.onError) {
      this.onError(error);
    }
  }

  async initialize(pythonCode) {
    try {
      this._emitStatus("Loading Pyodide core…");
      this.pyodide = await loadPyodide();

      this._emitStatus("Loading numpy & matplotlib…");
      await this.pyodide.loadPackage(["numpy", "matplotlib"]);

      this._emitStatus("Initializing Python code…");
      await this.pyodide.runPythonAsync(pythonCode);

      this.isReady = true;
      this._emitStatus("Ready. 拖动滑块或按 ▶ 播放。");

      if (this.onReady) {
        this.onReady();
      }
    } catch (err) {
      this._emitError(err);
      this._emitStatus("Error initializing Pyodide: " + err);
    }
  }

  async execute(code) {
    if (!this.isReady) {
      throw new Error("Kernel not ready");
    }
    return await this.pyodide.runPythonAsync(code);
  }
}

// Export singleton instance
const kernel = new Kernel();
