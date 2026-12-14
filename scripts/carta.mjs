// Carta de Tyta Patisserie (by Su Fernández, 11 de Septiembre 2451).
// Armada con lo que publica su web (pavlovas, macarons, Cajas de Felicidad) y con lo que muestran
// su ficha de Google Maps, sus fotos y las reseñas (dic. 2026): torta vasca, tarta de queso con frutos,
// tarta de chocolate, croissants, cookies, tostada con palta, brunch, jugo de naranja y café.
// Precios: solo los de Navidad, publicados en su Instagram. El resto va en null ("Consultar") hasta que Su pase la lista. Los sabores también se completan con ella.
// Para cargar un precio: poné el número en pesos en `price` y corré `node scripts/apply-carta.mjs`.
// NO cambiar los `id`: los usan la comanda guardada, los destacados, el asistente y el QA.
const P = null; // precio pendiente

const it = (id, name, desc = '', price = P, tag = '') => ({ id, name, price, desc, tag });

export const MENU = [
  // Navidad 2026: productos y precios del Instagram de Tyta (posteos del 9 al 12 de diciembre). Pedidos con 24/48 h de anticipación.
  { cat: 'Navidad', items: [
    it('mesa-navidad-grande', 'Mesa dulce navideña grande', 'Pan dulce grande de frutos secos, pan dulce chico de naranja y chocolate, grageas de chocolate (150 g), corona de adviento, 2 turrones y 8 macarons navideños.', 170000, 'Por encargo'),
    it('mesa-navidad-chica', 'Mesa dulce navideña chica', 'Pan dulce chico de frutos secos, pan dulce chico de naranja y chocolate, grageas de chocolate (150 g), corona de adviento, 2 turrones y 4 macarons navideños.', 125000, 'Por encargo'),
    it('pandulce-frutos-md', 'Pan dulce de frutos secos mediano', '', 28000, 'Por encargo'),
    it('pandulce-frutos-gr', 'Pan dulce de frutos secos grande', '', 42000, 'Por encargo'),
    it('pandulce-naranja-md', 'Pan dulce de naranja y chocolate mediano', '', 26000, 'Por encargo'),
    it('pandulce-naranja-gr', 'Pan dulce de naranja y chocolate grande', '', 40000, 'Por encargo'),
    it('corona-adviento', 'Corona de adviento', 'Brownie de chocolate con macarons.', P, 'Por encargo'),
    it('macarons-navidad', 'Macarons navideños', 'Caja de 8, con ganache de chocolate y dulce de leche.', P, 'Por encargo'),
    it('turron', 'Turrón de maní y chocolate', '', P, 'Por encargo'),
    it('grageas', 'Grageas de chocolate', '150 g, con almendras, avellanas y frutos rojos.', P, 'Por encargo'),
  ]},
  { cat: 'Tortas y tartas', items: [
    it('torta-vasca', 'Torta vasca', 'Cremosa por dentro y bien tostada por fuera.'),
    it('tarta-queso-frutos', 'Tarta de queso con frutos rojos', ''),
    it('tarta-chocolate', 'Tarta de chocolate', 'Chocolate intenso, crema y frambuesas.'),
    it('torta-chocolate', 'Torta de chocolate', ''),
    it('carrot-cake', 'Carrot cake', 'Con frosting de queso y nueces. Entera, por encargo.', P, 'Por encargo'),
  ]},
  { cat: 'Pavlovas', items: [
    it('pavlova-individual', 'Pavlova individual', 'Merengue crocante por fuera y suave por dentro, con crema y frutas.'),
    it('pavlova-grande', 'Pavlova para compartir', 'La misma pavlova en tamaño grande, para la mesa del domingo o un cumple. Consultá con anticipación.', P, 'Por encargo'),
  ]},
  { cat: 'Macarons', items: [
    it('macaron', 'Macaron', 'Unidad, sabores de la casa.'),
    it('macarons-6', 'Macarons x6', 'Caja de 6, sabores surtidos.'),
    it('macarons-12', 'Macarons x12', 'Caja de 12, sabores surtidos. Ideal para regalar.'),
  ]},
  { cat: 'Cajas de Felicidad', items: [
    it('caja-felicidad', 'Caja de Felicidad', 'Una selección dulce de la casa, armada por Su, lista para regalar.', P, 'Para regalar'),
  ]},
  { cat: 'Cafetería', items: [
    it('cafe', 'Café', 'Espresso.'),
    it('cafe-doble', 'Café doble', ''),
    it('cafe-leche', 'Café con leche', ''),
    it('cortado', 'Cortado', ''),
    it('capuccino', 'Capuccino', ''),
    it('te', 'Té', ''),
  ]},
  { cat: 'Para acompañar', items: [
    it('croissant', 'Croissant', ''),
    it('cookie', 'Cookie', ''),
  ]},
  { cat: 'Salado y brunch', items: [
    it('tostada-palta', 'Tostada con palta', ''),
    it('brunch', 'Brunch', 'Para quedarse un rato. Preguntanos qué trae hoy.'),
  ]},
  { cat: 'Jugos', items: [
    it('jugo-naranja', 'Jugo de naranja', 'Exprimido.'),
  ]},
];
