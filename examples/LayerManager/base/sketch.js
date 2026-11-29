/**
 * @title LayerManager.base
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

// Denser glyphs mark stronger field values.
const RAMP = ' .:-=+*#%@';

// The base layer exists as soon as the sketch is created.
const baseLayer = t.layers.base;
// Screen blend lets the green scan band glow over the red base field.
const scanLayer = t.layers.add({ fontSize, blendMode: t.BLEND_SCREEN, opacity: 0.85 });
const labelLayer = t.layers.add({ fontSize });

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

// Draw the red field on the base layer; user layers render above it.
baseLayer.draw(() => {
	t.background(16, 8, 14);
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.03;

	for (let y = -halfRows; y <= halfRows; y += 1) {
		for (let x = -halfCols; x <= halfCols; x += 1) {
			const value = Math.abs(Math.sin(x * 0.22) + Math.cos(y * 0.22) + Math.sin((x + y) * 0.08 + time));
			if (value <= 0.4) continue;

			const norm = Math.min(1, (value - 0.4) / 1.4);
			const rampIndex = Math.floor(norm * (RAMP.length - 1));
			// Stronger cells shift from deep red to warm amber.
			t.charColor(230 + Math.floor(norm * 25), 90 + Math.floor(norm * 110), 40 + Math.floor(norm * 40));
			t.cellColor(28, 12, 22);
			t.print(RAMP[rampIndex], x, y);
		}
	}
});

scanLayer.draw(() => {
	t.clear();
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	const angle = t.frameCount * 0.025;
	const cosAngle = Math.cos(angle);
	const sinAngle = Math.sin(angle);

	for (let y = -halfRows; y <= halfRows; y += 1) {
		for (let x = -halfCols; x <= halfCols; x += 1) {
			// Distance from the cell to a line through the center at this angle.
			const distance = Math.abs(-sinAngle * x + cosAngle * y);
			if (distance >= 1.5) continue;

			const intensity = 1 - distance / 1.5;
			const rampIndex = Math.floor(intensity * (RAMP.length - 1));
			t.charColor(40, 240, 160);
			t.cellColor(8, 45, 30);
			t.print(RAMP[rampIndex], x, y);
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['LAYERMANAGER.BASE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: THE BASE LAYER', [140, 210, 255]],
		['base is the layer that always exists.', [140, 160, 190]],
		['It renders below every added layer.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`BASE GRID: ${baseLayer.grid.cols}x${baseLayer.grid.rows}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
