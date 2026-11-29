/**
 * @title TextmodeTileset.cellDimensions
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const SCALES = [8, 16, 24];
const ROOK_ROWS = [2, 2, 5, 5];
const ROOK_COLS = [1, 6, 6, 1];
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
function boardTop() {
	const [g, lb] = [t.grid, labelLayer.grid];
	const safeTop = Math.ceil((lb.offsetY + 11 * lb.cellHeight - g.offsetY) / g.cellHeight) - Math.floor(g.rows / 2);
	const maxRow = Math.floor((g.rows - 1) / 2) - 3;
	return safeTop + Math.max(0, Math.floor((maxRow - safeTop + 1 - 8) / 2));
}
t.setup(async () => {
	const fs = SCALES[scaleIndex];
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, fontSize: fs });
	tileLayer.fontSize(fs);
});
t.mouseClicked(() => step(1));
t.keyPressed((e) => (e.key === 'ArrowLeft' ? step(-1) : (e.key === ' ' || e.key === 'ArrowRight') && step(1)));
t.draw(() => {
	t.background(10, 20, 38);
	if (!tileset) return;
	const d = tileset.cellDimensions;
	const r0 = boardTop();
	const bar = `+${'-'.repeat(8)}+`;
	t.printAlign('left', 'top');
	t.cellColor(10, 20, 38);
	t.charColor(95, 220, 255);
	t.print(`${bar}\n` + `|${' '.repeat(8)}|\n`.repeat(8) + bar, -5, r0 - 1);
	t.printAlign('center', 'top');
	t.print(`BOARD: ${8 * d.width}x${8 * d.height}PX`, 0, r0 - 2);
	t.charColor(255, 210, 110);
	t.print(`CELL: ${d.width}x${d.height}PX`, 0, r0 + 9);
	t.printAlign('left', 'top');
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const r0 = boardTop();
	const chars = tileset.characters;
	const idxStep = Math.floor(t.secs * 1.8) % ROOK_ROWS.length;
	const [rkR, rkC] = [ROOK_ROWS[idxStep], ROOK_COLS[idxStep]];
	for (let r = 0; r < 8; r++) {
		for (let c = 0; c < 8; c++) {
			const [light, trace] = [(r + c) % 2 === 0, r === rkR || c === rkC];
			t.cellColor(trace ? 52 : light ? 36 : 16, trace ? 88 : light ? 64 : 28, trace ? 125 : light ? 105 : 54);
			let idx = 32;
			if ((r === rkR && c === rkC) || (r === 0 && (c === 0 || c === 7))) idx = 245;
			else if ((r === 1 && c % 2 === 0) || (r === 6 && c % 2 === 1)) idx = 29;
			else if (r === 3 && c === 3) idx = 8;
			else if (r === 4 && c === 4) idx = 4;
			t.charColor(...(idx === 245 ? [255, 225, 115] : idx === 8 ? [255, 235, 145] : [225, 235, 255]));
			t.print(chars[idx].character, -4 + c, r0 + r);
		}
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const d = tileset ? tileset.cellDimensions : { width: 0, height: 0 };
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODETILESET.CELLDIMENSIONS', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: CHESSBOARD CALIPER SCALE', [140, 210, 255]);
	put(3, 'cellDimensions gives tile w x h px.', [140, 160, 190]);
	put(4, `CELL: ${d.width}x${d.height}PX  BOARD: ${8 * d.width}x${8 * d.height}PX`, [140, 255, 200]);
	put(5, 'CLICK, SPACE OR ARROWS: STEP SCALE', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	scaleIndex = window.innerWidth < 700 ? 0 : 1;
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
