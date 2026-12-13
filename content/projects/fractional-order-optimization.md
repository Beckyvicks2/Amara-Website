---
title: "Fractional-Order Dynamics for Optimization"
category: "Mathematical optimization"
summary: "Using nonlocal-in-time dynamical systems to design and analyze optimization algorithms."
status: in-progress
areas: [fractional-systems, nonlinear-optimization]
publications: []
talks: []
github: ""
demo: ""
image: ""
review: approved
---
## Research problem

How does memory, modelled by a fractional derivative, change the behaviour and stability of continuous-time optimization dynamics and the algorithms derived from them?

## Motivation

This project is at the heart of my dissertation research.

## Mathematical formulation

$${}^{C}\!D^{\alpha}_t x(t) = -x(t) + y(t) - \lambda\big(F(y(t)) - F(x(t))\big),\quad y(t)=P_C\big(x(t)-\lambda F(x(t))\big).$$

## Dataset

TODO: Describe the dataset: source, number of records and features, preprocessing, and license or access conditions.

## Methodology

TODO: Describe the algorithm and the experimental design (train/test split, baselines, parameters).

## Algorithms and computational tools

TODO: List algorithms, languages, and libraries (e.g. Python, NumPy, scikit-learn, MATLAB).

## Numerical experiments and results

TODO: Add results tables or figures. Charts can be added with a `chart` code block (see README).

## Limitations

TODO: Note limitations honestly (dataset size, generalizability, assumptions).

## Contributions

TODO: Summarize what is new, and clearly separate your individual contribution from team or student contributions.
