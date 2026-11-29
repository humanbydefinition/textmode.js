/**
 * @title TextmodeFont.framebuffer
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let aimCol = 0;
let aimRow = 0;
let autoScan = true;

t.keyPressed((e) => {
	if (e.key === ' ') return (autoScan = !autoScan);
	const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
	if (!dirs[e.key]) return;
	autoScan = false;
	aimCol = (aimCol + dirs[e.key][0] + t.font.textureColumns) % t.font.textureColumns;
	aimRow = (aimRow + dirs[e.key][1] + t.font.textureRows) % t.font.textureRows;
});
t.mouseClicked(() => (autoScan = !autoScan));

t.draw(() => {
	t.background(6, 24, 28);
	const { framebuffer: atlas, textureColumns: atlasCols, textureRows: atlasRows, characters } = t.font;
	if (!atlas) return;
	const pixels = atlas.readPixels(0);
	const [tileW, tileH] = [atlas.width / atlasCols, atlas.height / atlasRows];
	const ink = (cx, cy) => pixels[(Math.floor(cy * tileH) * atlas.width + Math.floor(cx * tileW)) * 4] > 128;
	if (autoScan) {
		const ascii = characters.filter((g) => g.unicode >= 33 && g.unicode <= 126);
		const idx = Math.max(0, characters.indexOf(ascii[Math.floor(t.frameCount / 28) % Math.max(1, ascii.length)]));
		[aimCol, aimRow] = [idx % atlasCols, Math.floor(idx / atlasCols)];
	}
	const { cols, rows } = t.grid;
	const [stageW, stageH] = [Math.min(44, Math.max(26, cols - 4)), Math.min(16, Math.max(12, rows - 13))];
	const stageTop = -Math.floor(rows / 2) + 11;
	const stripCols = Math.min(atlasCols, stageW - 4);
	const startCol = Math.max(0, Math.min(atlasCols - stripCols, aimCol - Math.floor(stripCols / 2)));
	const startRow = Math.max(0, Math.min(atlasRows - 3, aimRow - 1));
	t.printAlign('left', 'top');
	t.cellColor(10, 36, 42);
	t.charColor(65, 145, 155);
	for (const sy of [stageTop, stageTop + 4])
		t.print('o.'.repeat(Math.ceil(stripCols / 2)).slice(0, stripCols), -Math.floor(stripCols / 2), sy);
	for (let r = 0; r < 3; r++) {
		for (let c = 0; c < stripCols; c++) {
			const [col, row] = [startCol + c, startRow + r];
			const hits = (ink(col + 0.35, row + 0.4) ? 1 : 0) + (ink(col + 0.65, row + 0.65) ? 1 : 0);
			const aimed = col === aimCol && row === aimRow;
			t.cellColor(aimed ? 24 : 12, aimed ? 74 : 38 + hits * 12, aimed ? 44 : 46 + hits * 14);
			t.charColor(aimed ? 145 : 125, aimed ? 255 : 245, aimed ? 130 : 255);
			t.print([' ', ':', '#'][hits], -Math.floor(stripCols / 2) + c, stageTop + 1 + r);
		}
	}
	const [cutW, cutH] = [Math.min(12, stageW - 10), Math.min(8, stageH - 7)];
	const [cutLeft, cutTop] = [-Math.floor(cutW / 2), stageTop + 6];
	for (let y = 0; y < cutH; y++) {
		t.cellColor(6, 24, 28);
		t.charColor(145, 255, 130);
		t.print(y === Math.floor(cutH / 2) ? '-+' : ' |', cutLeft - 2, cutTop + y);
		t.print(y === Math.floor(cutH / 2) ? '+-' : '| ', cutLeft + cutW, cutTop + y);
		for (let x = 0; x < cutW; x++) {
			const lit = ink(aimCol + (x + 0.5) / cutW, aimRow + (y + 0.5) / cutH);
			t.cellColor(lit ? 22 : 9, lit ? 78 : 30, lit ? 88 : 34);
			t.charColor(lit ? 125 : 42, lit ? 245 : 95, lit ? 255 : 105);
			t.print(lit ? '#' : '.', cutLeft + x, cutTop + y);
		}
	}
	t.cellColor(6, 24, 28);
	t.charColor(145, 255, 130);
	t.print(`TILE (${aimCol},${aimRow}) | ${atlas.width}x${atlas.height}PX`, -10, cutTop + cutH, { markup: false });
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const fb = t.font.framebuffer;
	const status = `FB ${fb ? `${fb.width}x${fb.height}` : '--'} | (${aimCol},${aimRow}) ${autoScan ? 'AUTO' : 'HOLD'}`;
	const rows = [
		['TEXTMODEFONT.FRAMEBUFFER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: READ GLYPH ATLAS TEXELS', [140, 210, 255]],
		['framebuffer.readPixels(0) reads bits.', [140, 160, 190]],
		[status, [140, 255, 200]],
		['ARROWS: STEP | CLICK/SPACE: AUTO', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let r = 0; r < 8; r++) t.print(' '.repeat(39), left + 2, top + 2 + r);
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
