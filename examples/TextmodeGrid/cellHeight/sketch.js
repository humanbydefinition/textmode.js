/**
 * @title TextmodeGrid.cellHeight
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

// The highlight bands repeat every quarter of one cell height.
function bandSpacingFor(cellHeight) {
	return Math.max(1, Math.floor(cellHeight / 4));
}

t.draw(() => {
	t.background(6, 12, 20);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor(cols / 2);
	const right = left + cols - 1;
	const top = -Math.floor(rows / 2);
	const bottom = top + rows - 1;
	const cellHeight = t.grid.cellHeight;
	const bandSpacing = bandSpacingFor(cellHeight);
	const time = t.frameCount * 0.05;
	for (let y = top; y <= bottom; y++) {
		const isBand = Math.abs(y) % bandSpacing === 0;

		for (let x = left; x <= right; x++) {
			const wave = Math.sin(x * 0.15 + y * (cellHeight * 0.02) + time);
			const level = (wave + 1) / 2;

			if (isBand) {
				t.charColor(255, 220, 100);
				t.cellColor(24, 16, 8);
				t.print('=', x, y);
			} else {
				let glyph = '.';
				if (level > 0.6) glyph = '#';
				else if (level > 0.3) glyph = '+';

				const red = Math.floor(40 + level * 180);
				const green = Math.floor(140 + level * 110);
				const blue = Math.floor(240 - level * 80);
				t.charColor(red, green, blue);
				t.cellColor(Math.floor(6 + level * 12), Math.floor(10 + level * 14), Math.floor(20 + level * 18));
				t.print(glyph, x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const grid = t.layers.base.grid;
	drawLabel([
		['TEXTMODEGRID.CELLHEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CELL HEIGHT SETS BAND SPACING', [140, 210, 255]],
		['Height of one cell in screen pixels.', [140, 160, 190]],
		['Bands repeat every cellHeight / 4 rows.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`CELL HEIGHT: ${grid.cellHeight.toFixed(1)} PX`, [140, 255, 200]],
		[`BAND SPACING: ${bandSpacingFor(grid.cellHeight)} ROWS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
