/**
 * @title Textmodifier.height
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const units = ['PX', 'GRID', 'PCT'];
let unitIndex = 0;

function cycleUnit() {
	unitIndex = (unitIndex + 1) % units.length;
}
t.mouseClicked(cycleUnit);
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') cycleUnit();
});

function formatDepth(frac) {
	if (unitIndex === 0) return `${Math.round(t.height * frac)}PX`;
	if (unitIndex === 1) return `${Math.round(t.grid.rows * frac)}R`;
	return `${Math.round(frac * 100)}%`;
}

function paint(x, y, text, fg, bg) {
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.print(text, x, y, { markup: false });
}

t.draw(() => {
	t.background(6, 18, 24);
	t.printAlign('left', 'top');
	const left = -Math.floor((t.grid.cols - 1) / 2);
	const right = Math.floor(t.grid.cols / 2);
	const top = -Math.floor(t.grid.rows / 2);
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const span = Math.max(4, bottom - top);
	const beamFrac = 0.5 - 0.46 * Math.cos(t.secs * 0.85);
	const beamY = top + Math.round(beamFrac * span);
	const rulerX = right - 10;
	const tile = (pat) => pat.repeat(Math.ceil(t.grid.cols / pat.length)).slice(0, t.grid.cols);

	for (let y = top; y <= bottom; y++) {
		const frac = (y - top) / span;
		const bg = [Math.round(12 - 8 * frac), Math.round(46 - 34 * frac), Math.round(64 - 44 * frac)];
		if (y === top) paint(left, y, tile('~^~ '), [130, 245, 255], [14, 54, 72]);
		else if (y === bottom) paint(left, y, tile('/^\\_'), [255, 135, 95], [18, 16, 22]);
		else if (y === beamY) paint(left, y, tile('-=-='), [110, 255, 195], [18, 66, 72]);
		else paint(left, y, tile((y - top) % 5 === 0 ? '  .  ' : '     '), [48, 120, 145], bg);
	}

	for (let i = 0; i < 8; i++) {
		const bx = left + 4 + ((i * 11 + Math.floor(t.secs * 2)) % Math.max(6, rulerX - left - 6));
		const by = bottom - 1 - (Math.floor(t.secs * (2.4 + (i % 3)) + i * 5) % Math.max(2, span - 1));
		if (by > top + 10 || bx > left + 41) paint(bx, by, i % 2 === 0 ? 'o' : '.', [130, 245, 255], [10, 38, 52]);
	}

	for (let y = top; y <= bottom; y++) paint(rulerX, y, y === beamY ? '+' : '|', [110, 255, 195], [8, 28, 38]);
	for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
		const tickY = top + Math.round(frac * span);
		const fg = beamFrac >= frac ? [140, 255, 200] : [95, 165, 185];
		paint(rulerX, tickY, `+- ${formatDepth(frac)}`.padEnd(10, ' '), fg, [8, 28, 38]);
	}
	paint(rulerX - 12, beamY, `SONAR ${formatDepth(beamFrac)} ->`, [255, 210, 95], [22, 62, 68]);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.HEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CANVAS HEIGHT IN PIXELS', [140, 210, 255]],
		['t.height returns canvas pixel height.', [140, 160, 190]],
		[`HEIGHT: ${t.height}PX  UNIT: ${units[unitIndex]}`, [140, 255, 200]],
		['CLICK OR SPACE: CYCLE DEPTH UNITS', [255, 200, 80]],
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
