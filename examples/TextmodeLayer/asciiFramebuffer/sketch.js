/**
 * @title TextmodeLayer.asciiFramebuffer
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const sceneLayer = t.layers.add({ fontSize: getFontSize() });
const loupeLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [wideMode, fbInfo, sampleRgb, box] = [false, 'INIT', [0, 0, 0], [-12, 12, 20, 16, 3]];

t.mouseClicked(() => (wideMode = !wideMode));
t.keyPressed((e) => e.key === ' ' && (wideMode = !wideMode));
function fillBox(cx, cy, w, h, r, g, b) {
	t.cellColor(r, g, b);
	t.char(' ');
	t.translate(cx, cy);
	t.rect(w, h);
	t.resetMatrix();
}
const clip = (v, n) => Math.max(0, Math.min(n - 1, v));
t.draw(() => {
	t.background(8, 12, 24);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const availH = Math.max(12, Math.floor(t.grid.rows / 2) - safeTop - 2);
	const hw = Math.floor(t.grid.cols / 4);
	box = [-hw, hw, Math.min(22, hw * 2 - 4), Math.min(18, availH - 2), safeTop + Math.floor(availH / 2) - 1];
});
sceneLayer.draw(() => {
	t.clear();
	const [pCx, , pW, pH, cy] = box;
	fillBox(pCx, cy, pW, pH, 14, 22, 44);
	const [topY, lx, sweep] = [cy - Math.floor(pH / 2), pCx - 2, Math.sin(t.secs * 1.25)];
	t.charColor(255, 232, 130);
	t.cellColor(65, 55, 22);
	for (let s = 1; s <= 7; s++) {
		const bx = Math.round(lx + sweep * s * 1.15);
		if (Math.abs(bx - pCx) < pW / 2 - 1) t.print(sweep > 0 ? '/' : '\\', bx, Math.round(topY + 4 + s * 0.2));
	}
	for (let r = -1; r < 6; r++) {
		t.charColor(r < 0 ? 255 : r % 2 ? 235 : 255, r < 0 ? 245 : r % 2 ? 240 : 95, r < 0 ? 160 : r % 2 ? 250 : 95);
		t.cellColor(r < 0 ? 165 : r % 2 ? 52 : 120, r < 0 ? 105 : r % 2 ? 64 : 26, r < 0 ? 20 : r % 2 ? 82 : 28);
		t.print(r < 0 ? '(@)' : '###', lx - 1, topY + 5 + r);
	}
	t.charColor(90, 225, 235);
	t.cellColor(16, 62, 86);
	const w = (Math.floor(t.secs * 3) % 2 ? '~=' : '=~').repeat(10).slice(0, pW - 2);
	t.print(w, pCx - Math.floor(w.length / 2), topY + pH - 2);
});
loupeLayer.draw(() => {
	t.clear();
	const fb = sceneLayer.asciiFramebuffer;
	if (!fb) return;
	fbInfo = `${fb.width}x${fb.height}`;
	const [px, g, [pCx, lCx, pW, pH, cy]] = [fb.readPixels(0), loupeLayer.grid, box];
	const hit = Math.abs(t.mouse.x - pCx) < pW / 2 - 1 && Math.abs(t.mouse.y - cy) < pH / 2 - 1;
	const aimX = hit ? t.mouse.x : pCx - 1.5 + Math.cos(t.secs * 0.9) * 1.8;
	const aimY = hit ? t.mouse.y : cy - 1 + Math.sin(t.secs * 1.15) * 3.0;
	const pxX = Math.round((aimX + Math.floor((g.cols - 1) / 2) + 0.5) * g.cellWidth);
	const pxY = Math.round((aimY + Math.floor(g.rows / 2) + 0.5) * g.cellHeight);
	const [stride, half] = [wideMode ? 2 : 1, Math.min(8, Math.floor(Math.min(pW - 2, pH) / 2))];
	fillBox(lCx - 0.5, cy - 0.5, half * 2 + 2, half * 2 + 2, 24, 34, 56);
	for (let dy = -half; dy < half; dy++) {
		const sy = clip(pxY + dy * stride, fb.height);
		for (let dx = -half; dx < half; dx++) {
			const i = (sy * fb.width + clip(pxX + dx * stride, fb.width)) * 4;
			if (!dx && !dy) sampleRgb = [px[i], px[i + 1], px[i + 2]];
			t.cellColor(px[i], px[i + 1], px[i + 2]);
			t.print(' ', lCx + dx, cy + dy);
		}
	}
	t.cellColor(18, 24, 40);
	t.charColor(255, 225, 110);
	t.print('[+]', Math.round(aimX) - 1, Math.round(aimY), { markup: false });
	t.cellColor(8, 12, 24);
	t.charColor(140, 215, 255);
	t.print(`LOUPE ${wideMode ? '2X' : '1X'} RGB(${sampleRgb.join(',')})`, lCx - 10, cy + half + 1, { markup: false });
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const lines = [
		['TEXTMODELAYER.ASCIIFRAMEBUFFER', 120, 240, 180],
		['------------------------------------', 70, 100, 140],
		['CONCEPT: LIVE ASCII PIXEL LOUPE', 140, 210, 255],
		['Magnifies layer asciiFramebuffer RGBA.', 140, 160, 190],
		[`FB ${fbInfo} | ZOOM: ${wideMode ? '2X WIDE' : '1X PIXEL'}`, 140, 255, 200],
		['CLICK/SPACE: ZOOM | HOVER: AIM LOUPE', 255, 200, 80],
	];
	t.clear();
	t.printAlign('left', 'top');
	fillBox(left + 21, top + 5.5, 41, 8, 6, 10, 22);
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
