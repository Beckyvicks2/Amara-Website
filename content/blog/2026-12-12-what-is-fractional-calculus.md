---
title: "What Is Fractional Calculus? Derivatives of Non-Integer Order"
date: "2026-12-12"
category: "Mathematical explanations"
tags: [fractional calculus, dynamical systems, memory, tutorial]
summary: "What a half-derivative means, the three definitions you will meet most often, and why derivatives with memory are useful in optimization."
review: approved
---

We all know what the first and second derivatives of a function are. In 1695,
L'Hôpital asked Leibniz a simple question: what would a derivative of order
$\tfrac12$ mean? **Fractional calculus** is the answer that grew from that
question. It defines derivatives and integrals of any order $\alpha > 0$, such
as $\tfrac12$, $0.8$ or $\sqrt{2}$, in a way that matches ordinary calculus
whenever $\alpha$ is a whole number.

## A first example

For powers of $t$, ordinary derivatives follow a pattern:

$$
\frac{d^n}{dt^n}\, t^k = \frac{k!}{(k-n)!}\, t^{k-n}.
$$

The Gamma function $\Gamma$ extends the factorial to non-integers
($\Gamma(k+1) = k!$), so it is natural to define

$$
D^{\alpha}\, t^k = \frac{\Gamma(k+1)}{\Gamma(k+1-\alpha)}\, t^{k-\alpha}.
$$

With $k = 1$ and $\alpha = \tfrac12$ this gives the half-derivative of $t$:

$$
D^{1/2}\, t = \frac{\Gamma(2)}{\Gamma(3/2)}\, t^{1/2} = 2\sqrt{\frac{t}{\pi}}.
$$

Apply $D^{1/2}$ again and you get $D^{1/2}\big(2\sqrt{t/\pi}\big) = 1$, which
is exactly $\frac{d}{dt}\, t$. Two half-steps make one full step.

## Start from integrals

The cleanest route to a general definition goes through integration. Cauchy's
formula collapses $n$ repeated integrals into one:

$$
I^{n} f(t) = \frac{1}{(n-1)!} \int_0^t (t-s)^{n-1} f(s)\, ds.
$$

Nothing in the right-hand side needs $n$ to be an integer once we write
$\Gamma(n)$ for $(n-1)!$. That gives the **Riemann–Liouville integral** of
order $\alpha > 0$:

$$
I^{\alpha} f(t) = \frac{1}{\Gamma(\alpha)} \int_0^t (t-s)^{\alpha-1} f(s)\, ds.
$$

To differentiate to a fractional order, we integrate a little and then
differentiate a whole number of times. For $0 < \alpha < 1$ there are two
standard ways to do it, depending on the order of the two steps.

## Riemann–Liouville and Caputo derivatives

The **Riemann–Liouville derivative** integrates first, then differentiates:

$$
{}^{RL}\!D^{\alpha} f(t) = \frac{d}{dt}\, I^{1-\alpha} f(t)
= \frac{1}{\Gamma(1-\alpha)} \frac{d}{dt} \int_0^t \frac{f(s)}{(t-s)^{\alpha}}\, ds.
$$

The **Caputo derivative** differentiates first, then integrates:

$$
{}^{C}\!D^{\alpha} f(t) = I^{1-\alpha} f'(t)
= \frac{1}{\Gamma(1-\alpha)} \int_0^t \frac{f'(s)}{(t-s)^{\alpha}}\, ds.
$$

The two differ only by a term that involves the starting value:

$$
{}^{C}\!D^{\alpha} f(t) = {}^{RL}\!D^{\alpha} f(t) - \frac{f(0)\, t^{-\alpha}}{\Gamma(1-\alpha)}.
$$

So the Caputo derivative of a constant is zero, just like an ordinary
derivative, while the Riemann–Liouville derivative of a constant is not.
That is why the Caputo version is the usual choice for differential
equations: you can give it an ordinary initial condition $x(0) = x_0$.

## Grünwald–Letnikov: the version a computer uses

The first derivative is a limit of differences, $f'(t) \approx \frac{f(t) - f(t-h)}{h}$.
Repeating the difference $n$ times produces binomial coefficients, and these
still make sense for non-integer $\alpha$:

$$
{}^{GL}\!D^{\alpha} f(t) = \lim_{h \to 0^+} \frac{1}{h^{\alpha}}
\sum_{k=0}^{\lfloor t/h \rfloor} (-1)^k \binom{\alpha}{k} f(t - kh).
$$

For well-behaved functions this agrees with the Riemann–Liouville derivative.
Notice that the sum runs over **every** earlier point $f(t), f(t-h), f(t-2h), \dots, f(0)$.
An ordinary derivative only looks at what happens near $t$. A fractional
derivative looks back over the whole history.

Here is how the three definitions compare:

| Definition | Built from | Derivative of a constant | Typical use |
|---|---|---|---|
| Riemann–Liouville | Integrate, then differentiate | Not zero | Analysis and theory |
| Caputo | Differentiate, then integrate | Zero | Differential equations with initial conditions |
| Grünwald–Letnikov | Limit of weighted differences | Not zero | Numerical computation |

## The big idea: memory

That reach into the past is what makes fractional calculus useful. The weight
$(t-s)^{-\alpha}$ in the integrals above shrinks slowly, as a power, so recent
values count most while old values never quite stop counting. Mathematicians
call such operators **nonlocal**. Fractional models are used for viscoelastic
materials, anomalous diffusion, and other systems whose present depends on
their past.

You can see memory at work in the simplest equation. The ordinary equation
$x'(t) = -\lambda x(t)$ decays like $e^{-\lambda t}$. Its fractional version,

$$
{}^{C}\!D^{\alpha} x(t) = -\lambda\, x(t), \qquad x(0) = x_0,
$$

has the solution $x(t) = x_0\, E_{\alpha}(-\lambda t^{\alpha})$, where
$E_{\alpha}(z) = \sum_{k \ge 0} \frac{z^k}{\Gamma(\alpha k + 1)}$ is the
**Mittag-Leffler function**. For $\alpha = 1$ it is the exponential. For
$\alpha < 1$ the decay is slower, like a power of $t$ rather than an exponential.

## A few lines of Python

First, the Grünwald–Letnikov sum checks the half-derivative of $t$ we found earlier:

```python
import numpy as np
from math import sqrt, pi

def gl_derivative(f, t, alpha, n=2000):
    """Grünwald–Letnikov approximation of D^alpha f at time t (lower limit 0)."""
    h = t / n
    w = np.empty(n + 1); w[0] = 1.0
    for k in range(1, n + 1):                 # w_k = (-1)^k * binom(alpha, k)
        w[k] = w[k - 1] * (1 - (alpha + 1) / k)
    samples = f(t - h * np.arange(n + 1))     # f(t), f(t-h), ..., f(0)
    return (w @ samples) / h**alpha

print(gl_derivative(lambda s: s, 1.0, 0.5))   # 1.12831
print(2 * sqrt(1.0 / pi))                     # exact: 1.12838
```

Second, the same weights solve the fractional decay equation step by step.
Every new step uses the entire past:

```python
def relax(alpha, lam=1.0, x0=1.0, T=10.0, n=4000):
    """Solve the Caputo equation D^alpha x = -lam * x, x(0) = x0 (implicit GL scheme)."""
    h = T / n
    w = np.empty(n + 1); w[0] = 1.0
    for k in range(1, n + 1):
        w[k] = w[k - 1] * (1 - (alpha + 1) / k)
    x = np.empty(n + 1); x[0] = x0
    for m in range(1, n + 1):
        memory = w[1:m + 1] @ (x[m - 1::-1] - x0)   # every past value contributes
        x[m] = (x0 - memory) / (1 + lam * h**alpha)
    return x

for alpha in (1.0, 0.8, 0.5):
    print(f"alpha = {alpha}:  x(10) = {relax(alpha)[-1]:.5f}")
```

| Order $\alpha$ | $x(10)$ | Behaviour |
|---|---|---|
| 1.0 | 0.00005 | Exponential decay (ordinary calculus) |
| 0.8 | 0.04299 | Slower, with memory |
| 0.5 | 0.17059 | Slow power-law tail |

## Why this matters for optimization

Many optimization algorithms can be read as time steps of a continuous
dynamical system, such as gradient flow $x'(t) = -\nabla f(x(t))$. Replacing
the ordinary derivative with a Caputo derivative gives a system that remembers
its own trajectory. My dissertation research studies how this kind of memory
changes the behaviour and stability of such systems, and what algorithms come
out of them. You can read more on my
[fractional-order dynamics for optimization](../../projects/fractional-order-optimization/)
project page.
