/* Carta de Cómic. Textos y precios copiados de burguercomic.com.
   Para cambiar un precio basta con editar su número aquí. */

/* Pedidos por la web: false = web informativa (sin cesta, sin panel y sin mencionarlos en la oferta).
   Con true vuelve todo el sistema de demostración. */
const PEDIDOS = false;

const LOCAL = {
  telefono: '983 80 21 20',
  email: 'info@burguercomic.com',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Calle+Lobato+1+47400+Medina+del+Campo',
  cerrado: 2, // martes
  // Horario de cocina. La web actual solo dice "a partir de las 19:00":
  // el cierre de la noche (23:00) es una suposición que hay que confirmar.
  turnos: [[13, 16], [19, 23]],
};

/* Datos de quien vende la propuesta. Si se dejan vacíos, no se muestran. */
const VENDEDOR = { nombre: '', telefono: '', email: '', precioWeb: '', precioPedidos: '' };

/* clave: [nombre, se puede quitar] */
const ING = {
  carne: ['Carne'], pollo: ['Pollo'], lechuga: ['Lechuga', 1], tomate: ['Tomate', 1], cebolla: ['Cebolla', 1],
  pepinillo: ['Pepinillo', 1], beicon: ['Beicon', 1], queso: ['Queso', 1], york: ['Jamón york', 1], mahonesa: ['Mahonesa', 1],
  rosa: ['Salsa rosa', 1], barbacoa: ['Salsa barbacoa', 1], gaucha: ['Salsa gaucha', 1], roquefort: ['Salsa roquefort', 1],
  cesar: ['Salsa césar', 1], alioli: ['Ali oli', 1], brava: ['Salsa brava', 1], pina: ['Piña', 1], huevo: ['Huevo frito', 1], duro: ['Huevo duro', 1],
  esparrago: ['Espárrago', 1], cangrejo: ['Cangrejo', 1], atun: ['Atún'], zanahoria: ['Zanahoria', 1], picatostes: ['Picatostes', 1],
  frita: ['Cebolla frita', 1], tortilla: ['Tortilla francesa'], serrano: ['Jamón serrano'], calamares: ['Calamares'], lomo: ['Lomo'],
  pimiento: ['Pimientos', 1], picadillo: ['Picadillo'], chorizo: ['Chorizo'], ternera: ['Ternera'], sepia: ['Sepia'], bolonesa: ['Carne boloñesa'],
  solomillo: ['Solomillo'], frankfurt: ['Salchicha frankfurt'], nuggets: ['Nuggets de pollo'], patatas: ['Patatas fritas'], rollitos: ['Rollitos de jamón y queso'],
  ensalada: ['Ensalada'], pincho: ['Pincho moruno'], escalope: ['Escalope'], bistec: ['Bistec de ternera'], ensaladilla: ['Ensaladilla'],
  merluza: ['Merluza empanada'], chispas: ['Chispas de jamón y queso'], langostinos: ['Langostinos'], gajo: ['Patatas gajo'],
};

/* Si alguien busca "sin huevo" también hay que apartar lo que lo suele llevar dentro. */
const IMPLICA = {
  huevo: ['huevo', 'duro', 'tortilla', 'mahonesa', 'alioli', 'rosa', 'cesar', 'ensaladilla'],
  queso: ['queso', 'roquefort', 'cesar', 'rollitos', 'chispas'],
  cebolla: ['cebolla', 'frita', 'ensalada'], tomate: ['tomate', 'ensalada', 'bolonesa'],
  mahonesa: ['mahonesa', 'alioli', 'rosa', 'ensaladilla'], lechuga: ['lechuga', 'ensalada'],
  jamon: ['york', 'serrano', 'rollitos', 'chispas'], pollo: ['pollo', 'nuggets'],
};

