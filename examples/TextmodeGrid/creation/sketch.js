/**
 * @title TextmodeGrid.creation
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// Colours for the two landmarks: the origin cell and the axis lines.
const ORIGIN_COLORS = { char: [255, 220, 80], cell: [40, 28, 12] };
const AXIS_COLORS = { char: [100, 240, 255], cell: [14, 20, 32] };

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
	t.background(6, 12, 26);
	const grid = t.grid;
	// The grid is centred on (0, 0), so each loop runs from -half to +half.
	const halfColumns = Math.floor(grid.cols / 2);
	const halfRows = Math.floor(grid.rows / 2);
	const time = t.frameCount * 0.04;

	for (let row = -halfRows; row <= halfRows; row++) {
		for (let column = -halfColumns; column <= halfColumns; column++) {
			const wave = Math.sin(Math.hypot(column, row) * 0.3 - time * 2) * 0.5 + 0.5;
			// Faint glyphs brighten as the wave crest passes them.
			let character = wave > 0.6 ? '+' : ':';
			let charColor = [Math.floor(50 + wave * 150), Math.floor(120 + wave * 100), Math.floor(180 + wave * 75)];
			let cellColor = [Math.floor(6 + wave * 8), Math.floor(10 + wave * 12), Math.floor(20 + wave * 14)];
			if (column === 0 && row === 0) {
				character = '@';
				charColor = ORIGIN_COLORS.char;
				cellColor = ORIGIN_COLORS.cell;
			} else if (column === 0 || row === 0) {
				character = column === 0 ? '|' : '-';
				charColor = AXIS_COLORS.char;
				cellColor = AXIS_COLORS.cell;
			}
			t.push();
			t.translate(column, row);
			t.charColor(...charColor);
			t.cellColor(...cellColor);
			t.char(character);
			t.point();
			t.pop();
		}
	}
});

labelLayer.draw(() => {
	// Each layer owns a grid, so read the base layer for the scene values.
	const grid = t.layers.base.grid;
	drawLabel([
		['TEXTMODEGRID.CREATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CENTER-BASED GRID ORIGIN', [140, 210, 255]],
		['Cells are placed around (0, 0).', [140, 160, 190]],
		['The @ marks the middle of the grid.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`GRID: ${grid.cols} X ${grid.rows}`, [140, 255, 200]],
		[`TOTAL CELLS: ${grid.cols * grid.rows}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
