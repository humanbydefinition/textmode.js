/**
 * @title TextmodeFont.creation
 */
const BESCII_URL = 'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/Bescii-Mono.ttf';
const GLYPHS = ['A', 'G', 'R', 'M', '&'];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let fontName = 'LOADING';
let glyphIndex = 0;
let sweepStart = 0;

function nextStamp() {
	glyphIndex = (glyphIndex + 1) % GLYPHS.length;
	sweepStart = t.frameCount;
}
t.setup(async () => {
	try {
		await t.loadFont(BESCII_URL, true);
		t.fontSize(getFontSize());
		fontName = 'BESCII';
		sweepStart = t.frameCount;
	} catch {
		fontName = 'DEFAULT';
	}
});
t.mouseClicked(nextStamp);
t.keyPressed((e) => e.key === ' ' && nextStamp());

t.draw(() => {
	t.background(24, 18, 14);
	const atlas = t.font.framebuffer;
	if (!atlas) return;
	const { cols, rows } = t.grid;
	const folioW = Math.min(44, Math.max(30, cols - 4));
	const folioH = Math.min(15, Math.max(12, rows - 13));
	const [folioLeft, folioTop] = [-Math.floor(folioW / 2), -Math.floor(rows / 2) + 11];
	const leftW = Math.floor(folioW / 2);
	const [spineX, rightW] = [folioLeft + leftW, folioW - leftW - 1];
	t.printAlign('left', 'top');
	t.cellColor(42, 31, 22);
	t.charColor(165, 130, 75);
	for (let r = 0; r < folioH; r++) t.print(`${' '.repeat(leftW)}|${' '.repeat(rightW)}`, folioLeft, folioTop + r);
	const glyph = GLYPHS[glyphIndex];
	const idx = Math.max(0, t.font.characters.indexOf(t.font.characterMap.get(glyph)));
	const pixels = atlas.readPixels(0);
	const [aCols, aRows] = [t.font.textureColumns, t.font.textureRows];
	const [stampW, stampH] = [Math.min(11, leftW - 4), Math.min(8, folioH - 5)];
	const stampX = folioLeft + Math.floor((leftW - stampW) / 2);
	for (let y = 0; y < stampH; y++) {
		const py = Math.floor((Math.floor(idx / aCols) + (y + 0.5) / stampH) * (atlas.height / aRows));
		for (let x = 0; x < stampW; x++) {
			const px = Math.floor(((idx % aCols) + (x + 0.5) / stampW) * (atlas.width / aCols));
			const ink = pixels[(py * atlas.width + px) * 4] > 128;
			t.cellColor(ink ? 210 : 28, ink ? 70 : 21, ink ? 70 : 16);
			t.charColor(ink ? 250 : 75, ink ? 236 : 58, ink ? 220 : 44);
			t.print(ink ? '#' : '.', stampX + x, folioTop + 2 + y);
		}
	}
	t.cellColor(210, 70, 70);
	t.charColor(255, 238, 220);
	t.print(`(*) ${glyph}`, folioLeft + 2, folioTop + folioH - 2, { markup: false });
	t.cellColor(42, 31, 22);
	t.charColor(85, 205, 190);
	t.print('-'.repeat(rightW - 2), spineX + 2, folioTop + 1);
	const lines = [`FOLIO // ${fontName}`, 'AaBbCcDdEeFf', '0123456789 &%', `${t.font.characters.length} GLYPHS`];
	const activeRow = Math.floor(t.frameCount / 28) % lines.length;
	for (let i = 0; i < lines.length; i++) {
		const shown = Math.max(0, Math.min(lines[i].length, t.frameCount - sweepStart - i * 4));
		const active = i === activeRow;
		t.cellColor(active ? 58 : 42, active ? 32 : 31, active ? 26 : 22);
		t.charColor(active ? 255 : 240, active ? 130 : 228, active ? 110 : 206);
		t.print(lines[i].slice(0, Math.min(shown, rightW - 2)), spineX + 2, folioTop + 2 + i * 3, { markup: false });
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const rows = [
		['TEXTMODEFONT.CREATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BUILD & SWAP FONT ATLAS', [140, 210, 255]],
		['loadFont(url, true) builds new glyphs.', [140, 160, 190]],
		[`FONT: ${fontName} | ${t.layers.base.font.characters.length} GLYPHS`, [140, 255, 200]],
		['CLICK / SPACE: NEXT STAMP & SWEEP', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let r = 0; r < 8; r++) t.print(' '.repeat(40), left + 2, top + 2 + r);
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
