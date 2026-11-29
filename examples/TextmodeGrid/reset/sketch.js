/**
 * @title TextmodeGrid.reset
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });
let isCropped = true;

function applyScope() {
	if (isCropped) {
		const maxCols = Math.max(16, Math.floor(window.innerWidth / t.grid.cellWidth));
		const maxRows = Math.max(12, Math.floor(window.innerHeight / t.grid.cellHeight));
		t.grid.cols = Math.min(28, Math.max(14, maxCols - 6));
		t.grid.rows = Math.min(14, Math.max(10, maxRows - 6));
	} else {
		t.grid.responsive();
		t.grid.reset();
	}
}
function toggleScope() {
	isCropped = !isCropped;
	applyScope();
}
function cursorPoint(step, cols, rows, left, top) {
	if (step < cols) return [left + step, top];
	if (step < cols + rows - 1) return [left + cols - 1, top + step - cols + 1];
	if (step < cols * 2 + rows - 2) return [left + cols - 1 - (step - cols - rows + 2), top + rows - 1];
	return [left, top + rows - 1 - (step - cols * 2 - rows + 3)];
}
t.setup(applyScope);
t.mousePressed(toggleScope);
t.touchStarted(toggleScope);
t.keyPressed((event) => {
	if (event.key === ' ') toggleScope();
});
t.draw(() => {
	t.background(10, 26, 54);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const scanY = top + 3 + (Math.floor(t.frameCount * 0.14) % Math.max(1, rows - 6));
	const hEdge = `+${'---+'.repeat(Math.ceil(cols / 4)).slice(0, cols - 2)}+`;
	const inner = ' .'.repeat(Math.ceil(cols / 2)).slice(0, Math.max(0, cols - 2));
	t.printAlign('left', 'top');
	t.charColor(130, 225, 255);
	t.cellColor(18, 48, 96);
	t.print(hEdge, left, top);
	t.print(hEdge, left, top + rows - 1);
	for (let row = 1; row < rows - 1; row++) {
		const tick = row % 4 === 0 ? '+' : '|';
		t.print(`${tick}${inner}${tick}`, left, top + row);
	}
	t.cellColor(24, 72, 138);
	t.print('-'.repeat(Math.max(1, cols - 4)), left + 2, scanY);
	t.charColor(240, 248, 255);
	t.cellColor(18, 48, 96);
	for (const y of [top + 2, top + rows - 3]) t.print('#'.repeat(Math.max(1, cols - 4)), left + 2, y);
	t.printAlign('center', 'top');
	t.print(`PLAN ${cols}x${rows}`, 0, top + Math.floor(rows * 0.6));
	const [cx, cy] = cursorPoint(Math.floor(t.frameCount * 0.45) % (2 * (cols + rows) - 4), cols, rows, left, top);
	t.printAlign('left', 'top');
	t.charColor(255, 230, 120);
	t.cellColor(42, 98, 165);
	t.print('[+]', Math.min(cx, left + cols - 3), cy, { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const base = t.layers.base.grid;
	const rows = [
		['TEXTMODEGRID.RESET', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RESTORE GRID TO CANVAS', [140, 210, 255]],
		['responsive() + reset() fills canvas.', [140, 160, 190]],
		[`MODE: ${isCropped ? 'CROPPED' : 'RESET'} (${base.cols}x${base.rows})`, [140, 255, 200]],
		['CLICK OR SPACE TO TOGGLE RESET()', [255, 200, 80]],
	];
	const width = Math.max(...rows.map((entry) => [...entry[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	for (let idx = 0; idx < rows.length; idx++) {
		t.charColor(...rows[idx][1]);
		t.print(rows[idx][0], left + 3, top + 3 + idx);
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
	applyScope();
});
