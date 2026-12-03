# Informe de pruebas (0.5)

Entorno: Node 22 (motor). **No se ha repetido la prueba de navegador de la 0.3** (sin Chromium en este entorno); los cambios de interfaz son de texto y tres controles nuevos, revísalos al abrirlo.

## Pruebas obligatorias
| # | Requisito | Resultado | Cómo |
|---|---|---|---|
| 1 | Nacen con red válida | Superada | motor, prueba 1 |
| 2 | Las redes producen acciones | Superada | 2, 2b |
| 3 | Crear y eliminar conexiones | Superada | 3 |
| 4 | Añadir y eliminar neuronas | Superada | 4, 4b |
| 5 | Herencia correcta | Superada | 5, 5b |
| 6 | Cambios registrados | Superada | 6 |
| 7 | Guardar/cargar conserva cerebros | Superada | 7–7f; original y partida cargada idénticos tras 2.000 pasos |
| 8 | Funciona tras muchas generaciones | Superada | 8 |
| 9 | Aprendizaje en vida | Superada | 9, 9b, 9c, 9d |

### Salida del motor (`node test/mandatory.js`, en dos mitades por límite de tiempo)
```
OK    1. Nacen con red válida — 120 fundadores válidos, 120 redes distintas
OK    2. Las redes producen acciones — 120 patrones de salida distintos; entrada ±1 → salida 0.995 / -0.995
OK    2b. Memoria recurrente — 20 pasos sin entrada, salida 0.995
OK    3. Crear y eliminar conexiones — addConn: 17 → 18; delConn: 17 → 16; dupConn: 17 → 18
OK    4. Añadir y eliminar neuronas — addNeuron: 0 → 1; delNeuron: 3 → 2; dupNeuron: 3 → 4
OK    4b. Estrés: 20.000 mutaciones sin redes inválidas — máximos alcanzados: 24 neuronas, 120 conexiones
OK    5. Herencia — copia exacta e independiente sin mutación; aprendizaje no heredado; 92/100 hermanos distintos con mutación
OK    5b. El ajuste aprendido actúa sin tocar el genoma
OK    6. Los cambios se registran y reconstruyen el cerebro — 150/150 cerebros vivos reconstruidos exactamente; tipos: los 9
OK    7. Guardar/cargar conserva cerebros e historial — 792 KB; original y partida cargada idénticos tras 2.000 pasos más
OK    7b. Misma semilla, mismo resultado — 3.000 pasos idénticos
OK    7c. Migración desde 0.2.4 — cuerpo, generación y edad conservados; red nueva
OK    7d. Rechaza archivos dañados — 6 casos rechazados
OK    7e. Rechaza archivos manipulados — 14 manipulaciones rechazadas
OK    7f. Límite de población menor que la inicial se conserva al cargar — idéntico tras 1.500 pasos
OK    8. Muchas generaciones — t=58000, generación 98, población 155, 9919 nacimientos, 505 registros de genealogía, guardado 799 KB
OK    9. Aprendizaje en vida: la recompensa escribe ajustes — salida 0.762 → 0.995 con recompensa, genoma intacto
OK    9b. El olvido devuelve el peso al valor genético — ajuste 0.898 → 0.041 sin recompensa
OK    9c. La plasticidad es un rasgo heredable y mutable — herencia exacta sin mutación; muta con la intensidad normal
OK    9d. Carga partidas de la 0.3 asignando plasticidad — 250 vivos tras 500 pasos
Todo correcto
```

## Comparación: evolucionados frente a aleatorios y aprender frente a no aprender (`node test/learn.js`)
Para cada semilla: se evoluciona 20.000 pasos y se toman hasta 60 cerebros vivos con su plasticidad. Se comparan con cerebros fundadores aleatorios. Mundos de prueba iguales, sin reproducción, cuerpos idénticos, 1.500 pasos; cada grupo se mide con el aprendizaje activado y apagado.

### Mundo normal (sin estaciones)
```
{"semilla":1,"gen":36,"plasticidad":0.229,"evol_con":24.66,"evol_sin":24.29,"azar_con":2.61,"azar_sin":2.84,"vida_evol_con":1493,"vida_evol_sin":1496,"vida_azar_con":1102,"vida_azar_sin":1118,"vivos_evol_con":0.98,"vivos_evol_sin":0.99,"vivos_azar_con":0.26,"vivos_azar_sin":0.25}
{"semilla":2,"gen":38,"plasticidad":0.162,"evol_con":24.62,"evol_sin":24.91,"azar_con":3.2,"azar_sin":3.74,"vida_evol_con":1498,"vida_evol_sin":1500,"vida_azar_con":1058,"vida_azar_sin":1051,"vivos_evol_con":0.99,"vivos_evol_sin":1,"vivos_azar_con":0.22,"vivos_azar_sin":0.22}
```
(con = aprendizaje activado, sin = apagado; comida por organismo, pasos vividos de 1.500, fracción viva)

