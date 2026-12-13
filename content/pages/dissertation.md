---
title: "Dissertation Research"
subtitle: "Nonlocal Dynamical Systems-Informed Algorithms for Nonlinear Optimization with Applications"
advisor: "Prof. Olaniyi S. Iyiola"
status: "In progress, anticipated completion 2028"
review: approved
---

## In one paragraph

Many iterative algorithms can be viewed as snapshots of a continuous-time
dynamical system: a trajectory $x(t)$ that flows toward the solution of a
problem. My dissertation asks what happens when that flow has **memory**,
when its velocity depends on the entire past of the trajectory and not only on
its present state. Fractional (nonlocal-in-time) derivatives model exactly
this kind of memory. I study such systems for variational inequalities and
related problems, analyze when they converge and how stable they are, and use
them to design new iterative algorithms for applications in machine learning
and image recovery.

## Mathematical motivation

A large class of problems, including constrained optimization, Nash
equilibria, and many machine learning formulations, can be written as a
**variational inequality**:

$$
\text{find } x^* \in C \quad\text{such that}\quad \langle F(x^*),\, x - x^* \rangle \ \ge\ 0 \quad \text{for all } x \in C,
$$

where $C$ is a closed convex set and $F$ is a monotone (or pseudomonotone)
operator. Tseng's forward-backward-forward method solves such problems through
the iteration

$$
y_n = P_C\big(x_n - \lambda F(x_n)\big), \qquad x_{n+1} = y_n - \lambda\big(F(y_n) - F(x_n)\big),
$$

and it has a continuous-time counterpart, a first-order dynamical system whose
equilibrium points are the solutions of the problem. Replacing the classical
time derivative by a Caputo fractional derivative of order $\alpha \in (0,1)$,

$$
{}^{C}\!D^{\alpha}_t\, x(t) \;=\; -\,x(t) + y(t) - \lambda\big(F(y(t)) - F(x(t))\big), \qquad y(t) = P_C\big(x(t) - \lambda F(x(t))\big),
$$

produces a *nonlocal-in-time* system in which the whole history of the
trajectory influences its evolution.

## Research objectives

1. Formulate nonlocal-in-time forward-backward-forward dynamical systems for
   split and mixed variational inequality problems.
2. Establish existence of trajectories, convergence to solutions, and
   **Mittag-Leffler stability**, the fractional analogue of exponential
   stability, in which the error decays like $E_\alpha(-\kappa t^\alpha)$.
3. Derive iterative algorithms from these systems, with inertial terms and
   self-adaptive step sizes that do not require knowledge of Lipschitz
   constants.
4. Test the resulting methods on problems from machine learning, medical
   classification, and image recovery.

## Methodological framework

- **Operator theory and convex analysis:** monotone and pseudomonotone
  operators, metric projections, and resolvents in Hilbert and Banach spaces.
- **Fractional calculus:** Caputo derivatives, Mittag-Leffler functions, and
  Lyapunov-type arguments for fractional systems.
- **Fixed-point and splitting methods:** Mann-type, extragradient, and
  forward-backward-forward schemes with inertial extrapolation.
- **Numerical experimentation:** comparisons of iteration counts, run time,
  and solution quality against established algorithms.

## Theoretical contributions

The theoretical results of the dissertation are being prepared for
publication. Related published work includes inertial Tseng-type methods in
reflexive Banach spaces (*Mathematical Methods in the Applied Sciences*, 2024),
single-projection schemes for bilevel variational inequalities (*Results in
Mathematics*, 2025), Mann-type algorithms for split equality variational
inclusions (*Journal of Computational and Applied Mathematics*, 2026), and
split pseudomonotone equilibrium problems (*Axioms*, 2026).

## Numerical experiments

Numerical studies in the related publications compare the proposed methods
with existing algorithms on optimal control problems, image recovery problems,
and medical classification datasets. The [Math Lab](../lab/) on this site
offers simplified, interactive versions of some of these experiments.

## Potential real-world applications

- **Medical diagnosis:** more reliable training of classifiers for heart
  disease, kidney disease, breast cancer, and diabetes prediction.
- **Imaging:** recovery of sharp images from blurred, noisy measurements.
- **Environmental health:** risk assessment from urban environmental data.
- **Data science more broadly:** any problem that can be posed as an
  equilibrium or variational problem with constraints.
