export interface SampleManuscript {
  id: string;
  title: string;
  genre: string;
  subtitle: string;
  suggestedIntent: string;
  text: string;
}

export const SAMPLE_MANUSCRIPTS: SampleManuscript[] = [
  {
    id: 'sil-manuscript',
    title: 'SIL · El Archivo de Irina, Juan y Libertad',
    genre: 'Drama Psicológico / Suspense',
    subtitle: 'Ideal para probar la Matriz Cuadripolar y el cambio de Ancla (Irina ↔ Juan ↔ Libertad)',
    suggestedIntent: 'Mostrar cómo una orden silenciosa de Juan reorganiza el destino de Irina y fuerza a Libertad a actuar.',
    text: `ESCENA 1 — El despacho cerrado
Juan no levantó la vista del plano de evacuación cuando Irina entró. Con un solo movimiento de muñeca deslizó el sobre sellado sobre la mesa de acero.
"No hay margen para preguntas", dijo Juan con voz plana, inmutable. "A medianoche entregas las llaves del sector norte y guardas silencio ante el comité."
Irina sintió que el suelo cedía bajo sus botas. Había pasado tres años protegiendo a los técnicos del ala sur, y aquella orden unilateral convertía su lealtad en cómplice de un desalojo forzoso. Quiso replicar, pero la frialdad matemática de Juan la obligó a retroceder un paso y tomar el sobre con manos temblorosas.

ESCENA 2 — El pasillo de las calderas
Libertad interceptó a Irina junto a las tuberías de vapor. Mientras Irina aún intentaba asimilar el golpe de la orden, Libertad ya cargaba dos mochilas con transmisores de onda corta y mapas alternativos.
"No vamos a entregar el sector norte", sentenció Libertad, ajustándose el cinturón de herramientas. "Juan cree que controlando el sello detendrá la filtración. Vamos a abrir las compuertas de emergencia antes de que llegue su patrulla."
Irina permaneció inmóvil junto al muro húmedo. No detuvo a Libertad ni delató sus planes; simplemente dejó caer el juego de llaves maestras dentro de la bolsa de lona de su compañera y cerró los ojos cuando la puerta metálica se cerró detrás de ella.

ESCENA 3 — La sala de vigilancia
Horas más tarde, Juan observaba las pantallas térmicas sin pestañear. Cuando las alarmas del sector norte comenzaron a parpadear en rojo, no ordenó cerrar las válvulas ni envió guardias. Se limitó a anotar la hora exacta en su libreta y a desconectar el registro de audio del comité.
En la pantalla cuatro, Irina caminaba sola hacia la salida principal, mientras Libertad forzaba el último cerrojo hacia la libertad del muelle. Juan había previsto la rebelión desde el primer minuto: necesitaba que Libertad rompiera las reglas para purgar el archivo sin manchar su propia firma.

ESCENA 4 — El muelle bajo la lluvia
El agua helada golpeaba el rostro de Irina cuando Libertad la alcanzó en la pasarela.
"Nos usó a las dos", gritó Libertad por encima del estruendo de las sirenas, lanzando el transmisor inutilizado al canal. "El archivo nunca estuvo en la caja fuerte; lo llevaba en el sello que te obligó a firmar."
Irina no huyó. Por primera vez en toda la noche, detuvo su marcha, recogió el sello roto del suelo y miró directamente hacia la torre de vigilancia donde una sola luz permanecía encendida. Si Juan esperaba que escapara para cargar con la culpa, esa trayectoria acababa de quebrarse.`,
  },
  {
    id: 'snape-projection',
    title: 'El Vínculo Oculto (Proyección Harry ↔ Severus)',
    genre: 'Fantasía / Misterio Relacional',
    subtitle: 'Caso de inversión polar relativista: cambia de Ancla entre Harry y Severus',
    suggestedIntent: 'Revelar cómo un aparente antagonismo implacable se invierte en lealtad absoluta al cambiar el marco de referencia.',
    text: `ESCENA 1 — El aula de pócimas y el duelo de miradas
Desde el fondo del salón oscuro, Severus observó entrar a Harry con un gesto pétreo. Mientras los demás estudiantes murmuraban, Harry sintió la hostilidad inmediata del maestro clavarse en su nuca como una aguja de hielo.
"El error en la mezcla te costará el puesto en la prueba, Potter", cortó Severus sin mover un músculo de la silla, imponiendo la ley del aula. Harry apretó los dientes y sostuvo el frasco hirviente; cada palabra de Severus parecía diseñada para quebrarlo y humillarlo frente a todos.

ESCENA 2 — La emboscada en el patio helado
Cuando la sombra oscura descendió sobre la torre norte, Harry corrió hacia los arcos de piedra para interceptar al traidor. En medio de la tormenta de chispas, Severus bloqueó el puente con su capa negra y desvió el hechizo de Harry de un solo revés.
Harry cayó sobre la nieve, aturdido por la violencia del choque y convencido de que Severus protegía al invasor. Sin embargo, Severus no avanzó para rematarlo: se mantuvo clavado entre la torre y el bosque, absorbiendo en silencio la mirada de odio de Harry mientras el verdadero asesino se alejaba creyéndolo un aliado fiel.

ESCENA 3 — La memoria en la fuente de plata
En la cámara subterránea, herido de muerte tras la caída de la máscara, Severus dejó caer un único hilo de memoria plateada antes de quedar inmóvil.
Al sumergirse en el recuerdo, Harry vio la escena del aula y del puente desde el otro extremo del espejo: la noche en que Severus hizo un voto silencioso ante el recuerdo de Lily para proteger al hijo a cualquier precio. La hostilidad en el aula y el bloqueo en el puente no eran traición, sino la única trayectoria viable para engañar al Señor Oscuro sin romper el juramento.`,
  },
  {
    id: 'alchemist-butterfly',
    title: 'La Herencia del Alquimista (Efecto Mariposa)',
    genre: 'Thriller Histórico / Misterio',
    subtitle: 'Caso calibrado para detectar Efecto Mariposa y Deus ex Nihil legítimo',
    suggestedIntent: 'Mostrar cómo un objeto insignificante olvidado en el inicio detona un giro maestro en el clímax.',
    text: `ESCENA 1 — La mesa de noche (Siembra mínima)
En la calma tibia de su estudio en Praga, Mateo dobló una carta de aduanas sin importancia que certificaba el peso de tres lingotes de plomo y la dejó olvidada bajo un pisapapeles de latón. Afinó su balanza, saludó a su aprendiz Clara y salió a caminar bajo los tilos. Nada en la tarde sugería peligro alguno.

ESCENA 2 — El banquete del gremio
Tres semanas después, el Maestro Inquisidor recibió al gremio de alquimistas en un salón sereno y protocolario. Clara mantuvo la compostura en silencio mientras los ancianos discutían tratados antiguos de metalurgia. La tensión parecía disiparse entre copas de vino y acuerdos diplomáticos sin fricción aparente.

ESCENA 3 — El calvario en la sala del tribunal
De pronto, las puertas de roble cedieron con un estruendo seco. El Inquisidor alzó frente al jurado la carta de aduanas olvidada semanas atrás bajo el pisapapeles de Mateo: el sello real de plomo llevaba la marca exacta de la casa de moneda falsificada.
La sala estalló en acusaciones. Mateo quedó paralizado al comprender que aquel papel doméstico era en realidad la prueba irrefutable que condenaba a la horca a todo el gremio. Clara, que había permanecido callada durante todo el proceso, dio un paso al frente para revelar que fue ella quien copió el recibo antes de entregarlo.`,
  },
];
