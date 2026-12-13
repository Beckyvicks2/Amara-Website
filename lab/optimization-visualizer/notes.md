## How the algorithms differ

All four methods minimize a smooth function $f$ using only its gradient.

- **Gradient descent:** $x_{n+1} = x_n - \lambda \nabla f(x_n)$. Simple, but it zig-zags in narrow valleys.
- **Heavy-ball momentum (Polyak):** $x_{n+1} = x_n - \lambda \nabla f(x_n) + \theta (x_n - x_{n-1})$.
- **Nesterov-type inertial extrapolation:** first extrapolate, $w_n = x_n + \theta(x_n - x_{n-1})$, then take the gradient step at $w_n$.
- **Inertial self-adaptive:** the same extrapolation, but the step size is updated from information the method has already computed,

$$
\lambda_{n+1} = \min\left\{ \frac{\mu\,\|x_{n+1} - w_n\|}{\|\nabla f(x_{n+1}) - \nabla f(w_n)\|},\ \lambda_n \right\}, \qquad \mu = 0.9,
$$

so no Lipschitz constant has to be known in advance. It starts with a deliberately large step and shrinks it only when the local curvature requires it.

Self-adaptive rules of this kind (often in a non-monotone form) are a key ingredient of the inertial
Tseng-type and Mann-type algorithms in my publications, where they are used for variational
inequalities and inclusions rather than plain minimization.

*This is an educational visualization. The landscapes are two-dimensional, and the behaviour you see is illustrative, not a benchmark.*
