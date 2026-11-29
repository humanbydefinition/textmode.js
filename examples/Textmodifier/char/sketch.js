/**
 * @title Textmodifier.char
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const GLYPHS = ['#', '@', '%', '&', '+'];
let glyphIndex = 0;
let readBack = '#';

const stepGlyph = (d) => (glyphIndex = (glyphIndex + d + GLYPHS.length) % GLYPHS.length);
t.mouseClicked(() => stepGlyph(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'ArrowDown') stepGlyph(1);
	if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') stepGlyph(-1);
});

function drawBox(x, y, w, h) {
	t.push();
	t.translate(x, y);
	t.rect(w, h);
	t.pop();
}

t.draw(() => {
	t.background(24, 14, 14);
	const centerY = Math.floor((-Math.floor(t.grid.rows / 2) + 11 + Math.floor((t.grid.rows - 1) / 2) - 2) / 2);
	const padX = -Math.min(11, Math.floor(t.grid.cols * 0.24));
	const cardX = Math.min(7, Math.floor(t.grid.cols * 0.16));

	// Left tactile rubber ink pad selector.
	t.char(' ');
	t.cellColor(52, 26, 24);
	drawBox(padX, centerY, 9, 11);
	t.printAlign('center', 'middle');
	t.charColor(218, 175, 148);
	t.print('INK PAD', padX, centerY - 4, { markup: false });
	for (let i = 0; i < GLYPHS.length; i++) {
		const active = i === glyphIndex;
		t.cellColor(active ? 196 : 36, active ? 52 : 20, active ? 36 : 20);
		drawBox(padX, centerY - 2 + i, 7, 1);
		t.charColor(active ? 255 : 190, active ? 236 : 150, active ? 220 : 140);
		t.print(active ? `> [ ${GLYPHS[i]} ]` : `  [ ${GLYPHS[i]} ]`, padX, centerY - 2 + i, { markup: false });
	}

	// Right cream proof card with animated stamp head hopping cell-by-cell.
	t.char(' ');
	t.cellColor(238, 230, 214);
	drawBox(cardX, centerY, 17, 11);
	t.charColor(78, 52, 46);
	t.print('PROOF CARD', cardX, centerY - 4, { markup: false });
	t.char(GLYPHS[glyphIndex]);
	readBack = t.char();

	const headStep = Math.floor(t.secs * 4) % 24;
	for (let cell = 0; cell <= headStep; cell++) {
		const isHead = cell === headStep;
		t.push();
		t.translate(cardX - 5 + (cell % 6) * 2, centerY - 2 + Math.floor(cell / 6));
		t.char(readBack);
		t.cellColor(isHead ? 216 : 238, isHead ? 68 : 230, isHead ? 46 : 214);
		t.charColor(isHead ? 255 : 208, isHead ? 245 : 62, isHead ? 225 : 42);
		t.point();
		t.pop();
	}

	// Mint audit badge displaying the t.char() readback.
	t.char(' ');
	t.cellColor(20, 62, 50);
	drawBox(cardX, centerY + 3, 15, 3);
	t.charColor(125, 248, 196);
	t.print(`t.char() -> "${readBack}"`, cardX, centerY + 3, { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const put = (row, text, r, g, b) => {
		t.charColor(r, g, b);
		t.print(text, left + 3, top + 3 + row, { markup: false });
	};
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	drawBox(left + 20.5, top + 5.5, 38, 8);
	put(0, 'TEXTMODIFIER.CHAR', 120, 240, 180);
	put(1, '------------------------------------', 70, 100, 140);
	put(2, 'CONCEPT: SET & READ BRUSH GLYPH', 140, 210, 255);
	put(3, 't.char() returns active stamp glyph.', 140, 160, 190);
	put(4, `READBACK: t.char() === "${readBack}"`, 140, 255, 200);
	put(5, 'Click / Space / Arrows: next stamp', 255, 200, 80);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
