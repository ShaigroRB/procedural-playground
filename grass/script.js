/**
 * Random things I thought of but I can't do right now:
 * - skip the first row and column of pixels to avoid grass blades touching one another when tileset
 */

const seedfield = document.getElementById("seed_field");
const grassapp = document.getElementById("grassapp");
const grassappzoomed = document.getElementById("grassappzoomed");

const genSeed = new Math.seedrandom(new Date().getTime());
let seed = pseudoRandomSeed(10);

//#region Canvases
const grassCanvas = document.createElement("canvas");
grassCanvas.width = 16;
grassCanvas.height = 16;
const previewCanvas = document.createElement("canvas");
previewCanvas.width = 64;
previewCanvas.height = 64;
grassapp.appendChild(grassCanvas);
grassappzoomed.appendChild(previewCanvas);

const grassCtx = grassCanvas.getContext("2d");
grassCtx.imageSmoothingEnabled = false;
const previewCtx = previewCanvas.getContext("2d");
previewCtx.imageSmoothingEnabled = false;
//#endregion

// order is ground, main grass, lighter grass
const GRASS_PALETTE = ["#1e6f50", "#33984b", "#5ac54f"];

const FLOWER_PALETTES = [];

/**
 * Data defining a grass blade
 * @typedef {Object} GrassBlade
 * @property {string} name
 * @property {number} width
 * @property {number} height
 * @property {number[][]} data
 */

/**
 * @type {GrassBlade[]}
 */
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

//#region Seed functions
const getNextNumber = (nextNumber, min, max) =>
  Math.floor(nextNumber() * (max - min) + min);

function updateSeed(value) {
  seed = value;
}

function updateSeedfield() {
  seedfield.value = seed;
}

function pseudoRandomSeed(length) {
  var result = "";
  var characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  var charactersLength = characters.length;
  for (var i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

//#endregion

//#region PIXI stuff: drawing, shape creation, scaling, ...
function createRectangle(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

//#endregion

function updatePreview() {
  previewCtx.drawImage(
    grassCanvas,
    0,
    0,
    grassCanvas.width,
    grassCanvas.height,
    0,
    0,
    previewCanvas.width,
    previewCanvas.height,
  );
}

function initGrass() {
  updateSeedfield();

  createRectangle(
    grassCtx,
    0,
    0,
    grassCanvas.width,
    grassCanvas.height,
    GRASS_PALETTE[0],
  );

  updatePreview();
}

initGrass();

seedfield.addEventListener("input", (ev) => {
  updateSeed(ev.target.value);
});
