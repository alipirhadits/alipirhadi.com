# A+ demonstration methods and limitations

Independent demonstration methods, prepared 5 December 2026. Website publication approved by the founder on 7 December 2026; the demonstrations remain distinct from owner research results. These independently generated generic demonstrations are not Ali Pirhadi Tavandashti's research results. No private geometry, measurements, sensor coordinates, manuscripts, or proprietary code were used. No ANSYS Fluent or ABAQUS calculation or screenshot is represented. The supplied demonstrations are approved for display as clearly labeled demonstrations. Replacements with owner research media require approval of those exact assets.

## Potential flow and tracer replay

`compute.py` solves the Laplace equation for velocity potential on a masked Cartesian graph (301 × 151 nodes, 32,809 free unknowns). Domain x = 0–6 and y = −1.5–1.5, arbitrary units. Walls follow ±(1.25 − 0.32 exp(−((x−3)/1.05)^2)); circular obstacles have centers/radii (2.25, 0.32, 0.29), (3.28, −0.34, 0.26), (4.22, 0.28, 0.23). Inlet/outlet potentials are 0/1; omitted solid neighbors implement zero normal graph flux. Geometry is stair-stepped on the grid. Velocity is estimated from potential differences and normalized by mean inlet gradient. RK4 trajectories use step 0.012 and terminate at the domain boundary.

The relative linear residual is 5.45e−15; inlet/outlet graph-flux imbalance is 2.40e−12. Inlet flux changes 0.439% from the 181 × 91 grid. This is a limited refinement comparison, not complete convergence evidence for every plotted velocity.

The three-dimensional view extrudes a **two-dimensional steady potential-flow solution**. It does not solve three-dimensional Navier–Stokes equations, turbulence, viscous boundary layers, separation, wakes, or drag. The color legend shows speed divided by mean inlet speed, not measured velocity. The five-second video replays particles along stored trajectories with phase offsets and reinjection; playback timing is illustrative, not physical elapsed time or transient CFD.

## Finite element mechanics

An independently assembled constant-strain triangle plane-stress model has 4,282 nodes and 8,200 elements. The 0.24 × 0.12 m plate has a centered 0.023 m radius hole approximated by 96 segments. E = 70 GPa, Poisson ratio = 0.3, thickness = 0.008 m. The right edge carries 1 MPa horizontal traction; left-edge horizontal displacements and one vertical anchor are constrained. Hole, top and bottom are traction-free. Linear elasticity and small strain apply.

The relative solve residual is 6.63e−13; horizontal force imbalance is 1.71e−13. A separate uniform-tension, no-hole patch test gives relative stress error 3.05e−14. Peak displacement is 4.179 μm and peak element von Mises stress is 3.588 MPa on this mesh; the peak stress is **not established as mesh-converged**. Rendered deformation is magnified **2,000 times**. Colors represent computed element stresses in MPa. Thickness extrusion provides visual depth; this is not a solid-element calculation. No plasticity, fatigue, contact, fracture, or pavement behavior is modeled.

## Layered conduction and verification plot

The steady equation div(k grad T) = 0 is solved on a 181 × 101 Cartesian graph with harmonic face conductance. Domain x = 0–3 and z = 0–1; interfaces z = 0.30 and 0.65; dimensionless conductivities 0.6, 3 and 1. Bottom T* = 0; top T* = 0.12 + 0.88 exp(−((x−1.5)/0.42)^2); sides insulated. The relative residual is 3.97e−15 and boundary heat-balance error 7.36e−13. The two-dimensional field is extruded for display; values are dimensionless, not temperatures measured in a warehouse.

The verification plot uses a separate uniform-top-boundary case and the analytical layered series-resistance solution. Relative L2 errors at 31, 61, 121 and 241 nodes through thickness are 0.01203, 0.00802, 0.00402 and 0.00201. This is numerical verification, **not experimental validation**. No moisture transport, porous airflow, radiation, convection or coupled heat/mass transfer is computed.

## Conceptual geometry

Pavement assembly, porous geometry and experimental fixture are procedural illustrations. Layer thicknesses, wheel arrangement, grain forms and generic fixture ports have no project-specific significance. The irregular grains are placed using non-overlapping bounding spheres; this is not a gravity packing simulation, pore-network model, peanut morphology measurement or permeability prediction. No scientific result legend appears on conceptual assets. The fixture is not an owner's experimental apparatus or sensor map.

## Reproduction and asset replacement

Run `python assets/engineering/science/compute.py`, then `python assets/engineering/science/render.py` from the repository root in an isolated scientific environment. Set `MAKE_VIDEO=0` to omit video rendering. Raw fields are generated under ignored `.local/aplus-data/`; verification metrics are recorded beside this file. Runtime versions are in `verification.json`, `../renderer.json` and `requirements.txt`. Different graphics drivers may alter rendered pixels. Rebuild the website using `node scripts/build.mjs`.

Source PNGs and full WebPs are 1800 × 1100; responsive WebPs are separately named `-900.webp`. Video is 1280 × 720, 12 fps, 60 frames. Screenshot originals are captured at their native viewport size and are never resized. Labels and alt text live in `../content.json`; asset references live in `../build.mjs`. Replace media and provenance together after owner approval. No generated demonstration may be relabeled as an owner's validated result.

Implementation references: [SciPy sparse direct solve](https://docs.scipy.org/doc/scipy/reference/generated/scipy.sparse.linalg.spsolve.html), [PyVista Plotter](https://docs.pyvista.org/api/plotting/_autosummary/pyvista.plotter), [PyVista screenshot workflow](https://docs.pyvista.org/examples/02-plot/screenshot.html). These document tools, not independent scientific validation of this implementation.
