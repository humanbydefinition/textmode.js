/**
 * @title TextmodeGrid.setRows
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });
const PRESETS = [12, 16, 20, 24];
let presetIndex = 1;
let autoStep = true;

function applyRows() {
	const fullCols = Math.max(24, Math.floor(window.innerWidth / t.grid.cellWidth));
	const maxRows = Math.max(12, Math.floor(window.innerHeight / t.grid.cellHeight));
	const targetRows = Math.min(PRESETS[presetIndex], maxRows);
	if (t.grid.cols !== fullCols) t.grid.cols = fullCols;
	if (t.grid.rows !== targetRows) t.grid.rows = targetRows;
}
function stepRows(delta) {
	autoStep = false;
	presetIndex = (presetIndex + delta + PRESETS.length) % PRESETS.length;
	applyRows();
}
t.setup(applyRows);
t.mousePressed(() => stepRows(1));
t.touchStarted(() => stepRows(1));
t.keyPressed((event) => {
	if (event.key === 'ArrowUp') stepRows(1);
	else if (event.key === 'ArrowDown') stepRows(-1);
	else if (event.key === ' ') autoStep = !autoStep;
});
t.draw(() => {
	t.background(14, 16, 20);
	if (autoStep && t.frameCount % 85 === 0) presetIndex = (presetIndex + 1) % PRESETS.length;
	applyRows();
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const trackLen = Math.max(8, cols - 6);
	const rail = '-----+'.repeat(Math.ceil(trackLen / 6)).slice(0, trackLen);
	t.printAlign('left', 'top');
	for (let row = 0; row < rows; row++) {
		const y = top + row;
		const shade = row % 2 === 0 ? 20 : 26;
		const dir = row % 2 === 0 ? 1 : -1;
		const shift = Math.floor(t.frameCount * (0.2 + (row % 3) * 0.08)) % (trackLen + 6);
		const trainPos = dir === 1 ? shift - 6 : trackLen - shift;
		const active = trainPos > -2 && trainPos < trackLen - 2;
		t.cellColor(shade, shade + 4, shade + 10);
		t.charColor(80, 92, 114);
		t.print(rail, left, y);
		t.charColor(active ? 75 : 250, active ? 235 : 190, active ? 130 : 70);
		t.print(' o', left + cols - 6, y);
		t.charColor(250, 210, 75);
		t.print(` T${String(row + 1).padStart(2, '0')}`, left + cols - 4, y);
		const sprite = dir === 1 ? '=====>' : '<=====';
		for (let i = 0; i < sprite.length; i++) {
			const pos = trainPos + i;
			if (pos < 0 || pos >= trackLen) continue;
			const isHead = (dir === 1 && i === 5) || (dir === -1 && i === 0);
			t.charColor(255, isHead ? 230 : 120, isHead ? 120 : 125);
			t.cellColor(145, 28, 38);
			t.print(sprite[i], left + pos, y);
		}
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const base = t.layers.base.grid;
	const rows = [
		['TEXTMODEGRID.SETROWS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SET AND LOCK GRID ROWS', [140, 210, 255]],
		['grid.rows = n sets track row count.', [140, 160, 190]],
		[`ROWS: ${base.rows}  VIEWPORT FIT: ${Math.floor(t.height / base.cellHeight)}`, [140, 255, 200]],
		['UP/DOWN/CLICK STEP | SPACE AUTO', [255, 200, 80]],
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
	applyRows();
});
