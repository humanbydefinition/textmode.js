/**
 * @title TextmodeColor.creation
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

// Glyph weight ramp from faint space to solid block.
const RAMP = ' .:-=+*#%@';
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
	t.background(6, 6, 14);
	// Each constructor form fills one diamond band of the ring.
	const colors = [t.color(240, 80, 50), t.color('#30E0A0'), t.color(180), t.color(90, 140, 255, 110)];
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.05;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			// Diamonds of |x|+|y| and max(|x|,|y|) stack into four bands.
			const manhattan = Math.abs(x) + Math.abs(y);
			const chebyshev = Math.max(Math.abs(x), Math.abs(y));
			const band = Math.floor(manhattan * 0.4 + chebyshev * 0.3 - time) % colors.length;
			const color = colors[band < 0 ? band + colors.length : band];

			// A slower wave thins the bands into glyph clusters.
			const wave = (Math.sin(manhattan * 0.3 - time) + 1) * 0.5;
			if (wave > 0.15) {
				const rampIndex = Math.min(RAMP.length - 1, Math.floor(wave * RAMP.length));
				// Passing the color object keeps the RGBA alpha.
				t.charColor(color);
				t.cellColor(color.r * 0.12, color.g * 0.12, color.b * 0.12);
				t.print(RAMP[rampIndex], x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const rgbColor = t.color(240, 80, 50);
	const grayColor = t.color(180);
	const rgbaColor = t.color(90, 140, 255, 110);
	drawLabel([
		['TEXTMODECOLOR.CREATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FOUR COLOR INPUT FORMATS', [140, 210, 255]],
		['RGB values, hex text, gray, RGBA.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RGB: t.color(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b})`, [140, 255, 200]],
		[`HEX: t.color('#30E0A0')`, [140, 255, 200]],
		[`GRAY: t.color(${grayColor.r})`, [140, 255, 200]],
		[`RGBA: t.color(90, 140, 255, ${rgbaColor.a})`, [140, 255, 200]],
		[`ALPHA ${rgbaColor.a} GLYPHS BLEND WITH CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
