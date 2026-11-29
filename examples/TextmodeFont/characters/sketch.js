/**
 * @title TextmodeFont.characters
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let page = 0;
let slot = 0;
let autoPages = true;
const clean = (ch) => (ch === '\n' || ch === '\r' || ch === '\t' ? ' ' : ch);

function flipPage(delta) {
	const pages = Math.max(1, Math.ceil(t.font.characters.length / 32));
	autoPages = false;
	page = (page + delta + pages) % pages;
}
t.keyPressed((event) => {
	if (event.key === 'ArrowRight' || event.key === ' ') flipPage(1);
	else if (event.key === 'ArrowLeft') flipPage(-1);
});
t.mouseClicked(() => flipPage(1));

t.draw(() => {
	t.background(18, 10, 8);
	const glyphs = t.font.characters;
	if (!glyphs.length) return;
	const pages = Math.max(1, Math.ceil(glyphs.length / 32));
	const step = Math.floor(t.frameCount / 18);
	slot = step % 32;
	if (autoPages) page = Math.floor(step / 32) % pages;

	const caseTop = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 29) / 2));
	const first = (page % pages) * 32;

	// Wooden 8x4 specimen type case frame and 32 numbered compartments.
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(72, 42, 24);
	t.push();
	t.translate(0, caseTop + 6);
	t.rect(33, 13);
	t.pop();
	t.charColor(235, 200, 140);
	t.cellColor(18, 10, 8);
	t.print(`DRAWER ${page + 1}/${pages}`, -16, caseTop - 1);

	for (let i = 0; i < 32 && first + i < glyphs.length; i++) {
		const idx = first + i;
		const cellX = -15 + (i % 8) * 4;
		const cellY = caseTop + 1 + Math.floor(i / 8) * 3;
		const isLit = i === slot;
		t.cellColor(isLit ? 220 : 28, isLit ? 170 : 16, isLit ? 48 : 12);
		t.charColor(isLit ? 20 : 240, isLit ? 12 : 225, isLit ? 6 : 190);
		t.print(` ${clean(glyphs[idx].character)} `, cellX, cellY, { markup: false });
		t.charColor(isLit ? 42 : 145, isLit ? 24 : 115, isLit ? 10 : 85);
		t.print(String(idx).padStart(3, '0'), cellX, cellY + 1);
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const glyphs = t.font.characters;
	const pages = Math.max(1, Math.ceil(glyphs.length / 32));
	const idx = Math.min(glyphs.length - 1, page * 32 + slot);
	const hex = glyphs[idx] ? glyphs[idx].unicode.toString(16).toUpperCase().padStart(4, '0') : '----';
	const rows = [
		['TEXTMODEFONT.CHARACTERS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ORDERED GLYPH ARRAY', [140, 210, 255]],
		['characters[i] holds glyph & unicode.', [140, 160, 190]],
		[`PAGE ${page + 1}/${pages} | IDX ${idx} -> U+${hex}`, [140, 255, 200]],
		['ARROWS/SPACE/CLICK: FLIP DRAWER', [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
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
