## The test problem

Each run generates a random **affine monotone variational inequality**: find $x^* \in C$ such that

$$
\langle F(x^*), x - x^* \rangle \ge 0 \quad \forall x \in C, \qquad F(x) = Mx + q,\quad M = S + K,
$$

where $S$ is symmetric positive semidefinite ("monotone part") and $K$ is skew-symmetric ("rotation"). When the rotation dominates,
$F$ is monotone but far from a gradient, and the projected gradient method $x_{n+1} = P_C(x_n - \lambda F x_n)$ can stall or circle.

## The algorithms

- **Extragradient (Korpelevich):** $y_n = P_C(x_n - \lambda F x_n)$, $\; x_{n+1} = P_C(x_n - \lambda F y_n)$. Two projections per iteration.
- **Tseng's forward-backward-forward:** $y_n = P_C(x_n - \lambda F x_n)$, $\; x_{n+1} = y_n - \lambda(F y_n - F x_n)$. Only one projection.
- **Inertial self-adaptive Tseng:** extrapolate $w_n = x_n + \theta_n(x_n - x_{n-1})$ with the safeguard $\theta_n = \min\{\theta, \varepsilon_n/\|x_n - x_{n-1}\|\}$, $\varepsilon_n = 1/(n+1)^2$, apply Tseng's step at $w_n$, and update
  $$\lambda_{n+1} = \min\left\{ \frac{\mu \|w_n - y_n\|}{\|F w_n - F y_n\|},\ \lambda_n + p_n \right\}, \qquad \textstyle\sum p_n < \infty,$$
  a non-monotone step size that needs no Lipschitz constant. The fixed-step methods are given $\lambda = 0.9/L$ with $L = \|M\|_2$ computed in advance.

The inertial method here is a simplified illustration in the spirit of the inertial Tseng-type methods in my publications. Those papers treat more general settings (pseudomonotone operators, Banach spaces, and split, bilevel, or multiple-set problems) with additional terms that guarantee strong convergence.

*Results depend on the random problem; try several. Timings are measured in your browser.*
