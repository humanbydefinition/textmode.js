/**
 * @title TextmodeGrid.rows
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const RAMP = ['.', ':', '+', '*', '#', '%', '@'];

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.char(' ');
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
	t.background(18, 8, 6);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2);
	const time = t.frameCount * 0.04;

	// t.grid.rows gives the row count, so each row draws one band.
	for (let row = 0; row < rows; row++) {
		const y = top + row;
		const wave = Math.sin(row * 0.25 + time) * 0.5 + Math.cos(row * 0.1 - time * 1.3) * 0.3 + 0.5;
		const bandLength = Math.floor(2 + wave * (cols - 4));

		for (let col = 0; col < bandLength; col++) {
			const fraction = col / Math.max(1, bandLength - 1);
			const rampIndex = Math.min(RAMP.length - 1, Math.floor(fraction * RAMP.length));
			t.charColor(255 - rampIndex * 15, Math.floor(120 + wave * 100), 60 + rampIndex * 20);
			t.cellColor(32 + rampIndex * 4, 14 + rampIndex * 2, 8 + rampIndex);
			t.print(RAMP[rampIndex], left + col, y);
		}

		// A bright cap marks the leading end of each band.
		t.charColor(255, 200, 100);
		t.cellColor(40, 20, 8);
		t.print('*', left + bandLength, y);
	}
});

labelLayer.draw(() => {
	const grid = t.layers.base.grid;
	drawLabel([
		['TEXTMODEGRID.ROWS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ONE BAND PER GRID ROW', [140, 210, 255]],
		['t.grid.rows counts the grid rows.', [140, 160, 190]],
		['Each row draws exactly one band.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TOTAL ROWS: ${grid.rows}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
