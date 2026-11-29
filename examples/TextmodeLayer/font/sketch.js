/**
 * @title TextmodeLayer.font
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const symbolLayer = t.layers.add({ fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
let activePage = 1;
let customFont = null;
const sheet = Object.assign(document.createElement('canvas'), { width: 128, height: 64 });
const ctx = sheet.getContext('2d');
ctx.fillStyle = '#ffffff';
for (let i = 0; i < 32; i++) {
	const [ox, oy] = [(i % 8) * 16, Math.floor(i / 8) * 16];
	ctx.fillRect(ox + 2, oy + 2 + (i % 3) * 3, 12, 3);
	ctx.fillRect(ox + 2 + (i % 4) * 3, oy + 2, 3, 12);
}
t.setup(async () => {
	customFont = await symbolLayer.loadTileset({ source: sheet, columns: 8, rows: 4 });
	symbolLayer.fontSize(fontSize());
});
t.mouseClicked(() => (activePage = 1 - activePage));
t.keyPressed((e) => e.key === ' ' && (activePage = 1 - activePage));
t.draw(() => {
	t.background(18, 16, 22);
	const pageW = Math.min(18, Math.floor((t.grid.cols - 7) / 2));
	const topRow = -Math.floor(t.grid.rows / 2) + 11 + Math.max(0, Math.floor((t.grid.rows - 32) / 2));
	const leftBg = activePage === 0 ? [245, 236, 215] : [198, 190, 172];
	const rightBg = activePage === 1 ? [38, 48, 68] : [26, 32, 46];
	const chars = t.layers.base.font.characters;
	const symCount = customFont ? customFont.characters.length : 0;
	const shift = Math.floor(t.secs * 3.5);
	t.charColor(255, 205, 85);
	t.print(activePage === 0 ? '* LEFT URSA *' : '* RIGHT CUSTOM *', activePage === 0 ? -pageW : 2, topRow + 8);
	for (let row = 0; row < 6; row++) {
		let leftText = row === 0 ? ` URSA (${chars.length})`.padEnd(pageW, ' ') : ' '.repeat(pageW);
		if (row >= 2 && row <= 4) {
			leftText = ' ';
			for (let col = 0; col < pageW - 2; col++) leftText += chars[33 + ((col + row * 7 + shift) % 56)].character;
			leftText = leftText.padEnd(pageW, ' ');
		}
		t.cellColor(...leftBg);
		t.charColor(row === 0 ? 150 : 34, row === 0 ? 48 : 30, row === 0 ? 34 : 38);
		t.print(leftText, -pageW - 1, topRow + 1 + row);
		t.cellColor(96, 68, 42);
		t.charColor(215, 185, 140);
		t.print('|', 0, topRow + 1 + row);
		t.cellColor(...rightBg);
		t.charColor(activePage === 1 ? 255 : 140, activePage === 1 ? 210 : 175, activePage === 1 ? 95 : 210);
		t.print(row === 0 ? ` CUSTOM (${symCount})`.padEnd(pageW, ' ') : ' '.repeat(pageW), 1, topRow + 1 + row);
	}
});
symbolLayer.draw(() => {
	t.clear();
	if (!customFont) return;
	const pageW = Math.min(18, Math.floor((symbolLayer.grid.cols - 7) / 2));
	const topRow =
		-Math.floor(symbolLayer.grid.rows / 2) + 11 + Math.max(0, Math.floor((symbolLayer.grid.rows - 32) / 2));
	const glyphs = symbolLayer.font.characters;
	const shift = Math.floor(t.secs * 3.5);
	t.charColor(activePage === 1 ? 130 : 95, activePage === 1 ? 240 : 155, activePage === 1 ? 255 : 195);
	t.cellColor(activePage === 1 ? 38 : 26, activePage === 1 ? 48 : 32, activePage === 1 ? 68 : 46);
	for (let row = 0; row < 3; row++) {
		let line = '';
		for (let col = 0; col < pageW - 2; col++) line += glyphs[(col + row * 5 + shift) % glyphs.length].character;
		t.print(line, 2, topRow + 3 + row, { markup: false });
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const [bDim, sDim] = [t.layers.base.font.maxGlyphDimensions, symbolLayer.font.maxGlyphDimensions];
	const [bLen, sLen] = [t.layers.base.font.characters.length, symbolLayer.font.characters.length];
	const rows = [
		['TEXTMODELAYER.FONT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: OPEN FOLIO SPECIMEN BOOK', [140, 210, 255]],
		['Each layer owns its own font atlas.', [140, 160, 190]],
		[`L ${bLen}:${bDim.width}x${bDim.height} | R ${sLen}:${sDim.width}x${sDim.height}`, [140, 255, 200]],
		['CLICK OR SPACE: FLIP ACTIVE FOLIO', [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i);
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = fontSize();
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
