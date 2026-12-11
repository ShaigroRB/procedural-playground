/**
 * Random things I thought of but I can't do right now:
 * - skip the first row and column of pixels to avoid grass blades touching one another when tileset
 * - might as well skip the last row and column of pixels to keep it simple and not having to think about it when checking for surrounding blades
 */

const TILE = 16;
const TILESET = 4;
const PREVIEW_SCALING = 4;

const seedfield = document.getElementById("seed_field");
const grassapp = document.getElementById("grassapp");
const grassappzoomed = document.getElementById("grassappzoomed");
const tileset = document.getElementById("tileset");
const tilesetzoomed = document.getElementById("tilesetzoomed");

let seed = pseudoRandomSeed(10);
const genSeed = new Math.seedrandom(seed);

//#region Canvases
const grassCanvas = document.createElement("canvas");
grassCanvas.width = TILE;
grassCanvas.height = TILE;
const previewCanvas = document.createElement("canvas");
previewCanvas.width = TILE * PREVIEW_SCALING;
previewCanvas.height = TILE * PREVIEW_SCALING;
const tilesetCanvas = document.createElement("canvas");
tilesetCanvas.width = TILE * TILESET;
tilesetCanvas.height = TILE * TILESET;
const tilesetPreviewCanvas = document.createElement("canvas");
tilesetPreviewCanvas.width = TILE * TILESET * PREVIEW_SCALING;
tilesetPreviewCanvas.height = TILE * TILESET * PREVIEW_SCALING;

grassapp.appendChild(grassCanvas);
grassappzoomed.appendChild(previewCanvas);
tileset.appendChild(tilesetCanvas);
tilesetzoomed.appendChild(tilesetPreviewCanvas);

const grassCtx = grassCanvas.getContext("2d");
grassCtx.imageSmoothingEnabled = false;
const previewCtx = previewCanvas.getContext("2d");
previewCtx.imageSmoothingEnabled = false;
const tilesetCtx = tilesetCanvas.getContext("2d");
tilesetCtx.imageSmoothingEnabled = false;
const tilesetPreviewCtx = tilesetPreviewCanvas.getContext("2d");
tilesetPreviewCtx.imageSmoothingEnabled = false;
//#endregion

// order is ground, main grass, lighter grass
const GRASS_PALETTE = ["#1e6f50", "#33984b", "#5ac54f"];
const DEBUG_PALETTE = {
  top: "blue",
  bottom: "black",
  left: "white",
  right: "purple",
  cell: "red",
};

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

//#region Canvas drawing, shape creation, scaling, ...
function createRectangle(ctx, x, y, w, h, color, opacity = 1) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = opacity;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function clearCanvas() {
  grassCtx.clearRect(0, 0, grassCanvas.width, grassCanvas.height);
  previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
}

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

function updateTileset() {
  for (let tileX = 0; tileX < 8; tileX++) {
    for (let tileY = 0; tileY < 8; tileY++) {
      tilesetCtx.drawImage(
        grassCanvas,
        0,
        0,
        grassCanvas.width,
        grassCanvas.height,
        tileX * TILE,
        tileY * TILE,
        grassCanvas.width,
        grassCanvas.height,
      );
    }
  }
}

function updateTilesetPreview() {
  tilesetPreviewCtx.drawImage(
    tilesetCanvas,
    0,
    0,
    tilesetCanvas.width,
    tilesetCanvas.height,
    0,
    0,
    tilesetPreviewCanvas.width,
    tilesetPreviewCanvas.height,
  );
}

//#endregion

function initGrass() {
  updateSeedfield();

  newGrassTile();
}

const colorCheck = async (x, y) => {
  createRectangle(grassCtx, x, y, 1, 1, "red");
  updatePreview();

  // frameDelay(100);

  createRectangle(grassCtx, x, y, 1, 1, GRASS_PALETTE[0]);
  updatePreview();
};

/**
 * Check for any grass (1) around the blade and where the blade would be placed.
 * Origin is top left (cell[0][0]).
 * @param {number[][]} cell
 * @param {GrassBlade} blade
 * @param {number} x
 * @param {number} y
 */
