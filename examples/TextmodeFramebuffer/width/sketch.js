/**
 * @title TextmodeFramebuffer.width
 */
const WIDTHS = [12, 20, 28, 36];
const DECK_H = 5;
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const safeWidth = (target) => Math.min(target, Math.max(12, (t.grid ? t.grid.cols : 48) - 8));
let widthIndex = 2;
const fb = t.createFramebuffer({ width: WIDTHS[widthIndex], height: DECK_H });

const stepWidth = (delta) => {
	widthIndex = (widthIndex + delta + WIDTHS.length) % WIDTHS.length;
};
const put = (text, x, y, fg, bg) => {
	t.charColor(...fg);
	t.cellColor(...bg);
	t.print(text, x, y);
};
t.mouseClicked(() => stepWidth(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') stepWidth(1);
	else if (e.key === 'ArrowLeft') stepWidth(-1);
});

t.draw(() => {
	const targetW = safeWidth(WIDTHS[widthIndex]);
	if (fb.width !== targetW) fb.resize(targetW, DECK_H);
	const leftX = -fb.width / 2 + 0.5;
	const topY = -DECK_H / 2 + 0.5;
	const truss = '/\\'.repeat(Math.ceil(fb.width / 2)).slice(0, fb.width);
	fb.begin();
	t.background(20, 26, 44);
	t.printAlign('left', 'top');
	for (const ry of [0, 4]) put('='.repeat(fb.width), leftX, topY + ry, [255, 200, 80], [46, 36, 20]);
	for (const ry of [1, 3]) put(truss, leftX, topY + ry, [205, 165, 95], [24, 30, 48]);
	put('.'.repeat(fb.width), leftX, topY + 2, [85, 105, 140], [18, 22, 36]);
	put('==>', leftX + ((t.secs * 9) % (fb.width + 6)) - 3, topY + 2, [95, 235, 255], [22, 62, 82]);
	fb.end();

	t.background(12, 16, 28);
	const bridgeY = Math.floor((-Math.floor(t.grid.rows / 2) + 11 + Math.floor(t.grid.rows / 2) - 3) / 2);
	t.printAlign('left', 'top');
	for (let r = 0; r < 3; r++) {
		const wave = (Math.sin(t.secs * 2.5 + r) > 0 ? '~ ' : ' ~').repeat(Math.ceil(t.grid.cols / 2));
		put(wave, -t.grid.cols / 2 + 0.5, bridgeY + 4 + r, [55, 135, 185], [12, 22, 38]);
	}
	t.translate(0, bridgeY);
	t.image(fb, fb.width, DECK_H);
	t.resetMatrix();

	const spanLeft = -fb.width / 2 + 0.5;
	for (let r = -1; r < DECK_H + 2; r++) {
		put('|H|', spanLeft - 3, bridgeY - 2 + r, [175, 190, 215], [26, 32, 48]);
		put('|H|', spanLeft + fb.width, bridgeY - 2 + r, [175, 190, 215], [26, 32, 48]);
	}
	let ticks = '';
	let nums = '';
	for (let c = 0; c < fb.width; c++) {
		ticks += c === 0 || c === fb.width - 1 || c % 4 === 0 ? '|' : '.';
		nums += c % 4 === 0 ? String(c % 10) : ' ';
	}
	put(`${ticks}\n${nums}`, spanLeft, bridgeY + 3, [255, 200, 80], [12, 16, 28]);
	t.printAlign('center', 'middle');
	put(`<-- ${fb.width} COLS -->`, 0, bridgeY - 4, [95, 235, 255], [12, 16, 28]);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODEFRAMEBUFFER.WIDTH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: TELESCOPING DRAWBRIDGE', [140, 210, 255]],
		['width gives offscreen span in cols.', [140, 160, 190]],
		[`FB.WIDTH: ${fb.width} COLS (HEIGHT ${fb.height})`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: STEP SPAN', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	labelLayer.fontSize(size);
	fb.resize(safeWidth(WIDTHS[widthIndex]), DECK_H);
});
