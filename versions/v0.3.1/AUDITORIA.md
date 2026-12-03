# Auditoría técnica — EvoLife 0.3.1

Fecha: 29-11-2026. Entorno de motor: Node.js 22.16.0.

## Procedencia y selección

- La base elegida es el motor recurrente de Claude 0.3: 23 sensores, 10 salidas, hasta 24 neuronas internas, 120 conexiones, mutaciones estructurales, genealogía reconstruible, inspector y validación de guardados.
- Se incorporaron dos ideas de Candidate B: genes heredables `detox` y `toxinMetabolism`. No se copió su motor neuronal reducido ni su genealogía incompleta.
- El `index(1).html` suelto disponible en los adjuntos actuales tiene SHA-256 `7e24412a794b5a061cc115189c6a8d7b160af6730bdbcbe8cbe054d84528faa5`, idéntico al `index.html` del ZIP de Claude: es una copia del mismo motor, no una tercera implementación. Los archivos distintos de Perplexity de la comparación anterior no están disponibles como fuentes inspeccionables en este entorno, así que no he fingido haberlos vuelto a ejecutar ni he mezclado código que no puedo revisar.

## Cambios añadidos

- `detox` reduce el daño energético y sanitario por toxinas.
- `toxinMetabolism` produce energía al contacto con toxinas cuando supera 0,65.
- Ambos rasgos se heredan, mutan y tienen coste energético continuo.
- Se muestran en el resumen del inspector.
- Los guardados 0.3 se actualizan a 0.3.1 con ambos rasgos a cero. La migración 0.2.x también los inicializa a cero.
- No se fuerza la adaptación: la simulación todavía debe demostrar si la selección favorece esos rasgos en entornos adecuados.

## Pruebas ejecutadas en esta versión

`node test/targeted.js`: **5/5 pruebas superadas**.

1. Genes tóxicos inicializados dentro de rango.
2. La desintoxicación reduce daño y el metabolismo puede dar balance energético positivo en valores altos.
3. Herencia y guardado/carga de ambos genes.
4. Carga de un guardado 0.3 real de fixture y actualización a 0.3.1.
5. Simulación de 12.000 pasos con semilla 2026: edad 12.000, población 139, generación máxima 24, 1.467 nacimientos, cero estados o genomas inválidos.

La suite heredada `test/mandatory.js` supera las pruebas 1–7e, incluida la prueba de 20.000 mutaciones y 14 archivos manipulados rechazados, pero no termina dentro del límite de 90 segundos después de 7e. No se declara suite completa superada.

Prueba comparativa corta con semilla 1 a 5.000 pasos:
- Claude 0.3: población 173, 746 nacimientos, generación 17, cero genomas inválidos.
- 0.3.1: población 143, 649 nacimientos, generación 16, cero genomas inválidos.

Es una sola semilla, insuficiente para concluir que la nueva versión sea ecológicamente mejor o peor. La versión 0.3.1 incorpora un coste metabólico nuevo, así que las trayectorias no tienen por qué coincidir.

## Pruebas no completadas

- No se completó una simulación de 60.000 pasos de 0.3.1 dentro del límite de ejecución disponible. Sí se completaron 12.000 pasos.
- Chromium headless no terminó la prueba de interfaz en este entorno; no se certifica el renderizado de navegador ni móvil.
- No se ha demostrado que una población evolucione realmente hasta alimentarse de toxinas. Se ha probado la mecánica del rasgo, su herencia y el efecto energético, no su aparición por selección.
- No hay aprendizaje individual funcional; `learned` sigue siendo un gancho sin regla de actualización.

## Conclusión

0.3.1 es una mejora funcional de la arquitectura 0.3 para experimentar con resistencia y metabolismo de toxinas, no una versión evolutivamente validada. Mantenerla como candidata experimental; no sustituir aún la versión pública 0.2.4 ni afirmar que ya haya evolucionado organismos que vivan de toxinas.
