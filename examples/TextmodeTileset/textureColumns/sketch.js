/**
 * @title TextmodeTileset.textureColumns
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const COUNTS = [12, 25, 64];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const tileLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [tileset, packIndex] = [null, 1];

async function loadSlice(idx) {
	packIndex = (idx + COUNTS.length) % COUNTS.length;
	const [fs, count] = [getFontSize(), COUNTS[packIndex]];
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, count, fontSize: fs });
	tileLayer.fontSize(fs);
}
function sliceLayout() {
	const [cols, rows] = [tileset.textureColumns, tileset.textureRows];
	const [colStep, rowStep] = [2, rows <= 5 ? 2 : 1];
	const atlasW = cols * colStep;
	const atlasH = (rows - 1) * rowStep + 1;
	const safeTop = -Math.floor(t.grid.rows / 2) + 13;
	const availH = Math.floor((t.grid.rows - 1) / 2) - 3 - safeTop;
	const startY = safeTop + Math.max(0, Math.floor((availH - atlasH) / 2));
	const startX = -Math.floor((atlasW + 8) / 2);
	return { cols, rows, colStep, rowStep, startX, startY, stripX: startX + atlasW + 5 };
}
t.setup(() => loadSlice(1));
t.mouseClicked(() => loadSlice(packIndex + 1));
t.keyPressed((e) => e.key === ' ' && loadSlice(packIndex + 1));
t.draw(() => {
	t.background(7, 20, 24);
	if (!tileset) return;
	const { cols, rows, colStep, rowStep, startX, startY, stripX } = sliceLayout();
	const activeCol = Math.floor(t.secs * 1.3) % cols;
	const [u0, u1] = [activeCol / cols, (activeCol + 1) / cols];
	t.printAlign('left', 'top');
	for (let c = 0; c < cols; c++) {
		const lit = c === activeCol;
		t.cellColor(lit ? 55 : 12, lit ? 44 : 32, lit ? 16 : 38);
		t.charColor(lit ? 255 : 105, lit ? 215 : 195, lit ? 90 : 200);
		t.print(lit ? `*` : `${c}`, startX + c * colStep, startY - 2);
	}
	const boxH = (rows - 1) * rowStep + 1;
	t.cellColor(7, 20, 24);
	t.charColor(255, 215, 90);
	t.print(`+---+`, stripX - 2, startY - 1);
	for (let y = 0; y < boxH; y++) t.print('|   |', stripX - 2, startY + y);
	t.print(`+---+`, stripX - 2, startY + boxH);
	t.charColor(125, 245, 220);
	t.print(`U:${u0.toFixed(2)}-${u1.toFixed(2)}`, stripX - 4, startY + boxH + 1);
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const { cols, colStep, rowStep, startX, startY, stripX } = sliceLayout();
	const activeCol = Math.floor(t.secs * 1.3) % cols;
	const chars = tileset.characters;
	for (let i = 0; i < chars.length; i++) {
		const [c, r] = [i % cols, Math.floor(i / cols)];
		const lit = c === activeCol;
		t.cellColor(0, 0, 0, 0);
		t.charColor(lit ? 255 : 95, lit ? 225 : 190, lit ? 105 : 195);
		t.print(chars[i].character, startX + c * colStep, startY + r * rowStep);
		if (lit) t.print(chars[i].character, stripX, startY + r * rowStep);
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const [cols, texRows] = tileset ? [tileset.textureColumns, tileset.textureRows] : [0, 0];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODETILESET.TEXTURECOLUMNS', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: UV ATLAS COLUMN SLICER', [140, 210, 255]);
	put(3, 'textureColumns = repacked UV cols.', [140, 160, 190]);
	put(4, `ATLAS: ${cols}x${texRows} (SRC 16x16, ${COUNTS[packIndex]} TILES)`, [140, 255, 200]);
	put(5, 'CLICK OR SPACE: 12 / 25 / 64 TILES', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
