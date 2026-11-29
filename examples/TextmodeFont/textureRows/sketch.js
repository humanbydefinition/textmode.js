/**
 * @title TextmodeFont.textureRows
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let activeRow = 0;
let autoRide = true;

function stepRow(delta) {
	const atlasRows = t.font.textureRows || 1;
	autoRide = false;
	activeRow = (activeRow + delta + atlasRows) % atlasRows;
}
t.keyPressed((e) => {
	if (e.key === 'ArrowDown') stepRow(1);
	else if (e.key === 'ArrowUp') stepRow(-1);
	else if (e.key === ' ') autoRide = !autoRide;
});
t.mouseClicked(() => stepRow(1));

t.draw(() => {
	t.background(8, 16, 12);
	const atlasCols = t.font.textureColumns;
	const atlasRows = t.font.textureRows;
	const glyphs = t.font.characters;
	if (!atlasCols || !atlasRows || !glyphs.length) return;
	if (autoRide) activeRow = Math.floor(t.frameCount / 40) % atlasRows;
	activeRow = ((activeRow % atlasRows) + atlasRows) % atlasRows;
	const caseTop = -Math.floor(t.grid.rows / 2) + 11;
	const visibleRows = Math.min(atlasRows, Math.max(5, t.grid.rows - 15));
	const startRow = Math.max(0, Math.min(atlasRows - visibleRows, activeRow - Math.floor(visibleRows / 2)));
	const shownCols = Math.min(atlasCols, Math.max(8, Math.floor((t.grid.cols - 12) / 2)));
	const lanternCol = Math.floor(t.frameCount * 0.25) % shownCols;
	const caseLeft = -Math.floor((shownCols * 2 + 10) / 2);
	t.printAlign('left', 'top');
	for (let s = 0; s < visibleRows; s++) {
		const row = startRow + s;
		const y = caseTop + s;
		const act = row === activeRow;
		t.charColor(act ? 80 : 135, act ? 255 : 92, act ? 170 : 60);
		t.cellColor(act ? 14 : 26, act ? 56 : 18, act ? 36 : 12);
		t.print(`${act ? '[>]' : ' | '} R${String(row).padStart(2, '0')} `, caseLeft, y);
		for (let col = 0; col < shownCols; col++) {
			const idx = row * atlasCols + col;
			const raw = idx < glyphs.length ? glyphs[idx].character : ' ';
			const ch = raw === '\n' || raw === '\r' || raw === '\t' ? ' ' : raw;
			const hit = act && col === lanternCol;
			t.charColor(hit ? 10 : act ? 185 : 200, hit ? 24 : act ? 255 : 175, hit ? 16 : act ? 215 : 135);
			t.cellColor(hit ? 80 : act ? 16 : 18, hit ? 245 : act ? 60 : 22, hit ? 160 : act ? 38 : 16);
			t.print(ch + ' ', caseLeft + 9 + col * 2, y, { markup: false });
		}
	}
	const first = activeRow * atlasCols;
	t.charColor(80, 245, 160);
	t.cellColor(8, 16, 12);
	t.print(`SHELF ${activeRow}: SLOTS ${first}..${first + atlasCols - 1}`, caseLeft, caseTop + visibleRows + 1);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODEFONT.TEXTUREROWS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ATLAS SHELF ROW COUNT', [140, 210, 255]],
		['Each row stores one glyph shelf.', [140, 160, 190]],
		[`ROWS: ${t.font.textureRows} | SHELF ROW: ${activeRow}`, [140, 255, 200]],
		['UP/DOWN/CLICK: ROW | SPACE: AUTO', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + 18.5, top + 2 + (rows.length + 1) / 2);
	t.rect(38, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
