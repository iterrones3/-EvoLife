# EvoLife — Artificial Life & Neuroevolution

EvoLife is an experimental artificial-life simulator. Organisms live in a changing environment, use recurrent neural networks to act, reproduce with mutation, and evolve across generations. The project explores how selection can shape behaviour, learning and body traits.

**[Open the version gallery and live demos](https://iterrones3.github.io/-EvoLife/versions/)**

## Versions

| Version | Main addition | Demo | Technical notes |
|---|---|---|---|
| **0.5** | Evolving body size, size-dependent movement/energy costs, and a toxin-feeding niche for sufficiently tolerant organisms | [Run 0.5](https://iterrones3.github.io/-EvoLife/versions/v0.5/) | [Architecture](versions/v0.5/ARQUITECTURA.md) · [Tests](versions/v0.5/PRUEBAS.md) · [Limitations](versions/v0.5/LIMITACIONES.md) |
| **0.4** | Individual lifetime learning through reward-modulated synaptic plasticity; learned changes are not inherited | [Run 0.4](https://iterrones3.github.io/-EvoLife/versions/v0.4/) | [Architecture](versions/v0.4/ARQUITECTURA.md) · [Tests](versions/v0.4/PRUEBAS.md) · [Limitations](versions/v0.4/LIMITACIONES.md) |
| **0.3.1** | Heritable detoxification and toxin-metabolism traits on top of recurrent neuroevolution | [Run 0.3.1](https://iterrones3.github.io/-EvoLife/versions/v0.3.1/) | [Architecture](versions/v0.3.1/ARQUITECTURA.md) · [Tests](versions/v0.3.1/PRUEBAS.md) · [Audit](versions/v0.3.1/AUDITORIA.md) |
| **0.2.4** | Earlier public release | [Run legacy demo](https://iterrones3.github.io/-EvoLife/) | Preserved at the repository root |

## Run locally

No installation is needed to try a version: open that version's `index.html` in a modern browser. Each release folder also contains its source files and test material.

For development, the versions with a `build.py` script can rebuild `index.html` from `src/`:

```bash
python3 build.py
```

The JavaScript engine tests use Node.js. See each version's `PRUEBAS.md` for the exact commands and the scope of the reported results.

## Important scientific and compatibility notes

- EvoLife is an experimental simulation, not a validated biological model. It does not simulate consciousness.
- A tested mechanism is not the same as a demonstrated evolutionary advantage. The reports distinguish unit-level behaviour from population-level evidence and list experiments that remain inconclusive.
- The three releases are preserved as separate historical snapshots, not presented as a fully seamless upgrade chain. In particular, **do not assume that a save from 0.3.1 can be loaded by 0.4 or 0.5**. Check the compatibility notes in the relevant version before migrating a save.
- Browser, performance and long-run outcomes may vary by environment. Read the limitations before interpreting results.

## Contributing

Bug reports, reproducible experiments, test improvements and carefully documented ideas are welcome. Please include the version, browser/Node.js version, seed, world settings and steps to reproduce an issue.

## License

MIT. See the repository's `LICENSE` file.

---

## Resumen en español

EvoLife es un simulador experimental de vida artificial y neuroevolución. Los organismos perciben el entorno, actúan mediante redes neuronales recurrentes, se reproducen con mutaciones y evolucionan por selección.

- **0.3.1:** genes heredables de desintoxicación y metabolismo tóxico.
- **0.4:** aprendizaje individual durante la vida; los cambios aprendidos no se heredan.
- **0.5:** evolución del tamaño corporal y posibilidad de explotar las toxinas como recurso para organismos suficientemente tolerantes.

Las versiones se conservan como experimentos independientes. Consulta sus informes y limitaciones antes de comparar resultados o cargar partidas.
