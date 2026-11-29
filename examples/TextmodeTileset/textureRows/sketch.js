/**
 * @title TextmodeTileset.textureRows
 */
const ROOK = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/rookbyquintinstokes.png';
const COUNTS = [12, 20, 42];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const tileLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [tileset, packIndex] = [null, 1];

async function loadReel(idx) {
	packIndex = (idx + COUNTS.length) % COUNTS.length;
	const [fs, count] = [getFontSize(), COUNTS[packIndex]];
	tileset = await tileLayer.loadTileset({ source: ROOK, columns: 16, rows: 16, count, fontSize: fs });
	tileLayer.fontSize(fs);
}
function reelLayout() {
	const [cols, rows] = [tileset.textureColumns, tileset.textureRows];
	const rowStep = rows >= 5 ? 2 : 3;
	const stripW = cols * 2 + 3;
	const reelH = (rows - 1) * rowStep + 1;
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const availH = Math.floor((t.grid.rows - 1) / 2) - 3 - safeTop;
	const startY = safeTop + Math.max(0, Math.floor((availH - reelH) / 2));
	const startX = -Math.floor((stripW + 10) / 2);
	const [lensX, lensY] = [startX + stripW + 6, startY + Math.floor(reelH / 2)];
	return { cols, rows, rowStep, stripW, startX, startY, lensX, lensY };
}
t.setup(() => loadReel(1));
t.mouseClicked(() => loadReel(packIndex + 1));
t.keyPressed((e) => e.key === ' ' && loadReel(packIndex + 1));
t.draw(() => {
	t.background(23, 11, 16);
	if (!tileset) return;
	const { cols, rows, rowStep, stripW, startX, startY, lensX, lensY } = reelLayout();
	const activeIdx = Math.floor(t.secs * 1.5) % tileset.characters.length;
	const activeRow = Math.floor(activeIdx / cols);
	const [v0, v1] = [activeRow / rows, (activeRow + 1) / rows];
	t.printAlign('left', 'top');
	for (let r = 0; r < rows; r++) {
		const lit = r === activeRow;
		const ry = startY + r * rowStep;
		t.cellColor(23, 11, 16);
		t.charColor(lit ? 255 : 185, lit ? 190 : 120, lit ? 85 : 140);
		t.print(lit ? `>R${r}` : ` R${r}`, startX - 4, ry, { markup: false });
		t.cellColor(lit ? 58 : 34, lit ? 24 : 16, lit ? 22 : 24);
		t.print(`:${' '.repeat(stripW - 2)}:`, startX, ry);
	}
	t.cellColor(23, 11, 16);
	t.charColor(255, 190, 85);
	t.print('+---+', lensX - 2, lensY - 1);
	t.print('|   |', lensX - 2, lensY);
	t.print('+---+', lensX - 2, lensY + 1);
	t.charColor(255, 220, 145);
	t.print(`V:${v0.toFixed(2)}-${v1.toFixed(2)}`, lensX - 5, lensY + 3);
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const { cols, rowStep, startX, startY, lensX, lensY } = reelLayout();
	const activeIdx = Math.floor(t.secs * 1.5) % tileset.characters.length;
	const activeRow = Math.floor(activeIdx / cols);
	const chars = tileset.characters;
	for (let i = 0; i < chars.length; i++) {
		const [c, r] = [i % cols, Math.floor(i / cols)];
		t.cellColor(0, 0, 0, 0);
		t.charColor(r === activeRow ? 255 : 210, r === activeRow ? 225 : 145, r === activeRow ? 110 : 165);
		t.print(chars[i].character, startX + 2 + c * 2, startY + r * rowStep);
	}
	t.charColor(255, 235, 155);
	t.print(chars[activeIdx].character, lensX, lensY);
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const [rowsCnt, cols] = tileset ? [tileset.textureRows, tileset.textureColumns] : [0, 0];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODETILESET.TEXTUREROWS', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: FILMSTRIP V-SLICE PROJECTOR', [140, 210, 255]);
	put(3, 'textureRows = repacked UV rows.', [140, 160, 190]);
	put(4, `ATLAS: ${cols}x${rowsCnt} (SRC 16x16, ${COUNTS[packIndex]} TILES)`, [140, 255, 200]);
	put(5, 'CLICK OR SPACE: 12 / 20 / 42 TILES', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
