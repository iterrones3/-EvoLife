# Arquitectura 0.3.1

Motor neuronal y genealogía derivados de EvoLife 0.3. Las redes mantienen 23 sensores, 10 salidas, hasta 24 neuronas internas y 120 conexiones. La red es recurrente y sus estados son síncronos.

## Rasgos heredables
Velocidad, eficiencia, tolerancia, desintoxicación y metabolismo tóxico. Los dos últimos son novedades de esta versión. Los cambios se guardan como operaciones de mutación de nacimiento y se heredan con el cuerpo.

## Exposición a toxinas
La tolerancia y la desintoxicación reducen el daño. Si `toxinMetabolism` supera 0,65, el contacto con una toxina aporta energía proporcional al exceso sobre ese umbral y a la eficiencia. El metabolismo y la desintoxicación también cuestan energía en cada paso. No hay un premio directo por tenerlos: el balance neto depende de las condiciones.

## Compatibilidad
Los guardados 0.3 se aceptan y se actualizan a 0.3.1. Los rasgos nuevos se inicializan a cero. La migración 0.2.x conserva cuerpo/posición/energía/edad/generación y crea redes nuevas, como antes.

## Límites
No incluye aprendizaje individual funcional, reproducción sexual ni demostración experimental de que el metabolismo tóxico se fije en la población. La interfaz sigue ejecutando en el hilo principal.
