---
title: "Image Reconstruction with Mann-Type Algorithms"
category: "Image recovery"
summary: "Recovering images from blurred, noisy observations with enhanced Mann-type and self-adaptive inertial algorithms."
status: in-progress
areas: [image-reconstruction, fixed-point, inertial-algorithms]
publications: [eze-2026-enhanced-mann-type-image-recovery]
talks: [mds26, nysrgmc-2026, jmm-2026, sgs-2025, mathfest-2024]
github: ""
demo: "lab/image-recovery/"
image: ""
review: approved
---
## Research problem

Recover an image $x$ from an observation $b = Ax + \varepsilon$, where $A$ is a blurring operator and $\varepsilon$ is noise.

## Motivation

Image recovery is a classic, visual testbed for iterative algorithms, and it matters in medical imaging, astronomy, and photography.

## Mathematical formulation

$$\min_{x}\ \tfrac12\|Ax-b\|_2^2 + \lambda\|x\|_1,$$

which can be written as a monotone inclusion $0 \in \nabla f(x) + \partial g(x)$ and solved by splitting methods.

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
