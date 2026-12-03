# Limitaciones conocidas de EvoLife 0.3.1

- La adaptación al metabolismo tóxico no está demostrada por experimentos poblacionales; solo se han probado las reglas, herencia y balance energético en valores altos.
- Los genes `detox` y `toxinMetabolism` tienen coste energético; si el entorno no contiene suficientes toxinas, pueden ser perjudiciales.
- No hay aprendizaje individual funcional: `learned` sigue siendo un gancho sin regla que lo actualice.
- Reproducción asexual; no hay recombinación sexual.
- La suite heredada se detiene tras el bloque 7e en el entorno de auditoría; las pruebas específicas nuevas sí terminan.
- No se completó QA visual con Chromium ni pruebas en Chrome/Windows/móvil reales.
- La simulación se ejecuta en el hilo principal; las pestañas ocultas pueden detener o ralentizar el avance.
- No es un modelo biológico validado y no implica consciencia.
