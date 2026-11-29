/**
 * @title TextmodeLayer.fontSize
 */
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });

// The coarse layer follows the viewport size; the fine layer always uses 8 px.
const coarseLayer = t.layers.add({ fontSize: size });
const fineLayer = t.layers.add({ fontSize: 8 });
const labelLayer = t.layers.add({ fontSize: size });

function drawSpiral(layer, side) {
	t.clear();
	const { cols, rows } = layer.grid;
	const cellSize = layer.fontSize();
	const halfWidth = Math.floor(cols / 2);
	const radius = Math.min(150, halfWidth * cellSize * 0.42) / cellSize;
	const centerX = side < 0 ? -halfWidth / 2 : halfWidth / 2;
	const centerY = 60 / cellSize; // keep the centre below the label panel
	const spin = t.frameCount * 0.03;
	const firstColumn = side < 0 ? -halfWidth : 0;
	const lastColumn = side < 0 ? 0 : halfWidth;
	for (let row = -Math.floor(rows / 2); row < rows / 2; row++) {
		for (let column = firstColumn; column < lastColumn; column++) {
			const offsetX = (column + 0.5 - centerX) / radius;
			const offsetY = (row - centerY) / radius;
			const distance = Math.hypot(offsetX, offsetY);
			if (distance > 1) continue;
			const angle = Math.atan2(offsetY, offsetX);
			const arm = Math.sin(3 * angle + distance * 10 - spin * 2);
			const inCore = distance < 0.2;
			if (arm <= 0.35 && !inCore) continue;
			const shade = 0.5 + 0.5 * Math.sin(angle * 2 + spin);
			const glyph = inCore ? '@' : distance < 0.55 ? '*' : '+';
			t.push();
			t.translate(column, row);
			t.char(glyph);
			t.charColor(Math.round(110 + 120 * shade), Math.round(225 - 50 * shade), Math.round(255 - 120 * shade));
			t.point();
			t.pop();
		}
	}
}

t.draw(() => {
	t.background(6, 10, 22);
	t.push();
	t.charColor(35, 48, 74);
	// The divider only spans the artwork, below the label panel.
	for (let y = -9; y <= 9; y++) t.print('|', 0, y);
	t.pop();
});

coarseLayer.draw(() => drawSpiral(coarseLayer, -1));
fineLayer.draw(() => drawSpiral(fineLayer, 1));

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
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

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODELAYER.FONTSIZE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PER-LAYER GRID SIZE', [140, 210, 255]],
		['Each layer reports its own font size.', [140, 160, 190]],
		[`LEFT ${coarseLayer.fontSize()}PX GRID ${coarseLayer.grid.cols}X${coarseLayer.grid.rows}`, [140, 255, 200]],
		[`RIGHT ${fineLayer.fontSize()}PX GRID ${fineLayer.grid.cols}X${fineLayer.grid.rows}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	coarseLayer.fontSize(nextSize);
	fineLayer.fontSize(8);
	labelLayer.fontSize(nextSize);
});
