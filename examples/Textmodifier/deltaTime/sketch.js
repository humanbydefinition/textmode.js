/**
 * @title Textmodifier.deltaTime
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const modes = ['SMOOTH 60', 'STUTTER DIP', 'HALF STEP', 'PAUSE BURST'];
let modeIndex = 0;
let rtProgress = 0;
let fxProgress = 0;
let lastDt = 16.7;
let frameTick = 0;

function cycleMode(step) {
	modeIndex = (modeIndex + step + modes.length) % modes.length;
}
t.mouseClicked(() => cycleMode(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') cycleMode(1);
	if (event.key === 'ArrowLeft') cycleMode(-1);
});

t.draw(() => {
	t.background(18, 10, 14);
	frameTick += 1;
	let busyMs = 0;
	if (modeIndex === 1 && frameTick % 4 === 0) busyMs = 7;
	if (modeIndex === 3 && frameTick % 6 === 0) busyMs = 11;
	if (busyMs > 0) {
		const until = performance.now() + busyMs;
		while (performance.now() < until) {}
	}
	lastDt = Math.min(100, t.deltaTime());
	const stageY = Math.max(-Math.floor(t.grid.rows / 2) + 20, 5);
	const halfSpan = Math.min(14, Math.floor(t.grid.cols / 2) - 6);
	rtProgress = (rtProgress + (lastDt / 1000) * 9) % (halfSpan * 2);
	const dropFixed = (modeIndex === 1 && frameTick % 3 === 0) || (modeIndex === 2 && frameTick % 2 === 0);
	if (!dropFixed) fxProgress = (fxProgress + 0.15) % (halfSpan * 2);

	// Stadium track bed and distance posts below top + 11.
	t.char(' ');
	t.cellColor(32, 16, 22);
	t.push();
	t.translate(0, stageY);
	t.rect(halfSpan * 2 + 8, 9);
	t.pop();
	t.printAlign('center', 'middle');
	const rail = '-'.repeat(halfSpan * 2 + 1);
	t.charColor(75, 42, 55);
	t.print(rail, 0, stageY - 2, { markup: false });
	t.print(rail, 0, stageY + 2, { markup: false });
	t.charColor(115, 65, 80);
	for (let offset = -halfSpan; offset <= halfSpan; offset += 6) t.print('|', offset, stageY, { markup: false });
	t.charColor(255, 122, 89);
	t.print('RT>', Math.round(-halfSpan + rtProgress), stageY - 2, { markup: false });
	t.charColor(255, 209, 102);
	t.print('FX>', Math.round(-halfSpan + fxProgress), stageY + 2, { markup: false });
	t.charColor(185, 130, 145);
	t.print('DELTA', -halfSpan - 1, stageY - 3, { markup: false });
	t.print('FIXED', -halfSpan - 1, stageY + 3, { markup: false });
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.DELTATIME', 120, 240, 180],
		['------------------------------------', 70, 100, 140],
		['CONCEPT: REAL-TIME VS FIXED STEP', 140, 210, 255],
		['t.deltaTime keeps motion steady on dips', 140, 160, 190],
		['------------------------------------', 70, 100, 140],
		[`MODE: ${modes[modeIndex]}  DT: ${lastDt.toFixed(1)}MS`, 140, 255, 200],
		['CLICK / SPACE / ARROWS: NEXT MODE', 255, 200, 80],
	];
	const boxW = Math.max(...rows.map((row) => row[0].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 1.5 + boxW / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxW, rows.length + 2);
	t.pop();
	rows.forEach((row, index) => {
		t.charColor(row[1], row[2], row[3]);
		t.print(row[0], left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
