/**
 * @title TextmodeTileset.columns
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const COUNTS = [9, 16, 25, 36];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const tileLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [tileset, packIndex] = [null, 1];

async function loadCabinet(idx) {
	packIndex = (idx + COUNTS.length) % COUNTS.length;
	const [fs, count] = [getFontSize(), COUNTS[packIndex]];
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, count, fontSize: fs });
	tileLayer.fontSize(fs);
}
function cabinetLayout() {
	const [cols, rows] = [tileset.columns, tileset.rows];
	const colPitch = cols >= 6 ? 4 : 5;
	const rowPitch = rows >= 6 ? 2 : 3;
	const totalW = cols * colPitch - (colPitch - 3);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const availH = Math.floor((t.grid.rows - 1) / 2) - 2 - safeTop;
	const startY = safeTop + Math.max(1, Math.floor((availH - rows * rowPitch) / 2));
	return { cols, rows, colPitch, rowPitch, startX: -Math.floor(totalW / 2), startY };
}
t.setup(() => loadCabinet(1));
t.mouseClicked(() => loadCabinet(packIndex + 1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') loadCabinet(packIndex + 1);
	else if (e.key === 'ArrowLeft') loadCabinet(packIndex - 1);
});
t.draw(() => {
	t.background(13, 16, 36);
	if (!tileset) return;
	const { cols, rows, colPitch, rowPitch, startX, startY } = cabinetLayout();
	const activeCol = Math.floor(t.secs * 1.4) % cols;
	const cardH = (rows - 1) * rowPitch + 3;
	t.printAlign('left', 'top');
	for (let c = 0; c < cols; c++) {
		const lit = c === activeCol;
		const cx = startX + c * colPitch;
		t.cellColor(lit ? 52 : 22, lit ? 38 : 28, lit ? 24 : 58);
		t.charColor(lit ? 255 : 135, lit ? 205 : 175, lit ? 95 : 230);
		t.print(lit ? `[${c}]` : ` C${c}`, cx, startY - 2, { markup: false });
		for (let y = -1; y < cardH - 1; y++) t.print('   ', cx, startY + y);
		t.cellColor(13, 16, 36);
		t.charColor(lit ? 255 : 110, lit ? 190 : 140, lit ? 85 : 195);
		t.print(lit ? '^^^' : '---', cx, startY + cardH - 1);
	}
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const { cols, colPitch, rowPitch, startX, startY } = cabinetLayout();
	const activeCol = Math.floor(t.secs * 1.4) % cols;
	const chars = tileset.characters;
	for (let i = 0; i < chars.length; i++) {
		const [c, r] = [i % cols, Math.floor(i / cols)];
		const lit = c === activeCol;
		t.cellColor(0, 0, 0, 0);
		t.charColor(lit ? 255 : 155, lit ? 225 : 205, lit ? 110 : 255);
		t.print(chars[i].character, startX + c * colPitch + 1, startY + r * rowPitch);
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
	put(0, 'TEXTMODETILESET.COLUMNS', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: INDIGO STAMP CABINET', [140, 210, 255]);
	put(3, 'columns = packed atlas column count.', [140, 160, 190]);
	put(4, `COLS: ${cols} | ROWS: ${rowsCnt} | COUNT: ${COUNTS[packIndex]}`, [140, 255, 200]);
	put(5, 'CLICK, SPACE OR ARROWS: CYCLE PACK', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
