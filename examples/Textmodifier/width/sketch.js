/**
 * @title Textmodifier.width
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const units = ['PX', 'HALVES', 'CELLS'];
let unitIndex = 0;

function cycleUnit() {
	unitIndex = (unitIndex + 1) % units.length;
}
t.mouseClicked(cycleUnit);
t.keyPressed((e) => (e.key === ' ' || e.key === 'ArrowRight') && cycleUnit());

function paint(x, y, text, fg, bg) {
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.print(text, x, y, { markup: false });
}

t.draw(() => {
	t.background(8, 16, 26);
	t.printAlign('left', 'top');
	const left = -Math.floor((t.grid.cols - 1) / 2);
	const right = Math.floor(t.grid.cols / 2);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const waterTop = Math.max(safeTop + 7, bottom - Math.max(4, Math.floor((bottom - safeTop) * 0.28)));
	const deckY = waterTop - 2;
	const towerTop = Math.max(safeTop + 1, deckY - Math.min(11, Math.max(5, deckY - safeTop - 2)));
	const t1 = left + Math.round((t.grid.cols - 1) * 0.28);
	const t2 = left + Math.round((t.grid.cols - 1) * 0.72);
	const midX = Math.floor((left + right) / 2);
	const wavePat = ' ~  '.repeat(Math.ceil(t.grid.cols / 4) + 1);

	for (let y = waterTop; y <= bottom; y++) {
		const shift = (Math.floor(t.secs * 2) + y) % 4;
		paint(left, y, wavePat.slice(shift, t.grid.cols + shift), [60, 145, 190], [10, 26, 44]);
	}
	const shipX = left + (Math.floor(t.secs * 5) % Math.max(6, t.grid.cols - 5));
	paint(shipX, Math.min(bottom, waterTop + 1), '<=*= ', [255, 220, 105], [14, 34, 56]);
	for (let x = left; x <= right; x++) {
		const u = (x - t1) / Math.max(1, t2 - t1);
		let s = x < t1 ? (t1 - x) / Math.max(1, t1 - left) : (x - t2) / Math.max(1, right - t2);
		if (x >= t1 && x <= t2) s = 4 * u * (1 - u);
		const cableY = Math.round(towerTop + s * Math.max(1, deckY - towerTop - 1));
		paint(x, cableY, '~', [255, 185, 130], [8, 16, 26]);
		for (let y = cableY + 1; (x - left) % 4 === 0 && y < deckY; y++) paint(x, y, '|', [165, 105, 95], [8, 16, 26]);
		const tick = (x - left) % 5 === 0 || x === midX || x === left || x === right;
		paint(x, deckY, tick ? '|' : '=', [110, 245, 195], unitIndex === 1 && x > midX ? [18, 46, 54] : [16, 36, 48]);
	}
	for (let y = towerTop; y <= bottom; y++) {
		const towerGlyph = y === towerTop ? '[#]' : '|#|';
		paint(t1 - 1, y, towerGlyph, [245, 105, 85], [46, 18, 22]);
		paint(t2 - 1, y, towerGlyph, [245, 105, 85], [46, 18, 22]);
	}

	const scan = 0.5 - 0.47 * Math.cos(t.secs * 0.8);
	const laserX = left + Math.round(scan * (t.grid.cols - 1));
	const val = unitIndex === 2 ? `${Math.round(scan * t.grid.cols)}C` : `${Math.round(scan * t.width)}PX`;
	const tag = `[ ${val} / ${unitIndex === 2 ? t.grid.cols + 'C' : t.width + 'PX'} ]`;
	const tagX = Math.max(left + 1, Math.min(right - tag.length, laserX - Math.floor(tag.length / 2)));
	paint(left, deckY - 1, '-'.repeat(Math.max(1, laserX - left)) + '*', [100, 240, 255], [12, 34, 48]);
	paint(tagX, deckY + 1, tag, [255, 220, 105], [18, 40, 58]);
	t.printAlign('center', 'top');
	paint(midX, deckY, unitIndex === 1 ? '50%' : 'MID', [255, 220, 105], [24, 52, 68]);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.WIDTH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CANVAS WIDTH IN PIXELS', [140, 210, 255]],
		['t.width returns canvas pixel width.', [140, 160, 190]],
		[`WIDTH: ${t.width}PX  UNIT: ${units[unitIndex]}`, [140, 255, 200]],
		['CLICK OR SPACE: TOGGLE SPAN UNITS', [255, 200, 80]],
	];
	const boxW = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 2 + (boxW - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxW, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, c], i) => {
		t.charColor(c[0], c[1], c[2]);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
