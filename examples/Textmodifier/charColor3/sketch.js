/**
 * @title Textmodifier.charColor3
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const PALETTES = [
	{ name: 'LANTERN', low: [255, 115, 55], high: [255, 220, 110], core: [255, 245, 195] },
	{ name: 'SAKURA', low: [235, 95, 165], high: [255, 185, 210], core: [255, 235, 245] },
	{ name: 'FROST', low: [75, 165, 255], high: [135, 245, 225], core: [225, 255, 255] },
];
let paletteIndex = 0;

function cyclePalette() {
	paletteIndex = (paletteIndex + 1) % PALETTES.length;
}
t.mousePressed(cyclePalette);
t.keyPressed((data) => {
	if (data.key === ' ') cyclePalette();
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const bottom = top + rows - 2;
	const spanH = Math.max(10, bottom - safeTop);
	const spanW = Math.min(44, cols - 10);
	const leftEdge = -Math.floor(spanW / 2);
	const pal = PALETTES[paletteIndex];

	t.background(10, 14, 34);
	t.cellColor(10, 14, 34);
	t.printAlign('center', 'middle');
	t.charColor(135, 160, 225, 85);
	for (let star = 0; star < 14; star++) {
		t.print('.', leftEdge + ((star * 13 + 5) % spanW), safeTop + ((star * 7 + 2) % Math.max(4, spanH - 2)));
	}

	for (let i = 0; i < 7; i++) {
		const speed = 0.08 + (i % 3) * 0.04;
		const travel = (((i * 5 + t.frameCount * speed) % spanH) + spanH) % spanH;
		const y = Math.round(bottom - travel);
		const x = Math.round(leftEdge + ((i + 0.5) / 7) * spanW + Math.sin(t.frameCount * 0.04 + i * 1.4) * 1.6);
		const rise = travel / spanH;
		const r = Math.round(pal.low[0] + (pal.high[0] - pal.low[0]) * rise);
		const g = Math.round(pal.low[1] + (pal.high[1] - pal.low[1]) * rise);
		const b = Math.round(pal.low[2] + (pal.high[2] - pal.low[2]) * rise);

		t.charColor(r, g, b, 85);
		t.print(':', x, y - 2);
		t.print('..', x, y + 2);
		t.charColor(r, g, b, 220);
		t.print('/-\\', x, y - 1);
		t.print('| |', x, y);
		t.print('\\_/', x, y + 1);
		t.charColor(pal.core[0], pal.core[1], pal.core[2], 255);
		t.print('*', x, y);
		t.charColor(r, g, b, 130);
		t.print('.', x, Math.min(bottom, y + 3));
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const lines = [
		['TEXTMODIFIER.CHARCOLOR3', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RGB(A) GLYPH INK', [140, 210, 255]],
		['charColor(r, g, b, a) glows lanterns.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`PALETTE: ${PALETTES[paletteIndex].name}`, [140, 255, 200]],
		['CLICK/SPACE: CYCLE PALETTE', [255, 200, 80]],
	];
	t.clear();
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 20.5, top + 6);
	t.rect(38, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	for (let row = 0; row < lines.length; row++) {
		t.charColor(...lines[row][1]);
		t.print(lines[row][0], left + 3, top + 3 + row);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
