/**
 * @title TextmodeGrid.setCols
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });
const PRESETS = [16, 24, 32, 40];
let presetIndex = 1;
let autoStep = true;

function applyCols() {
	const maxCols = Math.max(16, Math.floor(window.innerWidth / t.grid.cellWidth));
	const fullRows = Math.max(12, Math.floor(window.innerHeight / t.grid.cellHeight));
	const targetCols = Math.min(PRESETS[presetIndex], maxCols);
	if (t.grid.cols !== targetCols) t.grid.cols = targetCols;
	if (t.grid.rows !== fullRows) t.grid.rows = fullRows;
}
function stepCols(delta) {
	autoStep = false;
	presetIndex = (presetIndex + delta + PRESETS.length) % PRESETS.length;
	applyCols();
}
t.setup(applyCols);
t.mousePressed(() => stepCols(1));
t.touchStarted(() => stepCols(1));
t.keyPressed((event) => {
	if (event.key === 'ArrowLeft') stepCols(-1);
	else if (event.key === 'ArrowRight') stepCols(1);
	else if (event.key === ' ') autoStep = !autoStep;
});
t.draw(() => {
	t.background(18, 12, 28);
	if (autoStep && t.frameCount % 85 === 0) presetIndex = (presetIndex + 1) % PRESETS.length;
	applyCols();
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const startY = top + Math.max(0, Math.ceil((11 * labelLayer.grid.cellHeight - t.grid.offsetY) / t.grid.cellHeight));
	const laneHeight = Math.max(4, top + rows - 1 - startY);
	const playhead = Math.floor(t.frameCount / 5) % cols;
	t.printAlign('left', 'top');
	for (let col = 0; col < cols; col++) {
		const x = left + col;
		const isPlayhead = col === playhead;
		const isBeat = col % 4 === 0;
		t.char(isPlayhead || isBeat ? '|' : '.');
		t.charColor(isPlayhead ? 165 : 110, isPlayhead ? 225 : 185, 255);
		t.cellColor(isPlayhead ? 44 : 24, isPlayhead ? 30 : 16, isPlayhead ? 68 : 38);
		t.translate(x, startY + 1 + (laneHeight - 1) / 2);
		t.rect(1, laneHeight);
		t.resetMatrix();
		t.cellColor(24, 18, 42);
		t.charColor(isPlayhead ? 255 : 120, isPlayhead ? 115 : 200, isPlayhead ? 150 : 255);
		let header = '-';
		if (isPlayhead) header = 'v';
		else if (isBeat) header = String(col);
		t.print(header, x, startY);
		t.charColor(255, isPlayhead ? 225 : 120, isPlayhead ? 235 : 155);
		t.cellColor(isPlayhead ? 245 : 64, isPlayhead ? 85 : 24, isPlayhead ? 130 : 52);
		t.print(isPlayhead ? '@' : '#', x, startY + 1 + ((col * 5 + 2) % laneHeight));
		t.print(isPlayhead ? '@' : '#', x, startY + 1 + ((col * 3 + 7) % laneHeight));
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const base = t.layers.base.grid;
	const fitCols = Math.floor(t.width / base.cellWidth);
	const rows = [
		['TEXTMODEGRID.SETCOLS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SET AND LOCK GRID COLUMNS', [140, 210, 255]],
		['grid.cols = n sets beat lane count.', [140, 160, 190]],
		[`COLS: ${base.cols}  VIEWPORT FIT: ${fitCols}`, [140, 255, 200]],
		['LEFT/RIGHT/CLICK STEP | SPACE AUTO', [255, 200, 80]],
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
		const [text, color] = rows[idx];
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + idx);
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
	applyCols();
});
