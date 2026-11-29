/**
 * @title Textmodifier.pinch
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const GALAXY = Array.from({ length: 88 }, (_, i) => [
	0.12 + (i / 88) * 0.92,
	(i % 4) * 1.57,
	Math.sin(i * 12.7) * 0.22,
]);
let [targetZoom, zoom, lastScale] = [1, 1, 1];

t.pinch((data) => ([targetZoom, lastScale] = [clamp(targetZoom * data.deltaScale, 0.45, 2.4), data.scale]));
t.mouseScrolled((data) => {
	data.originalEvent?.preventDefault?.();
	targetZoom = clamp(targetZoom * ((data.delta?.y ?? 0) < 0 ? 1.12 : 0.89), 0.45, 2.4);
});
t.keyPressed((e) => {
	if (e.key === '+' || e.key === '=') targetZoom = clamp(targetZoom * 1.15, 0.45, 2.4);
	else if (e.key === '-') targetZoom = clamp(targetZoom * 0.87, 0.45, 2.4);
	else if (e.key === '0' || e.key === 'r' || e.key === 'R') targetZoom = 1;
});
t.draw(() => {
	t.background(6, 8, 18);
	zoom += (targetZoom - zoom) * 0.14;
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const availH = Math.max(12, Math.floor(t.grid.rows / 2) - safeTop - 3);
	const [cy, lensR] = [safeTop + Math.floor(availH / 2), Math.max(7, Math.min(t.grid.cols * 0.36, availH * 0.48))];
	t.translate(0, cy);
	t.char(' ');
	t.cellColor(48, 42, 22);
	t.ellipse(lensR * 2 + 2, lensR * 2 + 2);
	t.cellColor(8, 11, 24);
	t.ellipse(lensR * 2, lensR * 2);
	t.resetMatrix();
	for (const [r, arm, scatter] of GALAXY) {
		const angle = arm + r * 3.4 + t.secs * 0.35 + scatter;
		const dist = r * zoom * lensR * 0.78;
		const [gx, gy] = [Math.round(Math.cos(angle) * dist), Math.round(cy + Math.sin(angle) * dist)];
		if (gx * gx + (gy - cy) * (gy - cy) <= (lensR - 1) * (lensR - 1)) {
			t.charColor(
				r < 0.35 ? 255 : r < 0.7 ? 115 : 175,
				r < 0.35 ? 215 : r < 0.7 ? 235 : 135,
				r < 0.35 ? 115 : 255
			);
			t.cellColor(r < 0.35 ? 48 : 14, r < 0.35 ? 32 : 20, r < 0.35 ? 18 : 42);
			t.print(r < 0.35 ? '@' : r < 0.65 ? '*' : r < 0.85 ? '+' : '.', gx, gy);
		}
	}
	const coreSize = Math.max(1.8, Math.min(lensR * 0.45, 2.2 * zoom));
	t.translate(0, cy);
	t.char('@');
	t.charColor(255, 240, 175);
	t.cellColor(145, 92, 24);
	t.ellipse(coreSize, coreSize);
	t.resetMatrix();
	const fill = Math.round(((zoom - 0.45) / 1.95) * 14);
	t.printAlign('center', 'top');
	t.cellColor(6, 8, 18);
	t.charColor(220, 185, 95);
	t.print('N', 0, Math.round(cy - lensR - 1));
	t.charColor(135, 215, 255);
	t.print(`0.5X [${'='.repeat(fill)}${'-'.repeat(14 - fill)}] 2.4X`, 0, Math.round(cy + lensR + 2), {
		markup: false,
	});
	t.printAlign('left', 'top');
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const lines = [
		['TEXTMODIFIER.PINCH', 120, 240, 180],
		['------------------------------------', 70, 100, 140],
		['CONCEPT: SPIRAL GALAXY TELESCOPE', 140, 210, 255],
		['Pinch or scroll magnifies aperture.', 140, 160, 190],
		[`MAG: ${zoom.toFixed(2)}X | PINCH SCALE: ${lastScale.toFixed(2)}`, 140, 255, 200],
		['PINCH, SCROLL WHEEL OR +/-: ZOOM', 255, 200, 80],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(40, 8);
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
