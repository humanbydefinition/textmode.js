/**
 * @title TextmodeFont.font
 */
const BESCII_URL = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/Bescii-Mono.ttf';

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

// Load the vector font without blocking: the field starts on the default
// glyphs and swaps when the parsed font data is ready.
t.setup(() => {
	t.loadFont(BESCII_URL).catch(() => null);
});

t.draw(() => {
	t.background(8, 10, 18);
	// The base layer holds the loaded vector font; font.font is its parsed data.
	const font = t.layers.base.font;
	const glyphs = font.characters;
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.04;
	if (!glyphs.length) return;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			// Square rings grow outward from the centre.
			const chebyshev = Math.max(Math.abs(x), Math.abs(y));
			const wave = Math.sin(chebyshev * 0.4 - time * 2);
			const norm = (wave + 1) / 2;
			const angle = Math.atan2(y, x);
			// Radius and angle scatter each glyph choice across the atlas.
			const glyphIndex = Math.floor(Math.abs(chebyshev * 0.8 - time * 8 + angle * 3) % glyphs.length);
			const glyph = glyphs[glyphIndex] || glyphs[0];
			if (!glyph) continue;

			t.charColor(60 + (glyph.unicode % 160), Math.floor(120 + norm * 120), Math.floor(240 - norm * 100));
			t.cellColor(Math.floor(8 + norm * 15), Math.floor(14 + norm * 20), Math.floor(28 + norm * 25));
			t.print(glyph.character, x, y, { markup: false });
		}
	}
});

labelLayer.draw(() => {
	const font = t.layers.base.font;
	const parsed = font.font;
	const glyphCount = font.characters.length;
	const unitsPerEm = parsed ? parsed.head.unitsPerEm : '--';

	drawLabel([
		['TEXTMODEFONT.FONT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PARSED FONT TABLES', [140, 210, 255]],
		['font.font: decoded TrueType data.', [140, 160, 190]],
		['The field draws the accessor glyphs.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`UNITS/EM ${unitsPerEm} | GLYPHS ${glyphCount}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
