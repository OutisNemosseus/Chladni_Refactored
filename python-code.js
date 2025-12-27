// Python code for Chladni pattern generation (used by Pyodide)
const pythonCode = `
import numpy as np
import io, base64
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

def generate_chladni_general(n, m, a, b, N=300):
    """
    Chladni pattern:
        0 = a sin(pi n x) sin(pi m y) + b sin(pi m x) sin(pi n y)
    Returns base64-encoded PNG of the node lines (Z = 0).
    """
    x = np.linspace(0.0, 1.0, N)
    y = np.linspace(0.0, 1.0, N)
    X, Y = np.meshgrid(x, y)

    Z = a * np.sin(np.pi * n * X) * np.sin(np.pi * m * Y) + \\
        b * np.sin(np.pi * m * X) * np.sin(np.pi * n * Y)

    fig, ax = plt.subplots(figsize=(4, 4), dpi=150)
    # only plot the node lines (Z = 0)
    ax.contour(X, Y, Z, levels=[0.0], linewidths=0.6)
    ax.set_aspect("equal")
    ax.axis("off")

    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", pad_inches=0)
    plt.close(fig)
    buf.seek(0)
    img_b64 = base64.b64encode(buf.read()).decode("ascii")
    return "data:image/png;base64," + img_b64
`;
