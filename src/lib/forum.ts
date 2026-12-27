type Text = readonly [en: string, pt: string];

export type ForumLink =
	| { kind: 'forge'; panel?: string; step?: 'paint' | 'generate' | 'tweak' }
	| { kind: 'url'; url: string };

export type ForumTopic = {
	id: string;
	scene: string;
	section: Text;
	title: Text;
	intro: Text;
	items: { title: Text; text: Text }[];
	tips?: Text[];
	link?: { label: Text; to: ForumLink };
};

const START: Text = ['Getting started', 'Começo'];
const PAINT: Text = ['Painting', 'Pintura'];
const MAP: Text = ['Generate and tweak', 'Gerar e ajustar'];
const SYSTEMS: Text = ['System Forge', 'System Forge'];
const SHARE: Text = ['Mod, export and saves', 'Mod, exportação e saves'];
const HELP: Text = ['Help', 'Ajuda'];

export const FORUM_TOPICS: ForumTopic[] = [
	{
		id: 'welcome',
		scene: 'star_chart',
		section: START,
		title: ['What is Stellar Forge', 'O que é o Stellar Forge'],
		intro: [
			'Stellar Forge makes custom galaxy maps for Stellaris. You paint where you want stars, the tool turns the painting into star systems and hyperlanes, and you download a mod ready to play.',
			'O Stellar Forge cria mapas de galáxia personalizados pro Stellaris. Você pinta onde quer estrelas, a ferramenta transforma a pintura em sistemas estelares e hiperpistas, e você baixa um mod pronto pra jogar.',
		],
		items: [
			{
				title: ['The 3 steps', 'As 3 etapas'],
				text: [
					'Paint: draw the shape of the galaxy. Generate: create stars, hyperlanes, spawns and nebulas. Tweak: fix details by hand. Then Export.',
					'Pintar: desenhe o formato da galáxia. Gerar: cria estrelas, hiperpistas, spawns e nebulosas. Ajustar: corrige detalhes à mão. Depois é só Exportar.',
				],
			},
			{
				title: ['Saving', 'Salvamento'],
				text: [
					'Everything saves by itself in this browser. Use Project → Export JSON or export the mod to keep a copy somewhere else.',
					'Tudo é salvo sozinho neste navegador. Use Projeto → Exportar JSON ou exporte o mod pra guardar uma cópia em outro lugar.',
				],
			},
			{
				title: ['Projects', 'Projetos'],
				text: [
					'The Project menu creates, opens, renames, clones and deletes projects. A project can hold several maps for the same mod.',
					'O menu Projeto cria, abre, renomeia, clona e exclui projetos. Um projeto pode ter vários mapas pro mesmo mod.',
				],
			},
			{
				title: ['Free', 'Gratuito'],
				text: [
					'Stellar Forge is completely free, made by fans for fans. If anyone asks for money to use it, it is a scam.',
					'O Stellar Forge é totalmente gratuito, feito de fã pra fã. Se alguém pedir dinheiro pra usar, é golpe.',
				],
			},
		],
		tips: [
			[
				'In a hurry? Open the Forge, click Milky Way or Random Galaxy on the welcome card and then Export.',
				'Com pressa? Abra o Forge, clique em Via Láctea ou Galáxia Aleatória no cartão de boas-vindas e depois em Exportar.',
			],
		],
		link: { label: ['Open the Forge', 'Abrir o Forge'], to: { kind: 'forge' } },
	},
	{
		id: 'install',
		scene: 'space_hangar',
		section: START,
		title: ['Installing your map', 'Instalando seu mapa'],
		intro: [
			'Maps made here run on top of the Paint a Galaxy mod by Michael Moore. You need it enabled in the launcher.',
			'Os mapas feitos aqui rodam em cima do mod Paint a Galaxy, de Michael Moore. Ele precisa estar ativo no launcher.',
		],
		items: [
			{
				title: [
					'1. Subscribe to Paint a Galaxy',
					'1. Inscreva-se no Paint a Galaxy',
				],
				text: [
					'Open its page on the Steam Workshop and subscribe. It is free.',
					'Abra a página dele na Oficina da Steam e se inscreva. É grátis.',
				],
			},
			{
				title: ['2. Extract the zip', '2. Extraia o zip'],
				text: [
					'Extract the downloaded zip into Documents/Paradox Interactive/Stellaris/mod. You should see a .mod file and a folder with the same name side by side.',
					'Extraia o zip baixado em Documentos/Paradox Interactive/Stellaris/mod. Deve aparecer um arquivo .mod e uma pasta com o mesmo nome lado a lado.',
				],
			},
			{
				title: ['3. Enable both mods', '3. Ative os dois mods'],
				text: [
					'In the launcher, add Paint a Galaxy and your new mod to the playset. Your mod should load after Paint a Galaxy.',
					'No launcher, coloque o Paint a Galaxy e o seu mod novo no playset. O seu mod deve carregar depois do Paint a Galaxy.',
				],
			},
			{
				title: ['4. Pick your galaxy', '4. Escolha sua galáxia'],
				text: [
					'Start a new game, choose the Elliptical shape and pick your galaxy by its name in the size list.',
					'Comece um jogo novo, escolha o formato Elliptical e selecione sua galáxia pelo nome na lista de tamanhos.',
				],
			},
		],
		tips: [
			[
				'Maps with more than 1700 stars need a star names mod such as Just Star Names.',
				'Mapas com mais de 1700 estrelas precisam de um mod de nomes de estrelas, como o Just Star Names.',
			],
		],
		link: {
			label: ['Paint a Galaxy on Steam', 'Paint a Galaxy na Steam'],
			to: {
				kind: 'url',
				url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3532904115',
			},
		},
	},
	{
		id: 'interface',
		scene: 'grand_archive',
		section: START,
		title: ['Finding your way around', 'Conhecendo a tela'],
		intro: [
			'The Forge has the map in the middle, the tools on the left and the settings of the current step on the right.',
			'O Forge tem o mapa no meio, as ferramentas na esquerda e as configurações da etapa atual na direita.',
		],
		items: [
			{
				title: ['System Forge button', 'Botão do System Forge'],
				text: [
					'The System Forge button is always in view, in every step: at the top next to Export on a computer, and right above the map on a phone.',
					'O botão do System Forge fica sempre à vista, em todas as etapas: no topo, ao lado de Exportar, no computador, e logo acima do mapa no celular.',
				],
			},
			{
				title: ['Tool rail', 'Barra de ferramentas'],
				text: [
					'The left bar holds the tools of the current step plus Text, Random Galaxy, System Forge, undo, redo and Layers.',
					'A barra da esquerda tem as ferramentas da etapa atual e também Texto, Galáxia Aleatória, System Forge, desfazer, refazer e Camadas.',
				],
			},
			{
				title: ['Camera', 'Câmera'],
				text: [
					'Mouse wheel zooms. Hold Space and drag, or use W A S D and the arrows, to move around. 0 resets the view.',
					'A roda do mouse dá zoom. Segure Espaço e arraste, ou use W A S D e as setas, pra se mover. 0 volta a visão ao normal.',
				],
			},
			{
				title: ['Simple and Advanced mode', 'Modo simples e avançado'],
				text: [
					'The Forge starts in simple mode and hides the expert settings. Turn on View → Advanced mode to see everything.',
					'O Forge começa no modo simples e esconde as configurações de especialista. Ative Ver → Modo avançado pra ver tudo.',
				],
			},
			{
				title: ['Undo', 'Desfazer'],
				text: [
					'Ctrl+Z undoes and Ctrl+Y redoes. It works for painting, systems and System Forge designs.',
					'Ctrl+Z desfaz e Ctrl+Y refaz. Funciona pra pintura, sistemas e projetos do System Forge.',
				],
			},
		],
		link: { label: ['Open the Forge', 'Abrir o Forge'], to: { kind: 'forge' } },
	},
	{
		id: 'maps',
		scene: 'federation_fleet',
		section: START,
		title: ['Several maps in one mod', 'Vários mapas em um mod'],
		intro: [
			'One project can hold many maps. They all go into the same mod, and each one shows up as a galaxy size in the game.',
			'Um projeto pode ter vários mapas. Todos vão no mesmo mod, e cada um aparece como um tamanho de galáxia no jogo.',
		],
		items: [
			{
				title: ['Adding a map', 'Adicionando um mapa'],
				text: [
					'Click Add map in the map tabs. Start blank, copy the current map or generate the same painting with another number of stars.',
					'Clique em Adicionar mapa nas abas de mapas. Comece em branco, copie o mapa atual ou gere a mesma pintura com outro número de estrelas.',
				],
			},
			{
				title: ['Switching and renaming', 'Trocar e renomear'],
				text: [
					'Click a tab to edit that map. Double-click it to change the name shown in the game.',
					'Clique numa aba pra editar aquele mapa. Clique duas vezes pra mudar o nome que aparece no jogo.',
				],
			},
		],
		link: { label: ['Open the Forge', 'Abrir o Forge'], to: { kind: 'forge' } },
	},
	{
		id: 'phone',
		scene: 'communication_event',
		section: START,
		title: ['Using it on your phone', 'Usando no celular'],
		intro: [
			'On small screens the Forge has its own layout, with the map on top and the tools below.',
			'Em telas pequenas o Forge tem uma tela própria, com o mapa em cima e as ferramentas embaixo.',
		],
		items: [
			{
				title: ['Fingers', 'Dedos'],
				text: [
					'One finger uses the tool. Two fingers zoom.',
					'Um dedo usa a ferramenta. Dois dedos dão zoom.',
				],
			},
			{
				title: ['Moving the map', 'Mover o mapa'],
				text: [
					'Tap the hand button to move the map with one finger. Tap it again to go back to the tool.',
					'Toque no botão da mão pra mover o mapa com um dedo. Toque de novo pra voltar à ferramenta.',
				],
			},
			{
				title: ['More options', 'Mais opções'],
				text: [
					'Press and hold a star system to open its menu, with the details and System Forge.',
					'Toque e segure num sistema estelar pra abrir o menu dele, com os detalhes e o System Forge.',
				],
			},
			{
				title: ['System Forge', 'System Forge'],
				text: [
					'Open it with the System Forge button right above the map. Drag planets, moons and structures with one finger. Use two fingers to move the view and zoom. Tap an item to find Duplicate, Same type and Same orbit in its panel.',
					'Abra pelo botão System Forge, logo acima do mapa. Arraste planetas, luas e estruturas com um dedo. Use dois dedos pra mover a visão e dar zoom. Toque num item pra achar Duplicar, Mesmo tipo e Mesma órbita no painel dele.',
				],
			},
		],
		link: { label: ['Open the Forge', 'Abrir o Forge'], to: { kind: 'forge' } },
	},
	{
		id: 'brushes',
		scene: 'kaleidoscopic_lights',
		section: PAINT,
		title: ['Brushes and shapes', 'Pincéis e formas'],
		intro: [
			'The painting is a density map: white areas get many stars, dark areas few or none.',
			'A pintura é um mapa de densidade: áreas brancas recebem muitas estrelas, áreas escuras poucas ou nenhuma.',
		],
		items: [
			{
				title: ['Tools', 'Ferramentas'],
				text: [
					'Freehand (B), circle (C), ellipse (E), rectangle (R), line (L), polygon (G), star (K), ring (O) and spiral (Q).',
					'Mão livre (B), círculo (C), elipse (E), retângulo (R), linha (L), polígono (G), estrela (K), anel (O) e espiral (Q).',
				],
			},
			{
				title: ['Paint and erase', 'Pintar e apagar'],
				text: [
					'Click and drag to paint. Hold Shift to use the eraser version of the same tool. X swaps them.',
					'Clique e arraste pra pintar. Segure Shift pra usar a versão borracha da mesma ferramenta. X troca as duas.',
				],
			},
			{
				title: ['Size, strength and blur', 'Tamanho, força e desfoque'],
				text: [
					'Size changes the brush width ([ and ] also work). Strength is how bright each stroke is. Blur softens the edges.',
					'Tamanho muda a largura do pincel ([ e ] também funcionam). Força é o quanto cada traço clareia. Desfoque suaviza as bordas.',
				],
			},
			{
				title: ['Image upload', 'Enviar imagem'],
				text: [
					'Edit → Upload Image turns any picture into a painting. Bright parts become dense star areas.',
					'Editar → Enviar Imagem transforma qualquer imagem em pintura. As partes claras viram áreas cheias de estrelas.',
				],
			},
		],
		link: {
			label: ['Start painting', 'Começar a pintar'],
			to: { kind: 'forge', step: 'paint' },
		},
	},
	{
		id: 'text',
		scene: 'ancient_records',
		section: PAINT,
		title: ['Text, numbers and emoji', 'Texto, números e emoji'],
		intro: [
			'Type anything and it becomes a galaxy in that shape: a letter, a word, your name, a number or an emoji.',
			'Digite qualquer coisa e ela vira uma galáxia nesse formato: uma letra, uma palavra, seu nome, um número ou um emoji.',
		],
		items: [
			{
				title: ['Typing', 'Digitando'],
				text: [
					'Press T or use the Text & Emoji section of the Paint step. Pick a font, bold, outline, spacing and line height.',
					'Aperte T ou use a seção Texto e Emoji da etapa Pintar. Escolha fonte, negrito, contorno, espaçamento e altura da linha.',
				],
			},
			{
				title: ['Transform box', 'Caixa de transformação'],
				text: [
					'Drag the box to move it, the corners to resize and the round handle to rotate. Shift keeps the proportion and snaps the rotation. You can also type X, Y, W, H and the angle.',
					'Arraste a caixa pra mover, os cantos pra redimensionar e a alça redonda pra girar. Shift mantém a proporção e encaixa a rotação. Também dá pra digitar X, Y, L, A e o ângulo.',
				],
			},
			{
				title: ['Apply', 'Aplicar'],
				text: [
					'Enter applies and Esc cancels. Apply & Generate also creates the stars right away.',
					'Enter aplica e Esc cancela. Aplicar e Gerar já cria as estrelas na hora.',
				],
			},
		],
		tips: [
			[
				'Bold fonts with thick letters make galaxies that are easier to travel.',
				'Fontes em negrito com letras grossas fazem galáxias mais fáceis de percorrer.',
			],
		],
		link: {
			label: ['Try it', 'Experimentar'],
			to: { kind: 'forge', step: 'paint' },
		},
	},
	{
		id: 'templates',
		scene: 'vortex',
		section: PAINT,
		title: ['Templates and random galaxies', 'Modelos e galáxias aleatórias'],
		intro: [
			'Start from a real or fictional galaxy, or let chance decide.',
			'Comece de uma galáxia real ou da ficção, ou deixe a sorte decidir.',
		],
		items: [
			{
				title: ['Templates', 'Modelos'],
				text: [
					'Milky Way, Andromeda, Whirlpool, Cartwheel, Magellanic Clouds and maps inspired by Star Wars, Star Trek, Warhammer 40k, Mass Effect, Halo and Dune. They are placed with a transform box.',
					'Via Láctea, Andrômeda, Rodamoinho, Roda de Carro, Nuvens de Magalhães e mapas inspirados em Star Wars, Star Trek, Warhammer 40k, Mass Effect, Halo e Duna. Eles entram com uma caixa de transformação.',
				],
			},
			{
				title: ['Random galaxy', 'Galáxia aleatória'],
				text: [
					'The dice button forges a whole galaxy from a seed. The same seed always gives the same map, so you can share it.',
					'O botão de dado forja uma galáxia inteira a partir de uma semente. A mesma semente sempre gera o mesmo mapa, então dá pra compartilhar.',
				],
			},
			{
				title: ['Multiple galaxies', 'Múltiplas galáxias'],
				text: [
					'Local Group, The Crown, Nine Realms, Colliding Twins and Galaxy Cluster put several galaxies on one map. In the random galaxy, pick Several to always get more than one, or type multi count=5 in the command bar.',
					'Grupo Local, A Coroa, Nove Reinos, Gêmeas em Colisão e Aglomerado de Galáxias colocam várias galáxias num mapa só. Na galáxia aleatória, escolha Várias pra sempre vir mais de uma, ou digite multi count=5 na barra de comandos.',
				],
			},
		],
		link: {
			label: ['Roll a galaxy', 'Sortear uma galáxia'],
			to: { kind: 'forge', panel: 'random' },
		},
	},
	{
		id: 'commands',
		scene: 'decryption',
		section: PAINT,
		title: ['Command bar', 'Barra de comandos'],
		intro: [
			'Ctrl+K opens the command bar. Type what you want in English or Portuguese.',
			'Ctrl+K abre a barra de comandos. Digite o que quer em inglês ou português.',
		],
		items: [
			{
				title: ['Examples', 'Exemplos'],
				text: [
					'spiral arms=3 stars=800 · preset milky way · text "HELLO" · random seed=nebula-42 · clear · generate',
					'espiral bracos=3 estrelas=800 · modelo via lactea · texto "OLÁ" · aleatoria semente=nebula-42 · limpar · gerar',
				],
			},
			{
				title: ['Values', 'Valores'],
				text: [
					'Use key=value. Percentages work (core=15%). x and y start at the center of the map. stars=N generates right away.',
					'Use chave=valor. Porcentagens funcionam (nucleo=15%). x e y começam no centro do mapa. estrelas=N já gera na hora.',
				],
			},
		],
		link: {
			label: ['Open the command bar', 'Abrir a barra de comandos'],
			to: { kind: 'forge', panel: 'command' },
		},
	},
	{
		id: 'generate',
		scene: 'supernova',
		section: MAP,
		title: [
			'Generating stars and hyperlanes',
			'Gerando estrelas e hiperpistas',
		],
		intro: [
			'The Generate step turns the painting into the actual map. Each part has its own button, or use Generate All (Ctrl+G).',
			'A etapa Gerar transforma a pintura no mapa de verdade. Cada parte tem seu botão, ou use Gerar Tudo (Ctrl+G).',
		],
		items: [
			{
				title: ['Number of systems', 'Número de sistemas'],
				text: [
					'How many stars you want. If the painted area is too small, fewer stars fit.',
					'Quantas estrelas você quer. Se a área pintada for pequena demais, cabem menos.',
				],
			},
			{
				title: ['Hyperlanes', 'Hiperpistas'],
				text: [
					'Systems are grouped in clusters. Connectivity controls how many extra lanes appear inside and between clusters. Max Distance removes lanes that are too long.',
					'Os sistemas são agrupados em aglomerados. A conectividade controla quantas pistas extras aparecem dentro e entre aglomerados. Distância Máxima remove pistas longas demais.',
				],
			},
			{
				title: ['Spawns and nebulas', 'Spawns e nebulosas'],
				text: [
					'Spawns are where empires can start. Nebulas are placed randomly in the sizes you choose.',
					'Spawns são onde os impérios podem começar. As nebulosas são colocadas aleatoriamente nos tamanhos que você escolher.',
				],
			},
		],
		link: {
			label: ['Go to Generate', 'Ir pra Gerar'],
			to: { kind: 'forge', step: 'generate' },
		},
	},
	{
		id: 'tweak',
		scene: 'physics_research',
		section: MAP,
		title: ['Editing by hand', 'Editando à mão'],
		intro: [
			'The Tweak step has tools to fix anything the generator did.',
			'A etapa Ajustar tem ferramentas pra corrigir qualquer coisa que o gerador fez.',
		],
		items: [
			{
				title: ['Systems', 'Sistemas'],
				text: [
					'N creates or deletes systems, M moves them and U locks them so generators leave them alone.',
					'N cria ou apaga sistemas, M move e U trava pra que os geradores não mexam neles.',
				],
			},
			{
				title: ['Connections', 'Conexões'],
				text: [
					'H links two systems with a hyperlane, Shift+H with a wormhole.',
					'H liga dois sistemas com uma hiperpista, Shift+H com um wormhole.',
				],
			},
			{
				title: [
					'Spawns, nebulas and Fallen Empires',
					'Spawns, nebulosas e Impérios Caídos',
				],
				text: [
					'P marks spawns, J creates nebulas and F creates Fallen Empire zones.',
					'P marca spawns, J cria nebulosas e F cria zonas de Impérios Caídos.',
				],
			},
			{
				title: ['Right-click', 'Botão direito'],
				text: [
					'Right-click a system for its details: name, spawn type, a vanilla initializer (like Sol) or one of your System Forge designs.',
					'Clique com o botão direito num sistema pra ver os detalhes: nome, tipo de spawn, um inicializador do jogo (como Sol) ou um dos seus projetos do System Forge.',
				],
			},
		],
		link: {
			label: ['Go to Tweak', 'Ir pra Ajustar'],
			to: { kind: 'forge', step: 'tweak' },
		},
	},
	{
		id: 'layers',
		scene: 'intelligence_report',
		section: MAP,
		title: ['Layers', 'Camadas'],
		intro: [
			'Layers let you edit only what you want. Open them with the button on the tool rail or Alt+L.',
			'As camadas deixam você editar só o que quiser. Abra pelo botão na barra de ferramentas ou Alt+L.',
		],
		items: [
			{
				title: ['Hide and solo', 'Esconder e isolar'],
				text: [
					'The eye hides a layer. Alt+click the eye to show only that layer. Shift+1 to Shift+8 also toggle them.',
					'O olho esconde uma camada. Alt+clique no olho mostra só aquela camada. Shift+1 a Shift+8 também alternam.',
				],
			},
			{
				title: ['Lock', 'Travar'],
				text: [
					'A locked layer ignores every tool, so you cannot change it by accident.',
					'Uma camada travada ignora todas as ferramentas, então você não muda ela sem querer.',
				],
			},
		],
	},
	{
		id: 'system_forge',
		scene: 'inhabited_solar_system',
		section: SYSTEMS,
		title: ['Designing a star system', 'Montando um sistema estelar'],
		intro: [
			'System Forge designs star systems planet by planet. Open it with its button in the Forge or with Alt+S. Each design becomes a system initializer inside your mod.',
			'O System Forge monta sistemas estelares planeta por planeta. Abra pelo botão dele na Forja ou com Alt+S. Cada projeto vira um inicializador de sistema dentro do seu mod.',
		],
		items: [
			{
				title: ['Moving around', 'Se locomovendo'],
				text: [
					'Use WASD to move around. The wheel zooms where the mouse is, and the target button shows the whole system. The view never zooms on its own.',
					'Use WASD pra se locomover. A roda dá zoom onde o mouse está, e o botão de alvo mostra o sistema inteiro. O zoom nunca muda sozinho.',
				],
			},
			{
				title: ['Star', 'Estrela'],
				text: [
					'Pick the star class (from red dwarfs to black holes) and its size. Add companion stars for binary or trinary systems, each one with its own planets if you want.',
					'Escolha a classe da estrela (de anãs vermelhas a buracos negros) e o tamanho. Adicione estrelas companheiras pra sistemas binários ou trinários, cada uma com os próprios planetas se quiser.',
				],
			},
			{
				title: ['Planets and moons', 'Planetas e luas'],
				text: [
					'Add planets (P) and drag them around their orbit. Moons can be dragged around their planet too. Each one has a class, size, ring and moons, and moons have their own class and size too.',
					'Adicione planetas (P) e arraste pela órbita. As luas também podem ser arrastadas em volta do planeta. Cada um tem classe, tamanho, anel e luas, e as luas também têm classe e tamanho próprios.',
				],
			},
			{
				title: ['Special planets', 'Planetas especiais'],
				text: [
					'The class list also has the special worlds of the game. The Nanotech World and the Crystal Habitat can be colonized. The Shrouded World, wrapped in a psionic veil, the AI World, the Broken AI World, the Gray Goo World and the Astral Scar are scenery. A yellow warning tells you when one needs a DLC.',
					'A lista de classes também tem os mundos especiais do jogo. O Mundo de Nanotecnologia e o Habitat de Cristal podem ser colonizados. O Mundo Velado, envolto num véu psiônico, o Mundo de IA, o Mundo de IA Quebrado, o Mundo da Gosma Cinzenta e a Cicatriz Astral são cenário. Um aviso amarelo mostra quando algum precisa de DLC.',
				],
			},
			{
				title: ['Asteroid belts', 'Cinturões de asteroides'],
				text: [
					'B adds a rocky or icy belt. Drag it to change its radius. The game only accepts belts around the center, so around a loose star the export makes a ring of real asteroids.',
					'B adiciona um cinturão rochoso ou gelado. Arraste pra mudar o raio. O jogo só aceita cinturões em volta do centro, então em volta de uma estrela solta a exportação faz um anel de asteroides de verdade.',
				],
			},
			{
				title: ['Random', 'Aleatório'],
				text: [
					'R rerolls the whole system. It can bring companion stars with their own planets, special worlds, rows of asteroids, living moons, pre-FTL civilizations and megastructures at any stage. A system with a home world always keeps one. Some of it needs a DLC, and the panel of the item tells you which one.',
					'R sorteia o sistema inteiro de novo. Podem vir estrelas companheiras com os próprios planetas, mundos especiais, fileiras de asteroides, luas habitáveis, civilizações pré-FTL e megaestruturas em qualquer estágio. Um sistema com mundo natal sempre continua com um. Algumas coisas precisam de DLC, e o painel do item avisa qual.',
				],
			},
			{
				title: ['Duplicate', 'Duplicar'],
				text: [
					'Select an item and press Duplicate or Ctrl+D to copy it. See the guide on building large systems for more.',
					'Selecione um item e aperte Duplicar ou Ctrl+D pra copiar. Veja mais no guia de sistemas grandes.',
				],
			},
		],
		link: {
			label: ['Open System Forge', 'Abrir o System Forge'],
			to: { kind: 'forge', panel: 'system' },
		},
	},
	{
		id: 'separate_orbits',
		scene: 'kaleidoscopic_lights',
		section: SYSTEMS,
		title: [
			'Binary and trinary systems with separate orbits',
			'Sistemas binários e trinários com órbitas separadas',
		],
		intro: [
			'Each star can have its own planets, far from the center, like the binary and trinary systems of the game.',
			'Cada estrela pode ter os próprios planetas, longe do centro, como os sistemas binários e trinários do jogo.',
		],
		items: [
			{
				title: [
					'Planets around another star',
					'Planetas em volta de outra estrela',
				],
				text: [
					'Click a star and use the Put in orbit of this star buttons in its panel to add planets, other stars, belts and megastructures around it. With the star selected, the buttons above the map do the same. Drag the star to any corner and everything around it moves along. A loose star has no orbit line.',
					'Clique numa estrela e use os botões Colocar em órbita desta estrela, no painel dela, pra adicionar planetas, outras estrelas, cinturões e megaestruturas em volta. Com a estrela selecionada, os botões em cima do mapa fazem o mesmo. Arraste a estrela pra qualquer canto e tudo em volta dela vai junto. Uma estrela solta não tem linha de órbita.',
				],
			},
			{
				title: ['Orbits around', 'Orbita em volta de'],
				text: [
					'Any item has this field in its panel: the center, the main star, a companion star or even another planet. The item stays where it is and only changes what it orbits. Select several with Ctrl+click to change them together.',
					'Todo item tem esse campo no painel: o centro, a estrela principal, uma companheira ou até outro planeta. O item fica onde está e só muda o que ele orbita. Selecione vários com Ctrl+clique pra mudar todos juntos.',
				],
			},
			{
				title: [
					'Main star out of the center',
					'Estrela principal fora do centro',
				],
				text: [
					'Drag the main star to leave the center empty. The orbits around the center stay there, so two stars can share planets that circle both. To take those orbits with the star, use Tie the center orbits to this star.',
					'Arraste a estrela principal pra deixar o centro vazio. As órbitas do centro ficam lá, então duas estrelas podem dividir planetas que giram em volta das duas. Pra levar essas órbitas com a estrela, use Prender as órbitas do centro nesta estrela.',
				],
			},
			{
				title: ['Trinary systems', 'Sistemas trinários'],
				text: [
					'Add two companion stars and put each one where you want. Duplicating a star copies its planets too, which is a fast way to start the third one. To link a star to another, choose the other star in Orbits around: the orbit line appears and they move together.',
					'Adicione duas estrelas companheiras e coloque cada uma onde quiser. Duplicar uma estrela copia os planetas dela também, o que é um jeito rápido de começar a terceira. Pra ligar uma estrela a outra, escolha a outra em Orbita em volta de: a linha da órbita aparece e elas se movem juntas.',
				],
			},
			{
				title: ['Removing a star', 'Apagar uma estrela'],
				text: [
					'Its planets are not deleted. They stay in place and orbit what the star was orbiting.',
					'Os planetas dela não são apagados. Eles ficam no lugar e passam a orbitar o que a estrela orbitava.',
				],
			},
		],
		tips: [
			[
				'In the game, a planet that orbits another planet stays in the right place, but its orbit line is drawn around the star. For a real satellite, use a moon.',
				'No jogo, um planeta que orbita outro planeta fica no lugar certo, mas a linha da órbita aparece em volta da estrela. Pra um satélite de verdade, use uma lua.',
			],
			[
				'Ring worlds always circle the center of the system, because the game turns their sections toward it.',
				'Mundos-anel sempre ficam em volta do centro do sistema, porque o jogo vira as seções deles pra lá.',
			],
			[
				'A complete ring world can circle the whole system. The exported mod resizes its sections to close at any orbit, but the .txt file alone keeps the normal size.',
				'Um mundo-anel completo pode cercar o sistema inteiro. O mod exportado ajusta as seções pra fechar em qualquer órbita, mas o arquivo .txt sozinho mantém o tamanho normal.',
			],
		],
		link: {
			label: ['Open System Forge', 'Abrir o System Forge'],
			to: { kind: 'forge', panel: 'system' },
		},
	},
	{
		id: 'large_systems',
		scene: 'star_chart',
		section: SYSTEMS,
		title: ['Building large systems', 'Montando sistemas grandes'],
		intro: [
			'Copy items and work on many of them at once in System Forge, instead of placing one by one.',
			'Copie itens e mexa em vários de uma vez no System Forge, em vez de colocar um por um.',
		],
		items: [
			{
				title: ['Duplicate an item', 'Duplicar um item'],
				text: [
					'Click a planet, star, belt or megastructure, then press Duplicate in its panel or Ctrl+D. The copy keeps the class, size, ring and moons.',
					'Clique num planeta, estrela, cinturão ou megaestrutura e aperte Duplicar no painel dele ou Ctrl+D. A cópia mantém a classe, o tamanho, o anel e as luas.',
				],
			},
			{
				title: ['Fill an orbit', 'Encher uma órbita'],
				text: [
					'Each copy goes to the next free spot on the same orbit and is already selected, so keep pressing Ctrl+D. When the orbit is full, the next copy goes a little further out.',
					'Cada cópia vai pro próximo lugar livre da mesma órbita e já fica selecionada, então continue apertando Ctrl+D. Quando a órbita enche, a próxima cópia vai um pouco mais pra fora.',
				],
			},
			{
				title: ['Select several', 'Selecionar vários'],
				text: [
					'Ctrl+click adds or removes items from the selection. Then drag one to move them all, press Ctrl+D to copy them all or Delete to remove them all. Click an empty area to clear the selection.',
					'Ctrl+clique adiciona ou tira itens da seleção. Depois arraste um pra mover todos, aperte Ctrl+D pra copiar todos ou Delete pra apagar todos. Clique num espaço vazio pra limpar a seleção.',
				],
			},
			{
				title: ['Select by type or orbit', 'Selecionar por tipo ou órbita'],
				text: [
					'Select an item and press Same type to pick everything of that class in the system, or Same orbit to pick everything on its orbit, including structures attached to those planets. The number shows how many items will be selected.',
					'Selecione um item e aperte Mesmo tipo pra pegar tudo daquela classe no sistema, ou Mesma órbita pra pegar tudo que está na órbita dele, incluindo as estruturas presas nesses planetas. O número mostra quantos itens vão ser selecionados.',
				],
			},
			{
				title: ['Planets with megastructures', 'Planetas com megaestruturas'],
				text: [
					'Select the planet and its structure together, and the copied structure goes on the copied planet. A structure copied alone goes to the next planet or star that accepts it.',
					'Selecione o planeta junto com a estrutura dele, e a estrutura copiada vai no planeta copiado. Uma estrutura copiada sozinha vai pro próximo planeta ou estrela que aceita ela.',
				],
			},
			{
				title: ['Moons and belts', 'Luas e cinturões'],
				text: [
					'Each moon has its own duplicate button in the Moons list. A copied belt goes a little further out.',
					'Cada lua tem um botão de duplicar na lista de Luas. A cópia de um cinturão fica um pouco mais pra fora.',
				],
			},
		],
		tips: [
			[
				'The copy of a home world is a normal planet, because a system has only one home world.',
				'A cópia de um mundo natal é um planeta comum, porque um sistema só tem um mundo natal.',
			],
			[
				'Ctrl+Z undoes copies. Copies made very quickly are undone together.',
				'Ctrl+Z desfaz as cópias. Cópias feitas muito rápido são desfeitas juntas.',
			],
			[
				'When an orbit has many equal planets, only one shows its name, to keep the map readable.',
				'Quando uma órbita tem muitos planetas iguais, só um mostra o nome, pra não embolar o mapa.',
			],
		],
		link: {
			label: ['Open System Forge', 'Abrir o System Forge'],
			to: { kind: 'forge', panel: 'system' },
		},
	},
	{
		id: 'home_world',
		scene: 'colony_settlement',
		section: SYSTEMS,
		title: ['Home systems', 'Sistemas natais'],
		intro: [
			'A design with a home world can be the starting system of an empire.',
			'Um projeto com mundo natal pode ser o sistema inicial de um império.',
		],
		items: [
			{
				title: ['Home world', 'Mundo natal'],
				text: [
					'Tick Home world on a planet. It uses the ideal class of the species that spawns there and gets the normal starting buildings and resources. If you pick another class after that, such as Gaia, the empire starts on the class you picked.',
					'Marque Mundo natal num planeta. Ele usa a classe ideal da espécie que nascer ali e recebe os prédios e recursos iniciais normais. Se depois disso você escolher outra classe, como Gaia, o império começa na classe que você escolheu.',
				],
			},
			{
				title: ['Do not forget it', 'Não esqueça dele'],
				text: [
					'A design on a spawn point without a home world is replaced by a random starting system in the game. Export warns you when that happens.',
					'Um projeto num ponto de spawn sem mundo natal é trocado pelo jogo por um sistema inicial aleatório. A exportação avisa quando isso acontece.',
				],
			},
			{
				title: ['Put it on a spawn', 'Coloque num spawn'],
				text: [
					'Assign the design to a system marked as a spawn (P in the Tweak step), otherwise no empire starts there.',
					'Aplique o projeto num sistema marcado como spawn (P na etapa Ajustar), senão nenhum império começa ali.',
				],
			},
		],
	},
	{
		id: 'megastructures',
		scene: 'megastructure_construction',
		section: SYSTEMS,
		title: ['Megastructures and habitats', 'Megaestruturas e habitats'],
		intro: [
			'Put the megastructures of the game in your star systems. They start without an owner, and whoever claims the system gets them.',
			'Coloque as megaestruturas do jogo nos seus sistemas estelares. Elas começam sem dono, e quem dominar o sistema fica com elas.',
		],
		items: [
			{
				title: ['Adding one', 'Como adicionar'],
				text: [
					'Click Megastructure or press M, then pick the type. Some float freely and can be dragged. Others stay on a star or planet: drag them onto another one or pick it in Location. A complete habitat can also be dragged around its planet. Ctrl+D duplicates the selected one.',
					'Clique em Megaestrutura ou aperte M e escolha o tipo. Algumas ficam soltas e podem ser arrastadas. Outras ficam numa estrela ou planeta: arraste até outro ou escolha em Local. Um habitat completo também pode ser arrastado em volta do planeta. Ctrl+D duplica a selecionada.',
				],
			},
			{
				title: ['Large ones', 'As grandes'],
				text: [
					'Ring World, Dyson Sphere, Matter Decompressor, Quantum Catapult, Science Nexus, Sentry Array, Mega Shipyard, Gateway, Grand Archive, Shroud Seal and more. The Matter Decompressor needs a black hole and the Quantum Catapult needs a neutron star or pulsar.',
					'Mundo Anel, Esfera de Dyson, Descompressor de Matéria, Catapulta Quântica, Nexus Científico, Rede de Sentinelas, Megaestaleiro, Portal, Grande Arquivo, Selo da Mortalha e outras. O Descompressor de Matéria precisa de um buraco negro, e a Catapulta Quântica precisa de uma estrela de nêutrons ou pulsar.',
				],
			},
			{
				title: ['Medium and small ones', 'As médias e pequenas'],
				text: [
					'Habitat, Orbital Ring, Arc Furnace and Dyson Swarm. The Arc Furnace only goes on a molten planet, and the Orbital Ring can only start ruined.',
					'Habitat, Anel Orbital, Fornalha de Arco e Enxame de Dyson. A Fornalha de Arco só vai em planeta derretido, e o Anel Orbital só pode começar arruinado.',
				],
			},
			{
				title: ['Ruins and endgame', 'Ruínas e fim de jogo'],
				text: [
					'The ruined Synaptic Lathe and the shattered Behemoth eggs are scenery, because the game cannot repair them. The Horizon Needle is scenery too, because the finished one needs an owner. The Aetherophasic Engine belongs to the end of the game, so read the yellow warning before using it. The reroll never adds those two.',
					'O Torno Sináptico em ruínas e os ovos de Behemoth quebrados são cenário, porque o jogo não tem como consertar. A Agulha do Horizonte também é cenário, porque a pronta precisa de dono. O Motor Etérico é de fim de jogo, então leia o aviso amarelo antes de usar. O sorteio nunca coloca esses dois.',
				],
			},
			{
				title: ['Stage', 'Estágio'],
				text: [
					'Choose how it starts: ruined, at one of the construction stages or complete. Each type lists only the stages it has in the game.',
					'Escolha como ela começa: arruinada, num dos estágios de construção ou completa. Cada tipo mostra só os estágios que tem no jogo.',
				],
			},
		],
		tips: [
			[
				'Many megastructures need a DLC. A yellow warning tells you which one.',
				'Muitas megaestruturas precisam de uma DLC. Um aviso amarelo mostra qual.',
			],
		],
		link: {
			label: ['Open System Forge', 'Abrir o System Forge'],
			to: { kind: 'forge', panel: 'system' },
		},
	},
	{
		id: 'pre_ftl',
		scene: 'pre_ftl_medieval',
		section: SYSTEMS,
		title: ['Pre-FTL civilizations', 'Civilizações pré-FTL'],
		intro: [
			'Give a planet or moon its own civilization that has not left its world yet.',
			'Dê a um planeta ou lua uma civilização própria que ainda não saiu do seu mundo.',
		],
		items: [
			{
				title: ['Where it goes', 'Onde colocar'],
				text: [
					'Select a planet and tick Pre-FTL civilization. For a moon, the option shows up below it in the Moons list. The world must be habitable and cannot be the home world.',
					'Selecione um planeta e marque Civilização pré-FTL. Pra uma lua, a opção aparece embaixo dela na lista de Luas. O mundo precisa ser habitável e não pode ser o mundo natal.',
				],
			},
			{
				title: ['Age and names', 'Era e nomes'],
				text: [
					'Pick one of the 10 ages, from the Stone Age to the Early Space Age, or leave it random. Names left empty are picked by the game.',
					'Escolha uma das 10 eras, da Idade da Pedra ao Início da Era Espacial, ou deixe aleatória. Nomes em branco são sorteados pelo jogo.',
				],
			},
			{
				title: ['Government and ideology', 'Governo e ideologia'],
				text: [
					'Ideology follows the 3 point rule of the game: a normal ethic costs 1 and a fanatic one costs 2. Hive mind replaces both choices.',
					'A ideologia segue a regra de 3 pontos do jogo: uma ética normal custa 1 e uma fanática custa 2. Mente coletiva substitui as duas escolhas.',
				],
			},
			{
				title: ['Origin', 'Origem'],
				text: [
					'Standard, Mechanists or Subterranean. The last two start at the Industrial Age at least, unless it is a hive mind.',
					'Padrão, Mecanicistas ou Subterrânea. As duas últimas começam no mínimo na Era Industrial, a não ser que seja mente coletiva.',
				],
			},
		],
		tips: [
			[
				'Hive mind needs Utopia, Mechanists needs First Contact, and Subterranean needs First Contact and Overlord.',
				'Mente coletiva precisa da Utopia, Mecanicistas precisa da First Contact, e Subterrânea precisa da First Contact e da Overlord.',
			],
			[
				'The look and traits of the species are picked by the game.',
				'A aparência e os traços da espécie são sorteados pelo jogo.',
			],
		],
		link: {
			label: ['Open System Forge', 'Abrir o System Forge'],
			to: { kind: 'forge', panel: 'system' },
		},
	},
	{
		id: 'use_designs',
		scene: 'binary_stars',
		section: SYSTEMS,
		title: ['Using your designs on the map', 'Usando seus projetos no mapa'],
		intro: [
			'Designs are saved inside the project and go into the exported mod automatically.',
			'Os projetos ficam salvos dentro do projeto e vão pro mod exportado automaticamente.',
		],
		items: [
			{
				title: ['From the map', 'Pelo mapa'],
				text: [
					'In the Tweak step, right-click a system and choose Design in System Forge. Then click Use on system.',
					'Na etapa Ajustar, clique com o botão direito num sistema e escolha Projetar no System Forge. Depois clique em Usar no sistema.',
				],
			},
			{
				title: ['From the details', 'Pelos detalhes'],
				text: [
					'Open System Details and pick the design under Custom system. The same design can be used on many systems.',
					'Abra os Detalhes do Sistema e escolha o projeto em Sistema personalizado. O mesmo projeto pode ser usado em vários sistemas.',
				],
			},
			{
				title: ['Solar System Editor files', 'Arquivos do Solar System Editor'],
				text: [
					'Import .txt initializer files from the Stellaris Solar System Editor or from other mods to keep editing them here.',
					'Importe arquivos .txt de inicializadores do Stellaris Solar System Editor ou de outros mods pra continuar editando aqui.',
				],
			},
			{
				title: ['Share a system', 'Compartilhar um sistema'],
				text: [
					'Download all (.txt) also saves the megastructures, rings and native civilizations. Import the file in another project to get the same systems back.',
					'Baixar todos (.txt) também guarda as megaestruturas, os anéis e as civilizações nativas. Importe o arquivo em outro projeto pra ter os mesmos sistemas de volta.',
				],
			},
		],
	},
	{
		id: 'export',
		scene: 'busy_spaceport',
		section: SHARE,
		title: ['Exporting your mod', 'Exportando seu mod'],
		intro: [
			'Export (Ctrl+E) builds a zip with everything in place: descriptor, map, your systems and the icon.',
			'Exportar (Ctrl+E) gera um zip com tudo no lugar: descritor, mapa, seus sistemas e o ícone.',
		],
		items: [
			{
				title: ['Mod details', 'Dados do mod'],
				text: [
					'Set the name, version, description, tags and icon of the mod. They are saved with the project for the next export.',
					'Defina nome, versão, descrição, tags e ícone do mod. Eles ficam salvos no projeto pra próxima exportação.',
				],
			},
			{
				title: ['Icon', 'Ícone'],
				text: [
					'Use the picture of your map or upload your own image. It is cropped to a square and shown in the launcher and the Workshop.',
					'Use a imagem do seu mapa ou envie a sua. Ela é cortada em quadrado e aparece no launcher e na Oficina.',
				],
			},
			{
				title: ['Other files', 'Outros arquivos'],
				text: [
					'You can also download only the map .txt, a project backup .json or a map picture in several styles.',
					'Também dá pra baixar só o .txt do mapa, um backup .json do projeto ou uma imagem do mapa em vários estilos.',
				],
			},
		],
		link: {
			label: ['Open Export', 'Abrir Exportar'],
			to: { kind: 'forge', panel: 'export' },
		},
	},
	{
		id: 'reopen',
		scene: 'space_station',
		section: SHARE,
		title: ['Updating a mod you made', 'Atualizando um mod que você fez'],
		intro: [
			'Mods exported by Stellar Forge carry the whole project inside, so you can open them again later.',
			'Os mods exportados pelo Stellar Forge levam o projeto inteiro dentro, então dá pra abrir de novo depois.',
		],
		items: [
			{
				title: ['Open the zip', 'Abra o zip'],
				text: [
					'Use Project → Open mod (.zip) and choose the zip you exported. The painting, systems, designs and mod details come back.',
					'Use Projeto → Abrir mod (.zip) e escolha o zip que você exportou. A pintura, os sistemas, os projetos e os dados do mod voltam.',
				],
			},
			{
				title: ['Older or other mods', 'Mods antigos ou de outros'],
				text: [
					'Zips without the project inside are rebuilt from the map file and the system initializers.',
					'Zips sem o projeto dentro são reconstruídos a partir do arquivo do mapa e dos inicializadores de sistema.',
				],
			},
			{
				title: ['New version', 'Versão nova'],
				text: [
					'Raise the version number before exporting again, then replace the old files in your mod folder.',
					'Aumente o número da versão antes de exportar de novo e substitua os arquivos antigos na pasta de mods.',
				],
			},
		],
	},
	{
		id: 'save',
		scene: 'outpost',
		section: SHARE,
		title: [
			'Importing a galaxy from a save',
			'Importando a galáxia de um save',
		],
		intro: [
			'Loved the map of a campaign? Turn its galaxy into a project and make it a fixed map.',
			'Gostou do mapa de uma campanha? Transforme a galáxia num projeto e faça dela um mapa fixo.',
		],
		items: [
			{
				title: ['Where saves are', 'Onde ficam os saves'],
				text: [
					'Documents/Paradox Interactive/Stellaris/save games, one folder per campaign. Pick any .sav file.',
					'Documentos/Paradox Interactive/Stellaris/save games, uma pasta por campanha. Escolha qualquer arquivo .sav.',
				],
			},
			{
				title: ['What comes in', 'O que vem junto'],
				text: [
					'Systems, names, hyperlanes, wormholes and nebulas. Empire capitals can become spawn points and special systems like Sol can be kept.',
					'Sistemas, nomes, hiperpistas, wormholes e nebulosas. As capitais dos impérios podem virar spawns e sistemas especiais como Sol podem ser mantidos.',
				],
			},
			{
				title: ['Private', 'Privado'],
				text: [
					'The save is read in your browser and never uploaded.',
					'O save é lido no seu navegador e nunca é enviado pra internet.',
				],
			},
		],
		link: {
			label: ['Import a save', 'Importar um save'],
			to: { kind: 'forge', panel: 'save' },
		},
	},
	{
		id: 'troubleshooting',
		scene: 'debris',
		section: HELP,
		title: ['Something went wrong', 'Algo deu errado'],
		intro: [
			'The most common problems and how to fix them.',
			'Os problemas mais comuns e como resolver.',
		],
		items: [
			{
				title: ['The galaxy does not show up', 'A galáxia não aparece'],
				text: [
					'Check that Paint a Galaxy is enabled and that you chose the Elliptical shape. Your galaxy is in the size list.',
					'Confira se o Paint a Galaxy está ativo e se você escolheu o formato Elliptical. Sua galáxia fica na lista de tamanhos.',
				],
			},
			{
				title: ['The game crashes on start', 'O jogo fecha ao começar'],
				text: [
					'Try fewer stars or fewer AI empires than the Max Safe AI Empires value. Very big maps need a star names mod.',
					'Tente menos estrelas ou menos impérios de IA que o valor Máx. de Impérios IA Seguros. Mapas muito grandes precisam de um mod de nomes de estrelas.',
				],
			},
			{
				title: [
					'Empires spawn in odd places',
					'Impérios nascem em lugares estranhos',
				],
				text: [
					'Mark more spawn points (P in Tweak) or regenerate spawns in the Generate step.',
					'Marque mais pontos de spawn (P em Ajustar) ou gere os spawns de novo na etapa Gerar.',
				],
			},
		],
		link: {
			label: ['Ask on Discord', 'Perguntar no Discord'],
			to: { kind: 'url', url: 'https://discord.gg/s3EbgNSsJW' },
		},
	},
	{
		id: 'shortcuts',
		scene: 'clocks',
		section: HELP,
		title: ['Keyboard shortcuts', 'Atalhos de teclado'],
		intro: [
			'Almost everything has a key. Press ? inside the Forge to see all of them.',
			'Quase tudo tem um atalho. Aperte ? dentro do Forge pra ver todos.',
		],
		items: [
			{
				title: ['Most used', 'Mais usados'],
				text: [
					'Ctrl+K commands · Ctrl+Z undo · Ctrl+G generate all · Ctrl+E export · Alt+1/2/3 steps · Alt+S System Forge · Alt+L layers · T text.',
					'Ctrl+K comandos · Ctrl+Z desfazer · Ctrl+G gerar tudo · Ctrl+E exportar · Alt+1/2/3 etapas · Alt+S System Forge · Alt+L camadas · T texto.',
				],
			},
			{
				title: ['In System Forge', 'No System Forge'],
				text: [
					'WASD move · P planet · B belt · M megastructure · R reroll · Ctrl+D duplicate · Ctrl+click select several · Delete remove · Ctrl+Z undo · Ctrl+Y redo.',
					'WASD se locomover · P planeta · B cinturão · M megaestrutura · R sortear · Ctrl+D duplicar · Ctrl+clique selecionar vários · Delete remover · Ctrl+Z desfazer · Ctrl+Y refazer.',
				],
			},
		],
		link: {
			label: ['See all shortcuts', 'Ver todos os atalhos'],
			to: { kind: 'forge', panel: 'shortcuts' },
		},
	},
];
