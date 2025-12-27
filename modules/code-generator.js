// code-generator.js - Generates Python code strings for execution

const CodeGenerator = {
  /**
   * Generate code to create a Chladni pattern
   * @param {Object} params - Pattern parameters
   * @param {number} params.n - First mode number
   * @param {number} params.m - Second mode number  
   * @param {number} params.a - First amplitude coefficient
   * @param {number} params.b - Second amplitude coefficient
   * @returns {string} Python code string
   */
  generateChladniPattern({ n, m, a, b }) {
    return `
img = generate_chladni_general(n=${n}, m=${m}, a=${a}, b=${b})
img
`;
  },

  /**
   * Generate a descriptive string for the current parameters
   * @param {Object} params - Pattern parameters
   * @returns {string} Human-readable description
   */
  describeParams({ n, m, a, b }) {
    return `(a=${a}, n=${n}, m=${m}, b=${b})`;
  }
};
