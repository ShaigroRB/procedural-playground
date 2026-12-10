/**
 * Random things I thought of but I can't do right now:
 * - skip the first row and column of pixels to avoid grass blades touching one another when tileset
 */

const grassapp = document.getElementById("grassapp");

// order is ground, main grass, lighter grass
const GRASS_PALETTE = ["#1e6f50", "#33984b", "#5ac54f"];

const GRASS_BLADES = [
  {
    name: "one",
    width: 1,
    height: 1,
    data: [[1]],
  },
  {
    name: "two",
    width: 1,
    height: 2,
    data: [[1], [1]],
  },
  {
    name: "three",
    width: 1,
    height: 3,
    data: [[1], [1], [1]],
  },
  {
    name: "diagonal",
    width: 2,
    height: 2,
    data: [
      [1, 0],
      [0, 1],
    ],
  },
  {
    name: "diagonal_reverse",
    width: 2,
    height: 2,
    data: [
      [0, 1],
      [1, 0],
    ],
  },
  {
    name: "Lshape",
    width: 2,
    height: 3,
    data: [
      [1, 0],
      [1, 0],
      [0, 1],
    ],
  },
  {
    name: "reverseLshape",
    width: 2,
    height: 3,
    data: [
      [0, 1],
      [0, 1],
      [1, 0],
    ],
  },
  {
    name: "vflippedLshape",
    width: 2,
    height: 3,
    data: [
      [0, 1],
      [1, 0],
      [1, 0],
    ],
  },
  {
    name: "reversevflippedLshape",
    width: 2,
    height: 3,
    data: [
      [1, 0],
      [0, 1],
      [0, 1],
    ],
  },
];

async function initGrass() {
  // 16x16px grass tiles
  const size = 16;

  const app = new PIXI.Application();

  // Intialize the application.
  await app.init({ background: GRASS_PALETTE[0], height: size, width: size });

  // Then adding the application's canvas to the DOM body.
  grassapp.appendChild(app.canvas);
}

initGrass();
