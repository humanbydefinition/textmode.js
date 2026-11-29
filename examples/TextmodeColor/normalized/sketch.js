/**
 * @title TextmodeColor.normalized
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
	t.background(6, 8, 16);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.025;

	// Each channel is a separate wave, so the field mixes to teal and violet.
	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const redValue = Math.round((Math.sin(x * 0.12 + time) * 0.5 + 0.5) * 255);
			const greenValue = Math.round((Math.cos(y * 0.14 - time * 0.8) * 0.5 + 0.5) * 255);
			const blueValue = Math.round((Math.sin((x + y) * 0.08 + time * 1.4) * 0.5 + 0.5) * 255);

			const color = t.color(redValue, greenValue, blueValue);
			const [red, green, blue] = color.normalized;
			// Rec. 601 weights turn the 0..1 channels into perceived brightness.
			const luminance = 0.3 * red + 0.59 * green + 0.11 * blue;
			// Only cells above a quarter brightness carry a glyph.
			if (luminance > 0.25) {
				const rampIndex = Math.min(RAMP.length - 1, Math.floor(((luminance - 0.25) / 0.75) * RAMP.length));
				t.charColor(red * 255, green * 255, blue * 255);
				t.cellColor(red * 35, green * 35, blue * 35);
				t.print(RAMP[rampIndex], x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const sample = t.color(255, 128, 64);
	const [red, green, blue] = sample.normalized;
	drawLabel([
		['TEXTMODECOLOR.NORMALIZED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: NORMALIZED 0..1 CHANNELS', [140, 210, 255]],
		['col.normalized returns four floats.', [140, 160, 190]],
		['Luminance picks each glyph weight.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SAMPLE NORM: ${red.toFixed(2)} ${green.toFixed(2)} ${blue.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
