/**
 * @title TextmodeGrid.width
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

t.draw(() => {
	t.background(10, 14, 24);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor((cols - 1) / 2);
	const right = left + cols - 1;
	const top = -Math.floor(rows / 2);
	const bottom = top + rows - 1;
	const time = t.frameCount * 0.05;

	for (let x = left; x <= right; x++) {
		const distance = (x - left) / Math.max(1, cols - 1);
		const pulse = Math.cos(distance * Math.PI * 4 - time * 2) * 0.5 + 0.5;
		for (let y = top; y <= bottom; y++) {
			const isBorder = x === left || x === right || y === top || y === bottom;
			const isRuler = y === top + 1 || y === bottom - 1;

			if (isBorder) {
				t.charColor(255, 200, 100);
				t.cellColor(24, 18, 10);
				t.print('#', x, y);
				continue;
			}

			// Cell backgrounds follow the pulse, so the wave reads as bands.
			t.cellColor(Math.floor(8 + pulse * 10), Math.floor(14 + pulse * 12), Math.floor(24 + pulse * 14));

			let glyph = ':';
			if (pulse > 0.6) glyph = '*';

			if (isRuler) {
				// The top and bottom rulers mark every fifth column.
				glyph = (x - left) % 5 === 0 ? '+' : '-';
				t.charColor(100, 220, 255);
			} else {
				t.charColor(Math.floor(60 + pulse * 140), Math.floor(140 + pulse * 100), Math.floor(120 + pulse * 80));
			}

			t.print(glyph, x, y);
		}
	}
});

labelLayer.draw(() => {
	const grid = t.layers.base.grid;
	drawLabel([
		['TEXTMODEGRID.WIDTH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: COLS TIMES CELL WIDTH', [140, 210, 255]],
		['t.grid.width is the grid width in px.', [140, 160, 190]],
		['It equals cols multiplied by cellWidth.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TOTAL WIDTH: ${Math.round(grid.width)} PX`, [140, 255, 200]],
		[`GRID: ${grid.cols} COLS x ${grid.cellWidth.toFixed(1)} PX`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
