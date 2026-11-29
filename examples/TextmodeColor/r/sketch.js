/**
 * @title TextmodeColor.r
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
	t.background(8, 6, 12);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.03;
	const focusX = Math.cos(time * 0.8) * halfWidth * 0.35;
	const focusY = Math.sin(time * 0.6) * halfHeight * 0.35;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const distance = Math.hypot(x - focusX, y - focusY);
			const angle = Math.atan2(y - focusY, x - focusX);
			// The angle term twists round rings into two spiral arms.
			const wave = Math.sin(distance * 0.35 - angle * 2 - time * 2);
			const redValue = Math.round(Math.max(0, Math.min(255, (wave * 0.5 + 0.5) * 230 + 25)));

			const color = t.color(redValue, Math.floor(redValue * 0.25), 30);
			// Cells above 45 red map onto the glyph ramp.
			if (color.r > 45) {
				const rampIndex = Math.min(RAMP.length - 1, Math.floor(((color.r - 45) / 210) * RAMP.length));
				t.charColor(color.r, color.g, color.b);
				t.cellColor(Math.floor(color.r * 0.22), 6, 10);
				t.print(RAMP[rampIndex], x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const sample = t.color(240, 60, 30);
	drawLabel([
		['TEXTMODECOLOR.R', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: READ THE RED CHANNEL', [140, 210, 255]],
		['col.r is the 0-255 red value.', [140, 160, 190]],
		['Every cell above 45 draws a glyph.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SAMPLE RED: ${sample.r} / 255`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
