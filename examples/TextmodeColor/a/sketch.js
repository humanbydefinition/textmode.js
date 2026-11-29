/**
 * @title TextmodeColor.a
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

// Glyph weight ramp from faint space to solid block.
const RAMP = ' .:-=+*#%@';
const fogLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16, blendMode: t.BLEND_NORMAL });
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
	t.background(14, 14, 18);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);

	// Every fourth row and column draws a crimson plus, so the grid
	// reads as lines of plus signs rather than lone dots.
	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			if (x % 4 !== 0 && y % 4 !== 0) continue;

			t.charColor(240, 80, 40);
			t.cellColor(40, 16, 10);
			t.print('+', x, y);
		}
	}
});

fogLayer.draw(() => {
	t.clear();
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.04;

	// Two crossing plane waves drift over the grid as a soft fog.
	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const wave = Math.sin(x * 0.15 + time) * Math.cos(y * 0.15 - time * 0.8);
			const alphaValue = Math.round(Math.max(0, Math.min(255, (wave * 0.5 + 0.5) * 255)));

			// Alpha is the fourth argument, and col.a reads it back.
			const fog = t.color(60, 200, 230, alphaValue);
			if (fog.a > 30) {
				const rampIndex = Math.floor((fog.a / 255) * (RAMP.length - 1));
				t.charColor(fog.r, fog.g, fog.b, fog.a);
				t.cellColor(10, 40, 50, fog.a);
				t.print(RAMP[rampIndex], x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const sample = t.color(60, 200, 230, 180);
	drawLabel([
		['TEXTMODECOLOR.A', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: READ THE ALPHA CHANNEL', [140, 210, 255]],
		['col.a is the 0-255 alpha value.', [140, 160, 190]],
		['Cyan fog fades where alpha is low.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SAMPLE ALPHA: ${sample.a} / 255`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
