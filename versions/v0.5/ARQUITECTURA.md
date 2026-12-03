# Arquitectura de EvoLife 0.5

`index.html` contiene dos bloques separados: `engine` (simulación, sin acceso a la página) y `ui`.

## Genoma
- **Neuronas** `{id, k, b, tau, act, by}`: tipo (sensor, interna, salida), sesgo, inercia (0–0,95), activación (tanh, sigmoide, relu acotada 0–1, seno) y organismo donde surgió.
- **Conexiones** `{id, f, t, w, by}`: origen, destino, peso (−5 a 5). `by = 0` significa fundador.
- Fundador: 23 sensores, 10 salidas, 0 internas, 14 conexiones aleatorias. Sesgos iniciales: comer +1, reproducirse +1, descansar −1,5. Es una ayuda de partida, y la evolución puede cambiarla.
- Además, 5 rasgos corporales heredables: velocidad, eficiencia, tolerancia, plasticidad y **tamaño**.

## Cuerpo (nuevo en 0.5)
- **Tamaño** (0,6–1,8; fundadores ~1). Alcance para comer = 2,5 × tamaño. Tope de energía = 120 × tamaño.
  Coste base por paso × tamaño² y coste de movimiento × tamaño. Reproducirse exige energía ≥ 80 × tamaño,
  cuesta 52 × tamaño y el hijo nace con 45 × tamaño.
- **Velocidad** hasta 1,75; el coste de moverse ya crece con su cuadrado.
- **Comer veneno**: con tolerancia ≥ 0,75 y salida «comer» activa, una toxina al contacto da
  +14 × tolerancia de energía y no daña. Por debajo, daña como siempre (menos cuanta más tolerancia).
  La toxina sigue dañando al contacto a quien no la come.

## Sensores (23)
Dirección (X, Y, Z) y cercanía del alimento, la toxina, el recurso dual y el organismo más próximos (radio 25); energía; salud; cercanía de las paredes (3); densidad de alimento y de organismos. Las direcciones usan los ejes del mundo.

## Salidas (10)
- `mover X/Y/Z`: empuje libre.
- `ir a comida / peligro / dual / otro`: ganancia sobre la dirección de ese objetivo; positiva acerca, negativa aleja. La dirección la calcula el motor; **el signo y la intensidad los decide la red**.
- `comer` (> 0 ingiere al contacto; las toxinas dañan siempre), `descansar` (> 0,5), `reproducirse` (> 0).

El movimiento incluye un ruido aleatorio pequeño, así que un organismo sin conexiones también se desplaza.

## Evaluación
Actualización síncrona. Para cada neurona no sensorial:
`s(t) = tau·s(t−1) + (1−tau)·act(b + Σ w·s_origen(t−1))`
Los sensores usan el valor actual. Cada capa añade un paso de retardo. Cualquier conexión puede ser recurrente, incluidas las autoconexiones, y eso da memoria temporal. El estado empieza en cero al nacer.
La red se prepara una vez al nacer y solo evalúa neuronas con camino hacia alguna salida. Las demás siguen costando energía.

## Aprendizaje en vida (nuevo en 0.4)
Regla hebbiana de tres factores, aplicada tras cada paso a cada conexión activa:

`ajuste(t) = ajuste(t−1)·(1−olvido) + (plasticidad·ritmo) · recompensa · pre · post`

- **pre / post**: actividad del origen (paso anterior) y del destino (paso actual). "Las neuronas que se activan juntas se refuerzan".
- **recompensa**: cambio de energía/22 + cambio de salud/40 en ese paso, acotada a ±1,5. Comer recompensa; el daño castiga. Con recompensa negativa la regla debilita (anti-hebbiana).
- **plasticidad**: gen corporal (0–0,5). `ritmo`, `olvido` y el tope (±2) son condiciones del mundo.
- El peso efectivo es `genético + ajuste`. El ajuste vive en `o.learned`, se guarda con la partida, **no se hereda** y decae hacia 0: es memoria de una vida, no de la especie.
- Sin señal de recompensa pura hacia una conexión con peso 0 y actividad 0 no hay arranque (pre·post = 0): el aprendizaje refuerza lo que ya se usa, no crea circuitos de la nada.

## Mutaciones (por nacimiento, probabilidades por defecto)
| Operación | Prob. | Detalle |
|---|---|---|
| Pesos | 0,12 por conexión | ruido gaussiano; 8 % de sustitución |
| Crear / eliminar conexión | 0,20 / 0,12 | |
| Añadir neurona | 0,06 | se intercala en una conexión |
| Eliminar neurona | 0,04 | con sus conexiones |
| Duplicar neurona | 0,02 | las salidas se reparten a medias |
| Duplicar conexión | 0,05 | mismo origen y peso, otro destino |
| Parámetro neuronal | 0,10 | sesgo, inercia o activación |
| Rasgo corporal | 0,15 | ahora también la plasticidad |

«Intensidad global» multiplica todas. Límites: 24 neuronas internas y 120 conexiones. No se permiten conexiones hacia sensores ni repetidas.

## Herencia y genealogía
Reproducción **asexual**: un solo progenitor. El hijo copia el genoma y los rasgos (plasticidad incluida) y muta; el aprendizaje no se copia. El padre gasta 52 de energía y el hijo recibe 45.
Cada registro guarda id, progenitor, fundador, generación y las operaciones elementales de sus mutaciones. `genomeAt(id)` parte del cerebro fundador y repite las operaciones. Cada 500 pasos se borran los registros sin descendientes vivos.
Mutación nueva = la del propio registro. Heredada = la de sus antepasados.

## Estaciones (experimental)
Con `season = N > 0`, cada N pasos el mundo alterna entre estación normal y adversa. En la adversa, el alimento apenas nutre (+1) y el recurso dual nutre mucho (+24). Las toxinas dañan siempre.
Un entorno que cambia dentro de una vida es el caso en que la teoría (aprendizaje evolucionado) predice ventaja para los que aprenden; ver el informe de pruebas para lo observado.

## Selección y energía
No hay puntuación de aptitud. Coste por paso:
`0,05·tamaño² (mitad en reposo) + 0,096·esfuerzo·velocidad²·tamaño + 0,0015·neuronas + 0,0003·conexiones + 0,012·(eficiencia−0,5) + 0,008·tolerancia + 0,02·plasticidad`
Reproducirse exige salida > 0, energía ≥ 80 × tamaño, edad ≥ 80 y espera cumplida. Se muere por hambre, daño o vejez (2.200–3.000 pasos).

## Rendimiento y límites
Población ≤ 300 (250 por defecto), recursos ≤ 700, diario 150 entradas, estadísticas 400 puntos. Cada fotograma dedica como mucho unos 14 ms a simular. El coste por paso es O(N·(N+R)); el aprendizaje añade O(conexiones activas) por organismo. Todo corre en el hilo principal.

## Guardado
JSON con configuración (incluidos aprendizaje y estaciones), estado del generador aleatorio, organismos (genoma, rasgos, estado neuronal, aprendizaje), recursos, genealogía, diario y estadísticas. Al cargar se comprueban tipos, límites y contadores, y se repite toda la genealogía; si algo falla, el universo actual no se toca. Las partidas 0.3/0.4 cargan con plasticidad 0,15 y tamaño 1; las 0.2.x migran como antes.
