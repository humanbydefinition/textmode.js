/**
 * @title Textmodifier.swipe
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
const wind = { x: 1, y: 0, dist: 0, speed: 0, at: -10, drag: null };

function applySwipe(dir, dist, speed) {
	wind.x = Math.abs(dir.x) < 0.05 ? 0 : dir.x;
	wind.y = Math.abs(dir.y) < 0.05 ? 0 : dir.y;
	wind.dist = Math.min(9999, Math.round(dist));
	wind.speed = Math.min(99.9, speed);
	wind.at = t.secs;
}
t.swipe((d) => applySwipe(d.direction, d.distance, Math.hypot(d.velocity.x, d.velocity.y)));
t.mousePressed(({ originalEvent: e }) => {
	if (t.touches.length === 0) wind.drag = { x: e.clientX, y: e.clientY, time: performance.now() };
});
t.mouseReleased(({ originalEvent: e }) => {
	if (!wind.drag) return;
	const [dx, dy] = [e.clientX - wind.drag.x, e.clientY - wind.drag.y];
	const [dt, dist] = [Math.max(1, performance.now() - wind.drag.time), Math.hypot(dx, dy)];
	wind.drag = null;
	if (dt <= 650 && dist >= 48) applySwipe({ x: dx / dist, y: dy / dist }, dist, dist / dt);
});
const wrap = (v, min, max) => ((((v - min) % (max - min + 1)) + (max - min + 1)) % (max - min + 1)) + min;

t.draw(() => {
	t.background(8, 16, 28);
	const halfW = Math.floor(t.grid.cols / 2);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const stageY = Math.round((safeTop + bottom) / 2);
	const spanX = Math.max(8, halfW * 2);
	const spanY = Math.max(6, bottom - safeTop);
	// Topographic continental landmass contours on the weather radar map.
	t.translate(0, stageY);
	t.char('.');
	t.charColor(44, 104, 108);
	t.cellColor(16, 42, 50);
	t.ellipse(Math.round(spanX * 0.72), Math.round(spanY * 0.78));
	t.char('^');
	t.charColor(68, 145, 132);
	t.cellColor(24, 58, 62);
	t.ellipse(Math.round(spanX * 0.44), Math.round(spanY * 0.48));
	t.resetMatrix();
	// Flowing jetstream wind vanes snapped to swipe direction across sea and land.
	const vane = ['>', '\\', 'v', '/', '<', '\\', '^', '/'][
		((Math.round((Math.atan2(wind.y, wind.x) * 4) / Math.PI) % 8) + 8) % 8
	];
	const gusting = wind.at >= 0 && t.secs - wind.at < 3.5;
	t.printAlign('center', 'middle');
	t.cellColor(12, 28, 42);
	t.charColor(85, 225, 255);
	for (let row = safeTop; row <= bottom; row += 3) {
		for (let col = -halfW; col <= halfW; col += 5) {
			const vx = wrap(col + Math.round(t.secs * (gusting ? 10 : 5) * wind.x), -halfW, halfW);
			const vy = wrap(row + Math.round(t.secs * (gusting ? 6 : 3) * wind.y), safeTop, bottom);
			t.print(vane, vx, vy);
		}
	}
	// Amber storm-surge streak vector across continental center.
	const rx = Math.round(wind.x * Math.min(Math.floor(spanX * 0.35), gusting ? 14 : 6));
	const ry = Math.round(wind.y * Math.min(Math.floor(spanY * 0.35), gusting ? 7 : 3));
	t.char(gusting ? '*' : '-');
	t.charColor(255, gusting ? 210 : 175, gusting ? 80 : 95);
	t.cellColor(38, 28, 18);
	t.line(0, stageY, rx, stageY + ry);
	t.charColor(255, 240, 170);
	t.print(vane, rx, stageY + ry);
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const dirText = `DIR:(${wind.x.toFixed(1)},${wind.y.toFixed(1)})`;
	const rows = [
		['TEXTMODIFIER.SWIPE', 120, 240, 180],
		['------------------------------------', 70, 100, 140],
		['CONCEPT: JETSTREAM WEATHER RADAR', 140, 210, 255],
		['FAST FLICK SETS DIR, DIST & SPEED', 140, 160, 190],
		[`${dirText} ${wind.dist}PX ${wind.speed.toFixed(1)}PX/MS`, 140, 255, 200],
		['SWIPE OR FLICK MOUSE ACROSS RADAR', 255, 200, 80],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach(([text, r, g, b], i) => {
		t.charColor(r, g, b);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(fontSize());
	labelLayer.fontSize(fontSize());
});
