## What is happening

The observed image is modelled as $b = Ax + \varepsilon$, where $A$ is a Gaussian blur and $\varepsilon$ is noise.
We recover $x$ by solving

$$
\min_{x}\ \underbrace{\tfrac12 \|Ax - b\|_2^2}_{f(x)} \;+\; \underbrace{\lambda \|Wx\|_1}_{g(x)},
$$

where $W$ is an orthonormal Haar wavelet transform: natural images have few large wavelet coefficients.
This is a **monotone inclusion** $0 \in \nabla f(x) + \partial g(x)$, solved by splitting:

- **Forward-backward:** $x_{n+1} = \operatorname{prox}_{\lambda g}\big(x_n - \nabla f(x_n)\big)$, with the fixed step $1/L$ ($L = 1$ here).
- **Inertial self-adaptive forward-backward:** extrapolate $w_n = x_n + \theta_n (x_n - x_{n-1})$, take a forward-backward step at $w_n$ with step $\lambda_n$, and update
  $\lambda_{n+1} = \min\{ \mu \|x_{n+1} - w_n\| / \|\nabla f(x_{n+1}) - \nabla f(w_n)\|,\ \lambda_n \}$.

Quality is measured by the **peak signal-to-noise ratio** (PSNR, in decibels).

My paper in the *Journal of Computational and Applied Mathematics* (2026) develops an enhanced
Mann-type algorithm for split equality variational inclusion and fixed-point problems with applications in
image recovery. This demo is a simplified, self-contained illustration of the same ideas, not a
reproduction of that paper's algorithm or experiments.
