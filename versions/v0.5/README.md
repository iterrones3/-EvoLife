# EvoLife 0.5 — Evolución del cuerpo (morfología) + aprendizaje en vida

Abre `index.html` con Chrome (doble clic). No necesita instalación, servidor ni internet.

## Novedades respecto a 0.4
- **El cuerpo evoluciona, no solo el cerebro.** Nuevo rasgo heredable **tamaño** (0,6–1,8): un cuerpo
  grande alcanza la comida más lejos y almacena más energía, pero cuesta más mantener (crece con el
  volumen) y más moverla. Uno pequeño es frugal. La selección decide cuál domina en cada mundo.
- **Piernas más rápidas.** La velocidad ahora puede mutar hasta 1,75 (antes 1,25); el coste de
  moverse crece con el cuadrado de la velocidad y con la masa.
- **Comer veneno.** Con tolerancia ≥ 0,75 un organismo puede DECIDIR comerse las toxinas (+energía)
  en vez de sufrirlas. Es la vía de escape del nicho compartido: un recurso que para los demás es
  veneno. En las pruebas, linajes come-veneno aparecieron solos en 2 de 3 mundos (hasta el 22 % de
  la población), sin que nadie los programara.
- Reproducción proporcional al tamaño (el umbral y el coste de tener un hijo escalan, para que un
  cuerpo pequeño también pueda reproducirse).
- El tamaño se dibuja en el mundo y se ve en el inspector; el inspector marca "(come veneno)".
- Carga partidas 0.3 y 0.4 (asigna tamaño 1 y plasticidad media).

## Novedades de la 0.4 (respecto a 0.3)
- **Aprendizaje individual.** Cada organismo ajusta sus conexiones durante su vida con una regla
  hebbiana de tres factores: actividad de origen × actividad de destino × recompensa (cambio de
  energía y salud en ese paso). Lo aprendido acelera o frena lo que su genoma ya sugiere.
- **Gen de plasticidad.** Un cuarto rasgo corporal heredable (0–0,5) fija el ritmo de aprendizaje
  de cada organismo. Muta como los demás rasgos: la evolución decide si aprender compensa.
- **Olvido y límites.** Los ajustes aprendidos decaen hacia el peso genético cada paso y tienen
  tope (±2). Lo aprendido **no se hereda**: cada hijo nace con el cerebro de su genoma.
- **Coste.** La plasticidad cuesta energía por paso (configurable), igual que neuronas y conexiones.
- **Estaciones (experimental).** Nueva condición: cada N pasos el mundo entra en estación adversa,
  donde el alimento apenas nutre y el recurso dual nutre mucho. Un entorno cambiante es donde la
  teoría dice que aprender debería dar ventaja. Apagada por defecto (0).
- **Inspector.** Muestra la plasticidad, cuántos pesos tiene ajustados un organismo vivo y el peso
  efectivo (genético + aprendido) de cada conexión.
- Carga partidas de la 0.3 (asigna plasticidad media) y migra las 0.2.x como antes.

## Lo que NO cambia
Misma reproducción asexual, mismas mutaciones estructurales, misma genealogía, misma semilla
reproducible. Con las condiciones por defecto (sin estaciones) el aprendizaje apenas cambia el
resultado: ver el informe de pruebas para los datos.

## Uso
1. La simulación arranca sola con 120 fundadores de **cerebro aleatorio**. Al principio muchos mueren: es lo esperado.
2. Sube la velocidad y espera unas decenas de miles de pasos.
3. Haz clic en un organismo, o usa «Más antiguo», «Mayor generación», etc. La simulación se pausa para que puedas examinarlo; pulsa «Reanudar» para seguir.
4. «Condiciones» permite cambiar el entorno, el aprendizaje (ritmo, olvido, coste), las estaciones, las probabilidades de mutación y el coste del cerebro.

Con pocos fundadores la extinción es frecuente (ver el informe de pruebas).
Los ajustes de «Condiciones» se mantienen al crear un universo nuevo; recargar la página los restablece.
No hay autoguardado: usa «Guardar» antes de cerrar.

## Archivos
`index.html` · `ARQUITECTURA.md` · `PRUEBAS.md` · `LIMITACIONES.md`
Los fuentes y las pruebas van en el ZIP (`src/`, `test/`, `build.py`); solo hacen falta para desarrollar.
