window.DILO_DATA = window.DILO_DATA || {};
window.DILO_DATA.en = window.DILO_DATA.en || { n: 'Inglés', flag: '🇬🇧', tts: 'en-US' };

window.DILO_DATA.en.cognates = [
  {pat:'-ción → -tion',desc:'Miles de palabras terminadas en -ción solo cambian a -tion.',ex:[['nación','nation'],['información','information'],['educación','education'],['decisión','decision'],['estación','station'],['situación','situation']],quiz:[['celebración','celebration'],['conversación','conversation']]},
  {pat:'-dad → -ty',desc:'Las palabras abstractas en -dad casi siempre terminan en -ty.',ex:[['ciudad','city'],['universidad','university'],['posibilidad','possibility'],['actividad','activity'],['seguridad','security'],['creatividad','creativity']],quiz:[['flexibilidad','flexibility'],['prioridad','priority']]},
  {pat:'-mente → -ly',desc:'Los adverbios en -mente equivalen a terminar en -ly.',ex:[['normalmente','normally'],['exactamente','exactly'],['finalmente','finally'],['completamente','completely'],['rápidamente','rapidly'],['personalmente','personally']],quiz:[['honestamente','honestly'],['recientemente','recently']]},
  {pat:'-oso / -osa → -ous',desc:'Muchos adjetivos descriptivos cambian -oso por -ous.',ex:[['famoso','famous'],['nervioso','nervous'],['curioso','curious'],['generoso','generous'],['peligroso (danger)','dangerous'],['delicioso','delicious']],quiz:[['misterioso','mysterious'],['ambicioso','ambitious']]},
  {pat:'-encia / -ancia → -ence / -ance',desc:'Sustantivos casi idénticos al cambiar la última letra por e.',ex:[['experiencia','experience'],['diferencia','difference'],['importancia','importance'],['distancia','distance'],['paciencia','patience'],['inteligencia','intelligence']],quiz:[['presencia','presence'],['preferencia','preference']]},
  {pat:'-al → -al (¡Idénticas!)',desc:'Decenas de palabras se escriben igual y solo cambia la pronunciación.',ex:[['natural','natural'],['original','original'],['hospital','hospital'],['animal','animal'],['digital','digital'],['central','central']],quiz:[['social','social'],['local','local']]},
  {pat:'-ible / -able → -ible / -able',desc:'Adjetivos de posibilidad prácticamente iguales en ambos idiomas.',ex:[['posible (doble s)','possible'],['flexible','flexible'],['visible','visible'],['probable','probable'],['responsable','responsible'],['increíble','incredible']],quiz:[['horrible','horrible'],['terrible','terrible']]},
  {pat:'-ico / -ica → -ic',desc:'Solo quitas la última vocal (-o/-a) y ya está en inglés.',ex:[['básico','basic'],['público','public'],['mágico','magic'],['romántico','romantic'],['automático','automatic'],['fantástico','fantastic']],quiz:[['lógico','logic'],['específico','specific']]}
];

