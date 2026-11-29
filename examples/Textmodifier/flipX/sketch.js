/**
 * @title Textmodifier.flipX
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const PATTERNS = [
	{ name: 'WINGS', glyphs: ['R', 'P', '>', ')', '/'] },
	{ name: 'ARROWS', glyphs: ['>', ']', 'K', 'F', '\\'] },
	{ name: 'SIGIL', glyphs: ['Q', 'B', 'E', 'C', 'L'] },
	{ name: 'GLYPHS', glyphs: ['J', 'S', 'Z', '7', '?'] },
];
let patIdx = 0;

function stepPattern(delta) {
	patIdx = (patIdx + delta + PATTERNS.length) % PATTERNS.length;
}
t.mouseClicked(() => stepPattern(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') stepPattern(1);
	if (event.key === 'ArrowLeft') stepPattern(-1);
});

t.draw(() => {
	t.background(16, 10, 12);
	const minY = -Math.floor(t.grid.rows / 2) + 12;
	const maxY = Math.floor((t.grid.rows - 1) / 2) - 1;
	const halfW = Math.min(18, Math.floor((t.grid.cols - 6) / 2));
	const glyphs = PATTERNS[patIdx].glyphs;
	const pulseRow = minY + (Math.floor(t.frameCount / 4) % Math.max(2, maxY - minY + 1));
	t.printAlign('center', 'middle');
	t.cellColor(16, 10, 12);
	t.flipX(false);
	for (let y = minY; y <= maxY; y++) {
		t.charColor(y === pulseRow ? 255 : 130, y === pulseRow ? 225 : 145, 165);
		t.print(y === pulseRow ? '*' : '|', 0, y);
	}
	for (let y = minY + 1; y <= maxY - 1; y += 2) {
		const wave = Math.sin(t.secs * 2.4 + y * 0.45);
		const span = Math.max(4, Math.round(halfW * (0.55 + 0.35 * wave)));
		for (let offset = 3; offset <= span; offset += 3) {
			const glyph = glyphs[(offset + Math.abs(y)) % glyphs.length];
			t.flipX(false);
			t.charColor(255, 145, 55);
			t.print(glyph, -offset, y);
			t.flipX(true);
			t.charColor(120, 225, 255);
			t.print(glyph, offset, y);
		}
	}
	t.flipX(false);
});

labelLayer.draw(() => {
	const rows = [
		['TEXTMODIFIER.FLIPX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HORIZONTAL GLYPH MIRROR', [140, 210, 255]],
		['t.flipX(true) flips glyphs left-right.', [140, 160, 190]],
		[`CREST: ${PATTERNS[patIdx].name} | AXIS X=0`, [140, 255, 200]],
		['Click / Space / Arrows: cycle crest', [255, 200, 80]],
	];
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const boxW = Math.max(...rows.map((row) => [...row[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxW - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxW, rows.length + 2);
	t.pop();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
