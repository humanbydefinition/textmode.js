/**
 * @title TextmodeFramebuffer.readPixels
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const [FB_W, FB_H] = [20, 12];
const thermalFb = t.createFramebuffer({ width: FB_W, height: FB_H });
let [paused, scanRow, peak] = [false, 5, [255, 200, 80]];

function ember(x, y, s) {
	t.translate(x, y);
	for (let k = 0; k < 4; k++) {
		t.char([':', '*', '#', '@'][k]);
		t.charColor(165 + k * 30, 32 + k * 72, 58 + k * 48);
		t.cellColor(46 + k * 46, 12 + k * 36, 28 - k * 3);
		t.ellipse((4 - k) * 2.34 * s, (4 - k) * 1.65 * s);
	}
	t.resetMatrix();
}
t.mouseClicked(() => (paused = !paused));
t.keyPressed((e) => {
	if (e.key === ' ') paused = !paused;
	if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
		paused = true;
		scanRow = (scanRow + FB_H + (e.key === 'ArrowUp' ? -1 : 1)) % FB_H;
	}
});
t.draw(() => {
	t.background(8, 10, 20);
	thermalFb.begin();
	t.background(14, 10, 34);
	ember(Math.cos(t.secs * 1.15) * 5.0, Math.sin(t.secs * 1.5) * 2.2, 1.12);
	ember(Math.cos(t.secs * 1.15 + 2.7) * 4.6, Math.sin(t.secs + 2) * 2.4, 0.92);
	thermalFb.end();
	const fg = thermalFb.readPixels(1);
	if (!paused) scanRow = Math.floor(((Math.sin(t.secs * 1.05) + 1) / 2) * (FB_H - 0.01));
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const cy = safeTop + Math.floor((Math.floor(t.grid.rows / 2) - safeTop - 2) / 2) - 1;
	const split = Math.max(11, Math.min(14, Math.floor((t.grid.cols - 4) / 4)));
	t.cellColor(18, 26, 46);
	t.char(' ');
	for (const x of [-split, split]) {
		t.translate(x, cy);
		t.rect(FB_W + 2, FB_H + 2);
		if (x < 0) t.image(thermalFb, FB_W, FB_H);
		t.resetMatrix();
	}
	const feedTop = cy - Math.floor(FB_H / 2);
	t.charColor(95, 240, 255);
	t.cellColor(8, 10, 20);
	t.print('>', -split - 11, feedTop + scanRow);
	t.print('<', -split + 10, feedTop + scanRow);
	for (let col = 0, best = -1; col < FB_W; col++) {
		const i = (scanRow * FB_W + col) * 4;
		const [r, g, b] = [fg[i], fg[i + 1], fg[i + 2]];
		const lum = r * 0.3 + g * 0.59 + b * 0.11;
		if (lum > best) [best, peak] = [lum, [r, g, b]];
		const barH = Math.max(1, Math.round((lum / 255) * (FB_H - 1)));
		t.charColor(r, g, b);
		t.cellColor(Math.round(r * 0.28), Math.round(g * 0.28), Math.round(b * 0.32));
		for (let h = 0; h < barH; h++) t.print(h === barH - 1 ? '^' : '|', split - 10 + col, feedTop + FB_H - 1 - h);
	}
	t.cellColor(...peak);
	t.print('   ', -10, feedTop + FB_H + 3);
	t.cellColor(8, 10, 20);
	t.charColor(145, 205, 255);
	t.print('THERMAL FEED', -split - 6, feedTop + FB_H + 1);
	t.print(`ROW ${String(scanRow).padStart(2, '0')} PROFILE`, split - 7, feedTop + FB_H + 1);
	t.charColor(240, 245, 255);
	t.print(`PEAK RGB(${peak.join(',')})`, -6, feedTop + FB_H + 3, { markup: false });
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const lines = [
		['TEXTMODEFRAMEBUFFER.READPIXELS', 120, 240, 180],
		['------------------------------------', 70, 100, 140],
		['CONCEPT: THERMAL INFRARED PROFILER', 140, 210, 255],
		['Reads RGBA bytes to plot one scan row.', 140, 160, 190],
		[`ROW ${String(scanRow).padStart(2, '0')} | PEAK RGB(${peak.join(',')})`, 140, 255, 200],
		['CLICK/SPACE: PAUSE | UP/DOWN: SCAN ROW', 255, 200, 80],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 21.5, top + 5.5);
	t.rect(42, 8);
	t.resetMatrix();
	lines.forEach(([txt, r, g, b], i) => {
		t.charColor(r, g, b);
		t.print(txt, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	for (const layer of t.layers.all) layer.fontSize(getFontSize());
});
