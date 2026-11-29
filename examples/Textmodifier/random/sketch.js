/**
 * @title Textmodifier.random
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const RANGES = [
	{ name: 'FULL SPAN', minCol: 0, maxCol: 16 },
	{ name: 'CENTER BAND', minCol: 4, maxCol: 12 },
	{ name: 'LEFT HALF', minCol: 0, maxCol: 8 },
	{ name: 'RIGHT HALF', minCol: 8, maxCol: 16 },
];
const bins = new Array(16).fill(0);
const state = { index: 0, total: 0, drops: [] };
const cycleRange = (delta) => {
	state.index = (state.index + delta + RANGES.length) % RANGES.length;
	bins.fill(0);
	state.drops = [];
	state.total = 0;
};

t.mouseClicked(() => cycleRange(1));
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') cycleRange(1);
	if (data.key === 'ArrowLeft') cycleRange(-1);
});

t.draw(() => {
	const { rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const baseY = top + rows - 3;
	const maxBar = Math.max(6, Math.min(11, baseY - safeTop - 4));
	const span = RANGES[state.index];
	t.background(8, 22, 18);
	for (let rep = 0; rep < 2; rep++) {
		state.drops.push({ col: Math.floor(t.random(span.minCol, span.maxCol)), y: baseY - maxBar - 2 });
	}
	state.drops = state.drops.filter((drop) => {
		drop.y += 0.72;
		if (drop.y < baseY) return true;
		bins[drop.col] += 1;
		state.total += 1;
		if (bins[drop.col] >= maxBar) for (let idx = 0; idx < 16; idx++) bins[idx] = Math.floor(bins[idx] * 0.5);
		return false;
	});
	t.cellColor(8, 22, 18);
	t.charColor(175, 255, 215);
	for (const drop of state.drops) t.print('*', -15 + drop.col * 2, Math.max(safeTop, Math.round(drop.y)));
	for (let col = 0; col < 16; col++) {
		const inRange = col >= span.minCol && col < span.maxCol;
		t.charColor(inRange ? 115 : 36, inRange ? 255 : 78, inRange ? 195 : 62);
		t.print(inRange ? '=' : '.', -15 + col * 2, baseY + 1);
	}
	t.cellColor(22, 145, 102);
	t.charColor(145, 255, 200);
	for (let col = 0; col < 16; col++) {
		for (let row = 0; row < bins[col]; row++)
			t.print(row === bins[col] - 1 ? '^' : '#', -15 + col * 2, baseY - row);
	}
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const span = RANGES[state.index];
	const lines = [
		['TEXTMODIFIER.RANDOM', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: UNIFORM RANDOM RANGE', [140, 210, 255]],
		['random(a, b) picks evenly in range.', [140, 160, 190]],
		['Active rails mark sampled columns.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SPAN: ${span.name} (${span.minCol}-${span.maxCol})  N=${state.total}`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE RANGE', [255, 200, 80]],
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
