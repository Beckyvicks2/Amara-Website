## Why projections matter

For a nonempty closed convex set $C$, every point $x$ has a unique nearest point in $C$, the **metric projection**

$$
P_C(x) = \arg\min_{y \in C} \|x - y\|.
$$

It is characterized by the variational inequality

$$
\langle x - P_C(x),\; y - P_C(x) \rangle \le 0 \quad \text{for all } y \in C,
$$

which is exactly what the dashed supporting line shows: the whole set lies on one side of it.

Projection methods for variational inequalities, such as the extragradient and Tseng methods,
need one or two projections per iteration. When $C$ is complicated, each projection can be expensive,
which motivates **single-projection** and **half-space projection** schemes like those in my work on
bilevel variational inequalities.

**Alternating projections** find *some* point in $A \cap B$. **Dykstra's algorithm** adds correction
terms and converges to the projection of the starting point onto $A \cap B$.
