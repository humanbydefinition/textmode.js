/**
 * @title TextmodeColor.b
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
	t.background(6, 10, 22);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.03;

	// Two ripple centres orbit the canvas with a fixed 8 by 6 cell radius.
	const firstX = Math.cos(time) * 8;
	const firstY = Math.sin(time) * 6;
	const secondX = -Math.sin(time * 0.7) * 8;
	const secondY = -Math.cos(time * 0.7) * 6;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const firstDistance = Math.hypot(x - firstX, y - firstY);
			const secondDistance = Math.hypot(x - secondX, y - secondY);
			const wave =
				(Math.sin(firstDistance * 0.3 - time * 1.5) + Math.cos(secondDistance * 0.3 - time * 1.2)) * 0.5;
			const blueValue = Math.round(Math.max(0, Math.min(255, (wave * 0.5 + 0.5) * 220 + 35)));

			const color = t.color(15, Math.floor(blueValue * 0.5), blueValue);
			if (color.b > 45) {
				// Keep only the brighter part of the ramp so ripples stay crisp.
				const rampIndex = Math.min(RAMP.length - 1, Math.floor(((color.b - 45) / 210) * RAMP.length));
				t.charColor(color.r, color.g, color.b);
				t.cellColor(4, 12, Math.floor(color.b * 0.25));
				t.print(RAMP[rampIndex], x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const sample = t.color(15, 120, 240);
	drawLabel([
		['TEXTMODECOLOR.B', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: READ THE BLUE CHANNEL', [140, 210, 255]],
		['col.b is the 0-255 blue value.', [140, 160, 190]],
		['It selects the glyph and cell tint.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SAMPLE BLUE: ${sample.b} / 255`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