### Mundo con estaciones (periodo 600, estación adversa que invierte alimento y dual)
```
{"semilla":1,"gen":37,"plasticidad":0.141,"evol_con":22.64,"evol_sin":23.03,"azar_con":2.33,"azar_sin":2.77,"vida_evol_con":1491,"vida_evol_sin":1490,"vida_azar_con":1094,"vida_azar_sin":1116,"vivos_evol_con":0.95,"vivos_evol_sin":0.96,"vivos_azar_con":0.24,"vivos_azar_sin":0.24}
{"semilla":2,"gen":51,"plasticidad":0.152,"evol_con":25.47,"evol_sin":25.64,"azar_con":3.25,"azar_sin":3.48,"vida_evol_con":1498,"vida_evol_sin":1500,"vida_azar_con":1053,"vida_azar_sin":1049,"vivos_evol_con":0.99,"vivos_evol_sin":0.99,"vivos_azar_con":0.22,"vivos_azar_sin":0.22}
```

**Qué demuestra:** la herencia con mutación y selección sigue produciendo cerebros muy superiores a los aleatorios (25 comidas frente a 3), ahora con el aprendizaje funcionando durante toda la evolución. El aprendizaje ni ayuda ni estorba de forma medible en estos mundos y plazos.
**Qué no demuestra:** que aprender compense evolutivamente. La literatura (ver abajo) predice que la ventaja aparece en entornos que cambian dentro de una vida y con ejecuciones largas; nuestra versión con estaciones en 20.000 pasos es demasiado joven para verlo, y una estación más dura (alimento tóxico) extinguió las dos poblaciones probadas. El mecanismo de aprendizaje en sí sí está probado (pruebas 9 y 9b).

### Por qué es el resultado esperado (referencias)
- Soltoggio y cols., *Born to Learn: the Inspiration, Progress, and Future of Evolved Plastic Artificial Neural Networks* (arXiv:1703.10371): en entornos estacionarios el efecto Baldwin acaba fijando la conducta en el genoma y aprender deja de aportar; en entornos no estacionarios la evolución "descubre" el aprendizaje, pero necesita tiempo y la señal adecuada.
- *Personality Requires Struggle: Three Regimes of the Baldwin Effect* (arXiv:2604.03565): regla hebbiana con recompensa, límites de deriva y decaimiento hacia el peso base como los implementados aquí; los ajustes son temporales y no se heredan, condición del efecto Baldwin.

---

# Anexo 0.5: evolución del cuerpo

## Pruebas nuevas del motor
```
OK    10. El tamaño es heredable, muta y amplía el alcance — herencia exacta, 13/400 mutados; alcance: tamaño 1 no llega a 4,3 y tamaño 1,8 sí
OK    10b. Tolerancia alta convierte el veneno en comida — tolerancia 0,9: veneno comido (+energía, salud intacta); tolerancia 0,1: daño como antes
OK    10c. Carga partidas de la 0.4 asignando tamaño — 246 vivos tras 500 pasos, tamaño 1 asignado
```
(Todas las anteriores siguen pasando, incluidas guardar/cargar, determinismo y 58.000 pasos.)

## Divergencia morfológica observada (15.000 pasos por mundo)
Fundadores: tamaño ~1 (0,9–1,1) · velocidad 0,45–0,85 · tolerancia 0,2–0,8 · plasticidad 0,05–0,25.

| Semilla | Generación | Población | Tamaño medio (rango) | Velocidad media (rango) | Tolerancia media (rango) | Come-veneno |
|---|---|---|---|---|---|---|
| 31 | 31 | 101 | 0,96 (0,86–1,01) | 0,87 (0,77–0,90) | 0,68 (0,45–0,80) | 2/101 |
| 32 | 35 | 178 | 0,94 (0,82–1,16) | 0,70 (0,54–0,95) | 0,66 (0,48–0,92) | 39/178 |
| 33 | 31 | 206 | 0,76 (0,60–0,92) | 0,88 (0,69–1,19) | 0,65 (0,40–1,00) | 43/206 |

**Qué demuestra:** los cuerpos divergen por selección: la velocidad y la tolerancia suben en los tres mundos, y el nicho de come-veneno (tolerancia ≥ 0,75) apareció solo en 2 de 3, llegando al 21–22 % de la población. El tamaño bajó en todos (cuerpos pequeños y frugales): con alimento denso, el alcance extra no paga su coste — el compromiso funciona, aunque aquí decida el lado barato.
**Qué no demuestra:** que los rasgos hayan llegado a su equilibrio (15.000 pasos son pocas generaciones) ni que el tamaño grande nunca compense.
