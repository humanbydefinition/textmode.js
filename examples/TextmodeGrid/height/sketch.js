/**
 * @title TextmodeGrid.height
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
	t.background(6, 12, 22);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor(cols / 2);
	const right = left + cols - 1;
	const top = -Math.floor(rows / 2);
	const bottom = top + rows - 1;
	const time = t.frameCount * 0.05;

	for (let y = top; y <= bottom; y++) {
		const distance = (y - top) / Math.max(1, rows - 1);
		const pulse = Math.sin(distance * Math.PI * 4 - time * 2) * 0.5 + 0.5;
		for (let x = left; x <= right; x++) {
			const isBorder = x === left || x === right || y === top || y === bottom;
			const isRuler = x === left + 1 || x === right - 1;

			let glyph = ':';
			if (pulse > 0.6) glyph = '*';

			if (isBorder) {
				glyph = '#';
				t.charColor(255, 180, 80);
				t.cellColor(24, 16, 8);
			} else {
				t.cellColor(Math.floor(6 + pulse * 10), Math.floor(10 + pulse * 12), Math.floor(20 + pulse * 16));
				if (isRuler) {
					// The side rulers mark every fifth row.
					glyph = (y - top) % 5 === 0 ? '+' : '|';
					t.charColor(120, 240, 200);
				} else {
					t.charColor(
						Math.floor(40 + pulse * 140),
						Math.floor(100 + pulse * 100),
						Math.floor(180 + pulse * 75)
					);
				}
			}

			t.print(glyph, x, y);
		}
	}
});

labelLayer.draw(() => {
	const grid = t.layers.base.grid;
	drawLabel([
		['TEXTMODEGRID.HEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ROWS TIMES CELL HEIGHT', [140, 210, 255]],
		['t.grid.height is the grid height in px.', [140, 160, 190]],
		['It equals rows multiplied by cellHeight.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TOTAL HEIGHT: ${Math.round(grid.height)} PX`, [140, 255, 200]],
		[`GRID: ${grid.rows} ROWS x ${grid.cellHeight.toFixed(1)} PX`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