const CATS = [
  ['hamburguesas', 'Hamburguesas', '#F6C48A', 'También en pan gallego (+1,10 €) o chapata (+1,20 €).'],
  ['combinados', 'Platos combinados', '#F8E98F', 'Pídelos por su número.'],
  ['perritos', 'Perritos calientes', '#C3EE5A', ''],
  ['sandwiches', 'Sándwiches', '#F5C6F2', ''],
  ['baguettes', 'Baguettes', '#FFA98A', 'También en chapata (+1,00 €) o en pan sin gluten (+2,00 €).'],
  ['raciones', 'Raciones', '#AEEFC5', ''],
  ['ensaladas', 'Ensaladas', '#D2F3A0', ''],
  ['salsas', 'Salsas', '#FBD3CB', 'Cada una, 0,50 €.'],
  ['postres', 'Postres', '#D9D49B', 'Pregunta en el local por el precio.'],
];

const PANES = {
  hamburguesas: [['Pan normal', 0, 'burger'], ['Pan gallego', 1.1, 'gallego'], ['Chapata', 1.2, 'chapata']],
  baguettes: [['Baguette', 0, 'baguette'], ['Chapata', 1, 'chapata'], ['Pan sin gluten', 2, 'baguette']],
};
const SALSAS = [['Mahonesa', 'mahonesa'], ['Ali oli', 'alioli'], ['Barbacoa', 'barbacoa'], ['Brava', 'brava'], ['Gaucha', 'gaucha'], ['Rosa', 'rosa'], ['Roquefort', 'roquefort'], ['César', 'cesar']];

/* id, categoría, nombre, descripción, precio, ingredientes, elección [título, [[texto, clave, suplemento]]] */
const CARTA = [];
const poner = (cat, filas) => filas.forEach(([nombre, desc, precio, ing, elige, extra], i) =>
  CARTA.push({ id: cat + (i + 1), cat, nombre, desc, precio, ing: ing.split(' ').filter(Boolean), elige, num: null, ...extra }));

