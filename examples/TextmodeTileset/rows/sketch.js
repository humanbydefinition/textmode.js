/**
 * @title TextmodeTileset.rows
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const COUNTS = [9, 16, 25, 36];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const tileLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [tileset, packIndex] = [null, 1];

async function loadBoard(idx) {
	packIndex = (idx + COUNTS.length) % COUNTS.length;
	const [fs, count] = [getFontSize(), COUNTS[packIndex]];
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, count, fontSize: fs });
	tileLayer.fontSize(fs);
}
function boardLayout() {
	const [cols, rows] = [tileset.columns, tileset.rows];
	const colStep = 2;
	const rowStep = rows >= 6 ? 2 : 3;
	const slatW = cols * colStep + 1;
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const availH = Math.floor((t.grid.rows - 1) / 2) - 2 - safeTop;
	const startY = safeTop + Math.max(1, Math.floor((availH - rows * rowStep) / 2));
	const startX = -Math.floor(slatW / 2);
	return { cols, rows, colStep, rowStep, slatW, startX, startY };
}
t.setup(() => loadBoard(1));
t.mouseClicked(() => loadBoard(packIndex + 1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowUp') loadBoard(packIndex - 1);
	else if (e.key === 'ArrowDown') loadBoard(packIndex + 1);
});
t.draw(() => {
	t.background(18, 19, 24);
	if (!tileset) return;
	const { cols, rows, rowStep, slatW, startX, startY } = boardLayout();
	const activeRow = Math.floor(t.secs * 1.4) % rows;
	const total = tileset.characters.length;
	t.printAlign('left', 'top');
	for (let r = 0; r < rows; r++) {
		const lit = r === activeRow;
		const ry = startY + r * rowStep;
		const rowCount = Math.min(cols, Math.max(0, total - r * cols));
		t.cellColor(18, 19, 24);
		t.charColor(lit ? 255 : 140, lit ? 195 : 155, lit ? 75 : 175);
		t.print(lit ? `>R${r}` : ` R${r}`, startX - 4, ry, { markup: false });
		t.print(`${rowCount}T`, startX + slatW + 1, ry);
		t.cellColor(lit ? 58 : 30, lit ? 40 : 33, lit ? 18 : 42);
		t.print(' '.repeat(slatW), startX, ry);
	}
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const { cols, rows, colStep, rowStep, startX, startY } = boardLayout();
	const activeRow = Math.floor(t.secs * 1.4) % rows;
	const chars = tileset.characters;
	for (let i = 0; i < chars.length; i++) {
		const c = i % cols;
		const r = Math.floor(i / cols);
		const lit = r === activeRow;
		t.cellColor(0, 0, 0, 0);
		t.charColor(lit ? 255 : 195, lit ? 225 : 210, lit ? 110 : 230);
		t.print(chars[i].character, startX + 1 + c * colStep, startY + r * rowStep);
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const [cols, rowsCnt] = tileset ? [tileset.columns, tileset.rows] : [0, 0];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODETILESET.ROWS', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: SPLIT-FLAP DEPARTURE BOARD', [140, 210, 255]);
	put(3, 'rows = packed atlas row count.', [140, 160, 190]);
	put(4, `ROWS: ${rowsCnt} | COLS: ${cols} | COUNT: ${COUNTS[packIndex]}`, [140, 255, 200]);
	put(5, 'CLICK, SPACE OR ARROWS: CYCLE PACK', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