function isGrassAroundCoordinates(cell, blade, x, y) {
  /** cells around include corner pixels,
   *
   * corner pixels are represented by '2':
   * 2###2
   * #000#
   * 2###2
   */

  for (let row = y - 1; row <= y + blade.height; row++) {
    for (let col = x - 1; col <= x + blade.width; col++) {
      if (cell[row][col] !== 0) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Algorithm explanation:
 * 1. get random coordinates
 * 2. get random grass blade
 * 3. check around the grass blade if there are any pixel occupied (part of another grass blade)
 * 4. if yes, then back to 1 (or 2, to be determined). If 1. to 4. happens 10 times in a row without placing a glass blade, stop there.
 * 5. if no, then place the glass blade.
 */
async function newGrassTile() {
  // background color
  createRectangle(
    grassCtx,
    0,
    0,
    grassCanvas.width,
    grassCanvas.height,
    GRASS_PALETTE[0],
  );

  const cell = Array(TILE)
    .fill()
    .map(() => Array(TILE).fill(0));
  const MAX_CHECKS = 2_000;
  let maxCheckAllowed = MAX_CHECKS;
  let maxLightBlades = 5;

  do {
    /** skip both first & last row/column to:
     * - avoid blades touching one another when tileset
     * - annoying check for border when checking for grass (not that difficult but let's keep it simple for now)
     */
    /** @type {GrassBlade} */
    // const blade = GRASS_BLADES[1];
    const blade =
      GRASS_BLADES[getNextNumber(genSeed, 0, GRASS_BLADES.length - 1)];
    // using blade.width & .height to avoid overflowing in cases of long blades
    const x = getNextNumber(genSeed, 1, TILE - blade.width);
    const y = getNextNumber(genSeed, 1, TILE - blade.height);

    // console.log({ x, y });

    if (!isGrassAroundCoordinates(cell, blade, x, y)) {
      // displayCell(cell);

      // for (let row = y; row < y + blade.height; row++) {
      //   for (let col = x; col < x + blade.width; col++) {
      //     const pixel = blade.data[row - y][col - x];
      //     cell[row][col] = pixel;

      //     if (pixel === 1) {
      //       createRectangle(grassCtx, col, row, 1, 1, DEBUG_PALETTE.cell, 0.3);
      //     }
      //   }
      // }

      maxCheckAllowed--;
      continue;
    }

    // check if blade should be lighter
    // possible option
    const isLighter = maxLightBlades > 0 && getNextNumber(genSeed, 0, 100) > 80;
    if (maxLightBlades > 0 && isLighter) {
      maxLightBlades--;
    }

    for (let row = y; row < y + blade.height; row++) {
      for (let col = x; col < x + blade.width; col++) {
        const pixel = blade.data[row - y][col - x];
        cell[row][col] = pixel;

        if (pixel === 1) {
          const color = isLighter ? GRASS_PALETTE[2] : GRASS_PALETTE[1];
          createRectangle(grassCtx, col, row, 1, 1, color);
        }
      }
    }

    maxCheckAllowed = MAX_CHECKS;
  } while (maxCheckAllowed > 0);

  updatePreview();
  // displayCell(cell);
}

//#region Utils
function displayCell(cell) {
  console.clear();
  console.log(cell.map((row) => row.join(" ")).join("\n"));
}

let lastYield = performance.now();
/** Used to debug the drawing on the canvas */
async function frameDelay(budgetMs = 12) {
  if (performance.now() - lastYield < budgetMs) {
    return;
  }
  // let the browser paint
  await new Promise(requestAnimationFrame);
  lastYield = performance.now();
}
//#endregion

// initGrass();

seedfield.addEventListener("input", (ev) => {
  updateSeed(ev.target.value);
  clearCanvas();

  newGrassTile();
});

document.getElementById("newseed-btn").addEventListener("click", () => {
  seed = pseudoRandomSeed(10);
  updateSeedfield();
  clearCanvas();
  newGrassTile();
  updateTileset();
  updateTilesetPreview();
});
