/**
 * @title Textmodifier.setup
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const TINT_RGB = { AMBER: [255, 210, 90], CYAN: [105, 240, 255], ROSE: [255, 135, 195] };
const TINTS = Object.keys(TINT_RGB);
const GARDEN = [
	'#######################',
	'#.......#.............#',
	'#.#####.#.#####.#####.#',
	'#.#...#...#...#.#...#.#',
	'#.#.#.#####.#.#.#.#.#.#',
	'#...#.......#.....#...#',
	'#.#########.#########.#',
	'#.....................#',
	'#######################',
];
const garden = [];
const path = [];
let setupRuns = 0;
let tintIndex = 0;

t.setup(() => {
	// setup() runs once before draw(), building the 9x23 hedge labyrinth and path.
	setupRuns += 1;
	for (const row of GARDEN) garden.push(row.split(''));
	const turns = [1, 1, 7, 1, 7, 3, 9, 3, 9, 1, 21, 1, 21, 7, 11, 7, 11, 5, 5, 5, 5, 3, 3, 3, 3, 5, 1, 5, 1, 1];
	for (let i = 0; i < turns.length - 2; i += 2) {
		const [x0, y0, x1, y1] = [turns[i], turns[i + 1], turns[i + 2], turns[i + 3]];
		const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
		for (let s = 0; s < steps; s++) path.push([x0 + Math.sign(x1 - x0) * s, y0 + Math.sign(y1 - y0) * s]);
	}
});

t.mouseClicked(() => (tintIndex = (tintIndex + 1) % TINTS.length));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') tintIndex = (tintIndex + 1) % TINTS.length;
});
const mix = (base, tint, k) => base.map((v, i) => Math.round(v + tint[i] * k));
t.draw(() => {
	t.background(10, 18, 14);
	if (garden.length === 0) return;
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const mapTop = Math.max(safeTop, Math.round((safeTop + Math.floor((t.grid.rows - 1) / 2) - 9) / 2));
	const headIdx = Math.floor(t.secs * 6) % path.length;
	const [fx, fy] = path[headIdx];
	const [tx, ty] = path[(headIdx - 1 + path.length) % path.length];
	const tint = TINT_RGB[TINTS[tintIndex]];
	t.printAlign('left', 'top');
	for (let r = 0; r < 9; r++) {
		for (let c = 0; c < 23; c++) {
			const hedge = garden[r][c] === '#';
			const glow = Math.max(0, 1 - Math.hypot(c - fx, r - fy) / 4);
			t.cellColor(...mix(hedge ? [24, 58, 34] : [14, 24, 18], tint, glow * 0.22));
			t.charColor(...mix(hedge ? [62, 138, 76] : [36, 56, 42], tint, glow * 0.45));
			t.print(hedge ? ((r + c) % 2 === 0 ? '#' : '%') : '.', -11 + c, mapTop + r);
		}
	}
	t.cellColor(18, 34, 24);
	t.charColor(...mix([0, 0, 0], tint, 0.75));
	t.print('o', -11 + tx, mapTop + ty);
	t.cellColor(...mix([0, 0, 0], tint, 0.45));
	t.charColor(255, 255, 235);
	t.print('*', -11 + fx, mapTop + fy);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.SETUP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ONE-TIME INITIALIZATION', [140, 210, 255]],
		['Builds labyrinth once before draw().', [140, 160, 190]],
		[`SETUP RUNS: ${setupRuns} | TINT: ${TINTS[tintIndex]}`, [140, 255, 200]],
		['CLICK OR SPACE: CYCLE LANTERN TINT', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, rows.length + 2);
	t.resetMatrix();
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
