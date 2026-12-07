import * as THREE from "three";

type Palette = {
  base: string;
  deep: string;
  ribbon: string;
  sparkle: string;
};

const PALETTES: Palette[] = [
  {
    base: "#c62828",
    deep: "#7e1616",
    ribbon: "#f2c14e",
    sparkle: "#ffe9b0",
  },
  {
    base: "#14513f",
    deep: "#082c22",
    ribbon: "#f2c14e",
    sparkle: "#fff2c9",
  },
  {
    base: "#9b1f2e",
    deep: "#5d0f1b",
    ribbon: "#ffd98a",
    sparkle: "#fff6e5",
  },
];

function seededRandom(seed: number) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function drawSnowflake(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number,
) {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.globalAlpha = alpha;
  context.strokeStyle = color;
  context.lineWidth = Math.max(2, size * 0.08);
  context.lineCap = "round";

  for (let arm = 0; arm < 6; arm += 1) {
    context.save();
    context.rotate((Math.PI / 3) * arm);
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -size);
    context.moveTo(0, -size * 0.55);
    context.lineTo(-size * 0.22, -size * 0.75);
    context.moveTo(0, -size * 0.55);
    context.lineTo(size * 0.22, -size * 0.75);
    context.stroke();
    context.restore();
  }

  context.restore();
}

function paintTexture(palette: Palette, seed: number): THREE.CanvasTexture {
  const width = 512;
  const height = 720;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not create the gift card texture.");
  }

  const background = context.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, palette.base);
  background.addColorStop(0.55, palette.base);
  background.addColorStop(1, palette.deep);
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  // Soft diagonal sheen.
  const sheen = context.createLinearGradient(0, 0, width, height);
  sheen.addColorStop(0, "rgba(255,255,255,0.16)");
  sheen.addColorStop(0.4, "rgba(255,255,255,0)");
  sheen.addColorStop(0.7, "rgba(255,255,255,0.06)");
  sheen.addColorStop(1, "rgba(0,0,0,0.16)");
  context.fillStyle = sheen;
  context.fillRect(0, 0, width, height);

  const random = seededRandom(seed);

  for (let index = 0; index < 15; index += 1) {
    drawSnowflake(
      context,
      random() * width,
      random() * height,
      10 + random() * 34,
      random() * Math.PI,
      palette.sparkle,
      0.12 + random() * 0.12,
    );
  }

  // Gold ribbon cross.
  const ribbonWidth = width * 0.16;
  const ribbonGradient = context.createLinearGradient(0, 0, width, 0);
  ribbonGradient.addColorStop(0, palette.ribbon);
  ribbonGradient.addColorStop(0.5, "#fff0bb");
  ribbonGradient.addColorStop(1, palette.ribbon);

  context.fillStyle = ribbonGradient;
  context.fillRect(width / 2 - ribbonWidth / 2, 0, ribbonWidth, height);
  context.fillRect(0, height * 0.44, width, ribbonWidth * 0.8);

  // Ribbon edge lines.
  context.strokeStyle = "rgba(120, 78, 12, 0.35)";
  context.lineWidth = 3;
  context.strokeRect(width / 2 - ribbonWidth / 2, 0, ribbonWidth, height);
  context.strokeRect(0, height * 0.44, width, ribbonWidth * 0.8);

  // Bow-ish gold knot at the crossing.
  context.save();
  context.translate(width / 2, height * 0.44 + ribbonWidth * 0.4);
  context.fillStyle = "#ffe6a0";
  context.beginPath();
  context.ellipse(-48, 0, 42, 26, -0.4, 0, Math.PI * 2);
  context.ellipse(48, 0, 42, 26, 0.4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#d9a326";
  context.beginPath();
  context.arc(0, 0, 19, 0, Math.PI * 2);
  context.fill();
  context.restore();

  // Mystery mark.
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "700 230px Georgia, 'Times New Roman', serif";
  context.fillStyle = "rgba(0,0,0,0.24)";
  context.fillText("?", width / 2 + 8, height * 0.63 + 12);
  context.fillStyle = "#fff6e5";
  context.fillText("?", width / 2, height * 0.63);

  context.font = "600 24px Georgia, 'Times New Roman', serif";
  context.fillStyle = "rgba(255,246,229,0.82)";
  context.fillText("S E C R E T  S A N T A", width / 2, height * 0.84);

  // Inner border.
  context.strokeStyle = "rgba(242,193,78,0.8)";
  context.lineWidth = 10;
  context.strokeRect(15, 15, width - 30, height - 30);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Canvas-generated gift-wrap textures, one per colour palette. */
export function createMysteryTextures(): THREE.Texture[] {
  return PALETTES.map((palette, index) => paintTexture(palette, 41 + index * 97));
}
