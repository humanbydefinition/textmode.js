/**
 * @title TextmodeFont.fontSize
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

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

t.draw(() => {
	t.background(6, 12, 18);
	const font = t.font;
	const glyphs = font.characters;
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.02;
	if (!glyphs.length) return;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const distance = Math.hypot(x, y);
			// Five concentric bands slide outward over time.
			const scaleRing = Math.floor(distance * 0.35 - time * 2) % 5;
			const norm = Math.abs(scaleRing) / 5;
			const glyphIndex = Math.floor(Math.abs(distance * 0.7 - time * 10 + Math.sin(x * 0.3) * 4) % glyphs.length);
			const glyph = glyphs[glyphIndex] || glyphs[0];

			t.charColor(Math.floor(240 - norm * 150), Math.floor(160 + norm * 85), Math.floor(60 + norm * 180));
			t.cellColor(Math.floor(10 + norm * 20), Math.floor(18 + norm * 15), Math.floor(30 + norm * 25));
			t.print(glyph.character, x, y, { markup: false });
		}
	}
});

labelLayer.draw(() => {
	const font = t.font;
	const cell = font.maxGlyphDimensions;

	drawLabel([
		['TEXTMODEFONT.FONTSIZE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GLYPH ATLAS RASTER SIZE', [140, 210, 255]],
		['Each atlas cell holds one glyph.', [140, 160, 190]],
		["fontSize is that cell's pixel height.", [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RASTER ${font.fontSize} PX | CELL ${cell.width} X ${cell.height} PX`, [140, 255, 200]],
		[`ATLAS GLYPHS: ${font.characters.length}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
