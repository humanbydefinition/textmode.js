/**
 * @title Textmodifier.triangle
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const TACKS = [
	{ name: 'PORT TACK', main: [2, -9, -11, 2, 2, 2], jib: [3, -6, 10, 2, 3, 2], hull: [-12, 3, 12, 3, -5, 6] },
	{ name: 'RUN FREE', main: [0, -9, 12, 2, 0, 2], jib: [-1, -7, -11, 2, -1, 2], hull: [-11, 3, 11, 3, 0, 6] },
	{ name: 'STARBOARD', main: [-2, -9, 11, 2, -2, 2], jib: [-3, -6, -10, 2, -3, 2], hull: [-12, 3, 12, 3, 5, 6] },
];
let tackIndex = 0;

function stepTack(delta) {
	tackIndex = (tackIndex + delta + TACKS.length) % TACKS.length;
}
t.mouseClicked(() => stepTack(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') stepTack(1);
	else if (event.key === 'ArrowLeft') stepTack(-1);
});

t.draw(() => {
	t.background(8, 20, 36);
	const { cols, rows } = t.grid;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const scale = Math.max(0.8, Math.min((cols - 6) / 30, (top + rows - safeTop - 2) / 16));
	const boatX = Math.round(Math.sin(t.secs * 0.85) * 3 * scale);
	const boatY = Math.round((safeTop + top + rows) * 0.52 + Math.sin(t.secs * 1.9) * 0.9);
	const tack = TACKS[tackIndex];
	const toCell = (pts) =>
		pts.map((val, idx) => (idx % 2 === 0 ? boatX + Math.round(val * scale) : boatY + Math.round(val * scale)));
	const mainPts = toCell(tack.main);
	const jibPts = toCell(tack.jib);
	const hullPts = toCell(tack.hull);

	t.printAlign('left', 'top');
	t.cellColor(8, 20, 36);
	t.charColor(55, 130, 190);
	for (let y = boatY + Math.round(4 * scale); y < top + rows - 1; y += 2) {
		for (let x = left + 1; x < left + cols - 2; x += 5) {
			t.print(Math.sin(x * 0.35 + y * 0.5 + t.secs * 2.2) > 0 ? '~' : '-', x, y);
		}
	}
	t.char('/');
	t.charColor(155, 225, 255);
	t.cellColor(24, 60, 102);
	t.triangle(jibPts[0], jibPts[1], jibPts[2], jibPts[3], jibPts[4], jibPts[5]);
	t.char('#');
	t.charColor(255, 232, 175);
	t.cellColor(68, 86, 124);
	t.triangle(mainPts[0], mainPts[1], mainPts[2], mainPts[3], mainPts[4], mainPts[5]);
	t.char('=');
	t.charColor(255, 135, 105);
	t.cellColor(92, 32, 42);
	t.triangle(hullPts[0], hullPts[1], hullPts[2], hullPts[3], hullPts[4], hullPts[5]);
	t.charColor(255, 215, 90);
	t.cellColor(8, 20, 36);
	['A', 'B', 'C'].forEach((tag, i) => t.print(tag, mainPts[i * 2], Math.max(safeTop, mainPts[i * 2 + 1])));
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const tack = TACKS[tackIndex];
	const rows = [
		['TEXTMODIFIER.TRIANGLE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: THREE-VERTEX TRIANGLE', [140, 210, 255]],
		['triangle(x1,y1, x2,y2, x3,y3) fills', [140, 160, 190]],
		['three corners A, B, C on the grid.', [140, 160, 190]],
		[`TACK: ${tack.name} (${tackIndex + 1}/3)`, [140, 255, 200]],
		['CLICK / SPACE / ARROWS: SWITCH TACK', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 2 + (rows.length + 1) / 2);
	t.rect(38, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], index) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
