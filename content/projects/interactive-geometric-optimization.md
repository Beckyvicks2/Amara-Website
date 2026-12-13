---
title: "Interactive Geometric Optimization"
category: "Interactive mathematical applications"
summary: "A browser-based visualizer that makes the behaviour of first-order and inertial optimization methods visible on two-dimensional landscapes."
status: live
areas: [nonlinear-optimization, inertial-algorithms]
publications: []
talks: []
github: ""
demo: "lab/optimization-visualizer/"
image: ""
review: approved
---

## Overview

Optimization algorithms are usually judged by convergence theorems and tables
of iteration counts. This project makes their behaviour *visible*: visitors
choose a landscape, click a starting point, and watch several algorithms move
toward the minimum at the same time.

## Research problem

How can the differences between gradient descent, momentum-based methods, and
self-adaptive inertial methods be communicated to students and non-specialists
without losing mathematical honesty?

## Mathematical formulation

Each method minimizes a smooth function $f:\mathbb{R}^2\to\mathbb{R}$. The
inertial self-adaptive update is

$$
w_n = x_n + \theta\,(x_n - x_{n-1}), \qquad x_{n+1} = w_n - \lambda_n \nabla f(w_n),
$$

$$
\lambda_{n+1} = \begin{cases} \min\left\{\dfrac{\mu\,\|x_{n+1}-w_n\|}{\|\nabla f(x_{n+1}) - \nabla f(w_n)\|},\ \lambda_n\right\} & \text{if } \nabla f(x_{n+1}) \ne \nabla f(w_n),\\[4pt] \lambda_n & \text{otherwise.}\end{cases}
$$

## Algorithms and computational tools

Vanilla JavaScript and the HTML Canvas API; no external libraries. Contour
lines are computed on a grid with a marching-squares routine.

## Limitations

The landscapes are two-dimensional and smooth, chosen for visual clarity. They
illustrate qualitative behaviour and are not a benchmark.
