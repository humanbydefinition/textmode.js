/**
 * @title TextmodeLayer.width
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
// This layer always uses 8 px cells, so it has twice as many columns as the base.
const rulerLayer = t.layers.add({ fontSize: 8 });
const labelLayer = t.layers.add({ fontSize });
const WAVE_ROWS = [-7, 0, 7];
let caliperPixels = 0;
t.draw(() => {
	t.background(8, 22, 46);
	// A faint lattice marks the widest grid behind the instrument.
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	t.charColor(35, 75, 130);
	for (let row = -halfRows + 3; row <= halfRows - 3; row += 4) {
		for (let column = -halfCols + 4; column <= halfCols - 4; column += 8) {
			t.print('+', column, row);
		}
	}
});
rulerLayer.draw(() => {
	t.clear();
	const halfCols = Math.floor(rulerLayer.grid.cols / 2);
	const halfRows = Math.floor(rulerLayer.grid.rows / 2);
	const time = t.frameCount * 0.04;
	// The mouse reports cells of the topmost grid, which is the label layer.
	const mouseScale = rulerLayer.grid.cols / labelLayer.grid.cols;
	const target = Number.isFinite(t.mouse.x) ? t.mouse.x * mouseScale : Math.sin(time) * (halfCols - 8);
	const caliperColumn = Math.round(Math.max(-halfCols + 3, Math.min(halfCols - 3, target)));
	caliperPixels = Math.round((caliperColumn + rulerLayer.grid.cols / 2) * rulerLayer.grid.cellWidth);
	// Major marks every 12 columns, minor marks every 4.
	for (let column = -halfCols + 2; column <= halfCols - 2; column++) {
		const isMajor = (column + halfCols) % 12 === 0;
		const mark = isMajor ? '+' : (column + halfCols) % 4 === 0 ? '|' : '-';
		t.charColor(isMajor ? 140 : 65, isMajor ? 210 : 125, 255);
		t.print(mark, column, -halfRows + 2);
		t.print(mark, column, halfRows - 2);
	}
	// The carrier waves glow near the caliper and fade to dots far from it.
	for (let column = -halfCols + 3; column <= halfCols - 3; column++) {
		const distance = Math.abs(column - caliperColumn);
		const glow = Math.max(0, 1 - distance / 8);
		t.charColor(Math.floor(60 + glow * 180), Math.floor(150 + glow * 95), 255);
		for (const [bandIndex, rowOffset] of WAVE_ROWS.entries()) {
			const angle = (column / Math.max(1, halfCols)) * Math.PI * 4 + time * 1.5 + bandIndex * 1.6;
			const waveRow = rowOffset + Math.round(Math.sin(angle) * 2.5);
			t.print(distance < 2 ? '=' : distance < 5 ? '~' : '.', column, waveRow);
		}
	}
	// Vertical caliper line at the pixel position read from layer.width.
	t.char('|');
	t.charColor(120, 195, 255, 200);
	t.cellColor(18, 45, 85, 90);
	t.line(caliperColumn, -halfRows + 3, caliperColumn, halfRows - 3);
	// A yellow reticle tracks each wave crossing the caliper.
	for (const [bandIndex, rowOffset] of WAVE_ROWS.entries()) {
		const angle = (caliperColumn / Math.max(1, halfCols)) * Math.PI * 4 + time * 1.5 + bandIndex * 1.6;
		const waveRow = rowOffset + Math.round(Math.sin(angle) * 2.5);
		t.charColor(255, 225, 120);
		t.cellColor(35, 95, 175, 220);
		t.print('#', caliperColumn, waveRow);
	}
});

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
	for (const [index, [text, color]] of rows.entries()) {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + index);
	}
	t.pop();
}
labelLayer.draw(() => {
	const grid = rulerLayer.grid;
	drawLabel([
		['TEXTMODELAYER.WIDTH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER PIXEL WIDTH', [140, 210, 255]],
		['width counts framebuffer pixels.', [140, 160, 190]],
		[`${grid.cols} COLS X ${Math.round(grid.cellWidth)}PX = ${rulerLayer.width}PX WIDE`, [140, 255, 200]],
		[`CALIPER ${caliperPixels}PX [MOVE MOUSE]`, [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
	rulerLayer.fontSize(8);
});
