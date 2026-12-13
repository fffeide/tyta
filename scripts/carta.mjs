// Carta de Tyta Patisserie (by Su Fernández, Núñez).
// Armada con lo que publica su web (pavlovas, macarons, Cajas de Felicidad) y su Instagram ("Patisserie & Cafetería").
// No hay precios publicados: todos van en null ("Consultar") hasta que Su pase la lista. Los sabores también se completan con ella.
// Para cargar un precio: poné el número en pesos en `price` y corré `node scripts/apply-carta.mjs`.
// NO cambiar los `id`: los usan la comanda guardada, los destacados, el asistente y el QA.
const P = null; // precio pendiente

const it = (id, name, desc = '', price = P, tag = '') => ({ id, name, price, desc, tag });

export const MENU = [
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
  // Cafetería: lista típica de café para llevar. Confirmar con Su qué sirven.
  { cat: 'Cafetería', items: [
    it('cafe', 'Café', 'Espresso.'),
    it('cafe-doble', 'Café doble', ''),
    it('cafe-leche', 'Café con leche', ''),
    it('cortado', 'Cortado', ''),
    it('capuccino', 'Capuccino', ''),
    it('te', 'Té', ''),
  ]},
];
