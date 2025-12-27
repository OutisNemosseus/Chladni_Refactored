// kernel-waiter.js - Manages async kernel operations with queuing and state tracking

class KernelWaiter {
  constructor(kernel) {
    this.kernel = kernel;
    this.pendingOperations = [];
    this.isProcessing = false;
    this.onOperationStart = null;  // callback: (operation: string) => void
    this.onOperationEnd = null;    // callback: (operation: string, result: any) => void
    this.onOperationError = null;  // callback: (operation: string, error: Error) => void
  }

  setCallbacks({ onOperationStart, onOperationEnd, onOperationError }) {
    if (onOperationStart) this.onOperationStart = onOperationStart;
    if (onOperationEnd) this.onOperationEnd = onOperationEnd;
    if (onOperationError) this.onOperationError = onOperationError;
  }

  // Wait for kernel to be ready before executing
  async waitForReady() {
    return new Promise((resolve) => {
      if (this.kernel.isReady) {
        resolve();
        return;
      }
      
      const originalOnReady = this.kernel.onReady;
      this.kernel.onReady = () => {
        if (originalOnReady) originalOnReady();
        resolve();
      };
    });
  }

  // Queue an operation to be executed
  async enqueue(operationName, code) {
    return new Promise((resolve, reject) => {
      this.pendingOperations.push({
        name: operationName,
        code,
        resolve,
        reject
      });
      this._processQueue();
    });
  }

  // Execute immediately if kernel is ready (skip queue for real-time updates)
  async executeImmediate(operationName, code, silent = false) {
    if (!this.kernel.isReady) {
      return null;
    }

    if (!silent && this.onOperationStart) {
      this.onOperationStart(operationName);
    }

    try {
      const result = await this.kernel.execute(code);
      if (!silent && this.onOperationEnd) {
        this.onOperationEnd(operationName, result);
      }
      return result;
    } catch (err) {
      if (this.onOperationError) {
        this.onOperationError(operationName, err);
      }
      throw err;
    }
  }

  async _processQueue() {
    if (this.isProcessing || this.pendingOperations.length === 0) {
      return;
    }

    if (!this.kernel.isReady) {
      await this.waitForReady();
    }

    this.isProcessing = true;

    while (this.pendingOperations.length > 0) {
      const operation = this.pendingOperations.shift();
      
      if (this.onOperationStart) {
        this.onOperationStart(operation.name);
      }

      try {
        const result = await this.kernel.execute(operation.code);
        if (this.onOperationEnd) {
          this.onOperationEnd(operation.name, result);
        }
        operation.resolve(result);
      } catch (err) {
        if (this.onOperationError) {
          this.onOperationError(operation.name, err);
        }
        operation.reject(err);
      }
    }

    this.isProcessing = false;
  }

  // Get current queue length
  get queueLength() {
    return this.pendingOperations.length;
  }

  // Check if currently processing
  get isBusy() {
    return this.isProcessing;
  }
}

// Factory function to create waiter for a kernel
function createKernelWaiter(kernel) {
  return new KernelWaiter(kernel);
}
