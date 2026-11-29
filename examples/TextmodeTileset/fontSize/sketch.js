/**
 * @title TextmodeTileset.fontSize
 */
const T64_URL = 'https://littlebitspace.com/resources/fonts/T64.png';
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let tileset = null;

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

t.setup(async () => {
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	tileset = await t.loadTileset({ source: T64_URL, columns: 16, rows: 16, count: 256, fontSize });
});

t.draw(() => {
	t.background(6, 6, 16);
	if (!tileset) return;
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.03;
	const characters = tileset.characters;
	const centerX = -0.7 + Math.sin(time) * 0.1;
	const centerY = 0.27015 + Math.cos(time * 0.7) * 0.05;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			let zx = (x / halfWidth) * 1.5;
			let zy = (y / halfHeight) * 1.5;
			let level = 0;
			for (let step = 0; step < 16; step++) {
				if (zx * zx + zy * zy > 4) break;
				const nextX = zx * zx - zy * zy + centerX;
				zy = 2 * zx * zy + centerY;
				zx = nextX;
				level = (step + 1) / 16;
			}
			// The glyph choice drifts with time so the field shimmers.
			const glyphIndex = Math.floor(Math.abs(level * characters.length + time * 8) % characters.length);
			t.charColor(Math.floor(255 - level * 180), Math.floor(100 + level * 155), Math.floor(60 + level * 195));
			t.cellColor(Math.floor(8 + level * 20), Math.floor(6 + level * 15), Math.floor(20 + level * 20));
			t.print(characters[glyphIndex].character, x, y);
		}
	}
});

labelLayer.draw(() => {
	const size = tileset ? tileset.fontSize : 0;
	const dims = tileset ? tileset.cellDimensions : { width: 0, height: 0 };
	drawLabel([
		['TEXTMODETILESET.FONTSIZE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: JULIA DENSITY FIELD', [140, 210, 255]],
		['fontSize sets the output cell size.', [140, 160, 190]],
		[`FONT ${size} PX / CELL ${dims.width}x${dims.height} PX`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