poner('hamburguesas', [
  ['Normal', 'Lechuga, tomate, cebolla y carne.', 3.9, 'lechuga carne tomate cebolla'],
  ['Queso', 'Lechuga, tomate, cebolla, queso y carne.', 4.3, 'lechuga carne queso tomate cebolla'],
  ['Doble', 'Lechuga, tomate, cebolla y dos piezas de carne.', 6, 'lechuga carne carne tomate cebolla'],
  ['Doble con queso', 'Lechuga, tomate, cebolla, doble de queso y de carne.', 6.8, 'lechuga carne queso carne queso tomate cebolla'],
  ['Barbacoa', 'Lechuga, tomate, cebolla, beicon, carne y salsa barbacoa o gaucha.', 4.6, 'lechuga carne beicon tomate cebolla *', ['Salsa', [['Barbacoa', 'barbacoa'], ['Gaucha', 'gaucha']]]],
  ['Gaucha', 'Lechuga, tomate, cebolla, beicon, carne y salsa gaucha.', 4.6, 'lechuga carne beicon tomate cebolla gaucha'],
  ['Tropical', 'Lechuga, piña, carne y salsa rosa.', 5.1, 'lechuga carne pina rosa'],
  ['Especial COMIC', 'Lechuga, tomate, cebolla, pepinillo, beicon, queso, jamón york, carne y mahonesa.', 5.6, 'lechuga carne queso beicon york tomate cebolla pepinillo mahonesa'],
  ['Chicken', 'Lechuga, tomate, cebolla, pepinillo, pollo y mahonesa.', 4.5, 'lechuga pollo tomate cebolla pepinillo mahonesa'],
  ['Chicken especial COMIC', 'Lechuga, tomate, cebolla, pepinillo, beicon, queso, jamón york, pollo y mahonesa.', 5.6, 'lechuga pollo queso beicon york tomate cebolla pepinillo mahonesa'],
]);
poner('combinados', [
  ['Huevos, beicon y patatas fritas', '', 5.5, 'huevo beicon patatas'],
  ['Huevos, rollitos de jamón y queso y patatas fritas', '', 7, 'huevo rollitos patatas'],
  ['Lomo adobado, huevos, ensalada y patatas fritas', '', 8.5, 'lomo huevo ensalada patatas'],
  ['Jamón serrano, pincho moruno, huevos y patatas fritas', '', 8.5, 'serrano pincho huevo patatas'],
  ['Escalope de pollo, huevo, chorizo y patatas fritas', '', 9, 'escalope huevo chorizo patatas', null, { tags: 'pollo' }],
  ['Bistec de ternera, pimientos, ensaladilla y patatas fritas', '', 9.7, 'bistec pimiento ensaladilla patatas'],
  ['Solomillo de cerdo, huevos, ensalada y patatas fritas', '', 9.7, 'solomillo huevo ensalada patatas'],
  ['Escalope de ternera, huevo, tomate y patatas fritas', '', 9.7, 'escalope huevo tomate patatas'],
  ['Bistec de ternera, huevo, calamares y patatas fritas', '', 11.7, 'bistec huevo calamares patatas'],
  ['Bistec de ternera, sepia y ensalada', '', 11, 'bistec sepia ensalada'],
  ['Merluza empanada, calamares, ensalada y patatas fritas', '', 10, 'merluza calamares ensalada patatas', null, { tags: 'pescado' }],
  ['Menú infantil', 'Salchicha frankfurt, huevo frito y patatas.', 5, 'frankfurt huevo patatas', null, { tags: 'niños niño' }],
].map((f, i) => { if (i < 11) f[5] = { ...f[5], num: i + 1 }; return f; }));
poner('perritos', [
  ['Perrito', '', 3, 'frankfurt'],
  ['Perrito especial COMIC', 'Salchicha, jamón york y queso.', 3.8, 'york queso frankfurt'],
]);
poner('sandwiches', [
  ['Mixto', 'Jamón york y queso.', 3, 'york queso'],
  ['Mixto con huevo', 'Jamón york, queso y huevo frito.', 4, 'york queso huevo'],
  ['Americano', 'Beicon y huevo frito.', 4, 'beicon huevo'],
  ['Vegetal', 'Lechuga, tomate, espárrago, queso, huevo duro y mahonesa.', 4.5, 'lechuga tomate esparrago queso duro mahonesa'],
  ['Marinero', 'Lechuga, tomate, queso, cangrejo y salsa rosa.', 4.5, 'lechuga tomate queso cangrejo rosa'],
  ['Atún', 'Lechuga, tomate, huevo duro, atún y mahonesa.', 4.5, 'lechuga tomate duro atun mahonesa', null, { tags: 'pescado' }],
  ['De pollo', 'Lechuga, tomate, queso, pollo y mahonesa.', 4.8, 'lechuga tomate queso pollo mahonesa'],
  ['Especial COMIC', 'Lechuga, tomate, espárrago, huevo frito, jamón york, queso y mahonesa.', 5.6, 'lechuga tomate esparrago york queso huevo mahonesa'],
]);
poner('baguettes', [
  ['Atún, lechuga, huevo duro y mahonesa', '', 4.5, 'lechuga atun duro mahonesa', null, { tags: 'pescado' }],
  ['Tortilla francesa con jamón york o queso', '', 4.5, 'tortilla *', ['Con', [['Jamón york', 'york'], ['Queso', 'queso']]]],
  ['Cangrejo, lechuga, atún y salsa rosa', '', 4.5, 'lechuga atun cangrejo rosa', null, { tags: 'pescado' }],
  ['Beicon y queso', '', 4.5, 'beicon queso'],
  ['Jamón serrano, tomate untado y aceite de oliva', 'En chapata.', 5, 'tomate serrano', null, { pan: 'chapata' }],
  ['Pollo, lechuga, pepinillo y mahonesa', '', 4.5, 'lechuga pollo pepinillo mahonesa'],
  ['Calamares con mahonesa', '', 4.8, 'calamares mahonesa'],
  ['Lomo con queso o con pimientos', '', 4.5, 'lomo *', ['Con', [['Queso', 'queso'], ['Pimientos', 'pimiento']]]],
  ['Picadillo o chorizo frito', '', 4.7, '*', ['Elige', [['Picadillo', 'picadillo'], ['Chorizo frito', 'chorizo']]]],
  ['Ternera con salsa roquefort', '', 5.2, 'ternera roquefort'],
  ['Sepia a la plancha con mahonesa', '', 5.2, 'sepia mahonesa'],
  ['Carne boloñesa', '', 5.2, 'bolonesa'],
  ['Solomillo con salsa roquefort', '', 5.2, 'solomillo roquefort'],
  ['Frankfurt, queso y cebolla frita', '', 4.7, 'frankfurt queso frita'],
  ['Nuggets de pollo con mahonesa', '', 4.5, 'nuggets mahonesa'],
  ['Atún con pimientos del piquillo', '', 4.5, 'atun pimiento', null, { tags: 'pescado' }],
  ['Bocata pizza', 'De chorizo, atún, jamón o beicon.', 4, '*', ['De', [['Chorizo', 'chorizo'], ['Atún', 'atun'], ['Jamón', 'york'], ['Beicon', 'beicon']]]],
].map((f, i) => { if (i < 16) f[5] = { ...f[5], num: i + 1 }; return f; }));
poner('raciones', [
  ['Sepia a la plancha', 'Con mahonesa o ali oli.', 9.4, 'sepia sepia *', ['Salsa', [['Mahonesa', 'mahonesa'], ['Ali oli', 'alioli']]]],
  ['Calamares', '', 9, 'calamares calamares calamares calamares'],
  ['Nuggets de pollo', 'Con salsa a elegir.', 4.7, 'nuggets nuggets *', ['Salsa', SALSAS]],
  ['Chispas de jamón y queso', '', 4.7, 'chispas chispas chispas'],
  ['Brocheta de langostinos', '', 3, 'langostinos'],
  ['Pincho moruno', '', 3, 'pincho'],
  ['Huevos rotos', 'Con jamón serrano o chorizo.', 6.5, 'patatas huevo * patatas', ['Con', [['Jamón serrano', 'serrano'], ['Chorizo', 'chorizo']]]],
  ['Patatas fritas', 'Con salsa, 0,50 € más.', 2.4, 'patatas patatas *', ['Salsa', [['Sin salsa', ''], ...SALSAS.map(s => [...s, 0.5])]]],
  ['Patatas gajo', 'Con salsa a elegir.', 3.6, 'gajo gajo *', ['Salsa', SALSAS]],
]);
poner('ensaladas', [
  ['Ensalada normal', 'Lechuga, tomate y cebolla.', 3.5, 'lechuga tomate cebolla'],
  ['Ensalada mixta', 'Lechuga, tomate, cebolla, cangrejo, zanahoria, atún y espárragos.', 6, 'lechuga tomate cebolla cangrejo zanahoria atun esparrago', null, { tags: 'pescado' }],
  ['Ensalada rosa', 'Lechuga, zanahoria, huevo duro, piña, cangrejo y salsa rosa.', 6, 'lechuga zanahoria duro pina cangrejo rosa'],
  ['Ensalada césar', 'Lechuga, piña, pollo, picatostes y salsa césar.', 6, 'lechuga pina pollo picatostes cesar'],
]);
poner('salsas', SALSAS.map(([n, k]) => [n, '', 0.5, k]));
poner('postres', [
  ['Helados de Frigo', '', null, '', null, { dibujo: 'helado' }],
  ['Coulant', '', null, '', null, { dibujo: 'coulant', tags: 'chocolate' }],
  ['Flan', '', null, '', null, { dibujo: 'flan' }],
  ['Natillas', '', null, '', null, { dibujo: 'natillas' }],
]);
const porId = Object.fromEntries(CARTA.map(p => [p.id, p]));
