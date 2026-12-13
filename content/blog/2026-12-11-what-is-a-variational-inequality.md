---
title: "What Is a Variational Inequality? A Gentle Introduction"
date: "2026-12-11"
category: "Mathematical explanations"
tags: [variational inequalities, optimization, tutorial]
summary: "One inequality that describes constrained minimization, equilibria, and more, and a few lines of Python to solve it."
review: approved
---

When we minimize a smooth function $f$ over a closed convex set $C$, a point
$x^*$ is optimal exactly when no feasible direction decreases $f$:

$$
\langle \nabla f(x^*),\, x - x^* \rangle \;\ge\; 0 \qquad \text{for all } x \in C.
$$

Replace $\nabla f$ by a general operator $F$ and you have a **variational
inequality**. The same template describes traffic equilibria, Nash equilibria
in games, and the training of some machine learning models.

## Why not just use gradient descent?

If $F$ is not a gradient, for instance the rotation $F(x_1,x_2) = (x_2,-x_1)$,
then the projected "gradient" step

$$
x_{n+1} = P_C\big(x_n - \lambda F(x_n)\big)
$$

can circle forever instead of converging. Korpelevich's **extragradient
method** fixes this with a look-ahead step:

$$
y_n = P_C\big(x_n - \lambda F(x_n)\big), \qquad x_{n+1} = P_C\big(x_n - \lambda F(y_n)\big).
$$

## A few lines of Python

```python
import numpy as np

def extragradient(F, project, x0, lam=0.1, iters=500):
    x = np.asarray(x0, dtype=float)
    for _ in range(iters):
        y = project(x - lam * F(x))
        x = project(x - lam * F(y))
    return x

F = lambda x: np.array([x[1], -x[0]])           # a pure rotation
project = lambda x: np.clip(x, -1.0, 1.0)       # C = [-1, 1]^2
print(extragradient(F, project, [0.9, 0.4]))    # approaches (0, 0)
```

| Method | Converges for monotone $F$? | Projections per step |
|---|---|---|
| Projected gradient | Not in general | 1 |
| Extragradient | Yes (Lipschitz $F$) | 2 |
| Tseng's FBF | Yes (Lipschitz $F$) | 1 |

You can compare these methods yourself in the
[Algorithm Comparison Lab](../../lab/algorithm-lab/).
