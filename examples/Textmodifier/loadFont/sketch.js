/**
 * @title Textmodifier.loadFont
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const PANGRAMS = [
	'THE QUICK BROWN FOX\nJUMPS OVER THE LAZY DOG.',
	'PACK MY BOX WITH FIVE\nDOZEN LIQUOR JUGS.',
	'SPHINX OF BLACK QUARTZ,\nJUDGE MY VOW!',
];
let pangramIndex = 0;
let startFrame = 0;
let fontStatus = 'LOADING...';

t.setup(async () => {
	try {
		await t.loadFont(
			'https://cdn.jsdelivr.net/gh/humanbydefinition/textmode.js@main/examples/assets/Bescii-Mono.ttf'
		);
		t.fontSize(getFontSize());
		fontStatus = 'BESCII-MONO';
	} catch {
		fontStatus = 'DEFAULT URSA';
	}
});
const nextPangram = () => {
	pangramIndex = (pangramIndex + 1) % PANGRAMS.length;
	startFrame = t.frameCount;
};
t.mouseClicked(nextPangram);
t.keyPressed((e) => e.key === ' ' && nextPangram());

function drawBox(x, y, w, h) {
	t.push();
	t.translate(x, y);
	t.rect(w, h);
	t.pop();
}

t.draw(() => {
	t.background(20, 18, 16);
	const text = PANGRAMS[pangramIndex];
	const typed = Math.min(text.length, Math.floor((t.frameCount - startFrame) / 3) % (text.length + 24));
	const sheetW = Math.min(35, Math.max(25, t.grid.cols - 4));
	const sheetTop = -Math.floor(t.grid.rows / 2) + 11;
	const textX = -Math.floor((sheetW - 1) / 2) + 2;

	// Ivory paper sheet and brass typewriter carriage bar.
	t.char(' ');
	t.cellColor(235, 228, 212);
	drawBox(0, sheetTop + 5, sheetW, 11);
	t.char('=');
	t.cellColor(72, 54, 24);
	t.charColor(210, 162, 64);
	drawBox(0, sheetTop, sheetW, 1);

	const split = text.indexOf('\n');
	const col = typed > split ? typed - split - 1 : typed;
	t.printAlign('left', 'top');
	t.charColor(255, 220, 120);
	t.print('V', textX + Math.min(col, sheetW - 5), sheetTop, { markup: false });

	// Specimen header, live typed pangram, and specimen glyph footer.
	t.cellColor(235, 228, 212);
	t.charColor(135, 102, 42);
	t.print(`SPECIMEN // ${fontStatus}`, textX, sheetTop + 2, { markup: false });
	t.charColor(24, 24, 28);
	t.print(text.slice(0, typed), textX, sheetTop + 4, { leading: 2, markup: false });
	t.cellColor(220, 212, 194);
	t.charColor(80, 76, 70);
	t.print('ABCDEFGHIJKLM 012345 +=*#'.slice(0, sheetW - 4), textX, sheetTop + 9, { markup: false });
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const put = (row, line, r, g, b) => {
		t.charColor(r, g, b);
		t.print(line, left + 3, top + 3 + row, { markup: false });
	};
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	drawBox(left + 20.5, top + 5.5, 38, 8);
	put(0, 'TEXTMODIFIER.LOADFONT', 120, 240, 180);
	put(1, '------------------------------------', 70, 100, 140);
	put(2, 'CONCEPT: ASYNC TYPEFACE LOADING', 140, 210, 255);
	put(3, 'loadFont() swaps the active atlas.', 140, 160, 190);
	put(4, `FONT: ${fontStatus} (${t.font.characters.length})`, 140, 255, 200);
	put(5, 'Click / Space: next pangram', 255, 200, 80);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
