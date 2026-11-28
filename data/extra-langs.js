window.DILO_DATA = window.DILO_DATA || {};

window.DILO_DATA.pt = {
  n: 'Portugués',
  flag: '🇧🇷',
  tts: 'pt-BR',
  tq: [
    ['A1','Eu ___ do México.',['sou','é','são']],
    ['A1','Você ___ café?',['gosta de','gosta','gosto']],
    ['A2','Ontem eu ___ um filme.',['assisti','assisto','assistir']],
    ['A2','Onde ___ o banheiro?',['fica','ficam','sou']],
    ['B1','Se chover amanhã, ___ em casa.',['ficaremos','ficamos','fiquei']],
    ['B1','Estou procurando um ___ novo.',['emprego','ofício','trabajo']]
  ],
  units: [
    {
      r: '*', lv: 'A1', freq: 'Top 100', t: 'Unidad 1: Primeros pasos en portugués',
      ls: [
        { id: 'pt1', t: 'Saludos y cortesía', i: '👋', w: [
          ['Oi, tudo bem?', 'Hola, ¿todo bien?', 'En Brasil se usa muchísimo “Oi, tudo bem?” como saludo diario.'],
          ['Bom dia', 'Buenos días'], ['Boa tarde', 'Buenas tardes'], ['Boa noite', 'Buenas noches'],
          ['Muito prazer', 'Mucho gusto'],
          ['Obrigado', 'Gracias (si eres hombre)', 'Los hombres dicen obrigado y las mujeres obrigada.'],
          ['De nada', 'De nada'], ['Até logo', 'Hasta luego']
        ]},
        { id: 'pt2', t: 'Pedir y sobrevivir', i: '☕', w: [
          ['Eu quero um café, por favor', 'Quiero un café, por favor'],
          ['A conta, por favor', 'La cuenta, por favor'],
          ['Quanto custa isso?', '¿Cuánto cuesta esto?'],
          ['Onde fica o banheiro?', '¿Dónde queda el baño?', 'Ficar se usa para ubicación fija: onde fica...'],
          ['Você fala espanhol?', '¿Hablas español?'],
          ['Pode falar mais devagar?', '¿Puedes hablar más despacio?', 'Devagar = despacio (falso amigo curioso, no es vagar).'],
          ['Eu não entendi', 'No entendí'], ['Tudo certo!', '¡Todo bien / perfecto!']
        ]},
        { id: 'pt3', t: 'Gente y rutina', i: '🙋', w: [
          ['Eu sou da Colômbia', 'Soy de Colombia'], ['Eu moro aqui', 'Vivo aquí', 'Vivir en un lugar se dice morar, no “viver”.'],
          ['Eu trabalho com tecnologia', 'Trabajo con tecnología'], ['Eu gosto de música', 'Me gusta la música', 'En portugués siempre es gostar DE: eu gosto DE...'],
          ['Hoje está muito quente', 'Hoy hace mucho calor', 'Calor en clima se expresa con está quente.'],
          ['Eu acordo às sete', 'Me despierto a las siete'], ['Vamos tomar um café?', '¿Vamos a tomar un café?'],
          ['Que legal!', '¡Qué genial!', 'Legal en Brasil significa chévere/genial, no solo jurídico.']
        ]}
      ]
    },
    {
      r: '*', lv: 'A2', freq: 'Top 300', t: 'Unidad 2: Conversación real en Brasil',
      ls: [
        { id: 'pt4', t: 'Planes con amigos', i: '🍕', w: [
          ['O que você vai fazer hoje?', '¿Qué vas a hacer hoy?'],
          ['Bora sair mais tarde?', '¿Vamos a salir más tarde?', 'Bora = vamos (jerga amigable súper común en Brasil).'],
          ['Estou chegando em dez minutos', 'Llego en diez minutos'],
          ['Me manda uma mensagem', 'Mándame un mensaje'],
          ['Sem problemas', 'Sin problema'], ['A gente se vê amanhã', 'Nos vemos mañana', 'A gente = nosotros (conjuga el verbo como ele/ela).'],
          ['Foi muito bom te ver', 'Fue muy bueno verte'], ['Combina muito com você', 'Combina mucho contigo']
        ]},
        { id: 'pt5', t: 'Viajes y ciudad', i: '🚕', w: [
          ['Preciso ir para o aeroporto', 'Necesito ir al aeropuerto'],
          ['Vire à esquerda na esquina', 'Gira a la izquierda en la esquina'],
          ['Siga em frente', 'Sigue derecho'], ['Tem algum restaurante perto?', '¿Hay algún restaurante cerca?', 'Para “hay” en Brasil se usa muchísimo “tem”.'],
          ['Eu tenho uma reserva', 'Tengo una reserva'], ['Posso pagar no cartão?', '¿Puedo pagar con tarjeta?'],
          ['O Wi-Fi está funcionando?', '¿El Wi-Fi está funcionando?'], ['Adorei a cidade', 'Me encantó la ciudad']
        ]},
        { id: 'pt6', t: 'Expresiones y falsos amigos', i: '⚠️', w: [
          ['Na verdade, eu prefiro chá', 'De hecho, prefiero té'],
          ['Estou com muita fome', 'Tengo mucha hambre', 'Fome = hambre; sede = sed.'],
          ['Fique tranquilo', 'Quédate tranquilo'], ['Isso faz sentido', 'Eso tiene sentido'],
          ['Não faz mal', 'No importa / no pasa nada'],
          ['Eu achei ótimo', 'Me pareció buenísimo', 'Achar también significa opinar o parecer.'],
          ['Você está brincando!', '¡Estás bromeando!', 'Brincar = jugar o bromear (no saltar).'],
          ['Valeu demais!', '¡Muchas gracias! (informal)', 'Valeu es el “gracias” más cotidiano entre amigos.']
        ]}
      ]
    }
  ],
  stories: [
    {r:'*',lv:'A1',topic:'Café',id:'pth1',t:'En una cafetería de São Paulo',i:'☕',
     gl:{tudo:'todo',quero:'quiero',quente:'caliente',conta:'cuenta',dinheiro:'efectivo'},
     c:[['A','Oi, tudo bem? O que você gostaria hoje?','Hola, ¿todo bien? ¿Qué te gustaría hoy?'],['B','Oi! Eu quero um café com leite e um pão de queijo.','¡Hola! Quiero un café con leche y un pan de queso.'],['A','Claro! Quente ou gelado?','¡Claro! ¿Caliente o frío?'],['B','Quente, por favor. Onde fica o banheiro?','Caliente, por favor. ¿Dónde queda el baño?'],['A','Fica lá no fundo, à direita.','Queda allá al fondo, a la derecha.'],['B','Obrigado! Posso pagar no cartão?','¡Gracias! ¿Puedo pagar con tarjeta?'],['A','Pode sim, sem problemas.','Sí claro, sin problema.'],['B','Valeu, tenha um ótimo dia!','¡Gracias, que tengas un excelente día!']],
     k:[['Tudo bem?','¿Todo bien?'],['Pão de queijo','Pan de queso','Clásico de desayuno brasileño.'],['Pode sim','Sí puedes']],
     q:[['¿Qué pidió para comer?','Pão de queijo','Pizza','Arroz'],['¿Dónde queda el baño?','Al fondo a la derecha','Afuera','Arriba']]},
    {r:'*',lv:'A1',topic:'Amigos',id:'pth2',t:'Planes para la playa',i:'🏖️',
     gl:{bora:'vamos',praia:'playa',sol:'sol',protetor:'bloqueador',chego:'llego'},
     c:[['A','Oi! Bora ir para a praia sábado de manhã?','¡Hola! ¿Vamos a la playa el sábado en la mañana?'],['B','Bora! Que horas a gente se encontra?','¡Vamos! ¿A qué hora nos encontramos?'],['A','Às nove horas perto do metrô.','A las nueve cerca del metro.'],['B','Fechado! Vai fazer sol?','¡Trato hecho! ¿Va a hacer sol?'],['A','Sim, vai estar bem quente. Leva água e protetor.','Sí, va a hacer bastante calor. Lleva agua y bloqueador.'],['B','Beleza, nos vemos sábado!','Listo, ¡nos vemos el sábado!']],
     k:[['Bora!','¡Vamos!'],['A gente se encontra','Nos encontramos'],['Fechado!','¡Trato hecho / cerrado!']],
     q:[['¿Dónde quedan de verse?','Cerca del metro','En el hotel','En el aeropuerto'],['¿Qué día van?','Sábado','Lunes','Miércoles']]},
    {r:'*',lv:'A2',topic:'Viajes',id:'pth3',t:'Pidiendo indicaciones en Río',i:'🗺️',
     gl:{perto:'cerca',esquina:'esquina',reta:'recto / derecho',demora:'tarda'},
     c:[['A','Com licença, você sabe onde fica a estação?','Con permiso, ¿sabes dónde queda la estación?'],['B','Sei sim! É bem perto daqui.','¡Sí sé! Es muy cerca de aquí.'],['A','Dá para ir a pé?','¿Se puede ir a pie?'],['B','Dá sim. Siga em frente e vire à esquerda na esquina.','Sí se puede. Sigue derecho y gira a la izquierda en la esquina.'],['A','Demora quantos minutos?','¿Cuántos minutos tarda?'],['B','Uns cinco minutos só.','Unos cinco minutos nada más.'],['A','Muito obrigado pela ajuda!','¡Muchas gracias por la ayuda!'],['B','De nada, bom passeio!','De nada, ¡buen paseo!']],
     k:[['Com licença','Con permiso / disculpa'],['Dá para ir a pé?','¿Se puede ir caminando?'],['Bom passeio!','¡Buen paseo!']],
     q:[['¿A cuántos minutos está la estación?','Cinco minutos','Treinta minutos','Una hora'],['¿Cómo va a ir?','A pie','En avión','En barco']]},
    {r:'*',lv:'A2',topic:'Trabajo',id:'pth4',t:'Charla con un colega brasileño',i:'💼',
     gl:{reunião:'reunión',atrasado:'atrasado',link:'enlace',combinado:'acordado'},
     c:[['A','Oi Lucas, tudo certo para a reunião de hoje?','Hola Lucas, ¿todo listo para la reunión de hoy?'],['B','Tudo sim! Mas acho que vou chegar cinco minutos atrasado.','¡Todo bien! Pero creo que voy a llegar cinco minutos tarde.'],['A','Sem problemas, a gente começa às dez e cinco.','Sin problemas, empezamos a las diez y cinco.'],['B','Valeu! Você já mandou o link da chamada?','¡Gracias! ¿Ya mandaste el enlace de la llamada?'],['A','Acabei de mandar no chat.','Lo acabo de mandar en el chat.'],['B','Recebi aqui, até já!','Lo recibí aquí, ¡hasta ahora!']],
     k:[['Tudo certo','Todo en orden'],['Acabei de mandar','Acabo de mandar'],['Até já!','¡Hasta ahora / ya nos vemos!']],
     q:[['¿Cuántos minutos tarde llegará Lucas?','Cinco minutos','Una hora','Media hora'],['¿Dónde mandaron el enlace?','En el chat','Por carta','En persona']]}
  ],
  shadowPacks: [
    {id:'ptsh1',lv:'A1',t:'Ritmo brasileño real',d:'Musicalidad suave y vocales abiertas de Brasil.',items:[
      {en:'Oi, tudo bem? Prazer em te conhecer!',es:'Hola, ¿todo bien? ¡Gusto en conocerte!',stress:'<em>OI</em>, tudo <em>BEM</em>? <span class="sep">/</span> Pra<em>ZER</em> em te conhe<em>CER</em>!',tip:'En Brasil muchas “t” antes de “e/i” suenan suaves como “chi”: “tudo” suave, “gente” = “yenchi”.'},
      {en:'Eu quero um café bem forte, por favor.',es:'Quiero un café bien cargado, por favor.',stress:'Eu <em>QUE</em>ro um ca<em>FÉ</em> bem <em>FOR</em>te, <span class="sep">/</span> por fa<em>VOR</em>.',tip:'La “r” al inicio suena como “j” suave: “forte” ~ “foj-chi”.'},
      {en:'A gente se vê amanhã de manhã.',es:'Nos vemos mañana en la mañana.',stress:'A <em>GEN</em>te se <em>VÊ</em> <span class="sep">/</span> ama<em>NHÃ</em> de ma<em>NHÃ</em>.',tip:'“nh” suena como nuestra “ñ”: amanhã = amañá nasal.'},
      {en:'Muito obrigado pela sua ajuda hoje.',es:'Muchas gracias por tu ayuda hoy.',stress:'<em>MUI</em>to obri<em>GA</em>do <span class="sep">/</span> pela sua a<em>JU</em>da <em>HO</em>je.',tip:'La “j” suena vibrante suave como “sh” sonora.'}
    ]},
    {id:'ptsh2',lv:'A2',t:'Calle y fluidez cotidiana',d:'Expresiones rápidas que se oyen todo el día.',items:[
      {en:'Bora tomar um café depois do trabalho?',es:'¿Vamos a tomar un café después del trabajo?',stress:'<em>BO</em>ra tomar um ca<em>FÉ</em> <span class="sep">/</span> de<em>POIS</em> do tra<em>BA</em>lho?',tip:'“Bora” abre propuestas con energía y cercanía.'},
      {en:'Na verdade, eu moro perto do centro agora.',es:'De hecho, vivo cerca del centro ahora.',stress:'Na ver<em>DA</em>de, <span class="sep">/</span> eu <em>MO</em>ro <em>PER</em>to do <em>CEN</em>tro a<em>GO</em>ra.',tip:'“Na verdade” equivale al “actually” del inglés.'},
      {en:'Não se preocupe, vai dar tudo certo.',es:'No te preocupes, todo va a salir bien.',stress:'Não se preo<em>CU</em>pe, <span class="sep">/</span> vai dar <em>TU</em>do <em>CER</em>to.',tip:'“Vai dar tudo certo” es frase optimista súper brasileña.'},
      {en:'Valeu demais, me salvou hoje!',es:'¡Muchas gracias, me salvaste hoy!',stress:'Va<em>LEU</em> de<em>MAIS</em>, <span class="sep">/</span> me sal<em>VOU</em> <em>HO</em>je!',tip:'“Valeu” termina como “va-leu”.'}
    ]},
    {id:'ptsh3',lv:'B1',t:'Conectando ideas en portugués',d:'Suena natural opinando y contando anécdotas.',items:[
      {en:'Na minha opinião, isso faz todo sentido.',es:'En mi opinión, eso tiene todo el sentido.',stress:'Na minha opi<em>NI</em>ão, <span class="sep">/</span> isso faz <em>TO</em>do sen<em>TI</em>do.',tip:'“Opinião” termina nasal con “ão”.'},
      {en:'Acabei ficando em casa por causa da chuva.',es:'Terminé quedándome en casa por la lluvia.',stress:'Aca<em>BEI</em> fi<em>CAN</em>do em <em>CA</em>sa <span class="sep">/</span> por causa da <em>CHU</em>va.',tip:'“Ch” en portugués suena “sh”: “shuva”.'},
      {en:'Acho que vale muito a pena testar.',es:'Creo que vale mucho la pena probar.',stress:'<em>A</em>cho que <em>VA</em>le muito a <em>PE</em>na tes<em>TAR</em>.',tip:'“Acho que...” es la forma natural de decir “creo que”.'},
      {en:'Se precisar de qualquer coisa, me avisa.',es:'Si necesitas cualquier cosa, me avisas.',stress:'Se preci<em>SAR</em> de qual<em>QUER</em> <em>COI</em>sa, <span class="sep">/</span> me a<em>VI</em>sa.',tip:'En portugués se usa “me avisa” antes del verbo al hablar informal.'}
    ]}
  ],
  vlogPrompts: [
    {id:'ptv1',lv:'A1',t:'Preséntate en portugués',p:'Di tu nombre, de dónde eres y qué te gusta hacer.',starters:['Oi! Meu nome é...','Eu sou de...','Eu gosto muito de...']},
    {id:'ptv2',lv:'A1',t:'Tu café o desayuno favorito',p:'Cuenta qué tomas en la mañana en 3 frases.',starters:['De manhã eu tomo...','Eu gosto de comer...','Está muito bom!']},
    {id:'ptv3',lv:'A2',t:'Qué hiciste ayer',p:'Cuenta 2 o 3 cosas simples de tu día de ayer.',starters:['Ontem eu acordei às...','Depois eu fui para...','À noite eu assisti...']},
    {id:'ptv4',lv:'A2',t:'Invita a un amigo a salir',p:'Propón un café o una película este fin de semana.',starters:['Oi, tudo bem? Bora...','Que tal no sábado às...','Me manda uma mensagem!']},
    {id:'ptv5',lv:'B1',t:'Por qué aprendes portugués',p:'Explica qué te atrae de Brasil o Portugal y tu hábito diario.',starters:['Estou aprendendo português porque...','Todos os dias eu pratico...','Mesmo errando, eu...']},
    {id:'ptv6',lv:'B1',t:'Recomienda una música o serie',p:'Cuenta qué estás escuchando o viendo últimamente.',starters:['Ultimamente eu estou curtindo...','O que eu mais gosto é...','Vale muito a pena porque...']}
  ],
  scenes: [
    {
      id:'ptsc1',lv:'A1',i:'☕',t:'Pedir un café en São Paulo',role:'Barista brasileña',
      desc:'Practica pedir como un local y agradecer con naturalidad.',
      aiPersona:'Friendly Brazilian barista in São Paulo.',
      turns:[
        {bot:'Oi, tudo bem? O que você vai querer hoje?',botEs:'Hola, ¿todo bien? ¿Qué vas a querer hoy?',
         opts:[
           {en:'Oi! Tudo ótimo. Quero um café com leite, por favor.',es:'¡Hola! Todo genial. Quiero un café con leche, por favor.',ok:true,fb:'¡Excelente! Muy natural y cercano.'},
           {en:'Eu quero cafecito.',es:'Quiero cafecito.',ok:false,fb:'En portugués es “cafezinho” o “um café, por favor”.'},
           {en:'Bom dia! Pode ser um expresso, por favor?',es:'¡Buenos días! ¿Puede ser un expreso, por favor?',ok:true,fb:'¡Perfecto! “Pode ser...” suena súper nativo.'}
         ]
        },
        {bot:'Claro! Quer pão de queijo também?',botEs:'¡Claro! ¿Quieres pan de queso también?',
         opts:[
           {en:'Com certeza! Dois, por favor.',es:'¡Por supuesto! Dos, por favor.',ok:true,fb:'¡Genial! “Com certeza” es muy brasileño.'},
           {en:'Não, obrigado. Só o café.',es:'No, gracias. Solo el café.',ok:true,fb:'¡Simple y correcto!'},
           {en:'No gracias mucho.',es:'No gracias mucho.',ok:false,fb:'En portugués es “Não, obrigado” / “obrigada”.'}
         ]
        },
        {bot:'Perfeito! Vai pagar no cartão ou no Pix?',botEs:'¡Perfecto! ¿Vas a pagar con tarjeta o Pix?',
         opts:[
           {en:'No cartão, por favor. Obrigado!',es:'Con tarjeta, por favor. ¡Gracias!',ok:true,fb:'¡Escena completada! Ya puedes pedir en Brasil sin miedo.'},
           {en:'Com dinheiro está ótimo.',es:'Con efectivo está genial.',ok:true,fb:'¡Muy bien!'},
           {en:'Pagar tarjeta ahora.',es:'Pagar tarjeta ahora.',ok:false,fb:'Usa “No cartão, por favor”.'}
         ]
        }
      ]
    },
    {
      id:'ptsc2',lv:'A2',i:'🍕',t:'Quedando con un amigo en Río',role:'Tu amigo Thiago',
      desc:'Coordina salida, hora y usa “bora” y “valeu”.',
      aiPersona:'Friendly Brazilian friend planning dinner in Rio.',
      turns:[
        {bot:'E aí! Bora jantar mais tarde?',botEs:'¡Qué tal! ¿Vamos a cenar más tarde?',
         opts:[
           {en:'Bora! Que horas e onde?',es:'¡Vamos! ¿A qué hora y dónde?',ok:true,fb:'¡Exacto! Corto y natural.'},
           {en:'Eu gosto jantar.',es:'Me gusta cenar.',ok:false,fb:'Para aceptar di “Bora!” o “Vamos sim!”.'},
           {en:'Com certeza! Onde você sugere?',es:'¡Claro! ¿Dónde sugieres?',ok:true,fb:'¡Muy bien!'}
         ]
        },
        {bot:'Que tal às oito na pizzaria da esquina?',botEs:'¿Qué tal a las ocho en la pizzería de la esquina?',
         opts:[
           {en:'Fechado! A gente se vê lá às oito.',es:'¡Trato hecho! Nos vemos allá a las ocho.',ok:true,fb:'¡Suenas como local usando “Fechado” y “A gente”!'},
           {en:'Oito horas bem.',es:'Ocho horas bien.',ok:false,fb:'Mejor di “Combinado!” o “Fechado!”.'},
           {en:'Combinado! Te mando mensagem quando sair.',es:'¡Acordado! Te mando mensaje cuando salga.',ok:true,fb:'¡Excelente!'}
         ]
        }
      ]
    }
  ],
  cognates: [
    {pat:'-ción → -ção',desc:'Casi todas tus palabras en -ción pasan directo a -ção (se pronuncia “saum” nasal).',ex:[['nación','nação'],['información','informação'],['estación','estação'],['educación','educação']],quiz:[['decisión','decisão'],['conversación','conversação']]},
    {pat:'-dad → -dade',desc:'Solo añades -de al final: ¡miles de palabras instantáneas!',ex:[['ciudad','cidade'],['universidad','universidade'],['verdad','verdade'],['posibilidad','possibilidade']],quiz:[['libertad','liberdade'],['felicidad','felicidade']]},
    {pat:'-mente → -mente',desc:'Se escriben idéntico al español.',ex:[['normalmente','normalmente'],['finalmente','finalmente'],['exactamente','exatamente'],['rápidamente','rapidamente']],quiz:[['realmente','realmente'],['totalmente','totalmente']]}
  ],
  falseFriends: [
    {w:'exquisito',looks:'exquisito (delicioso)',means:'raro / extraño',right:'delicioso / gostoso',ex:'Esse barulho está muito esquisito.',es:'Ese ruido está muy raro.'},
    {w:'embaraçada',looks:'embarazada',means:'avergonzada / enredada',right:'grávida',ex:'Fiquei embaraçada com a pergunta.',es:'Me dio pena con la pregunta.'},
    {w:'brincar',looks:'brincar (saltar)',means:'jugar / bromear',right:'pular',ex:'As crianças estão brincando no parque.',es:'Los niños están jugando en el parque.'},
    {w:'borracha',looks:'borracha (ebria)',means:'goma / borrador',right:'bêbada',ex:'Você tem uma borracha?',es:'¿Tienes un borrador?'},
    {w:'salada',looks:'salada (con sal)',means:'ensalada',right:'salgada',ex:'Quero uma salada fresca.',es:'Quiero una ensalada fresca.'},
    {w:'vaso',looks:'vaso para beber',means:'florero / inodoro',right:'copo',ex:'Quero um copo de água, por favor.',es:'Quiero un vaso de agua, por favor.'}
  ],
  chips: [
    {t:'Me gusta → EU GOSTO DE',es:'Me gusta el café',en:'Eu gosto de café',why:'El portugués funciona como el inglés: primero quien siente el gusto + gostar DE.',lid:'pt3'},
    {t:'Nosotros → A GENTE',es:'Nosotros vamos',en:'A gente vai',why:'En Brasil se usa “a gente” + verbo en singular mucho más que “nós”.',lid:'pt4'},
    {t:'Hay → TEM (en el día a día)',es:'Hay una pizzería',en:'Tem uma pizzaria',why:'En la calle casi siempre dicen “tem” en vez de “há”.',lid:'pt5'},
    {t:'Vivir → MORAR (residencia)',es:'Vivo en Bogotá',en:'Eu moro em Bogotá',why:'Morar es residir en una ciudad o casa; viver es estar vivo.',lid:'pt3'}
  ],
  survival: [
    {cat:'Supervivencia inmediata en Brasil',items:[
      ['Oi, tudo bem?','Hola, ¿todo bien?'],['Obrigado / Obrigada','Gracias'],['Por favor','Por favor'],['Com licença','Con permiso'],['Não entendi','No entendí'],['Pode falar mais devagar?','¿Puedes hablar más despacio?'],['Quanto custa?','¿Cuánto cuesta?'],['Onde fica...?','¿Dónde queda...?'],['Bora!','¡Vamos!'],['Valeu!','¡Gracias! (informal)']
    ]}
  ]
};

