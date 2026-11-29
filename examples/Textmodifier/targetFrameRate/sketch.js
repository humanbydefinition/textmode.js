/**
 * @title Textmodifier.targetFrameRate
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const FPS_CAPS = [12, 24, 60];
let capIndex = 0;
t.targetFrameRate(FPS_CAPS[capIndex]);

const cycleCap = () => {
	capIndex = (capIndex + 1) % FPS_CAPS.length;
	t.targetFrameRate(FPS_CAPS[capIndex]);
};
t.mouseClicked(cycleCap);
t.keyPressed((e) => {
	if (e.key === ' ') cycleCap();
});

t.draw(() => {
	t.background(12, 12, 24);
	const left = -Math.floor((t.grid.cols - 1) / 2);
	const pivotY = -Math.floor(t.grid.rows / 2) + 12;
	const filmY = Math.max(pivotY + 6, Math.floor((t.grid.rows - 1) / 2) - 4);
	const armH = Math.max(4, filmY - pivotY - 3);
	const armW = Math.min(18, Math.floor(t.grid.cols * 0.36));
	// Real-time angle reveals smoother motion at 60 FPS than at 12 FPS.
	const swing = Math.sin(t.secs * 2.2) * 1.1;
	const bobX = Math.round(Math.sin(swing) * armW);
	const bobY = pivotY + Math.round(Math.cos(swing) * armH);

	t.printAlign('center', 'middle');
	t.cellColor(12, 12, 24);
	t.charColor(45, 58, 92);
	for (let i = -8; i <= 8; i++) {
		const a = (i / 8) * 1.1;
		t.print('.', Math.round(Math.sin(a) * armW), pivotY + Math.round(Math.cos(a) * armH));
	}
	t.charColor(95, 230, 255);
	t.char('|');
	t.line(0, pivotY, bobX, bobY);
	t.charColor(255, 210, 105);
	t.print('+', 0, pivotY);
	t.cellColor(38, 32, 20);
	t.print('(O)', bobX, bobY, { markup: false });

	// Horizontal filmstrip sprockets advance 1 step per rendered frame.
	const shift = t.frameCount % 6;
	const span = Math.max(10, t.grid.cols - 2);
	const sprocket = '=#='.repeat(Math.ceil(span / 3) + 2).slice(shift % 3, (shift % 3) + span);
	const frames = '|.....'.repeat(Math.ceil(span / 6) + 2).slice(shift, shift + span);
	t.printAlign('left', 'middle');
	t.cellColor(24, 24, 44);
	t.charColor(120, 135, 175);
	t.print(sprocket, left + 1, filmY - 1, { markup: false });
	t.print(sprocket, left + 1, filmY + 1, { markup: false });
	t.cellColor(16, 18, 34);
	t.charColor(95, 230, 255);
	t.print(frames, left + 1, filmY, { markup: false });
});

labelLayer.draw(() => {
	const cap = String(t.targetFrameRate()).padStart(2, ' ');
	const rows = [
		['TEXTMODIFIER.TARGETFRAMERATE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CAP RENDER LOOP CADENCE', [140, 210, 255]],
		['t.targetFrameRate(fps) sets FPS cap.', [140, 160, 190]],
		[`TARGET: ${cap} FPS  FRAME: #${t.frameCount % 10000}`, [140, 255, 200]],
		['CLICK / SPACE: CYCLE 12 / 24 / 60 FPS', [255, 200, 80]],
	];
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const boxW = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 1.5 + boxW / 2, top + 2.5 + rows.length / 2);
	t.rect(boxW, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
