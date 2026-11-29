/**
 * @title Textmodifier.touchCancelled
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [status, trips, lastCancel, arcGlow] = ['STANDBY', 0, 'NONE', 0];

t.touchStarted(() => (status = 'ENERGIZED'));
t.touchEnded(() => status !== 'TRIPPED' && (status = 'STANDBY'));
t.touchCancelled((data) => {
	status = 'TRIPPED';
	trips++;
	arcGlow = 1;
	lastCancel = `${data.changedTouches.length}@${Math.round(data.touch.x)},${Math.round(data.touch.y)}`;
});
t.mousePressed(() => (status = status === 'TRIPPED' ? 'STANDBY' : 'ENERGIZED'));
t.mouseReleased(() => status === 'ENERGIZED' && (status = 'STANDBY'));
t.keyPressed((e) => (e.key === 'r' || e.key === 'R') && ([status, arcGlow] = ['STANDBY', 0]));
t.draw(() => {
	t.background(10, 12, 20);
	arcGlow = Math.max(0, arcGlow - 0.015);
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const availH = Math.max(12, Math.floor(rows / 2) - safeTop - 2);
	const [scopeW, scopeY] = [Math.min(34, cols - 8), safeTop + Math.floor(availH * 0.28)];
	t.cellColor(16, 22, 36);
	t.char(' ');
	t.translate(0, scopeY);
	t.rect(scopeW + 2, 7);
	t.resetMatrix();
	const [live, tripped] = [status === 'ENERGIZED', status === 'TRIPPED'];
	for (let x = -Math.floor(scopeW / 2); x <= Math.floor(scopeW / 2); x++) {
		const wy = tripped
			? 0
			: Math.round(Math.sin(x * (live ? 0.55 : 0.35) + t.secs * (live ? 6 : 2.6)) * (live ? 2 : 1));
		t.charColor(tripped ? 255 : live ? 110 : 240, tripped ? 85 : live ? 245 : 195, tripped ? 95 : live ? 255 : 90);
		t.cellColor(16, 22, 36);
		t.print(tripped ? '-' : live ? '*' : '~', x, scopeY + wy);
	}
	if (tripped) {
		t.printAlign('center', 'top');
		t.charColor(255, 110, 110);
		t.print('[ BREAKER TRIPPED ]', 0, scopeY, { markup: false });
		t.printAlign('left', 'top');
	}
	const [swY, postX] = [safeTop + Math.floor(availH * 0.72), Math.min(13, Math.floor(scopeW * 0.34))];
	for (const side of [-1, 1]) {
		t.char('#');
		t.charColor(225, 145, 75);
		t.cellColor(78, 38, 18);
		t.translate(side * postX, swY);
		t.rect(5, 5);
		t.resetMatrix();
	}
	t.lineWeight(2);
	t.char(live ? '=' : '/');
	t.charColor(tripped ? 255 : live ? 115 : 230, tripped ? 95 : live ? 245 : 200, tripped ? 95 : live ? 255 : 115);
	t.cellColor(tripped ? 95 : 22, tripped ? 24 : 46, tripped ? 28 : 68);
	const bladeX = tripped ? -postX + 2 : live ? postX - 2 : Math.round(Math.cos(t.secs * 1.4) * 3);
	t.line(-postX + 2, swY, bladeX, tripped ? swY - 5 : live ? swY : swY - 3);
	if (tripped || arcGlow > 0.05) {
		t.cellColor(10, 12, 20);
		t.charColor(255, 220, 95);
		t.print(Math.sin(t.secs * 11) > 0 ? '*!*' : '!*!', 0, swY - 2, { markup: false });
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const lines = [
		['TEXTMODIFIER.TOUCHCANCELLED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HIGH-VOLTAGE BREAKER', [140, 210, 255]],
		['touchCancelled trips circuit on abort.', [140, 160, 190]],
		[`${status} | TRIPS:${trips} | ${lastCancel}`, [140, 255, 200]],
		['HOLD TOUCH/MOUSE: LIVE | CANCEL: TRIP', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 21, top + 5.5);
	t.rect(41, 8);
	t.resetMatrix();
	lines.forEach(([txt, c], i) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
