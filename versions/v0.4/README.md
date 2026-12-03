# EvoLife 0.4 — Neuroevolución con aprendizaje en vida

Abre `index.html` con Chrome (doble clic). No necesita instalación, servidor ni internet.

## Novedades respecto a 0.3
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
