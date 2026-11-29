/**
 * @title TextmodeGrid.cellWidth
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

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

// The highlight columns repeat every third of one cell width.
function columnSpacingFor(cellWidth) {
	return Math.max(1, Math.floor(cellWidth / 3));
}

t.draw(() => {
	t.background(8, 14, 24);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor(cols / 2);
	const right = left + cols - 1;
	const top = -Math.floor(rows / 2);
	const bottom = top + rows - 1;
	const cellWidth = t.grid.cellWidth;
	const columnSpacing = columnSpacingFor(cellWidth);
	const time = t.frameCount * 0.05;
	for (let x = left; x <= right; x++) {
		const isColumn = Math.abs(x) % columnSpacing === 0;

		for (let y = top; y <= bottom; y++) {
			const wave = Math.cos(x * (cellWidth * 0.03) + y * 0.15 + time);
			const level = (wave + 1) / 2;

			if (isColumn) {
				t.charColor(100, 240, 255);
				t.cellColor(8, 24, 32);
				t.print('|', x, y);
			} else {
				let glyph = '.';
				if (level > 0.6) glyph = '*';
				else if (level > 0.3) glyph = ':';

				t.charColor(Math.floor(60 + level * 180), Math.floor(180 + level * 70), Math.floor(120 + level * 130));
				t.cellColor(Math.floor(8 + level * 10), Math.floor(12 + level * 16), Math.floor(22 + level * 14));
				t.print(glyph, x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const grid = t.layers.base.grid;
	drawLabel([
		['TEXTMODEGRID.CELLWIDTH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CELL WIDTH SETS COLUMN GAPS', [140, 210, 255]],
		['Width of one cell in screen pixels.', [140, 160, 190]],
		['Columns repeat every cellWidth / 3 cols.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`CELL WIDTH: ${grid.cellWidth.toFixed(1)} PX`, [140, 255, 200]],
		[`COLUMN GAP: ${columnSpacingFor(grid.cellWidth)} COLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
