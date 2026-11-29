/**
 * @title TextmodeColor.g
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
	t.background(6, 14, 12);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.025;

	// Two crossing diagonal waves make a slow green lattice.
	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const lattice = Math.sin((x + y) * 0.2 + time) * Math.cos((x - y) * 0.2 - time * 0.7);
			const greenValue = Math.round(Math.max(0, Math.min(255, (lattice * 0.5 + 0.5) * 220 + 35)));

			const color = t.color(20, greenValue, Math.floor(greenValue * 0.35));
			if (color.g > 50) {
				// Scale the remaining green range onto the full glyph ramp.
				const rampIndex = Math.min(RAMP.length - 1, Math.floor(((color.g - 50) / 205) * RAMP.length));
				t.charColor(color.r, color.g, color.b);
				t.cellColor(4, Math.floor(color.g * 0.24), 8);
				t.print(RAMP[rampIndex], x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const sample = t.color(20, 220, 80);
	drawLabel([
		['TEXTMODECOLOR.G', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: READ THE GREEN CHANNEL', [140, 210, 255]],
		['col.g is the 0-255 green value.', [140, 160, 190]],
		['It sets the glyph weight and tint.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SAMPLE GREEN: ${sample.g} / 255`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