window.DILO_DATA.en.falseFriends = [
  {w:'actually',looks:'actualmente',means:'en realidad / de hecho',right:'currently / nowadays',ex:'Actually, I live in Madrid now.',es:'De hecho, ahora vivo en Madrid.'},
  {w:'embarrassed',looks:'embarazada',means:'avergonzado / apenado',right:'pregnant',ex:'I felt embarrassed when I forgot her name.',es:'Me dio pena cuando olvidé su nombre.'},
  {w:'realize',looks:'realizar',means:'darse cuenta de algo',right:'do / carry out',ex:'I did not realize it was so late.',es:'No me di cuenta de que era tan tarde.'},
  {w:'library',looks:'librería',means:'biblioteca',right:'bookstore',ex:'I study at the public library.',es:'Estudio en la biblioteca pública.'},
  {w:'sensible',looks:'sensible',means:'sensato / razonable',right:'sensitive',ex:'That is a very sensible decision.',es:'Esa es una decisión muy sensata.'},
  {w:'attend',looks:'atender',means:'asistir a un lugar o evento',right:'help / take care of',ex:'I have to attend a meeting at ten.',es:'Tengo que asistir a una reunión a las diez.'},
  {w:'exit',looks:'éxito',means:'salida',right:'success',ex:'The emergency exit is on the left.',es:'La salida de emergencia está a la izquierda.'},
  {w:'fabric',looks:'fábrica',means:'tela / tejido',right:'factory',ex:'This shirt is made of soft fabric.',es:'Esta camisa está hecha de tela suave.'},
  {w:'parents',looks:'parientes',means:'papás (madre y padre)',right:'relatives',ex:'My parents live in another city.',es:'Mis papás viven en otra ciudad.'},
  {w:'resume',looks:'resumen',means:'reanudar (o currículum: résumé)',right:'summary',ex:'Let us resume the meeting after lunch.',es:'Reanudemos la reunión después del almuerzo.'},
  {w:'assist',looks:'asistir a un evento',means:'ayudar / asistir a alguien',right:'attend',ex:'Can I assist you with your bags?',es:'¿Puedo ayudarte con tus maletas?'},
  {w:'constipated',looks:'constipado (resfriado)',means:'estreñido',right:'have a cold / congested',ex:'Be careful: say "I have a cold" for a flu!',es:'Cuidado: para gripa di "I have a cold".'},
  {w:'eventually',looks:'eventualmente',means:'finalmente / al final',right:'occasionally / possibly',ex:'Eventually, everything worked out fine.',es:'Al final, todo salió bien.'},
  {w:'pretend',looks:'pretender',means:'fingir / simular',right:'intend / aim to',ex:'Do not pretend you understand if you do not.',es:'No finjas que entiendes si no entiendes.'},
  {w:'carpet',looks:'carpeta',means:'alfombra / tapete',right:'folder',ex:'The living room has a soft carpet.',es:'La sala tiene una alfombra suave.'},
  {w:'record',looks:'recordar',means:'grabar / registrar / récord',right:'remember',ex:'Let me record my voice to practice.',es:'Déjame grabar mi voz para practicar.'},
  {w:'success',looks:'suceso',means:'éxito',right:'event / incident',ex:'Consistent practice is the key to success.',es:'La práctica constante es la clave del éxito.'},
  {w:'support',looks:'soportar (aguantar)',means:'apoyar / respaldo',right:'stand / put up with',ex:'Thanks for your support on this project.',es:'Gracias por tu apoyo en este proyecto.'},
  {w:'sympathetic',looks:'simpático',means:'comprensivo / compasivo',right:'nice / friendly',ex:'She was very sympathetic about my delay.',es:'Ella fue muy comprensiva con mi retraso.'},
  {w:'soap',looks:'sopa',means:'jabón',right:'soup',ex:'Wash your hands with soap and water.',es:'Lávate las manos con agua y jabón.'}
];

