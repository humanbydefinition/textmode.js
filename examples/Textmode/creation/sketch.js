/**
 * @title Textmode.creation
 */
// textmode.create() initializes the canvas, the cell grid, and the WebGL
// context. Every drawing call below runs on the returned `t` instance.
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// Spaces through thick glyphs; the closeness to a nodal line selects one.
const RAMP = ' .:+*#@';

// The wave counts drift over time; the label reads their current values.
let waveX = 3;
let waveY = 2;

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
	t.background(14, 6, 26);
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	const phase = t.frameCount * 0.02;

	// Let the two wave counts drift so the figure slowly changes shape.
	waveX = 3 + Math.sin(phase * 0.5) * 1.5;
	waveY = 2 + Math.cos(phase * 0.7) * 1.5;

	for (let row = -halfRows; row <= halfRows; row++) {
		const y = (row / halfRows) * Math.PI;
		for (let col = -halfCols; col <= halfCols; col++) {
			const x = (col / halfCols) * Math.PI;

			// A Chladni figure; values near zero mark the nodal lines.
			const value = Math.sin(waveX * x) * Math.cos(waveY * y) - Math.cos(waveY * x) * Math.sin(waveX * y);
			const closeness = 1 - Math.abs(value) / 0.6;
			if (closeness <= 0) continue;

			const glyphIndex = Math.floor(closeness * (RAMP.length - 1));
			t.push();
			t.translate(col, row);
			// Amber lines brighten and the violet field lifts toward them.
			t.charColor(
				Math.floor(180 + closeness * 75),
				Math.floor(140 + closeness * 70),
				Math.floor(40 + closeness * 50)
			);
			t.cellColor(Math.floor(25 + closeness * 20), 8, Math.floor(40 + closeness * 20));
			t.char(RAMP[glyphIndex]);
			t.point();
			t.pop();
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODE.CREATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CREATE INITIALIZES THE SCENE', [140, 210, 255]],
		['Builds canvas, grid, and WebGL context.', [140, 160, 190]],
		['Every layer draws through this instance.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`WAVES: X ${waveX.toFixed(1)} Y ${waveY.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
