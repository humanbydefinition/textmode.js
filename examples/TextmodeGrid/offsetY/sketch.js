/**
 * @title TextmodeGrid.offsetY
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const gateLayer = t.layers.add({ fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });
const PRESETS = [8, 12, 16, 22];
let presetIndex = 1;
let targetRows = PRESETS[presetIndex];
let autoDemo = true;

function applyGrid() {
	const fullCols = Math.max(20, Math.floor(window.innerWidth / t.grid.cellWidth));
	const maxRows = Math.max(10, Math.floor(window.innerHeight / t.grid.cellHeight));
	if (autoDemo) targetRows = Math.round(8 + Math.max(2, maxRows - 14) * (0.5 - 0.5 * Math.cos(t.frameCount * 0.03)));
	targetRows = t.constrain(targetRows, 6, maxRows);
	if (t.grid.cols !== fullCols) t.grid.cols = fullCols;
	if (t.grid.rows !== targetRows) t.grid.rows = targetRows;
}
function stepPreset() {
	autoDemo = false;
	presetIndex = (presetIndex + 1) % PRESETS.length;
	targetRows = PRESETS[presetIndex];
	applyGrid();
}
t.mousePressed(stepPreset);
t.touchStarted(stepPreset);
t.keyPressed((event) => {
	if (event.key === ' ') autoDemo = !autoDemo;
	else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
		autoDemo = false;
		targetRows += event.key === 'ArrowUp' ? 2 : -2;
		applyGrid();
	}
});
t.draw(() => {
	t.background(14, 14, 16);
	applyGrid();
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const scroll = Math.floor(t.frameCount * 0.25);
	const sprockets = '# '.repeat(Math.ceil(cols / 2) + 2).slice(scroll % 2, (scroll % 2) + cols);
	const frameLine = '|.....<*>.....'.repeat(Math.ceil(cols / 14) + 2).slice(scroll % 14, (scroll % 14) + cols);
	t.printAlign('left', 'top');
	t.charColor(140, 215, 255);
	t.cellColor(20, 24, 32);
	for (let y = top + 1; y < top + rows - 1; y++) t.print(frameLine, left, y);
	t.charColor(245, 185, 75);
	t.cellColor(32, 24, 14);
	for (const y of [top, top + rows - 1]) t.print(sprockets, left, y);
});
gateLayer.draw(() => {
	t.clear();
	const offsetY = t.layers.base.grid.offsetY;
	const matte = Math.floor(offsetY / gateLayer.grid.cellHeight);
	if (matte < 1) return;
	const cols = gateLayer.grid.cols;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(gateLayer.grid.rows / 2);
	const bottom = top + gateLayer.grid.rows - matte;
	t.printAlign('left', 'top');
	t.cellColor(22, 26, 34);
	t.charColor(120, 195, 240);
	for (const y of [top + matte - 1, bottom]) t.print('='.repeat(cols), left, y);
	if (matte < 2) return;
	t.charColor(245, 185, 75);
	t.print(`^ ${Math.round(offsetY)}PX ^`, left + cols - 12, top + Math.floor((matte - 1) / 2));
	t.print(`v ${Math.round(offsetY)}PX v`, -5, bottom + Math.floor(matte / 2));
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODEGRID.OFFSETY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FILM-GATE VERTICAL MARGINS', [140, 210, 255]],
		['offsetY measures matte bars in px.', [140, 160, 190]],
		[`ROWS: ${t.layers.base.grid.rows}  OFFSET Y: ${Math.round(t.layers.base.grid.offsetY)}PX`, [140, 255, 200]],
		['UP/DOWN GATE | CLICK PRESET | SPACE', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let i = 0; i < 8; i++) t.print(' '.repeat(38), left + 2, top + 2 + i);
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i);
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
	applyGrid();
});
