/**
 * @title TextmodeFramebuffer.dispose
 */
const FB_W = 28;
const FB_H = 14;
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let ventFb = t.createFramebuffer({ width: FB_W, height: FB_H });

function toggleBuffer() {
	if (ventFb.framebuffer !== null) ventFb.dispose();
	else ventFb = t.createFramebuffer({ width: FB_W, height: FB_H });
}
t.mouseClicked(toggleBuffer);
t.keyPressed((e) => e.key === ' ' && toggleBuffer());

function renderHydrothermalVent(fb) {
	fb.begin();
	t.background(8, 22, 38);
	t.printAlign('center', 'middle');
	for (let i = 0; i < 18; i++) {
		const rise = (t.secs * (2.6 + (i % 3) * 0.7) + i * 1.1) % 11;
		const bx = (i % 2 === 0 ? -7 : 7) + Math.round(Math.sin(t.secs * 2.5 + i) * 1.6);
		t.cellColor(10, 38, 62);
		t.charColor(rise < 3 ? 255 : 125, rise < 3 ? 175 : 240, rise < 3 ? 95 : 255);
		t.print(rise < 3 ? '*' : i % 3 === 0 ? 'O' : 'o', bx, Math.round(4 - rise));
	}
	t.cellColor(24, 34, 46);
	t.charColor(125, 175, 200);
	t.print('__/\\__   _/\\_   _/\\_   __/\\__', 0, 5);
	t.cellColor(54, 24, 16);
	t.charColor(255, 145, 75);
	t.print('  [#]             [#]        ', 0, 6);
	fb.end();
}
t.draw(() => {
	t.background(8, 18, 30);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const midY = Math.round((safeTop + Math.floor((t.grid.rows - 1) / 2)) / 2);
	const viewW = Math.min(FB_W, Math.max(18, t.grid.cols - 6));
	const viewH = Math.min(FB_H, Math.max(8, Math.floor((t.grid.rows - 1) / 2) - safeTop - 3));
	const alive = ventFb.framebuffer !== null;
	t.printAlign('center', 'middle');
	t.char(' ');
	t.cellColor(alive ? 24 : 38, alive ? 48 : 26, alive ? 74 : 30);
	t.translate(0, midY);
	t.rect(viewW + 2, viewH + 2);
	if (alive) {
		renderHydrothermalVent(ventFb);
		t.image(ventFb, viewW, viewH);
	}
	t.resetMatrix();
	if (!alive) {
		const pattern = '////  ::::  ////  ::::  ////  ::::  ';
		const hatchX = viewW % 2 === 0 ? 0.5 : 0;
		t.cellColor(14, 24, 38);
		t.charColor(85, 130, 165);
		for (let r = 0; r < viewH; r++) {
			const shift = (Math.floor(t.secs * 3) + r * 2) % 12;
			t.print(pattern.slice(shift, shift + viewW), hatchX, midY - (viewH - 1) / 2 + r);
		}
		t.cellColor(46, 22, 16);
		t.charColor(255, 145, 75);
		t.print(' VENT FB DISPOSED (NULL) ', 0, midY);
	}
	t.cellColor(8, 18, 30);
	t.charColor(alive ? 125 : 255, alive ? 240 : 145, alive ? 255 : 75);
	const note = alive ? 'TRENCH VENT TELEMETRY: LIVE 28x14' : 'TRENCH TELEMETRY: BUFFER DISPOSED';
	t.print(note, 0, midY + Math.floor(viewH / 2) + 2, { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const alive = ventFb.framebuffer !== null;
	const rows = [
		['TEXTMODEFRAMEBUFFER.DISPOSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FREE OFFSCREEN BUFFER', [140, 210, 255]],
		['dispose() sets fb.framebuffer null.', [140, 160, 190]],
		[`BUFFER: ${alive ? `${FB_W}x${FB_H} ACTIVE` : 'DISPOSED (FB:NULL)'}`, [140, 255, 200]],
		[`CLICK OR SPACE: ${alive ? 'DISPOSE' : 'REBUILD'} FB`, [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let r = 0; r < rows.length + 2; r++) t.print(' '.repeat(38), left + 2, top + 2 + r);
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
