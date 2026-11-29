/**
 * @title Textmodifier.frameRate
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// Must exceed the ~16.7ms budget of a 60 FPS frame to make the measured FPS drop.
const STRESS_LOAD_MS = 24;
let stressOn = false;
let turbineAngle = 0;
let measuredFps = 60;
const fpsHistory = [];

t.mouseClicked(() => (stressOn = !stressOn));
t.keyPressed((e) => {
	if (e.key === ' ') stressOn = !stressOn;
});

t.draw(() => {
	t.background(12, 14, 20);
	if (stressOn) {
		// Bounded load keeps the drop visible without stalling the page.
		const stopAt = performance.now() + STRESS_LOAD_MS;
		while (performance.now() < stopAt) {}
	}
	measuredFps = t.frameRate();
	turbineAngle += Math.min(measuredFps, 60) * 0.003;
	const left = -Math.floor((t.grid.cols - 1) / 2);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const cy = Math.floor((safeTop + Math.floor((t.grid.rows - 1) / 2) - 1) / 2);
	const cx = left + Math.floor(t.grid.cols * 0.21);
	const rY = Math.max(4, Math.min(6, cy - safeTop));
	const rX = Math.max(6, Math.min(rY * 2, cx - left - 2));
	t.printAlign('center', 'middle');
	t.cellColor(12, 14, 20);
	t.charColor(stressOn ? 255 : 95, stressOn ? 180 : 245, stressOn ? 75 : 175);
	t.char('#');
	for (let b = 0; b < 4; b++) {
		const a = turbineAngle + (b * Math.PI) / 2;
		t.line(cx, cy, Math.round(cx + Math.cos(a) * (rX - 1)), Math.round(cy + Math.sin(a) * (rY - 1)));
	}
	const chartX = left + Math.floor(t.grid.cols * 0.48);
	const chartW = Math.max(10, left + t.grid.cols - 2 - chartX);
	if (t.frameCount % 2 === 0) fpsHistory.push(measuredFps);
	while (fpsHistory.length > chartW) fpsHistory.shift();
	t.printAlign('left', 'middle');
	t.charColor(55, 85, 105);
	t.print(`60 ${'-'.repeat(chartW)}`, chartX - 3, cy - rY, { markup: false });
	t.print(`30 ${'-'.repeat(chartW)}`, chartX - 3, cy, { markup: false });
	for (let i = 0; i < fpsHistory.length; i++) {
		const fps = Math.max(0, Math.min(60, fpsHistory[i]));
		const y = Math.round(cy + rY - (fps / 60) * rY * 2);
		t.charColor(fps < 45 ? 255 : 95, fps < 45 ? 180 : 245, fps < 45 ? 75 : 175);
		for (let py = y + 1; py <= cy + rY; py++) t.print('|', chartX + i, py);
		t.print(i === fpsHistory.length - 1 ? '@' : '*', chartX + i, y);
	}
});

labelLayer.draw(() => {
	const load = stressOn ? `HEAVY ${STRESS_LOAD_MS}ms` : 'IDLE 0ms';
	const rows = [
		['TEXTMODIFIER.FRAMERATE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LIVE MEASURED FPS TELEMETRY', [140, 210, 255]],
		['t.frameRate() reads current render FPS', [140, 160, 190]],
		[`FPS: ${Math.min(999, measuredFps).toFixed(1)}  LOAD: ${load}`, [140, 255, 200]],
		['CLICK / SPACE: TOGGLE STRESS LOAD', [255, 200, 80]],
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