window.DILO_DATA.fr = {
  n: 'Francés',
  flag: '🇫🇷',
  tts: 'fr-FR',
  tq: [
    ['A1','Je ___ étudiant.',['suis','es','est']],
    ['A1','J’___ un café, s’il vous plaît.',['aimerais','aime','suis']],
    ['A2','Hier, j’___ un film.',['ai regardé','regarde','regarder']],
    ['A2','Où ___ les toilettes?',['sont','est','suis']],
    ['B1','S’il pleut demain, nous ___ à la maison.',['resterons','restons','sommes restés']],
    ['B1','En fait, j’habite ___ Paris.',['à','en','de']]
  ],
  units: [
    {
      r: '*', lv: 'A1', freq: 'Top 100', t: 'Unidad 1: Primeros pasos en francés',
      ls: [
        { id: 'fr1', t: 'Saludos esenciales', i: '👋', w: [
          ['Bonjour !', '¡Buenos días / Hola!', 'En Francia siempre empieza con Bonjour al entrar a cualquier lugar.'],
          ['Bonsoir', 'Buenas tardes-noches'], ['Salut, ça va ?', 'Hola, ¿qué tal?', 'Ça va sirve tanto para preguntar como para responder “bien”.'],
          ['Ça va très bien', 'Todo muy bien'], ['Merci beaucoup', 'Muchas gracias'],
          ['De rien', 'De nada'], ['Enchanté', 'Mucho gusto'], ['À bientôt !', '¡Hasta pronto!']
        ]},
        { id: 'fr2', t: 'Pedir en café o tienda', i: '🥐', w: [
          ['Je voudrais un café, s’il vous plaît', 'Quisiera un café, por favor', 'Je voudrais es la llave maestra de cortesía en francés.'],
          ['L’addition, s’il vous plaît', 'La cuenta, por favor'],
          ['Combien ça coûte ?', '¿Cuánto cuesta esto?'],
          ['Où sont les toilettes ?', '¿Dónde está el baño?'],
          ['Je peux payer par carte ?', '¿Puedo pagar con tarjeta?'],
          ['Parlez-vous espagnol ?', '¿Habla español?'],
          ['Pouvez-vous parler plus lentement ?', '¿Puede hablar más despacio?'],
          ['Je ne comprends pas', 'No entiendo']
        ]},
        { id: 'fr3', t: 'Presentarte y gustos', i: '🙋', w: [
          ['Je m’appelle Camila', 'Me llamo Camila'], ['Je viens de Colombie', 'Vengo de Colombia'],
          ['J’habite à Lyon', 'Vivo en Lyon', 'Con ciudades se usa à: à Paris, à Madrid.'],
          ['J’aime beaucoup le cinéma', 'Me gusta mucho el cine', 'Igual que el inglés: sujeto primero (J’aime...).'],
          ['Je travaille dans le marketing', 'Trabajo en marketing'], ['Il fait froid aujourd’hui', 'Hoy hace frío', 'El clima usa “Il fait...”.'],
          ['J’ai faim', 'Tengo hambre', 'Como en español, hambre/edad usan avoir (tener): j’ai faim, j’ai 20 ans.'],
          ['C’est super !', '¡Es súper / genial!']
        ]}
      ]
    },
    {
      r: '*', lv: 'A2', freq: 'Top 300', t: 'Unidad 2: Día a día en francés',
      ls: [
        { id: 'fr4', t: 'Planes con amigos', i: '🍷', w: [
          ['Tu fais quoi ce week-end ?', '¿Qué haces este fin de semana?'],
          ['On va prendre un café ?', '¿Vamos a tomar un café?', 'En habla diaria “on” reemplaza a “nous” (nosotros).'],
          ['Ça marche !', '¡Hecho / funciona!', 'Ça marche equivale a “suena bien / trato hecho”.'],
          ['Je suis un peu en retard', 'Voy un poco tarde'],
          ['Envoie-moi un message', 'Mándame un mensaje'],
          ['Pas de souci', 'No te preocupes / sin problema'], ['C’était génial', 'Estuvo genial'],
          ['À demain !', '¡Hasta mañana!']
        ]},
        { id: 'fr5', t: 'Viajes y ciudad', i: '🚇', w: [
          ['Où est la gare ?', '¿Dónde está la estación de tren?'],
          ['Tournez à gauche au coin', 'Gire a la izquierda en la esquina'],
          ['Allez tout droit', 'Siga todo derecho'],
          ['Il y a un hôtel près d’ici ?', '¿Hay un hotel cerca de aquí?', 'Il y a = hay (uno o varios).'],
          ['J’ai une réservation', 'Tengo una reserva'], ['À quelle heure part le train ?', '¿A qué hora sale el tren?'],
          ['Le Wi-Fi ne marche pas', 'El Wi-Fi no funciona'], ['Merci pour votre aide', 'Gracias por su ayuda']
        ]},
        { id: 'fr6', t: 'Expresiones y falsos amigos', i: '⚠️', w: [
          ['En fait, je préfère le thé', 'De hecho, prefiero el té', 'Falso amigo: actuellement = actualmente; “de hecho” es en fait.'],
          ['C’est logique', 'Tiene sentido / es lógico'],
          ['Tu rigoles !', '¡Estás bromeando!'], ['Laisse tomber', 'Olvídalo / déjalo así'],
          ['J’ai hâte !', '¡No puedo esperar / qué ilusión!'],
          ['Franchement, ça vaut le coup', 'Francamente, vale la pena'],
          ['Je suis désolé pour le retard', 'Lamento el retraso'],
          ['Bon courage !', '¡Mucho ánimo!']
        ]}
      ]
    }
  ],
  stories: [
    {r:'*',lv:'A1',topic:'Café',id:'frh1',t:'En una panadería de París',i:'🥐',
     gl:{bonjour:'buenos días',voudrais:'quisiera',croissant:'croissant',carte:'tarjeta',journée:'día / jornada'},
     c:[['A','Bonjour ! Qu’est-ce que je vous sers ?','¡Buenos días! ¿Qué le sirvo?'],['B','Bonjour ! Je voudrais un café et un croissant, s’il vous plaît.','¡Buenos días! Quisiera un café y un croissant, por favor.'],['A','Très bien. Sur place ou à emporter ?','Muy bien. ¿Para tomar aquí o para llevar?'],['B','À emporter. Je peux payer par carte ?','Para llevar. ¿Puedo pagar con tarjeta?'],['A','Oui, bien sûr. Voici votre commande.','Sí, claro. Aquí tiene su pedido.'],['B','Merci beaucoup, bonne journée !','¡Muchas gracias, buen día!']],
     k:[['Je voudrais...','Quisiera...'],['Sur place ou à emporter ?','¿Aquí o para llevar?'],['Bonne journée !','¡Que tenga buen día!']],
     q:[['¿Dónde va a tomar el café?','Para llevar','En la mesa','En el hotel'],['¿Cómo paga?','Con tarjeta','Con monedas','No paga']]},
    {r:'*',lv:'A1',topic:'Amigos',id:'frh2',t:'Invitación rápida en Lyon',i:'☕',
     gl:{libre:'libre',marche:'funciona / vale',quartier:'barrio',bientôt:'pronto'},
     c:[['A','Salut ! Tu es libre samedi après-midi ?','¡Hola! ¿Estás libre el sábado en la tarde?'],['B','Salut ! Oui, rien de prévu. Pourquoi ?','¡Hola! Sí, nada planeado. ¿Por qué?'],['A','On va prendre un café dans le centre ?','¿Vamos a tomar un café al centro?'],['B','Ça marche ! À quelle heure ?','¡Vale! ¿A qué hora?'],['A','Vers seize heures, ça te va ?','Hacia las cuatro, ¿te parece?'],['B','Parfait, à samedi !','¡Perfecto, hasta el sábado!']],
     k:[['Ça marche !','¡Trato hecho / vale!'],['Ça te va ?','¿Te viene bien?'],['Rien de prévu','Nada planeado']],
     q:[['¿Qué día quedan?','Sábado','Domingo','Martes'],['¿A qué hora se ven?','A las cuatro (16h)','A las diez','A las ocho']]},
    {r:'*',lv:'A2',topic:'Viajes',id:'frh3',t:'Buscando la estación de tren',i:'🚆',
     gl:{gare:'estación de tren',loin:'lejos',droite:'derecha',souci:'preocupación'},
     c:[['A','Excusez-moi, où est la gare s’il vous plaît ?','Disculpe, ¿dónde está la estación de tren por favor?'],['B','C’est tout près. Allez tout droit jusqu’au feu.','Está muy cerca. Siga derecho hasta el semáforo.'],['A','Et ensuite je tourne à gauche ?','¿Y luego giro a la izquierda?'],['B','Non, tournez à droite. Vous allez voir le bâtiment.','No, gire a la derecha. Va a ver el edificio.'],['A','Super, merci beaucoup pour votre aide !','¡Súper, muchas gracias por su ayuda!'],['B','Pas de souci, bon voyage !','¡Sin problema, buen viaje!']],
     k:[['Tout près','Muy cerca'],['À droite','A la derecha'],['Bon voyage !','¡Buen viaje!']],
     q:[['¿Hacia dónde debe girar en el semáforo?','A la derecha','A la izquierda','Hacia atrás'],['¿Está lejos la estación?','No, está muy cerca','Sí, a una hora','En otra ciudad']]},
    {r:'*',lv:'A2',topic:'Trabajo',id:'frh4',t:'Reunión movida por mensaje',i:'💼',
     gl:{réunion:'reunión',retard:'retraso',rapport:'informe',demain:'mañana'},
     c:[['A','Bonjour Claire, tu as une minute ?','Hola Claire, ¿tienes un minuto?'],['B','Oui, dis-moi !','Sí, ¡dime!'],['A','Je n’arrive pas à ouvrir le rapport.','No logro abrir el informe.'],['B','Oh pardon ! Je te le renvoie tout de suite.','¡Oh perdón! Te lo reenvío de inmediato.'],['A','Merci. On peut déplacer la réunion à demain ?','Gracias. ¿Podemos mover la reunión para mañana?'],['B','Oui, demain matin à dix heures ça marche !','Sí, ¡mañana a las diez funciona!']],
     k:[['Tu as une minute ?','¿Tienes un minuto?'],['Tout de suite','De inmediato'],['Ça marche !','¡Funciona / listo!']],
     q:[['¿Qué problema había con el informe?','No lograba abrirlo','Estaba perdido','Era muy largo'],['¿Para cuándo mueven la reunión?','Mañana a las diez','Hoy en la noche','El domingo']]}
  ],
  shadowPacks: [
    {id:'frsh1',lv:'A1',t:'Musicalidad y enlaces franceses',d:'Acostúmbrate a letras finales mudas y enlaces suaves.',items:[
      {en:'Bonjour, je voudrais un café, s’il vous plaît.',es:'Buenos días, quisiera un café, por favor.',stress:'Bon<em>JOUR</em>, <span class="sep">/</span> je vou<em>DRAIS</em> un ca<em>FÉ</em>, <span class="sep">/</span> s’il vous <em>PLAÎT</em>.',tip:'La “s” de voudrais y plaît no suena; la “r” es suave en la garganta.'},
      {en:'Salut, ça va ? Moi, ça va très bien !',es:'Hola, ¿qué tal? ¡Yo muy bien!',stress:'Sa<em>LUT</em>, ça <em>VA</em> ? <span class="sep">/</span> Moi, ça va <em>TRÈS</em> <em>BIEN</em> !',tip:'La “t” de salut es muda.'},
      {en:'Merci beaucoup, bonne journée à vous !',es:'Muchas gracias, ¡que tenga un buen día!',stress:'Mer<em>CI</em> beau<em>COUP</em>, <span class="sep">/</span> bonne jour<em>NÉE</em> à <em>VOUS</em> !',tip:'“Beaucoup” suena “bo-kú” sin la “p”.'},
      {en:'Excusez-moi, où est le métro ?',es:'Disculpe, ¿dónde está el metro?',stress:'Excu<em>SEZ</em>-moi, <span class="sep">/</span> où est le mé<em>TRO</em> ?',tip:'“Ez” al final suena como “e” cerrada.'}
    ]},
    {id:'frsh2',lv:'A2',t:'Francés hablado cotidiano',d:'Usa “on” y ritmo natural en París o Montreal.',items:[
      {en:'On va prendre un café après le travail ?',es:'¿Vamos a tomar un café después del trabajo?',stress:'On va <em>PREN</em>dre un ca<em>FÉ</em> <span class="sep">/</span> a<em>PRÈS</em> le tra<em>VAIL</em> ?',tip:'En la calle casi siempre dicen “on va...” en vez de “nous allons...”.'},
      {en:'Je suis un peu en retard, j’arrive !',es:'Voy un poco tarde, ¡ya llego!',stress:'Je suis un <em>PEU</em> en re<em>TARD</em>, <span class="sep">/</span> j’ar<em>RIVE</em> !',tip:'“Je suis” en habla rápida suele comprimirse casi a “shui”.'},
      {en:'Franchement, ça vaut vraiment le coup.',es:'Francamente, realmente vale la pena.',stress:'Franche<em>MENT</em>, <span class="sep">/</span> ça vaut vrai<em>MENT</em> le <em>COUP</em>.',tip:'“Coup” suena “cu” sin la “p”.'},
      {en:'Pas de souci, on se voit demain.',es:'Sin problema, nos vemos mañana.',stress:'Pas de sou<em>CI</em>, <span class="sep">/</span> on se <em>VOIT</em> de<em>MAIN</em>.',tip:'La “s” de pas y voit es muda.'}
    ]},
    {id:'frsh3',lv:'B1',t:'Opinar en francés',d:'Conecta frases fluidas sin traducir palabra a palabra.',items:[
      {en:'En fait, je préfère travailler depuis chez moi.',es:'De hecho, prefiero trabajar desde casa.',stress:'En <em>FAIT</em>, <span class="sep">/</span> je pré<em>FÈRE</em> travailler depuis chez <em>MOI</em>.',tip:'“En fait” suele pronunciar la “t” final.'},
      {en:'À mon avis, c’est une très bonne idée.',es:'En mi opinión, es una muy buena idea.',stress:'À mon a<em>VIS</em>, <span class="sep">/</span> c’est une très bonne i<em>DÉE</em>.',tip:'Une “c’est une” suavemente: “se-tun”.'},
      {en:'Dès que j’arrive, je t’envoie un message.',es:'Apenas llegue, te mando un mensaje.',stress:'Dès que j’ar<em>RIVE</em>, <span class="sep">/</span> je t’en<em>VOIE</em> un mes<em>SAGE</em>.',tip:'“Dès que” = tan pronto como.'},
      {en:'Au final, tout s’est très bien passé.',es:'Al final, todo salió muy bien.',stress:'Au fi<em>NAL</em>, <span class="sep">/</span> tout s’est très bien pas<em>SÉ</em>.',tip:'Mantiene ritmo parejo y sube ligeramente en la última sílaba del bloque.'}
    ]}
  ],
  vlogPrompts: [
    {id:'frv1',lv:'A1',t:'Preséntate en francés',p:'Di tu nombre, dónde vives y qué te gusta hacer.',starters:['Bonjour ! Je m’appelle...','J’habite à...','J’aime beaucoup...']},
    {id:'frv2',lv:'A1',t:'Tu pedido en una panadería',p:'Practica pedir un café y un croissant con cortesía.',starters:['Bonjour, je voudrais...','À emporter, s’il vous plaît...','Merci, bonne journée !']},
    {id:'frv3',lv:'A2',t:'Qué hiciste ayer',p:'Cuenta dos actividades sencillas de tu día de ayer.',starters:['Hier, j’ai travaillé...','Le soir, j’ai regardé...','C’était très bien !']},
    {id:'frv4',lv:'A2',t:'Plan de fin de semana',p:'Invita a un amigo a tomar un café o ver una película.',starters:['Salut ! Tu es libre...','On va prendre un...','À samedi !']},
    {id:'frv5',lv:'B1',t:'Por qué aprendes francés',p:'Explica qué te motivó y tu micro-hábito de 15 minutos.',starters:['J’apprends le français parce que...','Chaque matin avec mon café...','Même si je fais des erreurs...']},
    {id:'frv6',lv:'B1',t:'Recomienda una serie o canción',p:'Di qué estás viendo o escuchando y por qué vale la pena.',starters:['En ce moment, j’écoute...','Franchement, ça vaut le coup parce que...','Je te le recommande !']}
  ],
  scenes: [
    {
      id:'frsc1',lv:'A1',i:'🥐',t:'Pidiendo en una boulangerie',role:'Panadera en París',
      desc:'Saluda con Bonjour, pide tu café y paga con tarjeta.',
      aiPersona:'Friendly Parisian bakery staff.',
      turns:[
        {bot:'Bonjour ! Qu’est-ce qui vous ferait plaisir aujourd’hui ?',botEs:'¡Buenos días! ¿Qué le gustaría hoy?',
         opts:[
           {en:'Bonjour ! Je voudrais un café et un croissant, s’il vous plaît.',es:'¡Buenos días! Quisiera un café y un croissant, por favor.',ok:true,fb:'¡Impecable! Bonjour + Je voudrais + s’il vous plaît es oro puro en Francia.'},
           {en:'Café maintenant.',es:'Café ahora.',ok:false,fb:'En Francia el saludo y “s’il vous plaît” son clave.'},
           {en:'Salut, un croissant s’il vous plaît.',es:'Hola, un croissant por favor.',ok:true,fb:'¡Se entiende bien! Con desconocidos es mejor “Bonjour”.'}
         ]
        },
        {bot:'Très bien. C’est pour emporter ?',botEs:'Muy bien. ¿Es para llevar?',
         opts:[
           {en:'Oui, à emporter. Je peux payer par carte ?',es:'Sí, para llevar. ¿Puedo pagar con tarjeta?',ok:true,fb:'¡Perfecto! Suenas muy natural.'},
           {en:'Non, sur place, merci.',es:'No, para tomar aquí, gracias.',ok:true,fb:'¡Muy bien!'},
           {en:'Oui, lleva.',es:'Sí, lleva.',ok:false,fb:'Se dice “Oui, à emporter”.'}
         ]
        },
        {bot:'Oui bien sûr ! Voici votre commande, bonne journée !',botEs:'¡Sí claro! Aquí tiene su pedido, ¡buen día!',
         opts:[
           {en:'Merci beaucoup, bonne journée à vous aussi !',es:'¡Muchas gracias, buen día a usted también!',ok:true,fb:'¡Escena completada como un local en París!'},
           {en:'Merci, à bientôt !',es:'¡Gracias, hasta pronto!',ok:true,fb:'¡Muy amable!'},
           {en:'Adiós.',es:'Adiós.',ok:false,fb:'Despídete con “Merci, bonne journée !” o “Au revoir !”.'}
         ]
        }
      ]
    },
    {
      id:'frsc2',lv:'A2',i:'🚇',t:'Quedando con un amigo en Lyon',role:'Tu amiga Léa',
      desc:'Practica “on”, “ça marche” y avisar que vas en camino.',
      aiPersona:'Friendly French friend named Léa.',
      turns:[
        {bot:'Coucou ! On se voit vers 18h pour le dîner ?',botEs:'¡Hola! ¿Nos vemos hacia las 6pm para cenar?',
         opts:[
           {en:'Ça marche ! Je serai là vers 18h.',es:'¡Vale! Estaré allá hacia las 6pm.',ok:true,fb:'¡Súper natural!'},
           {en:'Oui, yo voy.',es:'Sí, yo voy.',ok:false,fb:'Usa “Ça marche !” o “Oui, pas de souci !”.'},
           {en:'Oui ! Je suis peut-être un peu en retard.',es:'¡Sí! Tal vez llegue un poco tarde.',ok:true,fb:'¡Muy útil y bien dicho!'}
         ]
        },
        {bot:'Pas de souci, envoie-moi un message quand tu arrives !',botEs:'Sin problema, ¡mándame un mensaje cuando llegues!',
         opts:[
           {en:'D’accord, à tout à l’heure !',es:'¡De acuerdo, hasta ahorita!',ok:true,fb:'¡Nivelazo! “À tout à l’heure” se oye todo el día.'},
           {en:'C’est noté, à très vite !',es:'Anotado, ¡nos vemos pronto!',ok:true,fb:'¡Excelente!'},
           {en:'Mando texto.',es:'Mando texto.',ok:false,fb:'Usa “D’accord, à tout à l’heure !”.'}
         ]
        }
      ]
    }
  ],
  cognates: [
    {pat:'-ción → -tion',desc:'Cientos de palabras en -ción se escriben igual terminando en -tion.',ex:[['nación','nation'],['información','information'],['estación','station'],['situación','situation']],quiz:[['educación','éducation'],['decisión','décision']]},
    {pat:'-dad → -té',desc:'Las terminaciones -dad pasan a -té.',ex:[['universidad','université'],['posibilidad','possibilité'],['libertad','liberté'],['realidad','réalité']],quiz:[['actividad','activité'],['prioridad','priorité']]},
    {pat:'-mente → -ment',desc:'Solo quitas la -e final.',ex:[['normalmente','normalement'],['finalmente','finalement'],['exactamente','exactement'],['rápidamente','rapidement']],quiz:[['realmente','réellement'],['totalement','totalement']]}
  ],
  falseFriends: [
    {w:'actuellement',looks:'actualmente',means:'actualmente (igual que en español, ¡ojo con el inglés!)',right:'en fait (para “de hecho”)',ex:'Actuellement, je vis à Lyon.',es:'Actualmente vivo en Lyon.'},
    {w:'embarrassé',looks:'embarazada',means:'avergonzado / incómodo',right:'enceinte (embarazada)',ex:'J’étais un peu embarrassé.',es:'Estaba un poco apenado.'},
    {w:'librairie',looks:'librería',means:'librería (donde compras libros)',right:'bibliothèque (biblioteca)',ex:'J’achète un livre à la librairie.',es:'Compro un libro en la librería.'},
    {w:'salade',looks:'salada',means:'ensalada',right:'salée (salado)',ex:'Je prends une salade verte.',es:'Pido una ensalada verde.'},
    {w:'subir',looks:'subir (ir arriba)',means:'sufrir / someterse a',right:'monter (subir)',ex:'Il faut monter au deuxième étage.',es:'Hay que subir al segundo piso.'},
    {w:'attendre',looks:'atender',means:'esperar a alguien o algo',right:'aider / accueillir',ex:'J’attends le bus depuis dix minutes.',es:'Espero el bus hace diez minutos.'}
  ],
  chips: [
    {t:'Me gusta → J’AIME (sujeto primero)',es:'Me gusta el cine',en:'J’aime le cinéma',why:'Quien siente el gusto va al principio, igual que en inglés.',lid:'fr3'},
    {t:'Nosotros → ON (en conversación)',es:'Nosotros vamos al café',en:'On va au café',why:'En francés hablado “on” + verbo en 3ra persona reemplaza a “nous”.',lid:'fr4'},
    {t:'Hay → IL Y A',es:'Hay un hotel cerca',en:'Il y a un hôtel près d’ici',why:'Siempre es “il y a”, tanto para singular como plural.',lid:'fr5'},
    {t:'Siempre saluda primero: BONJOUR',es:'Disculpe, un café...',en:'Bonjour ! Je voudrais un café...',why:'En Francia no saludar antes de pedir se percibe descortés.',lid:'fr1'}
  ],
  survival: [
    {cat:'Supervivencia inmediata en Francia',items:[
      ['Bonjour !','¡Buenos días / Hola!'],['S’il vous plaît','Por favor'],['Merci beaucoup','Muchas gracias'],['Excusez-moi','Disculpe'],['Je ne comprends pas','No entiendo'],['Parlez plus lentement','Hable más despacio'],['Je voudrais...','Quisiera...'],['Combien ça coûte ?','¿Cuánto cuesta?'],['Ça marche !','¡Vale / trato hecho!'],['Bonne journée !','¡Buen día!']
    ]}
  ]
};
