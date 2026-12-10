/**
 * Random things I thought of but I can't do right now:
 * - skip the first row and column of pixels to avoid grass strokes touching one another when tileset
 */

const grassapp = document.getElementById("grassapp");

// order is ground, main grass, lighter grass
const GRASS_PALETTE = ["#1e6f50", "#33984b", "#5ac54f"];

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
