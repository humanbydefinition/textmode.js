/**
 * @title LayerManager.resultFramebuffer
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const RAMP = ' .:-=+*#%@';

// Screen blend keeps the amber plus signs bright over the blue field.
const plusLayer = t.layers.add({ fontSize, blendMode: t.BLEND_SCREEN });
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

t.draw(() => {
	t.background(5, 10, 24);
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.04;

	// The wave source traces a Lissajous curve around the center.
	const sourceX = Math.sin(time * 1.3) * halfCols * 0.6;
	const sourceY = Math.cos(time * 0.9) * halfRows * 0.6;

	for (let y = -halfRows; y <= halfRows; y += 1) {
		for (let x = -halfCols; x <= halfCols; x += 1) {
			const distance = Math.hypot(x - sourceX, y - sourceY);
			const wave = (Math.sin(distance * 0.35 - time * 2) + 1) * 0.5;
			if (wave <= 0.5) continue;

			const rampIndex = Math.floor(((wave - 0.5) / 0.5) * (RAMP.length - 1));
			t.charColor(0, Math.floor(120 + wave * 135), 245);
			t.cellColor(2, 12, 35);
			t.print(RAMP[rampIndex], x, y);
		}
	}
});

plusLayer.draw(() => {
	t.clear();
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.03;

	for (let y = -halfRows; y <= halfRows; y += 2) {
		for (let x = -halfCols; x <= halfCols; x += 2) {
			const harmonic = Math.sin(x * 0.2 + time) * Math.cos(y * 0.2 - time);
			if (harmonic <= 0.4) continue;

			t.charColor(255, 130, 40);
			t.print('+', x, y);
		}
	}
});
labelLayer.draw(() => {
	const result = t.layers.resultFramebuffer;
	drawLabel([
		['LAYERMANAGER.RESULTFRAMEBUFFER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: COMPOSITED FRAME ACCESS', [140, 210, 255]],
		['resultFramebuffer holds the last frame.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`FB BOUNDS: ${result.width}x${result.height} PX`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
