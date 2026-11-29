/**
 * @title Textmodifier.randomSeed
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const SEEDS = [101, 202, 303, 404];
const GLYPHS = ['*', '+', '.', '@'];
const state = { index: 0 };
const cycleSeed = (delta) => {
	state.index = (state.index + delta + SEEDS.length) % SEEDS.length;
};

t.mouseClicked(() => cycleSeed(1));
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') cycleSeed(1);
	if (data.key === 'ArrowLeft') cycleSeed(-1);
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const minY = safeTop + 3;
	const maxY = top + rows - 2;
	const seed = SEEDS[state.index];

	t.background(8, 16, 36);
	t.cellColor(8, 16, 36);
	t.charColor(75, 130, 195);
	for (let y = safeTop + 1; y <= maxY; y++) t.print('|', 0, y);

	t.printAlign('center', 'middle');
	t.charColor(130, 235, 255);
	t.print('LOCKED SEED', Math.round(-cols / 4), safeTop + 1);
	t.charColor(255, 210, 115);
	t.print('FREE UNSEEDED', Math.round(cols / 4), safeTop + 1);

	t.randomSeed(seed);
	for (let idx = 0; idx < 18; idx++) {
		const starX = Math.floor(t.random(left + 2, -2));
		const starY = Math.floor(t.random(minY, maxY));
		const glyph = GLYPHS[Math.floor(t.random(GLYPHS.length))];
		const shade = Math.floor(t.random(150, 255));
		t.charColor(120, shade, 255);
		t.print(glyph, starX, starY);
	}

	t.randomSeed(seed * 7 + Math.floor(t.frameCount / 18));
	for (let idx = 0; idx < 18; idx++) {
		const starX = Math.floor(t.random(2, left + cols - 2));
		const starY = Math.floor(t.random(minY, maxY));
		const glyph = GLYPHS[Math.floor(t.random(GLYPHS.length))];
		const shade = Math.floor(t.random(165, 255));
		t.charColor(255, shade, 115);
		t.print(glyph, starX, starY);
	}
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const lines = [
		['TEXTMODIFIER.RANDOMSEED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: REPEATABLE RANDOM SEQUENCE', [140, 210, 255]],
		['Left locks seed; stars stay fixed.', [140, 160, 190]],
		['Right advances seed; chart drifts.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SEED: ${SEEDS[state.index]}  PRESET: ${state.index + 1}/4`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE SEED', [255, 200, 80]],
	];
	t.clear();
	t.char(' ');
	t.charColor(6, 10, 22);
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 20.5, top + 6.5);
	t.rect(38, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	for (let row = 0; row < lines.length; row++) {
		t.charColor(lines[row][1][0], lines[row][1][1], lines[row][1][2]);
		t.print(lines[row][0], left + 3, top + 3 + row);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
