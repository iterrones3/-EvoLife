# EvoLife 0.3.1 — Neuroevolución y adaptación a toxinas

Abre `index.html` con Chrome (doble clic). No necesita instalación ni internet.

Basada en el motor recurrente y la genealogía de EvoLife 0.3, con dos rasgos corporales heredables nuevos:
- **Desintoxicación (`detox`)**: reduce el daño causado por toxinas.
- **Metabolismo tóxico (`toxinMetabolism`)**: por encima de 0,65 permite obtener energía al entrar en contacto con una toxina.

Ambos rasgos tienen coste energético continuo y mutan por reproducción. No se fuerza que aparezcan ni que tengan éxito: su posible expansión depende del entorno, la herencia y la selección. Los organismos no aprenden durante su vida en esta versión.

Incluye la red neuronal recurrente, mutaciones estructurales, genealogía, inspector, guardado/carga y migración desde 0.2.x. Los guardados 0.3 se elevan automáticamente a 0.3.1 asignando cero a los dos rasgos nuevos.

## Desarrollo y pruebas
- `src/engine.js`: motor sin DOM.
- `src/page.html`: interfaz.
- `build.py`: genera `index.html`.
- `test/mandatory.js`: suite del motor.

Ejecutar: `node test/mandatory.js`
