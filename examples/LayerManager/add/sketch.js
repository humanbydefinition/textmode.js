/**
 * @title LayerManager.add
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

// Screen blend brightens every cell where the amber field overlaps the base field.
const amberLayer = t.layers.add({ fontSize, blendMode: t.BLEND_SCREEN, opacity: 0.85 });
// Additive blend sums light, so the teal ripples glow over both fields.
const tealLayer = t.layers.add({ fontSize, blendMode: t.BLEND_ADDITIVE, opacity: 0.75 });
const labelLayer = t.layers.add({ fontSize });

// Denser glyphs mark higher field values.
const RAMP = ' .:-=+*#%@';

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

// Stamp one glyph per cell where the field value rises above the threshold.
function drawField(valueAt, threshold, charRgb, cellRgb) {
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);

	for (let y = -halfRows; y <= halfRows; y += 1) {
		for (let x = -halfCols; x <= halfCols; x += 1) {
			const value = valueAt(x, y);
			if (value <= threshold) continue;

			// Remap the part above the threshold onto the glyph ramp.
			const span = (value - threshold) / (1 - threshold);
			const rampIndex = Math.min(RAMP.length - 1, Math.floor(span * RAMP.length));
			t.charColor(charRgb[0], charRgb[1], charRgb[2]);
			t.cellColor(cellRgb[0], cellRgb[1], cellRgb[2]);
			t.print(RAMP[rampIndex], x, y);
		}
	}
}

t.draw(() => {
	t.background(6, 10, 22);
	const time = t.frameCount * 0.02;
	// Dim diagonal wave that the two added layers move over.
	const valueAt = (x, y) => (Math.sin(x * 0.08 + time) + Math.cos(y * 0.1 + time)) * 0.5 + 0.5;
	drawField(valueAt, 0.4, [40, 70, 110], [10, 16, 32]);
});

amberLayer.draw(() => {
	t.clear();
	const time = t.frameCount * 0.03;
	const valueAt = (x, y) => Math.sin(x * 0.1 + y * 0.08 + time) * Math.cos(x * 0.08 - y * 0.12 + time * 0.8);
	drawField(valueAt, 0.25, [240, 150, 40], [60, 30, 8]);
});

tealLayer.draw(() => {
	t.clear();
	const time = t.frameCount * 0.04;
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	// The ripple source orbits the center while its rings travel outwards.
	const orbitX = Math.cos(time) * halfCols * 0.4;
	const orbitY = Math.sin(time * 0.8) * halfRows * 0.4;
	const valueAt = (x, y) => Math.sin(Math.hypot(x - orbitX, y - orbitY) * 0.35 - time * 1.5);
	drawField(valueAt, 0.3, [40, 220, 200], [8, 50, 45]);
});

labelLayer.draw(() => {
	drawLabel([
		['LAYERMANAGER.ADD', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER COMPOSITING', [140, 210, 255]],
		['Adds layers that composite in order.', [140, 160, 190]],
		['Screen and additive blend the fields.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SCENE LAYERS: ${t.layers.all.length - 1}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
