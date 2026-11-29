/**
 * @title Textmodifier.longPress
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
const shrine = { duration: 0, flareAt: -10, x: 0, y: 0, hold: null };
const ignite = (x, y, d) => {
	shrine.flareAt = t.secs;
	[shrine.x, shrine.y, shrine.duration] = [Math.round(x), Math.round(y), Math.min(9999, Math.round(d))];
};
t.longPress((data) => ignite(data.touch.x, data.touch.y, data.duration));
t.mousePressed(({ position: p, originalEvent: e }) => {
	if (t.touches.length === 0) shrine.hold = { cx: e.clientX, cy: e.clientY, x: p.x, y: p.y, at: performance.now() };
});
t.mouseDragged(({ originalEvent: e }) => {
	if (shrine.hold && Math.hypot(e.clientX - shrine.hold.cx, e.clientY - shrine.hold.cy) > 14) shrine.hold = null;
});
t.mouseReleased(() => (shrine.hold = null));
t.draw(() => {
	t.background(14, 10, 12);
	const hold = shrine.hold;
	const elapsed = hold && t.mouseIsPressed ? performance.now() - hold.at : 0;
	const charge = Math.min(1, elapsed / 550);
	if (charge >= 1 && hold) {
		ignite(hold.x, hold.y, elapsed);
		shrine.hold = null;
	}
	const [halfW, safeTop] = [Math.floor(t.grid.cols / 2), -Math.floor(t.grid.rows / 2) + 11];
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const flaring = shrine.flareAt >= 0 && t.secs - shrine.flareAt < 4.0;
	t.printAlign('center', 'middle');
	// Solar eclipse corona, dark moon disc, and 550ms prominence flare rays.
	t.translate(0, Math.round((safeTop + bottom - 4) / 2));
	t.char(flaring ? '*' : '+');
	t.charColor(255, flaring ? 215 : 130, flaring ? 105 : 60);
	t.cellColor(flaring ? 64 : 26, flaring ? 32 : 14, 14);
	t.ellipse(flaring ? 20 : 12 + Math.round(Math.sin(t.secs * 3) * 2), flaring ? 10 : 6);
	t.char(' ');
	t.cellColor(10, 6, 8);
	t.ellipse(6, 3);
	t.resetMatrix();
	if (flaring) {
		t.char('*');
		t.charColor(255, 225, 105);
		t.cellColor(58, 26, 12);
		for (let i = 0; i < 12; i++) {
			const [a, fy] = [(i / 12) * Math.PI * 2 + t.secs * 0.8, Math.max(safeTop + 2, shrine.y)];
			const fx = Math.round(shrine.x + Math.cos(a) * 26);
			t.line(shrine.x, fy, fx, Math.max(safeTop, Math.round(fy + Math.sin(a) * 12)));
		}
	}
	// Mountain temple peaks, rising embers, and live 550ms hold-charge meter.
	t.char('#');
	t.cellColor(24, 16, 18);
	t.charColor(flaring ? 210 : 95, flaring ? 120 : 58, 48);
	for (let x = -halfW; x <= halfW; x++) {
		const peak = bottom - 2 - Math.round(Math.abs(Math.sin(x * 0.22) * 3 + Math.cos(x * 0.11) * 2));
		t.line(x, Math.abs(x) <= 5 ? Math.min(peak, bottom - 4 + Math.floor(Math.abs(x) / 2)) : peak, x, bottom);
	}
	t.cellColor(14, 10, 12);
	t.charColor(255, 175, 75);
	for (let i = 0; i < 6; i++) {
		const ey = bottom - 5 - Math.floor((t.secs * 3.5 + i * 2) % Math.max(3, bottom - safeTop - 5));
		if (ey >= safeTop) t.print('^', Math.round(Math.sin(t.secs * 2.4 + i * 1.3) * 5), ey);
	}
	if (charge > 0 && charge < 1 && hold) {
		const [fill, barY] = [Math.round(charge * 8), Math.max(safeTop + 1, hold.y - 1)];
		t.charColor(255, 225, 105);
		t.print(`[${'#'.repeat(fill)}${'.'.repeat(8 - fill)}]`, hold.x, barY, { markup: false });
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const mode = shrine.flareAt >= 0 && t.secs - shrine.flareAt < 4.0 ? 'FLARE' : 'IDLE ';
	const rows = [
		['TEXTMODIFIER.LONGPRESS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ECLIPSE CORONA SHRINE', [140, 210, 255]],
		['HOLD STEADY >=550MS FOR SOLAR FLARE', [140, 160, 190]],
		[`STATE: ${mode}  HOLD: ${shrine.duration}MS`, [140, 255, 200]],
		['HOLD TOUCH OR MOUSE STEADY >=550MS', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(fontSize());
	labelLayer.fontSize(fontSize());
});
