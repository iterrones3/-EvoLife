# Informe de pruebas

Entorno: Node 22 (motor) y Chromium 158 sin pantalla, abriendo `index.html` desde archivo (interfaz). Máquina Linux de 2 núcleos. **No se ha probado en tu Chrome ni en un móvil real.**

## Pruebas obligatorias
| # | Requisito | Resultado | Cómo |
|---|---|---|---|
| 1 | Nacen con red válida | Superada | motor, prueba 1 |
| 2 | Las redes producen acciones | Superada | 2, 2b |
| 3 | Crear y eliminar conexiones | Superada | 3 |
| 4 | Añadir y eliminar neuronas | Superada | 4, 4b |
| 5 | Herencia correcta | Superada | 5, 5b |
| 6 | Cambios registrados | Superada | 6 |
| 7 | Guardar/cargar conserva cerebros | Superada | 7–7f; en navegador, archivo idéntico |
| 8 | Funciona tras muchas generaciones | Superada | 8 |
| 9 | Sin errores graves en consola | Superada | 0 errores y 0 avisos en las sesiones de navegador |
| 10 | Cambios visibles en el inspector | Superada | al añadir una neurona, el gráfico gana una conexión neta |

### Salida del motor (`node test/mandatory.js`)
```
OK    1. Nacen con red válida — 120 fundadores válidos, 120 redes distintas
OK    2. Las redes producen acciones — 120 patrones de salida distintos; entrada ±1 → salida 0.995 / -0.995
OK    2b. Memoria recurrente — 20 pasos sin entrada, salida 0.995
OK    3. Crear y eliminar conexiones — addConn: 17 → 18; delConn: 17 → 16; dupConn: 17 → 18
OK    4. Añadir y eliminar neuronas — addNeuron: 0 → 1; delNeuron: 3 → 2; dupNeuron: 3 → 4
OK    4b. Estrés: 20.000 mutaciones sin redes inválidas — máximos alcanzados: 24 neuronas, 120 conexiones
OK    5. Herencia — copia exacta e independiente sin mutación; aprendizaje no heredado; 92/100 hermanos distintos con mutación
OK    5b. El ajuste aprendido actúa sin tocar el genoma — gancho preparado (ninguna regla lo escribe)
OK    6. Los cambios se registran y reconstruyen el cerebro — 127/127 cerebros vivos reconstruidos exactamente desde el fundador; tipos: weight,body,delConn,addNeuron,dupNeuron,delNeuron,addConn,dupConn,param
OK    7. Guardar/cargar conserva cerebros e historial — 675 KB; original y partida cargada idénticos tras 2.000 pasos más
OK    7b. Misma semilla, mismo resultado — 3.000 pasos idénticos
OK    7c. Migración desde 0.2.4 — cuerpo, generación y edad conservados; red nueva
OK    7d. Rechaza archivos dañados — 6 casos rechazados
OK    7e. Rechaza archivos manipulados (hallazgos de la revisión) — 14 manipulaciones rechazadas
OK    7f. Límite de población menor que la inicial se conserva al cargar — idéntico tras 1.500 pasos
OK    8. Muchas generaciones — t=60000, generación 111, población 147, 9607 nacimientos, 489 registros de genealogía, guardado 992 KB
Todo correcto
```

### Navegador (`python3 test/ui.py`)
Vistas de 1366×900 y 390×844, unos 25 s a velocidad 60: 40.000–50.000 pasos, generación 67–81, unos 1.700–2.100 pasos/s según la ejecución, percentil 95 entre fotogramas 17 ms, sin desbordamiento horizontal, sin peticiones de red, archivo dañado rechazado. En tu equipo la velocidad será distinta.

Migración de una partida generada por la 0.2.4 real: vivos tras migrar 65 edad 930, sin errores.

## Extinción según los fundadores (20 semillas, 8.000 pasos)
```
fundadores 10: 11/20 extinciones en 8.000 pasos
fundadores 40: 4/20 extinciones en 8.000 pasos
fundadores 80: 0/20 extinciones en 8.000 pasos
fundadores 120: 0/20 extinciones en 8.000 pasos
```

