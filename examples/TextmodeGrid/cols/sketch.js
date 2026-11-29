/**
 * @title TextmodeGrid.cols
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
	t.background(6, 10, 22);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor(cols / 2);
	const bottom = -Math.floor(rows / 2) + rows - 1;
	const time = t.frameCount * 0.04;

	// t.grid.cols gives the column count, so each column draws one bar.
	for (let column = 0; column < cols; column++) {
		const wave = Math.sin(column * 0.3 + time) * 0.5 + Math.cos(column * 0.12 - time * 1.5) * 0.3 + 0.5;
		const barHeight = Math.max(1, Math.floor(1 + wave * (rows - 4)));
		const x = left + column;

		for (let r = 0; r < barHeight; r++) {
			const fraction = r / Math.max(1, barHeight - 1);
			const rampIndex = Math.min(RAMP.length - 1, Math.floor(fraction * RAMP.length));
			t.charColor(
				Math.floor(60 + wave * 140),
				Math.floor(140 + rampIndex * 15),
				Math.floor(255 - rampIndex * 10)
			);
			t.cellColor(Math.floor(8 + rampIndex * 3), Math.floor(16 + rampIndex * 4), Math.floor(30 + rampIndex * 5));
			t.print(RAMP[rampIndex], x, bottom - r);
		}

		// A bright cap marks the top of each bar.
		t.charColor(255, 220, 100);
		t.cellColor(40, 30, 10);
		t.print('*', x, bottom - barHeight);
	}
});

labelLayer.draw(() => {
	const grid = t.layers.base.grid;
	drawLabel([
		['TEXTMODEGRID.COLS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ONE BAR PER GRID COLUMN', [140, 210, 255]],
		['t.grid.cols counts the grid columns.', [140, 160, 190]],
		['Each column draws exactly one bar.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TOTAL COLUMNS: ${grid.cols}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
