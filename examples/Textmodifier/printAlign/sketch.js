/**
 * @title Textmodifier.printAlign
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });

const ALIGNS = [
	['left', 'top'],
	['center', 'middle'],
	['right', 'bottom'],
	['right', 'top'],
	['left', 'bottom'],
];
let alignIndex = 0;

const nextAlign = () => (alignIndex = (alignIndex + 1) % ALIGNS.length);
t.mouseClicked(nextAlign);
t.keyPressed((e) => e.key === ' ' && nextAlign());

function drawBox(x, y, w, h) {
	t.push();
	t.translate(x, y);
	t.rect(w, h);
	t.pop();
}

t.draw(() => {
	t.background(10, 22, 34);
	const [alignH, alignV] = ALIGNS[alignIndex];
	const anchorY = Math.max(-Math.floor(t.grid.rows / 2) + 15, 2);
	const halfW = Math.floor(t.grid.cols / 2);
	const botY = Math.floor((t.grid.rows - 1) / 2);

	// Animated harbor water tide ripples beneath the steel dock pier.
	for (let y = anchorY + 3; y <= botY; y++) {
		for (let x = -halfW; x <= halfW; x++) {
			const crest = Math.sin(x * 0.45 + t.secs * 2.2 + y * 0.8) > 0.35;
			t.push();
			t.translate(x, y);
			t.char(crest ? '~' : '-');
			t.cellColor(12, 34, 58);
			t.charColor(crest ? 110 : 48, crest ? 195 : 118, crest ? 235 : 168);
			t.point();
			t.pop();
		}
	}

	// Steel dock pier deck and pilings.
	t.char('=');
	t.cellColor(48, 58, 70);
	t.charColor(128, 146, 166);
	drawBox(0, anchorY + 3, Math.min(29, t.grid.cols - 4), 1);
	t.char('|');
	for (const px of [-9, 9]) drawBox(px, anchorY + 5, 1, 3);

	// Lock the orange cargo container onto the bollard via printAlign.
	t.printAlign(alignH, alignV);
	t.cellColor(214, 92, 28);
	t.charColor(255, 242, 220);
	t.print('CARGO\nBAY 4\n[===]', 0, anchorY, { markup: false });

	// Pulsing neon-yellow dock bollard pin at the anchor coordinate.
	t.char('O');
	t.cellColor(82, 74, 12);
	t.charColor(255, 215 + Math.round(Math.sin(t.secs * 5) * 40), 40);
	drawBox(0, anchorY, 1, 1);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const [alignH, alignV] = ALIGNS[alignIndex];
	const put = (row, text, r, g, b) => {
		t.charColor(r, g, b);
		t.print(text, left + 3, top + 3 + row, { markup: false });
	};
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	drawBox(left + 20.5, top + 5.5, 38, 8);
	put(0, 'TEXTMODIFIER.PRINTALIGN', 120, 240, 180);
	put(1, '------------------------------------', 70, 100, 140);
	put(2, 'CONCEPT: CONTAINER ANCHOR ALIGN', 140, 210, 255);
	put(3, 'printAlign(h, v) locks text to X,Y.', 140, 160, 190);
	put(4, `printAlign('${alignH}', '${alignV}')`, 140, 255, 200);
	put(5, 'Click / Space: cycle alignment', 255, 200, 80);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
