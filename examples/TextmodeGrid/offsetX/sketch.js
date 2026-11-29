/**
 * @title TextmodeGrid.offsetX
 */
const PRESETS = [20, 28, 36, 'AUTO'];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const curtainLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let presetIndex = 1;
let targetCols = 28;
let autoWidth = false;

function applyStageCols(next = targetCols) {
	autoWidth = next === 'AUTO';
	if (autoWidth) {
		t.grid.responsive();
		return t.grid.reset();
	}
	targetCols = next;
	t.grid.cols = t.constrain(next, 16, Math.max(20, Math.floor(window.innerWidth / t.grid.cellWidth)));
	t.grid.rows = Math.max(12, Math.floor(window.innerHeight / t.grid.cellHeight));
}
const nextPreset = () => applyStageCols(PRESETS[(presetIndex = (presetIndex + 1) % PRESETS.length)]);
t.setup(() => applyStageCols());
t.mouseClicked(nextPreset);
t.keyPressed((e) => {
	if (e.key === ' ') nextPreset();
	if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') applyStageCols(t.grid.cols + (e.key === 'ArrowLeft' ? -4 : 4));
});
t.draw(() => {
	t.background(14, 16, 26);
	const { cols, rows } = t.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const midY = Math.round((top + 11 + Math.floor((rows - 1) / 2)) / 2);
	const marquee = '*='.repeat(cols).slice(Math.floor(t.secs * 6) % 2, (Math.floor(t.secs * 6) % 2) + cols);
	t.printAlign('left', 'top');
	t.cellColor(30, 24, 18);
	t.charColor(255, 205, 85);
	for (const y of [top, Math.floor((rows - 1) / 2)]) t.print(marquee, left, y);
	t.printAlign('center', 'middle');
	t.cellColor(24, 34, 58);
	for (let dx = left + 1; dx <= left + cols - 2; dx++) {
		t.print(Math.abs(dx) % 2 === 0 ? '*' : '~', dx, midY + Math.round(Math.sin(t.secs * 3 + dx * 0.4) * 2.5));
	}
	t.charColor(255, 225, 130);
	t.print(`[ STAGE: ${cols} COLS ]`, 0, midY + 4, { markup: false });
});
curtainLayer.draw(() => {
	t.clear();
	const base = t.layers.base.grid;
	const cg = curtainLayer.grid;
	const gutter = Math.floor((base.offsetX - cg.offsetX) / cg.cellWidth);
	if (gutter < 1) return;
	const left = -Math.floor((cg.cols - 1) / 2);
	const top = -Math.floor(cg.rows / 2);
	const rulerY = Math.round((top + 11 + Math.floor((cg.rows - 1) / 2)) / 2);
	const drape = ':'.repeat(gutter - 1);
	t.printAlign('left', 'top');
	t.cellColor(16, 28, 46);
	t.charColor(75, 145, 200);
	for (let y = top; y < top + cg.rows; y++) {
		t.print(`${drape}|`, left, y);
		t.print(`|${drape}`, left + cg.cols - gutter, y);
	}
	if (gutter < 5) return;
	const px = Math.round(base.offsetX);
	t.cellColor(22, 42, 68);
	t.charColor(95, 195, 245);
	t.print(`<${px}PX`.slice(0, gutter - 1), left + 1, rulerY, { markup: false });
	t.print(`${px}PX>`.slice(0, gutter - 1), left + cg.cols - gutter + 1, rulerY, { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const base = t.layers.base.grid;
	const rows = [
		['TEXTMODEGRID.OFFSETX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CENTERED STAGE X MARGIN', [140, 210, 255]],
		['offsetX measures left gutter in px.', [140, 160, 190]],
		[`MODE:${autoWidth ? 'AUTO' : 'FIX '} COLS:${base.cols} X:${Math.round(base.offsetX)}PX`, [140, 255, 200]],
		['ARROWS: COLS | CLICK/SPACE: PRESET', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let r = 0; r < rows.length + 2; r++) t.print(' '.repeat(38), left + 2, top + 2 + r);
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
	if (!autoWidth) applyStageCols();
});
