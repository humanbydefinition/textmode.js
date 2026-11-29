/**
 * @title TextmodeTileset.cellWidth
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const SCALES = [8, 16, 24];
const TAPE_MSG = 'ROOK 8x8 TELEGRAPH * CELL WIDTH * ';
const WAVE_IDS = [231, 232, 233, 154, 8, 15, 4, 186];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
let scaleIndex = window.innerWidth < 700 ? 0 : 1;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: SCALES[scaleIndex] });
const tileLayer = t.layers.add({ fontSize: SCALES[scaleIndex] });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let tileset = null;

function step(delta) {
	if (!tileset) return;
	const fs = SCALES[(scaleIndex = (scaleIndex + delta + SCALES.length) % SCALES.length)];
	t.fontSize(fs);
	tileLayer.fontSize(fs);
}
function tapeMetrics() {
	const [g, lb] = [t.grid, labelLayer.grid];
	const safeTop = Math.ceil((lb.offsetY + 11 * lb.cellHeight - g.offsetY) / g.cellHeight) - Math.floor(g.rows / 2);
	const maxRow = Math.floor((g.rows - 1) / 2) - 7;
	const tapeTop = safeTop + Math.max(0, Math.floor((maxRow - safeTop + 1 - 3) / 2));
	const count = Math.max(8, Math.min(28, g.cols - 4));
	return { startTx: -Math.floor(count / 2), count, tapeTop };
}
t.setup(async () => {
	const fs = SCALES[scaleIndex];
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, fontSize: fs });
	tileLayer.fontSize(fs);
});
t.mouseClicked(() => step(1));
t.keyPressed((e) => (e.key === 'ArrowLeft' ? step(-1) : (e.key === ' ' || e.key === 'ArrowRight') && step(1)));
t.draw(() => {
	t.background(22, 17, 12);
	if (!tileset) return;
	const { startTx, count, tapeTop } = tapeMetrics();
	const w = tileset.cellWidth;
	t.printAlign('left', 'top');
	t.cellColor(22, 17, 12);
	t.charColor(215, 165, 85);
	t.print('='.repeat(count), startTx, tapeTop - 1);
	t.print('='.repeat(count), startTx, tapeTop + 3);
	for (let c = 0; c < count; c += 6) {
		t.charColor(c === 0 ? 255 : 195, c === 0 ? 225 : 175, c === 0 ? 115 : 135);
		t.print(`|+${c * w}`, startTx + c, tapeTop + 4);
	}
	t.printAlign('center', 'top');
	t.charColor(255, 205, 95);
	t.print(`COL: ${w}PX (${t.grid.cols} COLS)`, 0, tapeTop + 6);
	t.printAlign('left', 'top');
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const { startTx, count, tapeTop } = tapeMetrics();
	const chars = tileset.characters;
	const shift = Math.floor(t.secs * 5);
	for (let i = 0; i < count; i++) {
		const ch = TAPE_MSG[(i + shift) % TAPE_MSG.length].charCodeAt(0);
		const icon = WAVE_IDS[(i + shift * 2) % WAVE_IDS.length];
		t.cellColor(42, 30, 18);
		t.charColor(255, 210, 95);
		t.print(chars[ch].character, startTx + i, tapeTop);
		t.cellColor(16, 36, 40);
		t.charColor(100, 240, 220);
		t.print(chars[icon].character, startTx + i, tapeTop + 2);
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const w = tileset ? tileset.cellWidth : 0;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODETILESET.CELLWIDTH', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: TELEGRAPH VERNIER TAPE', [140, 210, 255]);
	put(3, 'Wider cellWidth fits fewer columns.', [140, 160, 190]);
	put(4, `WIDTH: ${w}PX  GRID COLS: ${tileLayer.grid.cols}`, [140, 255, 200]);
	put(5, 'CLICK, SPACE OR ARROWS: STEP WIDTH', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	scaleIndex = window.innerWidth < 700 ? 0 : 1;
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