## Comparación: cerebros evolucionados frente a aleatorios (`node test/compare.js`)
Para 8 semillas: se evoluciona 30.000 pasos y se toman hasta 60 cerebros vivos. Se comparan con 60 cerebros fundadores aleatorios en 3 mundos de prueba iguales para ambos, 1.500 pasos, sin reproducción y con cuerpos idénticos.

| Media de 8 semillas | Aleatorios | Evolucionados |
|---|---|---|
| Alimentos comidos por organismo | 2,89 | 25,10 |
| Pasos vividos (máx. 1.500) | 1.101 | 1.496 |
| Fracción viva al final | 0,27 | 0,99 |

El grupo evolucionado comió más en 8 de 8 semillas.

```
{"semilla":1,"gen":46,"comida_azar":3.04,"comida_evol":25.41,"vida_azar":1092,"vida_evol":1500,"vivos_azar":0.28,"vivos_evol":1}
{"semilla":2,"gen":47,"comida_azar":3.14,"comida_evol":25.63,"vida_azar":1123,"vida_evol":1500,"vivos_azar":0.26,"vivos_evol":1}
{"semilla":3,"gen":61,"comida_azar":2.46,"comida_evol":24.34,"vida_azar":1073,"vida_evol":1497,"vivos_azar":0.24,"vivos_evol":0.99}
{"semilla":4,"gen":63,"comida_azar":3.02,"comida_evol":24.78,"vida_azar":1131,"vida_evol":1483,"vivos_azar":0.31,"vivos_evol":0.95}
{"semilla":5,"gen":53,"comida_azar":3.67,"comida_evol":25.21,"vida_azar":1134,"vida_evol":1500,"vivos_azar":0.34,"vivos_evol":1}
{"semilla":6,"gen":54,"comida_azar":1.91,"comida_evol":25.5,"vida_azar":1058,"vida_evol":1500,"vivos_azar":0.24,"vivos_evol":1}
{"semilla":7,"gen":53,"comida_azar":2.79,"comida_evol":25.08,"vida_azar":1065,"vida_evol":1499,"vivos_azar":0.19,"vivos_evol":0.99}
{"semilla":8,"gen":52,"comida_azar":3.09,"comida_evol":24.85,"vida_azar":1129,"vida_evol":1491,"vivos_azar":0.27,"vivos_evol":0.96}
MEDIA comida_azar=2.89 comida_evol=25.10 vida_azar=1100.63 vida_evol=1496.25 vivos_azar=0.27 vivos_evol=0.99
semillas donde el evolucionado come más: 8/8
```

**Qué demuestra:** en este entorno, la herencia con mutación y selección produce cerebros que consiguen alimento y sobreviven mucho mejor que cerebros aleatorios.
**Qué no demuestra:** inteligencia; que las neuronas internas o las mutaciones estructurales aporten ventaja (no se aislaron); ni que el resultado se mantenga con otros ajustes.

Al repetir las pruebas antes de entregar se vio que, a velocidad alta, el organismo elegido desaparecía del inspector. Ahora elegirlo pausa la simulación.

## Revisión independiente
Un segundo agente revisó el código y encontró: inyección de HTML desde partidas manipuladas, archivos dañados aceptados (algunos podían colgar la pestaña), un límite de población que cambiaba al cargar, contadores sin comprobar y migración limitada a 0.2.3/0.2.4. Se corrigieron; las pruebas 7e y 7f cubren los tres primeros grupos y los contadores.

## Addendum 0.3.1 — auditoría independiente

Ejecutado con Node.js 22.16.0:

- `node test/targeted.js`: 5/5 pruebas superadas (genes en rango, efecto de desintoxicación/metabolismo, herencia, guardado/carga, compatibilidad de guardado 0.3 y simulación de 12.000 pasos).
- Simulación de 12.000 pasos con semilla 2026: población 139, generación máxima 24, 1.467 nacimientos y cero estados/genomas inválidos.
- Suite heredada `node test/mandatory.js`: pruebas 1–7e superadas, pero no terminó en 90 segundos después del bloque 7e. No se cuenta como suite completa.
- Chromium headless no terminó en el entorno de auditoría; interfaz y móvil quedan pendientes de QA visual.
- No se ha demostrado aún que la selección evolutiva haga común el metabolismo tóxico.

Ver `AUDITORIA.md` para los detalles y las limitaciones.
