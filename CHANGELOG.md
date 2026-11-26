# Changelog

## 0.2.4 Alpha — 2026-11-26

Initial public packaging of the browser prototype.

- Self-contained HTML application with no external runtime dependencies.
- Simulated X/Y/Z world displayed through a rotatable canvas projection.
- Organisms, nutrients, toxins, neutral matter, and dual resources.
- Reproduction with inherited traits and mutation.
- Adjustable nutrient production, toxin presence, mutation rate, and simulation speed.
- Organism inspector and event log.
- JSON save/load for the main experiment state.

### Known limitations

- Canvas 2D projection, not a WebGL 3D engine.
- The inherited `brain` vector is a small movement modifier, not a trained neural network.
- Save files do not preserve every environment setting or random generator state.
- Population is capped at 180.
- Not scientifically validated.

## Next areas to explore

These are ideas, not promises or implemented features:

- reproducible random seeds and complete experiment snapshots;
- more robust population and reproduction dynamics;
- richer organism sensing and trade-offs;
- improved experiment statistics and lineage inspection;
- automated tests for long-running simulations.
