# Limitaciones conocidas

- **El aprendizaje no mostró ventaja medible en las pruebas** (ver informe): en el mundo normal la evolución ya resuelve la búsqueda de alimento por vía genética, y con estaciones las ejecuciones de 20.000 pasos fueron demasiado cortas o demasiado duras para que aprender compensara. El mecanismo está probado a nivel de unidad; su valor evolutivo, sin demostrar.
- **El aprendizaje solo refuerza lo que ya se usa.** Con peso y actividad cero, pre·post es cero y no hay arranque; no crea circuitos nuevos en vida.
- **Reproducción solo asexual.** No hay cruce entre dos progenitores.
- **Ayudas de diseño.** Las salidas «ir a…» usan una dirección ya calculada; comer y reproducirse empiezan activados. Esto facilita mucho que aparezca la búsqueda de alimento.
- **Cerebros pequeños.** En las ejecuciones largas observadas la media estuvo aproximadamente entre 1 y 2 neuronas internas. No se ha demostrado que más neuronas den ventaja aquí; el entorno es probablemente demasiado sencillo para exigirlas.
- **Percepción simple.** Solo el objetivo más cercano de cada tipo, en 360° y con ejes del mundo.
- **Sin interacción directa** entre organismos (ni depredación, ni cooperación, ni comunicación); solo compiten por recursos y plazas.
- **Techo de población.** Si se alcanza, nadie nace y la selección cambia.
- **Extinciones.** Con 10 fundadores, 11 de 20 universos se extinguieron (pruebas 0.3). Las estaciones endurecen el mundo y pueden aumentarlas.
- **Inspector en marcha.** Si reanudas, el organismo elegido puede morir y, si no deja descendientes, su registro se borra.
- **Historial depurado.** Las ramas sin descendientes vivos se borran; no se pueden consultar después.
- **Diario** limitado a 150 entradas; solo anota cambios de neuronas y la extinción. El resto de mutaciones se ven en el inspector.
- **Reproducibilidad** comprobada en el mismo motor JavaScript; entre navegadores distintos podría haber diferencias de cálculo. Cambiar ajustes a mitad altera el resultado.
- **Un solo hilo.** A velocidades altas, los pasos reales por segundo dependen del equipo. Con la pestaña oculta la simulación se detiene.
- **Gráfico de red** denso con cerebros grandes y poco cómodo en pantallas estrechas (hay que desplazarlo).
- **Partidas** de alrededor de 1 MB tras 60.000 pasos; crecerán con linajes muy largos.
- Es una simulación experimental, no un modelo biológico validado.
