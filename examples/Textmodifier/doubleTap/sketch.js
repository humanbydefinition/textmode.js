/**
 * @title Textmodifier.doubleTap
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const PADS = [-0.85, -0.35, 0.42, 0.92, 0.32, 0.46, -0.72, 0.44, 0.32];
let [open, bloom, count, ripple] = [false, 0, 0, 0];
const lerp = (a, b, k) => Math.round(a + (b - a) * k);
const triggerBloom = () => ([open, count, ripple] = [!open, count + 1, 1]);

t.doubleTap(triggerBloom);
t.doubleClicked(triggerBloom);
t.keyPressed((e) => e.key === ' ' && triggerBloom());
t.draw(() => {
	t.background(8, 14, 28);
	bloom += ((open ? 1 : 0) - bloom) * 0.1;
	ripple = Math.max(0, ripple - 0.025);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const availH = Math.max(10, Math.floor(t.grid.rows / 2) - safeTop - 2);
	const [cy, span] = [safeTop + Math.floor(availH / 2) + 1, Math.max(8, Math.min(t.grid.cols * 0.42, availH * 0.68))];
	t.cellColor(8, 14, 28);
	t.charColor(34, 68, 112);
	for (let y = safeTop; y < safeTop + availH; y += 2)
		t.print('~  ~  ~  ~', -5 + Math.round(Math.sin(t.secs + y) * 3), y);
	for (let i = 0; i < PADS.length; i += 3) {
		t.translate(PADS[i] * span, cy + PADS[i + 1] * span);
		t.char('~');
		t.charColor(65, 165, 115);
		t.cellColor(18, 62, 46);
		t.ellipse(PADS[i + 2] * span, PADS[i + 2] * span * 0.72);
		t.resetMatrix();
	}
	if (ripple > 0.02) {
		t.char('o');
		t.charColor(lerp(8, 115, ripple), lerp(14, 225, ripple), lerp(28, 255, ripple));
		t.cellColor(12, 28, 56);
		t.translate(0, cy);
		t.ellipse(span * (1.8 - ripple * 1.2), span * (1.8 - ripple * 1.2));
		t.resetMatrix();
	}
	const sway = Math.sin(t.secs * 1.2) * 4;
	for (let ring = 0; ring < 2; ring++) {
		const dist = (ring ? 0.08 : 0.14) * span + bloom * (ring ? 0.28 : 0.44) * span;
		const len = span * (ring ? 0.2 + bloom * 0.16 : 0.26 + bloom * 0.24);
		const wid = span * (ring ? 0.15 + bloom * 0.08 : 0.18 + bloom * 0.1);
		const rFg = lerp(ring ? 140 : 105, ring ? 255 : 245, bloom);
		const gFg = lerp(ring ? 75 : 55, ring ? 175 : 105, bloom);
		for (let i = 0; i < 8; i++) {
			const rad = ((i * 45 + ring * 22.5 + sway) * Math.PI) / 180;
			t.translate(Math.cos(rad) * dist, cy + Math.sin(rad) * dist);
			t.rotateZ(i * 45 + ring * 22.5 + sway);
			t.char(ring ? '*' : '#');
			t.charColor(rFg, gFg, lerp(185, 220, bloom));
			t.cellColor(lerp(36, 125, bloom), lerp(20, 36, bloom), lerp(72, 110, bloom));
			t.ellipse(len, wid);
			t.resetMatrix();
		}
	}
	t.translate(0, cy);
	t.char('@');
	t.charColor(255, lerp(195, 245, bloom), lerp(95, 165, bloom));
	t.cellColor(lerp(95, 195, bloom), lerp(65, 125, bloom), 20);
	t.ellipse(span * (0.22 + bloom * 0.12), span * (0.22 + bloom * 0.12));
	t.resetMatrix();
	t.cellColor(8, 14, 28);
	t.charColor(255, 235, 120);
	for (let i = 0; i < 6; i++) {
		const fx = Math.round(Math.cos(t.secs * (0.6 + i * 0.1) + i) * span * 0.78);
		const fy = Math.round(cy + Math.sin(t.secs * 0.9 + i * 1.4) * span * 0.55);
		t.print(i % 2 ? '*' : '.', fx, fy);
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const lines = [
		['TEXTMODIFIER.DOUBLETAP', 120, 240, 180],
		['------------------------------------', 70, 100, 140],
		['CONCEPT: NIGHT-BLOOMING LOTUS POND', 140, 210, 255],
		['doubleTap unfolds petals cleanly.', 140, 160, 190],
		[`STATE: ${open ? 'BLOOMED' : 'BUD'} | DOUBLE-TAPS: ${count}`, 140, 255, 200],
		['DOUBLE-TAP, DOUBLE-CLICK OR SPACE', 255, 200, 80],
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
