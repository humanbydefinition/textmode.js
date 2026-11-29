/**
 * @title TextmodeFont.textureColumns
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let activeCol = 0;
let autoSweep = true;
const clean = (ch) => (ch === '\n' || ch === '\r' || ch === '\t' ? ' ' : ch);

function stepCol(delta) {
	const atlasCols = t.font.textureColumns || 1;
	autoSweep = false;
	activeCol = (activeCol + delta + atlasCols) % atlasCols;
}
t.keyPressed((event) => {
	if (event.key === 'ArrowRight') stepCol(1);
	else if (event.key === 'ArrowLeft') stepCol(-1);
	else if (event.key === ' ') autoSweep = !autoSweep;
});
t.mouseClicked(() => stepCol(1));

t.draw(() => {
	t.background(12, 14, 18);
	const atlasCols = t.font.textureColumns;
	const atlasRows = t.font.textureRows;
	const glyphs = t.font.characters;
	if (!atlasCols || !glyphs.length) return;
	if (autoSweep) activeCol = Math.floor(t.frameCount / 36) % atlasCols;
	activeCol = ((activeCol % atlasCols) + atlasCols) % atlasCols;

	const { cols, rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const visibleCols = Math.min(atlasCols, Math.max(4, Math.floor((cols - 2) / 3)));
	const startCol = Math.max(0, Math.min(atlasCols - visibleCols, activeCol - Math.floor(visibleCols / 2)));
	const sorterLeft = -Math.floor((visibleCols * 3) / 2);
	const sorterTop = top + 11 + Math.max(0, Math.floor((rows - 29) / 2));
	const chuteRows = Math.min(atlasRows, Math.max(6, rows - (sorterTop - top) - 5));
	const dropRow = Math.floor(t.frameCount * 0.25) % chuteRows;

	t.printAlign('left', 'top');
	for (let i = 0; i < visibleCols; i++) {
		const col = startCol + i;
		const cellX = sorterLeft + i * 3;
		const act = col === activeCol;
		t.charColor(act ? 18 : 75, act ? 16 : 210, act ? 10 : 205);
		t.cellColor(act ? 255 : 18, act ? 225 : 32, act ? 70 : 38);
		t.print(String(col).padStart(2, '0') + ' ', cellX, sorterTop);
		t.charColor(act ? 255 : 40, act ? 225 : 130, act ? 70 : 135);
		t.cellColor(12, 14, 18);
		t.print(act ? ' v ' : '---', cellX, sorterTop + 1);
		for (let row = 0; row < chuteRows; row++) {
			const idx = row * atlasCols + col;
			const ch = idx < glyphs.length ? clean(glyphs[idx].character) : ' ';
			const drop = act && row === dropRow;
			t.charColor(drop ? 16 : act ? 255 : 55, drop ? 14 : act ? 225 : 185, drop ? 8 : act ? 80 : 180);
			t.cellColor(drop ? 255 : act ? 46 : 15, drop ? 225 : act ? 40 : 22, drop ? 70 : act ? 12 : 26);
			t.print(` ${ch} `, cellX, sorterTop + 2 + row, { markup: false });
		}
	}
	t.charColor(255, 225, 70);
	t.cellColor(12, 14, 18);
	t.print(`SLOT = ROW * ${atlasCols} + ${activeCol}`, sorterLeft, sorterTop + 3 + chuteRows);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODEFONT.TEXTURECOLUMNS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ATLAS COLUMN COUNT', [140, 210, 255]],
		['Glyphs wrap every textureColumns.', [140, 160, 190]],
		[`COLS: ${t.font.textureColumns} | ACTIVE COL: ${activeCol}`, [140, 255, 200]],
		['ARROWS/CLICK: COL | SPACE: AUTO', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + 18.5, top + 2 + (rows.length + 1) / 2);
	t.rect(38, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], index) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
