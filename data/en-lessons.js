window.DILO_DATA = window.DILO_DATA || {};
window.DILO_DATA.en = window.DILO_DATA.en || {
  n: 'Inglés',
  flag: '🇬🇧',
  tts: 'en-US',
  accents: [['en-US', '🇺🇸 US'], ['en-GB', '🇬🇧 UK']]
};

window.DILO_DATA.en.units = [
  {
    r: '*', lv: 'A1', freq: 'Top 100', t: 'Unidad 1: Primeros pasos',
    ls: [
      { id: 'e1', t: 'Saludos', i: '👋', w: [
        ['Hello', 'Hola'], ['Good morning', 'Buenos días'], ['Good night', 'Buenas noches'],
        ['How are you?', '¿Cómo estás?'], ['I am fine', 'Estoy bien', 'Ser y estar se dicen igual en inglés: to be (am, is, are).'],
        ['Thank you', 'Gracias'], ['Nice to meet you', 'Mucho gusto'], ['See you later', 'Hasta luego']
      ]},
      { id: 'e2', t: 'Yo soy, tú eres', i: '🙋', w: [
        ['I am a student', 'Soy estudiante', 'En inglés se necesita el artículo: a student, no “student”.'],
        ['You are my friend', 'Eres mi amigo'], ['She is my sister', 'Ella es mi hermana'],
        ['We are happy', 'Estamos felices'], ['They are at home', 'Ellos están en casa'],
        ['He is tired', 'Él está cansado'],
        ['It is a big house', 'Es una casa grande', 'En inglés siempre hace falta sujeto: “It is”, no solo “is”.'],
        ['I am from Colombia', 'Soy de Colombia']
      ]},
      { id: 'e3', t: 'Comida y bebida', i: '🍎', w: [
        ['I want water', 'Quiero agua'], ['I like coffee', 'Me gusta el café'],
        ['She eats an apple', 'Ella come una manzana', 'Antes de vocal se usa “an”: an apple.'],
        ['We drink milk', 'Bebemos leche'],
        ['Do you like pizza?', '¿Te gusta la pizza?', 'Las preguntas con “like” usan do/does: Do you like...?'],
        ['The bread is good', 'El pan está bueno'], ['I need more rice', 'Necesito más arroz'],
        ['He cooks dinner', 'Él cocina la cena', 'Con he/she/it el verbo lleva -s: cooks, eats, likes.']
      ]},
      { id: 'e4', t: 'Errores típicos', i: '⚠️', w: [
        ['I am twenty years old', 'Tengo veinte años', 'Error típico: “I have twenty years”. Para la edad se usa to be: I am.'],
        ['I agree with you', 'Estoy de acuerdo contigo', 'Error típico: “I am agree”. Agree ya es un verbo: I agree.'],
        ['I am hungry', 'Tengo hambre', 'Con hambre, sed, frío o miedo se usa to be: I am hungry.'],
        ['It is cold today', 'Hoy hace frío', 'Para el clima se usa “it is”: it is cold, it is hot.'],
        ['I do my homework', 'Hago mi tarea', 'Con tareas y trabajos se usa do, no make.'],
        ['She makes a cake', 'Ella hace un pastel', 'Para crear o fabricar algo se usa make.'],
        ['I am going to the store', 'Voy a la tienda'],
        ['I am afraid of dogs', 'Tengo miedo de los perros', 'Se dice afraid OF, no “afraid to”.']
      ]}
    ]
  },
  {
    r: '*', lv: 'A2', freq: 'Top 300', t: 'Unidad 2: Tu día a día',
    ls: [
      { id: 'e5', t: 'Tu rutina', i: '🌅', w: [
        ['I wake up at seven', 'Me despierto a las siete'],
        ['I take a shower', 'Me ducho', 'Se dice take a shower, no “make”.'],
        ['She goes to work by bus', 'Ella va al trabajo en autobús'],
        ['He brushes his teeth', 'Él se cepilla los dientes'],
        ['We have breakfast at eight', 'Desayunamos a las ocho', 'Desayunar se dice have breakfast.'],
        ['I do not work on Sundays', 'No trabajo los domingos', 'Las negaciones usan do not / does not.'],
        ['What time do you go to bed?', '¿A qué hora te acuestas?'], ['I sleep eight hours', 'Duermo ocho horas']
      ]},
      { id: 'e6', t: 'Familia y amigos', i: '👨‍👩‍👧', w: [
        ['This is my mother', 'Esta es mi madre'],
        ['My father is a doctor', 'Mi padre es médico', 'Con profesiones se usa el artículo: a doctor.'],
        ['I have two brothers', 'Tengo dos hermanos'],
        ['Her brother lives in Chile', 'Su hermano vive en Chile', 'Con he/she/it el verbo lleva -s: lives.'],
        ['Do you have children?', '¿Tienes hijos?'], ['My grandmother cooks very well', 'Mi abuela cocina muy bien'],
        ['They are my cousins', 'Ellos son mis primos'],
        ['He does not have a car', 'Él no tiene un carro', 'Con does not el verbo va sin -s: does not have.']
      ]},
      { id: 'e7', t: 'En casa', i: '🏠', w: [
        ['There is a table in the kitchen', 'Hay una mesa en la cocina', 'Hay se dice there is (uno) o there are (varios).'],
        ['There are three rooms', 'Hay tres habitaciones'], ['The bathroom is upstairs', 'El baño está arriba'],
        ['Please open the window', 'Por favor abre la ventana'], ['I live in a small apartment', 'Vivo en un apartamento pequeño'],
        ['Where is the remote?', '¿Dónde está el control remoto?'],
        ['Turn off the light', 'Apaga la luz', 'Apagar una luz se dice turn off, no “close”.'],
        ['My room is next to the kitchen', 'Mi cuarto está al lado de la cocina']
      ]}
    ]
  },
  {
    r: 'w', lv: 'A2', freq: 'Top 300', t: 'Unidad 3: Viajes',
    ls: [
      { id: 'e8', t: 'Aeropuerto', i: '✈️', w: [
        ['Where is the gate?', '¿Dónde está la puerta de embarque?'],
        ['I have a connecting flight', 'Tengo un vuelo de conexión'],
        ['My flight is delayed', 'Mi vuelo está retrasado', 'Retrasado en un vuelo es delayed, no “retarded”.'],
        ['Can I check this bag?', '¿Puedo facturar esta maleta?'], ['Here is my passport', 'Aquí está mi pasaporte'],
        ['I would like a window seat', 'Quisiera un asiento de ventana', 'I would like es más cortés que I want.'],
        ['What time does boarding start?', '¿A qué hora comienza el abordaje?'],
        ['Where can I get a taxi?', '¿Dónde puedo tomar un taxi?']
      ]},
      { id: 'e9', t: 'Hotel', i: '🏨', w: [
        ['I have a reservation', 'Tengo una reserva', 'Reserva de hotel es reservation, no “reserve”.'],
        ['Do you have any rooms available?', '¿Tienen habitaciones disponibles?'],
        ['How much is it per night?', '¿Cuánto cuesta por noche?'], ['What time is check out?', '¿A qué hora es la salida?'],
        ['The air conditioning does not work', 'El aire acondicionado no funciona'],
        ['Could I have extra towels?', '¿Podría tener más toallas?', 'Could I have...? es una forma educada de pedir.'],
        ['Is breakfast included?', '¿El desayuno está incluido?'], ['The Wi-Fi password, please', 'La clave del Wi-Fi, por favor']
      ]},
      { id: 'e10', t: 'Restaurante', i: '🍽️', w: [
        ['A table for two, please', 'Una mesa para dos, por favor'], ['Can I see the menu?', '¿Puedo ver el menú?'],
        ['I will have the chicken', 'Voy a pedir el pollo', 'Para pedir en el momento se usa I will have.'],
        ['Is it spicy?', '¿Es picante?'],
        ['I am allergic to peanuts', 'Soy alérgico al maní', 'Se dice allergic TO.'],
        ['The check, please', 'La cuenta, por favor', 'En Estados Unidos se dice check; en Reino Unido, bill.'],
        ['Can we pay by card?', '¿Podemos pagar con tarjeta?'], ['The food was delicious', 'La comida estuvo deliciosa']
      ]},
      { id: 'e11', t: 'Direcciones', i: '🗺️', w: [
        ['Excuse me, where is the bank?', 'Disculpa, ¿dónde está el banco?'],
        ['Turn left at the corner', 'Gira a la izquierda en la esquina'], ['Go straight ahead', 'Sigue derecho'],
        ['It is two blocks from here', 'Está a dos cuadras de aquí'], ['How do I get to the station?', '¿Cómo llego a la estación?'],
        ['It is on your right', 'Está a tu derecha'], ['Is it far from here?', '¿Queda lejos de aquí?'],
        ['I am lost', 'Estoy perdido', 'Perdido se dice lost, no “perdid”.']
      ]}
    ]
  },
  {
    r: 'w', lv: 'B1', freq: 'Top 300', t: 'Unidad 4: Trabajo',
    ls: [
      { id: 'e12', t: 'Presentarte', i: '💼', w: [
        ['I work as an engineer', 'Trabajo como ingeniero', 'Trabajar de/como se dice work AS.'],
        ['I have five years of experience', 'Tengo cinco años de experiencia'],
        ['I am in charge of sales', 'Estoy a cargo de las ventas'], ['My company is based in Bogotá', 'Mi empresa tiene sede en Bogotá'],
        ['I am looking for a new job', 'Estoy buscando un nuevo empleo', 'Buscar se dice look for, no “search”.'],
        ['I work from home', 'Trabajo desde casa'], ['I speak Spanish and a little English', 'Hablo español y un poco de inglés'],
        ['It is a pleasure to meet you', 'Es un placer conocerte']
      ]},
      { id: 'e13', t: 'Entrevista', i: '🤝', w: [
        ['Tell me about yourself', 'Cuéntame sobre ti'], ['My main strength is teamwork', 'Mi mayor fortaleza es el trabajo en equipo'],
        ['I am a fast learner', 'Aprendo rápido'], ['I am available to start next month', 'Estoy disponible para empezar el próximo mes'],
        ['Why do you want this job?', '¿Por qué quieres este trabajo?'], ['I have experience with customers', 'Tengo experiencia con clientes'],
        ['What is the salary range?', '¿Cuál es el rango salarial?'], ['Thank you for your time', 'Gracias por su tiempo']
      ]},
      { id: 'e14', t: 'Oficina y reuniones', i: '📊', w: [
        ['Let us start the meeting', 'Comencemos la reunión'], ['Could you send me the report?', '¿Podrías enviarme el informe?'],
        ['I will call you back', 'Te devuelvo la llamada', 'Devolver una llamada se dice call back.'],
        ['The deadline is Friday', 'La fecha límite es el viernes'], ['Can we reschedule for tomorrow?', '¿Podemos reprogramar para mañana?'],
        ['I agree with your idea', 'Estoy de acuerdo con tu idea', 'Se dice I agree, nunca “I am agree”.'],
        ['Please find the file attached', 'Adjunto el archivo, por favor'], ['I am sorry for the delay', 'Lamento la demora']
      ]}
    ]
  },
  {
    r: 'w', lv: 'B1', freq: 'B1 útil', t: 'Unidad 5: Opiniones y resolver problemas',
    ls: [
      { id: 'e15', t: 'Opinar con claridad', i: '💡', w: [
        ['In my opinion, it makes sense', 'En mi opinión, tiene sentido', 'Cognado directo: opinion = opinión. Y recuerda: make sense, no “have sense”.'],
        ['It depends on the budget', 'Depende del presupuesto', 'Se dice depend ON, no “depend of”.'],
        ['I see your point, however', 'Entiendo tu punto, sin embargo', 'However = sin embargo; gran conector B1 para sonar natural.'],
        ['From my perspective, this works better', 'Desde mi perspectiva, esto funciona mejor', 'Cognado -iva -> -ive: perspectiva = perspective.'],
        ['To be honest, I prefer the first option', 'Para ser honesto, prefiero la primera opción', 'Prefiero se dice I prefer; “preferiría” sería I would prefer.'],
        ['We should focus on the priority', 'Deberíamos enfocarnos en la prioridad', 'Cognado -dad -> -ty: prioridad = priority. Focus va con ON.'],
        ['That is a valid argument', 'Ese es un argumento válido', 'En inglés los adjetivos van antes del sustantivo: valid argument.'],
        ['I completely agree with that', 'Estoy totalmente de acuerdo con eso', 'Cognado -mente -> -ly: completamente = completely.']
      ]},
      { id: 'e16', t: 'Resolver problemas', i: '🛠️', w: [
        ['We ran into an issue', 'Nos encontramos con un problema', 'Run into significa toparse inesperadamente con algo.'],
        ['Let us figure it out together', 'Vamos a resolverlo juntos', 'Figure out = descifrar o resolver un problema.'],
        ['There was a misunderstanding', 'Hubo un malentendido', 'There was es el pasado de there is (hubo).'],
        ['Could we double check the numbers?', '¿Podríamos revisar dos veces los números?', 'Double check es verificar por segunda vez.'],
        ['I will take care of it right away', 'Me encargo de esto de inmediato', 'Take care of = hacerse cargo de algo.'],
        ['What caused the delay?', '¿Qué causó el retraso?', 'Cognado directo: causar = cause.'],
        ['We need a backup plan', 'Necesitamos un plan de respaldo'],
        ['Let me keep you updated', 'Déjame mantenerte al tanto', 'Keep someone updated = ir informando novedades.']
      ]},
      { id: 'e17', t: 'Negociar y proponer', i: '📑', w: [
        ['How about moving the deadline?', '¿Qué tal si movemos la fecha límite?', 'Después de how about el verbo termina en -ing: moving.'],
        ['Would you be open to another option?', '¿Estarías abierto a otra opción?', 'Would suaviza la propuesta para sonar cortés.'],
        ['We can meet halfway', 'Podemos llegar a un punto medio'],
        ['That works for both of us', 'Eso nos sirve a ambos', 'Works for me / us = nos viene bien.'],
        ['Let us weigh the pros and cons', 'Evaluemos los pros y los contras'],
        ['Can we confirm this in writing?', '¿Podemos confirmar esto por escrito?', 'Por escrito se dice in writing.'],
        ['I appreciate your flexibility', 'Aprecio tu flexibilidad', 'Cognado -dad -> -ty: flexibilidad = flexibility.'],
        ['Let us wrap up with the next steps', 'Cerremos con los próximos pasos', 'Wrap up = cerrar o resumir una reunión.']
      ]}
    ]
  },
  {
    r: 'w', lv: 'B1', freq: 'Top 500', t: 'Unidad 6: Salud, banco y trámites',
    ls: [
      { id: 'e18', t: 'Médico y farmacia', i: '🩺', w: [
        ['I have a headache and a fever', 'Tengo dolor de cabeza y fiebre', 'Para dolores físicos sí se usa have: I have a headache.'],
        ['I need to book an appointment', 'Necesito pedir una cita', 'Book an appointment = agendar cita médica o formal.'],
        ['Do I need a prescription for this?', '¿Necesito receta médica para esto?'],
        ['Take one pill after each meal', 'Toma una pastilla después de cada comida'],
        ['How long have you felt this way?', '¿Desde cuándo te sientes así?', 'Presente perfecto con how long para síntomas que continúan.'],
        ['I am allergic to penicillin', 'Soy alérgico a la penicilina', 'Siempre allergic TO + sustancia.'],
        ['Where is the nearest pharmacy?', '¿Dónde queda la farmacia más cercana?'],
        ['My insurance covers this visit', 'Mi seguro cubre esta consulta']
      ]},
      { id: 'e19', t: 'Banco y pagos', i: '💳', w: [
        ['I would like to open an account', 'Quisiera abrir una cuenta'],
        ['My card was declined twice', 'Mi tarjeta fue rechazada dos veces'],
        ['There is an unknown charge here', 'Hay un cobro desconocido aquí', 'Charge = cargo o cobro en un extracto.'],
        ['What is the exchange rate today?', '¿Cuál es el tipo de cambio hoy?'],
        ['Can I transfer money online?', '¿Puedo transferir dinero en línea?'],
        ['I forgot my PIN number', 'Olvidé mi clave PIN'],
        ['Is there a fee for withdrawals?', '¿Hay comisión por retiros?', 'Fee = tarifa o comisión bancaria.'],
        ['Could you print my receipt?', '¿Podrías imprimir mi recibo?']
      ]},
      { id: 'e20', t: 'Soporte y reclamos', i: '📞', w: [
        ['My package never arrived', 'Mi paquete nunca llegó'],
        ['I would like to request a refund', 'Quisiera solicitar un reembolso'],
        ['Can I speak with a supervisor?', '¿Puedo hablar con un supervisor?', 'Cognado directo: supervisor.'],
        ['Here is my order reference number', 'Aquí está mi número de referencia del pedido'],
        ['The product arrived damaged', 'El producto llegó dañado'],
        ['How long will the process take?', '¿Cuánto tiempo tardará el proceso?'],
        ['Could you send a confirmation email?', '¿Podrías enviar un correo de confirmación?'],
        ['Thank you for resolving this quickly', 'Gracias por resolver esto rápido']
      ]},
      { id: 'e21', t: 'Vivienda y alquiler', i: '🔑', w: [
        ['Is the apartment still available?', '¿El apartamento sigue disponible?'],
        ['Are utilities included in the rent?', '¿Los servicios están incluidos en la renta?', 'Utilities = agua, luz, gas.'],
        ['How much is the security deposit?', '¿Cuánto es el depósito de seguridad?'],
        ['When can I view the place?', '¿Cuándo puedo ver el lugar?'],
        ['The lease is for twelve months', 'El contrato de alquiler es por doce meses', 'Lease = contrato de arrendamiento.'],
        ['Pets are allowed in this building', 'Se permiten mascotas en este edificio'],
        ['The sink is leaking a little', 'El lavamanos está goteando un poco'],
        ['It is close to public transport', 'Queda cerca del transporte público']
      ]}
    ]
  },
  {
    r: 'w', lv: 'B1', freq: 'Top 500', t: 'Unidad 7: Tecnología y trabajo remoto',
    ls: [
      { id: 'e22', t: 'Videollamadas', i: '💻', w: [
        ['Can you see my screen now?', '¿Pueden ver mi pantalla ahora?'],
        ['Sorry, I was on mute', 'Perdón, estaba en silencio (mute)'],
        ['Your audio is cutting out', 'Tu audio se está entrecortando', 'Cut out = cortarse la señal o la voz.'],
        ['Let me drop the link in the chat', 'Déjame dejar el enlace en el chat'],
        ['Could you record this session?', '¿Podrías grabar esta sesión?'],
        ['My camera is not turning on', 'Mi cámara no está encendendo'],
        ['I will share the slides after the call', 'Compartiré las diapositivas después de la llamada'],
        ['We can finish five minutes early', 'Podemos terminar cinco minutos antes']
      ]},
      { id: 'e23', t: 'Correos y Slack', i: '✉️', w: [
        ['I am writing to follow up on this', 'Escribo para hacer seguimiento a esto', 'Follow up = hacer seguimiento.'],
        ['Just a quick reminder about Friday', 'Solo un recordatorio rápido sobre el viernes'],
        ['Please let me know what you think', 'Por favor cuéntame qué opinas'],
        ['Sorry for the late reply', 'Perdón por la respuesta tardía'],
        ['I have tagged you in the thread', 'Te etiqueté en el hilo de mensajes'],
        ['Looping in Maria for her input', 'Incluyo a María para conocer su opinión', 'Loop someone in = sumar a alguien a una conversación.'],
        ['No action needed on your side', 'No necesitas hacer nada de tu parte'],
        ['Looking forward to hearing from you', 'Quedo atento a tu respuesta', 'Después de look forward TO va -ing: hearing.']
      ]},
      { id: 'e24', t: 'Proyectos y entregas', i: '📋', w: [
        ['We are right on schedule', 'Vamos justo a tiempo según el cronograma'],
        ['This task is a bit behind schedule', 'Esta tarea va un poco atrasada'],
        ['Who is the owner of this task?', '¿Quién es el responsable de esta tarea?'],
        ['We need to prioritize the main bugs', 'Necesitamos priorizar los errores principales'],
        ['Let us break this down into steps', 'Dividamos esto en pasos', 'Break down = desglosar en partes manejables.'],
        ['The client approved the final draft', 'El cliente aprobó el borrador final'],
        ['We launched the update this morning', 'Lanzamos la actualización esta mañana'],
        ['Let us review the feedback tomorrow', 'Revisemos la retroalimentación mañana']
      ]},
      { id: 'e25', t: 'Problemas técnicos', i: '🔧', w: [
        ['Have you tried restarting the app?', '¿Has intentado reiniciar la app?', 'Try + -ing significa probar una solución.'],
        ['The server seems to be down', 'El servidor parece estar caído'],
        ['I cannot log into my account', 'No puedo iniciar sesión en mi cuenta'],
        ['Could you clear your browser cache?', '¿Podrías limpiar el caché de tu navegador?'],
        ['I got an error message on checkout', 'Me salió un mensaje de error al pagar'],
        ['Can you send me a screenshot?', '¿Puedes enviarme una captura de pantalla?'],
        ['It works fine on my end', 'Funciona bien de mi lado'],
        ['We found a temporary workaround', 'Encontramos una solución temporal', 'Workaround = solución alternativa mientras se arregla la raíz.']
      ]}
    ]
  },
  {
    r: 'w', lv: 'B2', freq: 'B2 Pro', t: 'Unidad 8: Liderazgo y presentaciones',
    ls: [
      { id: 'e26', t: 'Presentar datos', i: '📈', w: [
        ['As you can see on this chart', 'Como pueden ver en este gráfico'],
        ['Our growth doubled in the third quarter', 'Nuestro crecimiento se duplicó en el tercer trimestre'],
        ['Notice the steady rise since March', 'Noten el aumento constante desde marzo'],
        ['This trend highlights a clear opportunity', 'Esta tendencia resalta una oportunidad clara'],
        ['Compared to last year, costs dropped', 'En comparación con el año pasado, los costos bajaron'],
        ['Let me walk you through the numbers', 'Déjenme guiarlos por los números', 'Walk through = explicar paso a paso.'],
        ['The key takeaway is customer retention', 'La conclusión clave es la retención de clientes', 'Takeaway = aprendizaje o conclusión principal.'],
        ['I will be happy to take questions now', 'Con gusto respondo preguntas ahora']
      ]},
      { id: 'e27', t: 'Feedback constructivo', i: '🧭', w: [
        ['You handled that client remarkably well', 'Manejaste a ese cliente sorprendentemente bien', 'Cognado -mente -> -ly: remarkably.'],
        ['One area we could improve is clarity', 'Un área que podríamos mejorar es la claridad'],
        ['Next time, try summarizing earlier', 'La próxima vez, intenta resumir antes'],
        ['I really value your attention to detail', 'Valoro mucho tu atención al detalle'],
        ['How do you feel about this workload?', '¿Cómo te sientes con esta carga de trabajo?'],
        ['Let us align on expectations first', 'Alineemos expectativas primero'],
        ['Your initiative made a huge impact', 'Tu iniciativa generó un impacto enorme'],
        ['What support do you need from me?', '¿Qué apoyo necesitas de mí?']
      ]},
      { id: 'e28', t: 'Influir y persuadir', i: '🎯', w: [
        ['The main benefit is long term savings', 'El beneficio principal es el ahorro a largo plazo'],
        ['If we delay now, we risk losing momentum', 'Si retrasamos ahora, arriesgamos perder impulso'],
        ['Data strongly supports this direction', 'Los datos respaldan fuertemente esta dirección'],
        ['Imagine how smooth onboarding would be', 'Imagina lo fluido que sería el onboarding'],
        ['This solves both speed and quality', 'Esto resuelve tanto velocidad como calidad'],
        ['Let us run a small pilot for two weeks', 'Hagamos un piloto pequeño por dos semanas'],
        ['The upside far outweighs the risk', 'El beneficio supera por mucho el riesgo', 'Outweigh = pesar más / superar en importancia.'],
        ['Are we ready to commit to this plan?', '¿Estamos listos para comprometernos con este plan?']
      ]},
      { id: 'e29', t: 'Entrevista avanzada B2', i: '🏆', w: [
        ['I led a cross functional team of six', 'Lideré un equipo multidisciplinario de seis', 'Led es el pasado de lead (liderar).'],
        ['We turned a bottleneck into a strength', 'Convertimos un cuello de botella en una fortaleza'],
        ['Under pressure, I prioritize ruthlessly', 'Bajo presión, priorizo con mucha claridad'],
        ['That failure taught me to validate early', 'Ese fallo me enseñó a validar temprano'],
        ['I thrive in fast paced environments', 'Rindo muy bien en entornos de ritmo rápido'],
        ['My approach balances speed with rigor', 'Mi enfoque equilibra velocidad con rigor'],
        ['How do you measure success in this role?', '¿Cómo miden el éxito en este rol?'],
        ['I am excited about your product vision', 'Me entusiasma la visión de su producto']
      ]}
    ]
  },
  {
    r: 'w', lv: 'B2', freq: 'B2 Pro', t: 'Unidad 9: Finanzas y clientes',
    ls: [
      { id: 'e30', t: 'Presupuestos y costos', i: '💰', w: [
        ['We need to stay within budget', 'Necesitamos mantenernos dentro del presupuesto'],
        ['The return on investment looks promising', 'El retorno de inversión luce prometedor'],
        ['Let us trim unnecessary expenses', 'Recortemos gastos innecesarios'],
        ['Upfront costs are higher, yet worth it', 'Los costos iniciales son mayores, pero valen la pena'],
        ['Could you break down the pricing tiers?', '¿Podrías desglosar los niveles de precio?'],
        ['We allocated more funds to marketing', 'Asignamos más fondos a marketing'],
        ['This vendor offered a twenty percent discount', 'Este proveedor ofreció un veinte por ciento de descuento'],
        ['Let us forecast next quarter carefully', 'Proyectemos el próximo trimestre con cuidado']
      ]},
      { id: 'e31', t: 'Clientes difíciles', i: '🛡️', w: [
        ['I completely understand your frustration', 'Entiendo completamente tu frustración'],
        ['You are right, we fell short here', 'Tienes razón, nos quedamos cortos aquí', 'Fall short = no alcanzar el estándar esperado.'],
        ['Let me look into this personally', 'Déjame investigar esto personalmente', 'Look into = investigar a fondo.'],
        ['Here is what we can do right now', 'Esto es lo que podemos hacer ahora mismo'],
        ['I take full ownership of the mistake', 'Asumo total responsabilidad por el error'],
        ['We have added safeguards to prevent this', 'Agregamos controles para evitar que vuelva a pasar'],
        ['Would a partial credit work for you?', '¿Te funcionaría un saldo a favor parcial?'],
        ['Thank you for your patience while we fix it', 'Gracias por tu paciencia mientras lo arreglamos']
      ]},
      { id: 'e32', t: 'Acuerdos y seguimiento', i: '✍️', w: [
        ['Let us put the terms in writing', 'Pongamos los términos por escrito'],
        ['Subject to approval from legal', 'Sujeto a aprobación del área legal'],
        ['Both parties agreed on the scope', 'Ambas partes acordaron el alcance'],
        ['Any changes require prior notice', 'Cualquier cambio requiere aviso previo'],
        ['We will review milestones every Monday', 'Revisaremos los hitos cada lunes'],
        ['Please sign and return by Thursday', 'Por favor firma y devuelve antes del jueves'],
        ['Once signed, we kick off immediately', 'Una vez firmado, arrancamos de inmediato', 'Kick off = dar inicio oficial a un proyecto.'],
        ['I will circulate the summary shortly', 'Circularé el resumen en breve']
      ]},
      { id: 'e33', t: 'Networking profesional', i: '🌐', w: [
        ['What brought you to this conference?', '¿Qué te trajo a esta conferencia?'],
        ['I have been following your work closely', 'He seguido tu trabajo de cerca'],
        ['Let us stay in touch on LinkedIn', 'Sigamos en contacto por LinkedIn'],
        ['I would love to pick your brain sometime', 'Me encantaría pedirte consejo algún día', 'Pick someone’s brain = consultar ideas con alguien experto.'],
        ['Do you know anyone working in fintech?', '¿Conoces a alguien trabajando en fintech?'],
        ['Happy to introduce you to our founder', 'Con gusto te presento a nuestro fundador'],
        ['Let us grab coffee next week if you are free', 'Tomemos un café la otra semana si estás libre'],
        ['Great talking with you today', 'Qué gusto conversar contigo hoy']
      ]}
    ]
  },
  {
    r: 'w', lv: 'B2', freq: 'B2 Pro', t: 'Unidad 10: Fluidez y matices B2',
    ls: [
      { id: 'e34', t: 'Condicionales e hipótesis', i: '🔮', w: [
        ['If I were in your shoes, I would accept', 'Si estuviera en tu lugar, aceptaría', 'En condicional 2 se usa “If I were...” como forma estándar.'],
        ['Had we known earlier, we would have acted', 'De haber sabido antes, habríamos actuado'],
        ['Provided that everyone agrees, we start', 'Siempre que todos estén de acuerdo, empezamos'],
        ['Unless we cut costs, margins will shrink', 'A menos que bajemos costos, los márgenes caerán', 'Unless = a menos que (ya incluye negación).'],
        ['Even if it takes longer, do it right', 'Aunque tome más tiempo, hazlo bien'],
        ['Suppose demand doubles next month', 'Supón que la demanda se duplica el próximo mes'],
        ['We might as well test both versions', 'Igual podríamos probar ambas versiones'],
        ['In case anything changes, ping me', 'Por si algo cambia, escríbeme']
      ]},
      { id: 'e35', t: 'Causa y contraste', i: '⚖️', w: [
        ['Despite the delay, the launch succeeded', 'A pesar del retraso, el lanzamiento tuvo éxito', 'Despite va directo sin “of”: despite the delay.'],
        ['Whereas team A prefers speed, team B wants depth', 'Mientras el equipo A prefiere rapidez, el B quiere profundidad'],
        ['Due to high demand, stock ran out', 'Debido a la alta demanda, se agotó el inventario'],
        ['Nevertheless, we kept our promise', 'No obstante, mantuvimos nuestra promesa'],
        ['As a result, user retention jumped', 'Como resultado, la retención de usuarios saltó'],
        ['Although it looks simple, it took months', 'Aunque parece simple, tomó meses'],
        ['Given the context, that makes sense', 'Dado el contexto, eso tiene sentido'],
        ['On the contrary, it saved us hours', 'Al contrario, nos ahorró horas']
      ]},
      { id: 'e36', t: 'Modismos profesionales', i: '🧩', w: [
        ['Let us get on the same page first', 'Pongámonos en sintonía primero', 'Get on the same page = alinear entendimiento.'],
        ['That is a win win for both teams', 'Eso es un ganar-ganar para ambos equipos'],
        ['We need to think outside the box', 'Necesitamos pensar de forma creativa'],
        ['Let us touch base next Tuesday', 'Hablemos brevemente el próximo martes', 'Touch base = ponerse al día rápido.'],
        ['The ball is in their court now', 'La pelota está en su cancha ahora'],
        ['Let us not reinvent the wheel', 'No reinventemos la rueda'],
        ['She really went the extra mile', 'Ella realmente dio la milla extra'],
        ['Keep me in the loop on decisions', 'Mantenme al tanto de las decisiones']
      ]},
      { id: 'e37', t: 'Tono diplomático', i: '🕊️', w: [
        ['With all due respect, I see it differently', 'Con todo respeto, lo veo distinto'],
        ['Could we revisit that assumption?', '¿Podríamos revisar esa suposición?'],
        ['I tend to think another route is safer', 'Tiendo a pensar que otra ruta es más segura'],
        ['Would it be possible to adjust the timeline?', '¿Sería posible ajustar el cronograma?'],
        ['I see where you are coming from', 'Entiendo desde qué punto lo ves'],
        ['Just to clarify, are we keeping the scope?', 'Solo para aclarar, ¿mantenemos el alcance?'],
        ['I might be wrong, yet this feels risky', 'Puedo estar equivocado, pero esto se siente riesgoso'],
        ['Let us sleep on it before deciding', 'Consultémoslo con la almohada antes de decidir']
      ]},
      { id: 'e38', t: 'Resumen ejecutivo', i: '📝', w: [
        ['To make a long story short, we hit goal', 'Para resumir, cumplimos la meta'],
        ['In a nutshell, quality beat quantity', 'En pocas palabras, calidad venció a cantidad', 'In a nutshell = en resumen / en pocas palabras.'],
        ['Our core focus remains user growth', 'Nuestro foco central sigue siendo crecer en usuarios'],
        ['Bottom line: the campaign paid off', 'En conclusión: la campaña rindió frutos'],
        ['Three actions stand out for next week', 'Tres acciones destacan para la próxima semana'],
        ['All things considered, it was a solid quarter', 'Considerando todo, fue un trimestre sólido'],
        ['Let us lock in owners and deadlines', 'Fijemos responsables y fechas límite'],
        ['Thanks everyone, let us make it happen', 'Gracias a todos, hagamos que pase']
      ]}
    ]
  },
  {
    r: 'c', lv: 'A2', freq: 'Top 300', t: 'Unidad 3: Redes y amigos',
    ls: [
      { id: 'c1', t: 'Chats y redes', i: '📱', w: [
        ['I will text you later', 'Te escribo más tarde'], ['Check your DMs', 'Revisa tus mensajes directos'],
        ['Send me the link', 'Mándame el enlace'], ['I just saw your story', 'Acabo de ver tu historia'],
        ['That video is so funny', 'Ese video es muy gracioso'], ['Can you tag me?', '¿Me puedes etiquetar?'],
        ['I forgot my charger', 'Olvidé mi cargador'],
        ['My phone is about to die', 'Mi celular está por apagarse', 'About to + verbo significa estar por hacer algo.']
      ]},
      { id: 'c2', t: 'Planes con amigos', i: '🍕', w: [
        ['Do you want to hang out?', '¿Quieres salir a pasar el rato?', 'Hang out es pasar el rato con amigos.'],
        ['Let us grab some food', 'Vamos a comer algo', 'Grab es conseguir algo rápido; muy común al hablar.'],
        ['I am down', 'Me apunto', 'I am down significa estoy de acuerdo con el plan.'],
        ['I am running late', 'Voy tarde', 'Running late es la forma natural de decir voy tarde.'],
        ['What are you up to?', '¿Qué haces?'], ['Nothing much, you?', 'Nada especial, ¿y tú?'],
        ['Text me when you get there', 'Escríbeme cuando llegues'], ['That sounds fun', 'Suena divertido']
      ]},
      { id: 'c3', t: 'Reacciones', i: '😮', w: [
        ['No way!', '¡No puede ser!'], ['That is awesome', 'Eso es genial'],
        ['I cannot believe it', 'No lo puedo creer'],
        ['You are kidding', 'Estás bromeando', 'Kidding es bromear; muy común.'],
        ['It makes sense', 'Tiene sentido', 'Se dice make sense, no “have sense”.'],
        ['I do not get it', 'No lo entiendo', 'Get it es entender, en tono informal.'],
        ['Good point', 'Buen punto'], ['Never mind', 'Olvídalo', 'Never mind significa déjalo, no importa.']
      ]}
    ]
  },
  {
    r: 'c', lv: 'B1', freq: 'Top 300', t: 'Unidad 4: Series, música y juegos',
    ls: [
      { id: 'c4', t: 'Hablar de series', i: '🎬', w: [
        ['Have you seen that show?', '¿Has visto esa serie?'],
        ['I binge watched it in a weekend', 'Me la vi toda en un fin de semana', 'Binge watch es ver muchos episodios seguidos.'],
        ['No spoilers, please', 'Sin spoilers, por favor'], ['The ending was shocking', 'El final fue impactante'],
        ['The acting is really good', 'La actuación es muy buena'],
        ['I fell asleep during the movie', 'Me dormí durante la película', 'Dormirse se dice fall asleep.'],
        ['What is it about?', '¿De qué trata?'],
        ['It is worth watching', 'Vale la pena verla', 'Worth + verbo con -ing significa vale la pena.']
      ]},
      { id: 'c5', t: 'Música', i: '🎧', w: [
        ['Turn up the volume', 'Sube el volumen'], ['This song is stuck in my head', 'Esta canción se me quedó pegada'],
        ['Who sings this?', '¿Quién canta esto?'], ['I love the beat', 'Me encanta el ritmo'],
        ['Play it again', 'Ponla otra vez'], ['I am going to a concert', 'Voy a un concierto'],
        ['What kind of music do you like?', '¿Qué tipo de música te gusta?'], ['Her voice is amazing', 'Su voz es increíble']
      ]},
      { id: 'c6', t: 'Videojuegos', i: '🎮', w: [
        ['Are you ready to play?', '¿Estás listo para jugar?'], ['I need to level up', 'Necesito subir de nivel'],
        ['Watch out behind you', 'Cuidado, detrás de ti'], ['We lost the match', 'Perdimos la partida'],
        ['Let us play one more round', 'Juguemos una ronda más'],
        ['My connection is lagging', 'Mi conexión va con lag', 'Lag es el retraso de la conexión.'],
        ['Good game', 'Buen juego', 'Se usa al terminar una partida.'], ['Can you hear me?', '¿Me escuchas?']
      ]}
    ]
  },
  {
    r: 'c', lv: 'B1', freq: 'B1 útil', t: 'Unidad 5: Conversación real e internet',
    ls: [
      { id: 'c7', t: 'Opiniones y debates', i: '🎙️', w: [
        ['Honestly, it feels overrated', 'Honestamente, se siente sobrevalorado', 'Over- al inicio significa “demasiado”: overrated = sobrevalorado.'],
        ['I could not agree more', 'No podría estar más de acuerdo', 'Modismo muy natural para decir estoy 100% de acuerdo.'],
        ['It depends on the context', 'Depende del contexto', 'Cognado directo: context = contexto. Depend va con ON.'],
        ['That reminds me of something', 'Eso me recuerda a algo', 'Remind significa hacer recordar; remember es recordar por ti mismo.'],
        ['To be fair, the soundtrack was great', 'Para ser justos, la banda sonora fue genial', 'To be fair introduce un matiz equilibrado.'],
        ['I changed my mind after watching it', 'Cambié de opinión después de verlo', 'Después de after el verbo lleva -ing: watching.'],
        ['It went viral overnight', 'Se volvió viral de la noche a la mañana', 'Go viral = hacerse viral; overnight = de la noche a la mañana.'],
        ['Let us agree to disagree', 'Acordemos no estar de acuerdo', 'Expresión elegante para cerrar un debate amistoso.']
      ]},
      { id: 'c8', t: 'Contar anécdotas', i: '📖', w: [
        ['You will not believe what happened', 'No vas a creer lo que pasó', 'En inglés what happened incluye el “lo que”.'],
        ['Long story short, we missed the bus', 'Para resumir, perdimos el bus', 'Long story short = para hacer el cuento corto.'],
        ['Out of nowhere, it started raining', 'De la nada, empezó a llover', 'Out of nowhere equivale a “de la nada”.'],
        ['At first I was really nervous', 'Al principio estaba muy nervioso', 'Al principio se dice at first, no “at the start” para emociones.'],
        ['Eventually, everything worked out', 'Al final, todo salió bien', 'Falso amigo clave: eventually significa “al final”, no “eventualmente”.'],
        ['It turned out better than expected', 'Resultó mejor de lo esperado', 'Turn out = resultar al final de una historia.'],
        ['I ended up staying at home', 'Terminé quedándome en casa', 'End up + -ing = terminar haciendo algo sin planearlo.'],
        ['It was worth every minute', 'Valió cada minuto', 'Worth + sustantivo = valer la pena algo.']
      ]},
      { id: 'c9', t: 'Conectores reales', i: '🔗', w: [
        ['By the way, did you hear that?', 'Por cierto, ¿escuchaste eso?', 'By the way cambia de tema de forma natural en conversación.'],
        ['Actually, I live nearby now', 'De hecho, ahora vivo cerca', 'Falso amigo: actually significa “de hecho / en realidad”, no “actualmente”.'],
        ['Even though I was tired, I went', 'Aunque estaba cansado, fui', 'Even though = aunque (más enfático).'],
        ['As soon as I get home, I will text you', 'Apenas llegue a casa, te escribo', 'As soon as = tan pronto como / apenas.'],
        ['Instead of waiting, let us walk', 'En lugar de esperar, caminemos', 'Instead of + verbo en -ing = en vez de...'],
        ['On the other hand, it saves time', 'Por otro lado, ahorra tiempo', 'On the other hand = por otro lado.'],
        ['No matter what, keep going', 'Pase lo que pase, sigue adelante', 'No matter what = sin importar qué pase.'],
        ['At the end of the day, it helps', 'Al final del día, ayuda', 'Expresión comodín para resumir una idea.']
      ]}
    ]
  },
  {
    r: 'c', lv: 'B1', freq: 'Top 500', t: 'Unidad 6: Vida social y salidas',
    ls: [
      { id: 'c10', t: 'Conocer gente', i: '✨', w: [
        ['How do you two know each other?', '¿Cómo se conocen ustedes dos?'],
        ['What do you do for fun?', '¿Qué haces para divertirte?'],
        ['Have you lived here for long?', '¿Has vivido aquí por mucho tiempo?'],
        ['I love your energy today', 'Me encanta tu energía hoy'],
        ['Let me introduce you to my friend', 'Déjame presentarte a mi amigo'],
        ['We have a lot in common', 'Tenemos mucho en común'],
        ['Are you on Instagram or TikTok?', '¿Estás en Instagram o TikTok?'],
        ['We should definitely hang out again', 'Definitivamente deberíamos salir otra vez']
      ]},
      { id: 'c11', t: 'Salidas y conciertos', i: '🎶', w: [
        ['The vibe in here is amazing', 'El ambiente aquí es increíble', 'Vibe = vibra o ambiente de un lugar.'],
        ['Let us get a spot near the stage', 'Consigamos un lugar cerca del escenario'],
        ['This place is packed tonight', 'Este lugar está llenísimo esta noche'],
        ['Do you want to split an Uber?', '¿Quieres que dividamos un Uber?'],
        ['Let us take a quick photo together', 'Tomémonos una foto rápida juntos'],
        ['The live band blew me away', 'La banda en vivo me impresionó muchísimo', 'Blow away = dejar boquiabierto.'],
        ['I lost my voice singing along', 'Perdí la voz cantando'],
        ['Text me when you get home safe', 'Escríbeme cuando llegues bien a casa']
      ]},
      { id: 'c12', t: 'Cumplidos y empatía', i: '💛', w: [
        ['That jacket looks great on you', 'Esa chaqueta te queda genial'],
        ['You nailed that presentation', 'La rompiste en esa presentación', 'Nail it = hacerlo perfecto.'],
        ['I am really proud of you', 'Estoy muy orgulloso de ti'],
        ['Take all the time you need', 'Tómate todo el tiempo que necesites'],
        ['I am here if you need to vent', 'Estoy aquí si necesitas desahogarte', 'Vent = desahogarse hablando.'],
        ['Do not be too hard on yourself', 'No seas tan duro contigo mismo'],
        ['Everything is going to be alright', 'Todo va a estar bien'],
        ['You deserve a break today', 'Te mereces un descanso hoy']
      ]},
      { id: 'c13', t: 'Malentendidos', i: '😅', w: [
        ['Wait, that is not what I meant', 'Espera, eso no es lo que quise decir'],
        ['I took it the wrong way, sorry', 'Lo tomé a mal, perdón'],
        ['Let us clear the air right now', 'Aclaremos las cosas ahora mismo'],
        ['My tone sounded harsher than intended', 'Mi tono sonó más duro de lo que quería'],
        ['I totally misread your message', 'Malinterpreté totalmente tu mensaje'],
        ['No hard feelings at all', 'Sin rencores para nada', 'No hard feelings = todo bien, sin resentimientos.'],
        ['Thanks for being honest with me', 'Gracias por ser honesto conmigo'],
        ['Glad we talked this through', 'Qué bueno que lo hablamos bien']
      ]}
    ]
  },
  {
    r: 'c', lv: 'B1', freq: 'Top 500', t: 'Unidad 7: Creadores, podcasts y bienestar',
    ls: [
      { id: 'c14', t: 'Creadores y tendencias', i: '📹', w: [
        ['Did you see that creator on my feed?', '¿Viste a ese creador en mi inicio?'],
        ['The algorithm knows me too well', 'El algoritmo me conoce demasiado bien'],
        ['Save this video for later', 'Guarda este video para después'],
        ['Her editing style is super clean', 'Su estilo de edición es súper limpio'],
        ['I learned that trick from a reel', 'Aprendí ese truco de un reel'],
        ['Drop your favorite tip in the comments', 'Deja tu consejo favorito en los comentarios'],
        ['That trend blew up this week', 'Esa tendencia explotó esta semana'],
        ['I subscribed right away', 'Me suscribí de inmediato']
      ]},
      { id: 'c15', t: 'Comentar en redes', i: '💬', w: [
        ['This deserves way more views', 'Esto merece muchas más vistas'],
        ['Wait until the end, it gets better', 'Espera hasta el final, se pone mejor'],
        ['Why is nobody talking about this?', '¿Por qué nadie está hablando de esto?'],
        ['I needed to hear this today', 'Necesitaba escuchar esto hoy'],
        ['Spot on, could not say it better', 'En el clavo, no podría decirlo mejor'],
        ['Bookmarking this for my morning routine', 'Guardando esto para mi rutina de la mañana'],
        ['Part two please, this was gold', 'Parte dos por favor, esto fue oro'],
        ['Sending this to my best friend', 'Mandándole esto a mi mejor amigo']
      ]},
      { id: 'c16', t: 'Fitness y hábitos', i: '🏃', w: [
        ['I try to work out three times a week', 'Intento entrenar tres veces por semana', 'Work out = hacer ejercicio.'],
        ['Consistency beats intensity every time', 'La constancia vence a la intensidad siempre'],
        ['I am going for a quick walk outside', 'Voy a dar una caminata rápida afuera'],
        ['Remember to stay hydrated today', 'Recuerda mantenerte hidratado hoy'],
        ['I feel so energized after stretching', 'Me siento con tanta energía después de estirar'],
        ['Small habits add up over time', 'Los hábitos pequeños se acumulan con el tiempo'],
        ['I am cutting back on sugar lately', 'Últimamente estoy reduciendo el azúcar', 'Cut back on = reducir el consumo de algo.'],
        ['Rest days are part of progress', 'Los días de descanso son parte del progreso']
      ]},
      { id: 'c17', t: 'Viajes mochileros', i: '🎒', w: [
        ['We booked a hostel near the beach', 'Reservamos un hostal cerca de la playa'],
        ['Pack light so you can move easily', 'Empaca ligero para moverte fácil'],
        ['Any hidden gems in this neighborhood?', '¿Alguna joya oculta en este barrio?', 'Hidden gem = lugar increíble poco turístico.'],
        ['The street food here is unreal', 'La comida callejera aquí es increíble'],
        ['Let us wake up early for the sunrise', 'Despertemos temprano para el amanecer'],
        ['Do they accept cash only?', '¿Aceptan solo efectivo?'],
        ['I met travelers from five countries', 'Conocí viajeros de cinco países'],
        ['Best trip I have ever taken', 'El mejor viaje que he hecho']
      ]}
    ]
  },
  {
    r: 'c', lv: 'B2', freq: 'B2 Pro', t: 'Unidad 8: Slang natural y humor',
    ls: [
      { id: 'c18', t: 'Expresiones callejeras', i: '🔥', w: [
        ['That coffee hit the spot', 'Ese café cayó perfecto', 'Hit the spot = satisfacer exactamente lo que necesitabas.'],
        ['I am beat after today', 'Estoy agotado después de hoy', 'Beat (informal) = rendido de cansancio.'],
        ['Let us play it by ear', 'Vamos viendo sobre la marcha', 'Play it by ear = improvisar según pase el día.'],
        ['No big deal, happen all the time', 'No pasa nada, ocurre todo el tiempo'],
        ['He ghosted the whole group chat', 'Desapareció de todo el grupo de chat'],
        ['That food was next level', 'Esa comida estuvo a otro nivel'],
        ['I am low key excited about it', 'Estoy emocionado en secreto por esto', 'Low key = discretamente / un poco en el fondo.'],
        ['Hang in there, Friday is close', 'Aguanta ahí, el viernes está cerca']
      ]},
      { id: 'c19', t: 'Humor y sarcasmo', i: '😂', w: [
        ['I laughed so hard I cried', 'Me reí tanto que lloré'],
        ['You had to be there to get it', 'Tenías que estar ahí para entenderlo'],
        ['Do not even get me started on Mondays', 'Ni me hagas empezar a hablar de los lunes'],
        ['Oh great, just what I needed', 'Oh genial, justo lo que necesitaba (sarcasmo)'],
        ['Story of my life right there', 'La historia de mi vida ahí mismo'],
        ['Wait, are you pulling my leg?', 'Espera, ¿me estás tomando el pelo?'],
        ['I cannot keep a straight face', 'No puedo aguantar la risa'],
        ['That joke aged poorly', 'Ese chiste envejeció mal']
      ]},
      { id: 'c20', t: 'Reacciones nativas', i: '🤯', w: [
        ['Say less, I am already there', 'No digas más, ya voy para allá'],
        ['You have got to be kidding me', 'Tienes que estar bromeando'],
        ['Fair enough, I get your point', 'Justo, entiendo tu punto'],
        ['Hold on, let that sink in', 'Espera, deja que asimile eso'],
        ['Wait, plot twist of the century', 'Espera, giro de trama del siglo'],
        ['That makes two of us', 'Ya somos dos (yo también)'],
        ['Tell me about it, same here', 'Dímelo a mí, igual por aquí'],
        ['I stand corrected, you were right', 'Me corrijo, tenías razón']
      ]},
      { id: 'c21', t: 'Anécdotas rápidas', i: '⚡', w: [
        ['Guess who I bumped into today', 'Adivina con quién me topé hoy', 'Bump into = encontrarse por casualidad.'],
        ['It slipped my mind completely', 'Se me pasó por completo de la mente'],
        ['Talk about good timing', 'Hablando de buen momento (qué coincidencia)'],
        ['I barely caught the last train', 'Apenas alcancé el último tren'],
        ['One thing led to another', 'Una cosa llevó a la otra'],
        ['We laughed it off afterward', 'Nos reímos de eso después'],
        ['I had a feeling that would happen', 'Tenía el presentimiento de que pasaría'],
        ['Lesson learned for next time', 'Lección aprendida para la próxima']
      ]}
    ]
  },
  {
    r: 'c', lv: 'B2', freq: 'B2 Pro', t: 'Unidad 9: Cultura, ciencia y futuro',
    ls: [
      { id: 'c22', t: 'IA y tecnología', i: '🤖', w: [
        ['AI saves me hours of boring work', 'La IA me ahorra horas de trabajo aburrido'],
        ['Always double check what a tool outputs', 'Siempre verifica lo que arroja una herramienta'],
        ['Privacy matters more than convenience', 'La privacidad importa más que la comodidad'],
        ['This app runs smoothly even offline', 'Esta app corre fluido incluso sin internet'],
        ['Automation frees time for creative work', 'La automatización libera tiempo para crear'],
        ['Tech moves faster than regulations', 'La tecnología avanza más rápido que las leyes'],
        ['Have you tried voice mode yet?', '¿Ya probaste el modo por voz?'],
        ['It feels like sci fi turned real', 'Se siente como ciencia ficción hecha realidad']
      ]},
      { id: 'c23', t: 'Cine y crítica', i: '🍿', w: [
        ['The cinematography was breathtaking', 'La fotografía fue impresionante'],
        ['The pacing dragged in the second act', 'El ritmo se volvió lento en el segundo acto'],
        ['I saw that twist coming miles away', 'Vi venir ese giro desde lejos'],
        ['Great chemistry between the leads', 'Gran química entre los protagonistas'],
        ['The dialogue felt super natural', 'El diálogo se sintió súper natural'],
        ['It raised more questions than answers', 'Dejó más preguntas que respuestas'],
        ['Solid eight out of ten for me', 'Un sólido ocho de diez para mí'],
        ['Go watch it without reading reviews', 'Ve a verla sin leer reseñas']
      ]},
      { id: 'c24', t: 'Mente y productividad', i: '🧠', w: [
        ['Multitasking kills deep focus', 'Hacer mil cosas mata la concentración profunda'],
        ['I block twenty minutes every morning', 'Bloqueo veinte minutos cada mañana'],
        ['Done is better than perfect', 'Hecho es mejor que perfecto'],
        ['Comparison steals the joy of learning', 'Compararse roba la alegría de aprender'],
        ['Tie new habits to existing routines', 'Ata hábitos nuevos a rutinas que ya existen'],
        ['Progress feels slow until it clicks', 'El progreso se siente lento hasta que hace clic'],
        ['Give yourself credit for showing up', 'Date crédito por presentarte cada día'],
        ['Curiosity keeps motivation alive', 'La curiosidad mantiene viva la motivación']
      ]},
      { id: 'c25', t: 'Deportes', i: '⚽', w: [
        ['What a comeback in the final minute', 'Qué remontada en el último minuto'],
        ['That referee call was questionable', 'Esa decisión del árbitro fue dudosa'],
        ['They dominated possession all game', 'Dominaron la posesión todo el partido'],
        ['He scored right before the whistle', 'Anotó justo antes del pitazo'],
        ['I am cheering for the underdog', 'Estoy apoyando al equipo menos favorito', 'Underdog = el que parte con menos probabilidades.'],
        ['The stadium atmosphere was electric', 'El ambiente del estadio fue eléctrico'],
        ['Injuries changed the whole season', 'Las lesiones cambiaron toda la temporada'],
        ['Cannot wait for the finals Sunday', 'No puedo esperar a la final el domingo']
      ]}
    ]
  },
  {
    r: 'c', lv: 'B2', freq: 'B2 Pro', t: 'Unidad 10: Fluidez nativa B2',
    ls: [
      { id: 'c26', t: 'Phrasal verbs 1', i: '🚀', w: [
        ['Come up with a quick example', 'Inventa o propón un ejemplo rápido', 'Come up with = idear / proponer.'],
        ['I look forward to seeing you soon', 'Espero con ganas verte pronto'],
        ['Do not give up after a rough day', 'No te rindas después de un día difícil'],
        ['We ran out of coffee this morning', 'Se nos acabó el café esta mañana', 'Run out of = quedarse sin algo.'],
        ['She brought up an interesting point', 'Ella sacó a relucir un punto interesante'],
        ['I need to catch up on sleep', 'Necesito ponerme al día con el sueño'],
        ['Turn down the volume a little bit', 'Baja un poco el volumen'],
        ['Carry on, you are doing great', 'Continúa, lo estás haciendo genial']
      ]},
      { id: 'c27', t: 'Phrasal verbs 2', i: '⚙️', w: [
        ['I will pick you up at eight', 'Te paso a recoger a las ocho'],
        ['Drop me off near the corner', 'Déjame cerca de la esquina'],
        ['Get over it and move forward', 'Supéralo y sigue adelante'],
        ['Look up the word in context first', 'Busca la palabra en contexto primero'],
        ['We put off the trip until May', 'Aplazamos el viaje hasta mayo', 'Put off = posponer.'],
        ['He showed up twenty minutes early', 'Apareció veinte minutos antes'],
        ['Keep up the great momentum', 'Mantén ese gran impulso'],
        ['Sort out the details tonight', 'Resuelve los detalles esta noche']
      ]},
      { id: 'c28', t: 'Conectores fluidos', i: '🧵', w: [
        ['Speaking of travel, where next?', 'Hablando de viajes, ¿a dónde sigues?'],
        ['As far as I know, it is free', 'Hasta donde sé, es gratis'],
        ['To be perfectly honest with you', 'Para serte totalmente honesto'],
        ['That being said, let us test it', 'Dicho esto, probémoslo'],
        ['In the meantime, practice daily', 'Mientras tanto, practica a diario'],
        ['All of a sudden, it clicked', 'De repente, todo encajó'],
        ['Believe it or not, I understood everything', 'Lo creas o no, entendí todo'],
        ['Now that you mention it, yes', 'Ahora que lo mencionas, sí']
      ]},
      { id: 'c29', t: 'Emociones complejas', i: '🌊', w: [
        ['I felt overwhelmed at the beginning', 'Me sentí abrumado al principio'],
        ['What a relief to hear good news', 'Qué alivio escuchar buenas noticias'],
        ['I am torn between both choices', 'Estoy indeciso entre ambas opciones', 'Be torn = estar dividido entre dos opciones.'],
        ['It felt bittersweet saying goodbye', 'Se sintió agridulce despedirse'],
        ['I am genuinely grateful for your help', 'Estoy genuinamente agradecido por tu ayuda'],
        ['He seemed hesitant at first glance', 'Parecía dudoso a primera vista'],
        ['That gave me peace of mind', 'Eso me dio tranquilidad'],
        ['I feel much more confident now', 'Me siento mucho más seguro ahora']
      ]},
      { id: 'c30', t: 'Improvisar sin trabarte', i: '🗣️', w: [
        ['How should I put this nicely?', '¿Cómo lo digo de buena manera?'],
        ['Give me a second to gather my thoughts', 'Dame un segundo para ordenar mis ideas'],
        ['What is the word I am looking for?', '¿Cuál es la palabra que estoy buscando?'],
        ['What I am trying to say is simple', 'Lo que intento decir es simple'],
        ['In other words, it works like this', 'En otras palabras, funciona así'],
        ['Let me rephrase that more clearly', 'Déjame reformular eso más claro'],
        ['You know what I mean, right?', 'Sabes a qué me refiero, ¿verdad?'],
        ['Anyway, back to the main point', 'En fin, volviendo al punto principal']
      ]},
      { id: 'c31', t: 'Debates profundos', i: '🏛️', w: [
        ['There are valid points on both sides', 'Hay puntos válidos de ambos lados'],
        ['It is rarely black and white', 'Rara vez es blanco o negro'],
        ['Context changes how we judge it', 'El contexto cambia cómo lo juzgamos'],
        ['I used to think that way too', 'Yo también solía pensar así'],
        ['What made you change your stance?', '¿Qué te hizo cambiar de postura?'],
        ['That raises an ethical question', 'Eso plantea una pregunta ética'],
        ['Evidence points in another direction', 'La evidencia apunta en otra dirección'],
        ['Respectful disagreement teaches us more', 'Disentir con respeto nos enseña más']
      ]}
    ]
  }
];
