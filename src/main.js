import './style.css';
console.log("01-Poster-Capas. 02-Starter.");

/*
  EJERCICIO 01 · PÓSTER EN CAPAS (individual)

  Piso (mínimo para entregar):
    TODO 1 · El cursor custom va exacto a la posición del mouse.           ✔
    TODO 2 · El círculo sigue al cursor con interpolación.                 ✔
    TODO 3 · Decide el rango de cada capa en CAPAS.                        ✔
    TODO 4 · Cada capa se mueve con map() + interpolación.                 ✔

  Extensión 1 · Una capa además rota (usa "rotacion") y alguna se mueve al revés (rango negativo). ✔
  Extensión 2 · Cada capa con su propio "cof", para que lleguen a destiempo (overlap).             ✔

  60 fps: anima solo con transform.
*/

// Obtener referencias a los elementos del DOM ---------------------------------------------------------------
const normContainerX = document.getElementById("norm-x");
const normContainerY = document.getElementById("norm-y");

const cursor = document.getElementById("cursor");
const target = document.getElementById("target");
// -------------------------------------------------------------------------






// Definición de variables y constantes ---------------------------------------------------------------
let pointerData = {
  x: 0,
  y: 0
};

let normalizedPointer = {
  x: 0,
  y: 0
};

let targetPosition = {
  x: 0,
  y: 0
};

const COF = 0.12; // Coefficient of friction for the target (círculo) movement

// TODO 3 · Decide cuánto se mueve cada capa (en px).
// Extensión 1: capa-forma con rango negativo (movimiento inverso) y capa-titulo con rotación.
// Extensión 2: cof variado para generar desfasamiento (overlap) en el movimiento.
const CAPAS = [
  { id: "capa-fondo",   rango: { x: 8,   y: 8 },   rotacion: 0, cof: 0.05 }, // Fondo lejanísimo (lento)
  { id: "capa-forma",   rango: { x: -25, y: -25 }, rotacion: 0, cof: 0.07 }, // Se mueve en sentido inverso
  { id: "capa-detalle", rango: { x: 50,  y: 40 },  rotacion: 0, cof: 0.10 }, // Cascos (profundidad media)
  { id: "capa-titulo",  rango: { x: 90,  y: 60 },  rotacion: 5, cof: 0.15 }, // Título al frente con rotación
];

// A cada capa le agregamos su elemento y su posición actual (la que se interpola)
for (const capa of CAPAS) {
  capa.el = document.getElementById(capa.id);
  capa.actual = { x: 0, y: 0, r: 0 };
}
// -------------------------------------------------------------------------






// Funciones de utilidad ---------------------------------------------------------------
// map(): convierte un valor de un rango a otro
function map(valor, inMin, inMax, outMin, outMax) {
  const t = (valor - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}
// -------------------------------------------------------------------------






// Cursor / Pointer: leer y normalizar (solo en el evento) ---------------------------------------------------------------
function calculateNormalizedPointer() {
  normalizedPointer.x = (pointerData.x / window.innerWidth) * 2 - 1;   // -1 izquierda, 1 derecha
  normalizedPointer.y = -(pointerData.y / window.innerHeight) * 2 + 1; // -1 abajo, 1 arriba
}

function updateCursorPosition() {
  // TODO 1 · Mueve #cursor a la posición exacta del mouse (pointerData), con transform: translate().
  cursor.style.transform = `translate(${pointerData.x}px, ${pointerData.y}px)`;
}

document.addEventListener("pointermove", (event) => {
  pointerData.x = Math.floor(event.clientX);
  pointerData.y = Math.floor(event.clientY);

  calculateNormalizedPointer();
  updateCursorPosition();   // el cursor no se suaviza: va exacto, sin esperar al loop

  normContainerX.innerText = normalizedPointer.x.toFixed(2);
  normContainerY.innerText = normalizedPointer.y.toFixed(2);
});
// -------------------------------------------------------------------------






// Círculo que sigue al cursor (interpolación) ---------------------------------------------------------------
function calculateTargetPosition() {
  // TODO 2 · Acerca targetPosition a pointerData una fracción (COF) de lo que le falta.
  targetPosition.x += (pointerData.x - targetPosition.x) * COF;
  targetPosition.y += (pointerData.y - targetPosition.y) * COF;
}

function updateTargetPosition() {
  target.style.transform = `translate(${targetPosition.x}px, ${targetPosition.y}px)`;
}
// -------------------------------------------------------------------------






// Capas: map del puntero normalizado a cada rango + interpolación ---------------------------------------------------------------
function updateCapas() {
  for (const capa of CAPAS) {
    // TODO 4 · Para cada capa:
    // 1. Map: puntero normalizado -> destino en px.
    const destinoX = map(normalizedPointer.x, -1, 1, -capa.rango.x, capa.rango.x);

    // En Y el puntero normalizado es 1 arriba, pero en pantalla Y crece hacia abajo,
    // por eso invertimos los límites de salida (capa.rango.y a -capa.rango.y).
    const destinoY = map(normalizedPointer.y, -1, 1, capa.rango.y, -capa.rango.y);

    // Rotación suave basada en la posición horizontal
    const destinoR = map(normalizedPointer.x, -1, 1, -capa.rotacion, capa.rotacion);

    // 2. Interpolación con el COF propio de la capa (Extensión 2)
    capa.actual.x += (destinoX - capa.actual.x) * capa.cof;
    capa.actual.y += (destinoY - capa.actual.y) * capa.cof;
    capa.actual.r += (destinoR - capa.actual.r) * capa.cof;

    // 3. Dibujar utilizando solo transform para mantener 60 fps
    capa.el.style.transform = `translate(${capa.actual.x}px, ${capa.actual.y}px) rotate(${capa.actual.r}deg)`;
  }
}
// -------------------------------------------------------------------------






// Loop de animación ---------------------------------------------------------------
function animate() {
  calculateTargetPosition();
  updateTargetPosition();
  updateCapas();

  requestAnimationFrame(animate);
}

animate();
// -------------------------------------------------------------------------