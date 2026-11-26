# EvoLife 0.2.4 Alpha

**An experimental artificial-life simulator where populations interact with a changing resource environment.**

EvoLife is a small, self-contained browser experiment. It is intended as an open-source starting point for exploration and collaboration—not as a validated biological model.

- [Español](#español)
- [English](#english)

---

## Español

### ¿Qué es EvoLife?

EvoLife es un prototipo experimental de vida artificial que permite observar organismos dentro de un entorno tridimensional simulado. Los organismos se desplazan, consumen recursos, sufren efectos de toxinas y pueden reproducirse heredando algunos rasgos con mutaciones.

El objetivo del proyecto es construir, paso a paso, un laboratorio sencillo en el que podamos experimentar con presiones ambientales y observar qué dinámicas aparecen.

### Ejecutar

No necesita instalación, servidor, Python ni dependencias externas.

1. Descarga o clona este repositorio.
2. Abre `index.html` con un navegador moderno (Chrome, Edge o Firefox).
3. La simulación comienza automáticamente.

También puede publicarse con **GitHub Pages** usando la rama `main` y la carpeta raíz (`/(root)`).

### Controles

- **Pausar / Reanudar:** detiene o continúa la simulación.
- **1 paso:** avanza un paso cuando está pausada.
- **Nuevo universo:** reinicia el experimento.
- **Guardar / Cargar:** exporta o importa el estado del experimento en JSON.
- **Arrastrar el mundo:** rota la vista.
- **Rueda del ratón:** acerca o aleja la vista.
- **Clic en un organismo:** muestra sus datos en el inspector.
- **Condiciones del mundo:** permite ajustar producción de nutrientes, presencia de toxinas y tasa de mutación.

### Elementos del entorno

- **Nutrientes:** aportan energía.
- **Toxinas:** pueden reducir energía y salud.
- **Materia neutra:** puede alterar el movimiento al entrar en contacto.
- **Recurso dual:** puede aportar energía y causar daño dependiendo de la tolerancia del organismo.

### Alcance y limitaciones conocidas

Esta versión es una **alpha experimental**. Para interpretar correctamente los resultados:

- El espacio usa coordenadas X, Y y Z, pero la representación gráfica se dibuja en un `canvas` 2D mediante una proyección; no utiliza un motor 3D WebGL.
- Los organismos heredan rasgos y un pequeño vector denominado `brain`, que puede mutar y modular ligeramente el movimiento. Esto **no es aprendizaje neuronal real** ni aprendizaje individual durante la vida.
- El movimiento y la búsqueda de recursos siguen reglas programadas. No se debe interpretar su comportamiento como inteligencia, consciencia o conducta biológica demostrada.
- El guardado JSON conserva el estado principal de organismos, recursos y cámara, pero no todos los controles del entorno ni el estado del generador aleatorio. Por tanto, no garantiza reproducir exactamente la misma trayectoria tras cargar.
- Existe un límite técnico de población de 180 organismos.
- No se ha validado científicamente como modelo biológico.

### Estado del proyecto

Versión publicada como punto de partida para pruebas, informes de errores y contribuciones. Consulta `CHANGELOG.md` para el alcance de esta versión y las siguientes mejoras previstas.

### Cómo colaborar

Lee [`CONTRIBUTING.md`](CONTRIBUTING.md). Para informar de un problema, abre una incidencia e incluye:

- navegador y sistema operativo;
- pasos para reproducir el problema;
- qué esperabas que ocurriera y qué ocurrió;
- si es posible, el archivo JSON guardado del experimento (comprueba antes que no incluya información privada).

### Licencia

EvoLife se distribuye bajo la licencia MIT. Consulta [`LICENSE`](LICENSE).

---

## English

### What is EvoLife?

EvoLife is an experimental artificial-life prototype in which organisms inhabit a simulated three-dimensional environment. They move, consume resources, experience toxins, and may reproduce while inheriting traits with mutations.

The project aims to grow into a small, approachable laboratory for experimenting with environmental pressures and observing the dynamics that emerge.

### Run it

No installation, server, Python, or external dependencies are required.

1. Download or clone this repository.
2. Open `index.html` in a modern browser (Chrome, Edge, or Firefox).
3. The simulation starts automatically.

It can also be hosted with **GitHub Pages** from the `main` branch and the repository root (`/(root)`).

### Controls

- **Pause / Resume:** stop or continue the simulation.
- **1 step:** advance one step while paused.
- **New universe:** reset the experiment.
- **Save / Load:** export or import the experiment state as JSON.
- **Drag the world:** rotate the view.
- **Mouse wheel:** zoom in or out.
- **Click an organism:** inspect its properties.
- **World conditions:** adjust nutrient production, toxin presence, and mutation rate.

### Environment

- **Nutrients:** provide energy.
- **Toxins:** can reduce energy and health.
- **Neutral matter:** can alter movement on contact.
- **Dual resource:** may provide energy and cause damage depending on an organism's tolerance.

### Scope and known limitations

This is an **experimental alpha**. Please keep the following limitations in mind:

- The world uses X, Y, and Z coordinates, but rendering is performed on a 2D `canvas` using a projection; it is not a WebGL 3D engine.
- Organisms inherit traits and a small `brain` vector that can mutate and slightly modulate movement. This is **not real neural learning** or individual learning during an organism's lifetime.
- Movement and resource seeking follow programmed rules. Their behavior should not be interpreted as intelligence, consciousness, or demonstrated biological behavior.
- JSON saves preserve the main organism, resource, and camera state, but not every environment control or the random-number generator state. Exact replay after loading is therefore not guaranteed.
- There is a technical population cap of 180 organisms.
- This has not been scientifically validated as a biological model.

### Project status

This release is a starting point for testing, bug reports, and contributions. See `CHANGELOG.md` for this version's scope and possible future work.

### Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md). When reporting a bug, include your browser and operating system, reproduction steps, expected and actual behavior, and—if useful—a saved experiment JSON file (check it for private information first).

### License

EvoLife is released under the MIT License. See [`LICENSE`](LICENSE).
