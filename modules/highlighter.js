// highlighter.js - Handles code display and copy functionality

class CodeHighlighter {
  constructor(codeElement, copyButton) {
    this.codeElement = codeElement;
    this.copyButton = copyButton;
    this.currentCode = "";
    this.copyButtonOriginalText = copyButton ? copyButton.textContent : "";
    
    this._setupCopyButton();
  }

  /**
   * Display code in the code element
   * @param {string} code - Code to display
   */
  setCode(code) {
    this.currentCode = code;
    if (this.codeElement) {
      this.codeElement.textContent = code;
    }
  }

  /**
   * Get the currently displayed code
   * @returns {string}
   */
  getCode() {
    return this.currentCode;
  }

  _setupCopyButton() {
    if (!this.copyButton) return;

    this.copyButton.addEventListener("click", async () => {
      await this.copyToClipboard();
    });
  }

  /**
   * Copy current code to clipboard
   * @returns {Promise<boolean>} Success status
   */
  async copyToClipboard() {
    try {
      await navigator.clipboard.writeText(this.currentCode);
      this._showCopySuccess();
      return true;
    } catch (e) {
      this._showCopyError(e);
      return false;
    }
  }

  _showCopySuccess() {
    if (!this.copyButton) return;
    
    const originalText = this.copyButtonOriginalText;
    this.copyButton.textContent = "已复制 ✓";
    setTimeout(() => {
      this.copyButton.textContent = originalText;
    }, 1200);
  }

  _showCopyError(error) {
    console.error("Copy failed:", error);
    alert("复制失败，可能浏览器不支持 clipboard API");
  }
}

/**
 * Factory function to create a highlighter
 * @param {string} codeElementId - ID of the code display element
 * @param {string} copyButtonId - ID of the copy button
 * @returns {CodeHighlighter}
 */
function createHighlighter(codeElementId, copyButtonId) {
  const codeElement = document.getElementById(codeElementId);
  const copyButton = document.getElementById(copyButtonId);
  return new CodeHighlighter(codeElement, copyButton);
}
