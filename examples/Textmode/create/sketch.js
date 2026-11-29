/**
 * @title Textmode.create
 */
// textmode.create() builds the Textmodifier instance and returns it as `t`.
// The options set the canvas size and the cell size of the grid.
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// Dim to bright glyphs; the wave value selects one of these.
const RAMP = '.+*#%@';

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
	t.background(6, 20, 14);
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	const phase = t.frameCount * 0.05;

	for (let row = -halfRows; row <= halfRows; row++) {
		for (let col = -halfCols; col <= halfCols; col++) {
			// A moving ring around the centre mixes with a fixed lattice pattern.
			const distance = Math.hypot(col * 0.8, row);
			const ring = (Math.sin(distance * 0.4 - phase) + 1) / 2;
			const lattice = Math.abs(Math.sin(col * 0.3) * Math.cos(row * 0.3));
			const value = ring * 0.7 + lattice * 0.3;
			if (value <= 0.4) continue;

			const glyphIndex = Math.floor(((value - 0.4) / 0.6) * (RAMP.length - 1));
			t.push();
			t.translate(col, row);
			t.charColor(Math.floor(40 + value * 180), Math.floor(180 + value * 75), Math.floor(120 + value * 100));
			t.cellColor(4, Math.floor(16 + value * 30), 10);
			t.char(RAMP[glyphIndex]);
			t.point();
			t.pop();
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODE.CREATE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CREATE BUILDS THE INSTANCE', [140, 210, 255]],
		['Returns the Textmodifier used by t.', [140, 160, 190]],
		['Options set canvas and cell size.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`GRID: ${t.layers.base.grid.cols} x ${t.layers.base.grid.rows} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