window.DILO_DATA.en.chips = [
  {t:'Tener edad, hambre o frío → TO BE',es:'Tengo 20 años / Tengo hambre',en:'I am twenty / I am hungry',why:'En español usamos “tener”; en inglés estados físicos y edad usan ser/estar (to be).',lid:'e4'},
  {t:'Me gusta → sujeto + LIKE',es:'Me gusta el café (el café me gusta)',en:'I like coffee',why:'En español el sujeto es el café; en inglés quien siente el gusto va primero: I like...',lid:'e3'},
  {t:'Sujeto obligatorio: IT IS',es:'Hace frío / Es tarde (sin sujeto)',en:'It is cold / It is late',why:'El inglés nunca deja el verbo solo sin sujeto. Para clima, hora y hechos usa “It”.',lid:'e2'},
  {t:'DO vs MAKE (hacer)',es:'Hacer tarea / Hacer un pastel',en:'Do homework / Make a cake',why:'Do = ejecutar tareas o acciones; Make = crear, fabricar o producir algo nuevo.',lid:'e4'},
  {t:'HAY → THERE IS / THERE ARE',es:'Hay una mesa / Hay tres cuartos',en:'There is a table / There are three rooms',why:'El español usa “hay” igual para uno o varios; el inglés distingue singular y plural.',lid:'e7'},
  {t:'Preposiciones que cambian',es:'Miedo DE / Alérgico A / Depende DE',en:'Afraid OF / Allergic TO / Depend ON',why:'Las preposiciones no se traducen palabra por palabra; apréndelas pegadas al adjetivo o verbo.',lid:'e15'},
  {t:'Auxiliar DO/DOES en preguntas',es:'¿Te gusta la pizza?',en:'Do you like pizza?',why:'En inglés no basta cambiar la entonación; necesitas “do/does” al principio para preguntar.',lid:'e3'},
  {t:'Adjetivo ANTES del sustantivo',es:'Una casa grande / Argumento válido',en:'A big house / A valid argument',why:'En inglés la cualidad va primero y la cosa después: big house.',lid:'e2'},
  {t:'Profesiones llevan artículo A / AN',es:'Soy ingeniero / Mi papá es médico',en:'I am an engineer / My dad is a doctor',why:'En inglés casi nunca dices la profesión sola después de ser/estar.',lid:'e12'},
  {t:'Verbos + -ING después de preposición',es:'En lugar de esperar / Después de ver',en:'Instead of waiting / After watching',why:'Después de of, for, about, after o before el verbo siempre termina en -ing.',lid:'c9'},
  {t:'Presente continuo para futuro cercano',es:'Voy a viajar mañana / Voy saliendo',en:'I am leaving tomorrow',why:'Igual que en español coloquial, el -ing sirve para planes cercanos confirmados.',lid:'c2'},
  {t:'No doble negación en una frase',es:'No tengo nada (no: I do not have nothing)',en:'I do not have anything',why:'Si ya usaste “not”, usa anything / anyone en vez de nothing / nobody.',lid:'e6'}
];

window.DILO_DATA.en.survival = [
  {cat:'Pedir y agradecer',items:[
    ['Could I have..., please?','¿Me podría dar..., por favor?'],
    ['I would like...','Quisiera...'],
    ['How much is this?','¿Cuánto cuesta esto?'],
    ['Where is the bathroom?','¿Dónde está el baño?'],
    ['Can I pay by card?','¿Puedo pagar con tarjeta?'],
    ['Thank you so much','Muchas gracias'],
    ['Excuse me, quick question','Disculpa, una pregunta rápida'],
    ['No worries, thank you','No te preocupes, gracias']
  ]},
  {cat:'Destrabarte al hablar',items:[
    ['Could you speak more slowly, please?','¿Podrías hablar más despacio, por favor?'],
    ['What does that mean?','¿Qué significa eso?'],
    ['How do you say ... in English?','¿Cómo se dice ... en inglés?'],
    ['Could you repeat that, please?','¿Podrías repetir eso, por favor?'],
    ['Let me think for a second','Déjame pensar un segundo'],
    ['I am still learning English','Todavía estoy aprendiendo inglés'],
    ['Do you mean...?','¿Te refieres a...?'],
    ['Let me try again','Déjame intentar otra vez']
  ]},
  {cat:'Conectar ideas',items:[
    ['In my opinion...','En mi opinión...'],
    ['It depends on...','Depende de...'],
    ['For example...','Por ejemplo...'],
    ['To be honest...','Para ser honesto...'],
    ['By the way...','Por cierto...'],
    ['Actually...','De hecho...'],
    ['On the other hand...','Por otro lado...'],
    ['At the end of the day...','Al final del día...']
  ]},
  {cat:'Reaccionar natural',items:[
    ['That makes sense','Tiene sentido'],
    ['Sounds good to me','Me suena bien'],
    ['I totally agree','Estoy totalmente de acuerdo'],
    ['No way!','¡No puede ser!'],
    ['Got it, thanks!','Entendido, ¡gracias!'],
    ['See you soon!','¡Nos vemos pronto!']
  ]}
];
