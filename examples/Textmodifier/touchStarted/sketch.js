/**
 * @title Textmodifier.touchStarted
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });

const clamp = (val, min, max) => Math.max(min, Math.min(max, Math.round(val)));
const state = { bursts: [], count: 0, id: '-', pos: '(0,0)', nextAmbient: 0.4 };

function launchBurst(pos, id, fromUser) {
	if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
	if (fromUser) {
		state.count += 1;
		state.id = id;
		state.pos = `(${clamp(pos.x, -99, 99)},${clamp(pos.y, -99, 99)})`;
	}
	state.bursts = [...state.bursts, { x: pos.x, y: pos.y, id, radius: 0.6, life: 1 }].slice(-6);
}

t.touchStarted((data) => launchBurst(data.touch, String(data.touch.id).slice(-3), true));
t.mousePressed((data) => launchBurst(data.position, 'M', true));

t.draw(() => {
	t.background(8, 12, 26);
	const [left, bottom] = [-Math.floor(t.grid.cols / 2), Math.floor((t.grid.rows - 1) / 2)];
	const [right, safeTop] = [left + t.grid.cols - 1, -Math.floor(t.grid.rows / 2) + 11];
	const maxSkyline = Math.max(3, Math.min(7, bottom - safeTop - 4));
	const plot = (x, y, glyph, r, g, b) => {
		if (x < left || x > right || y < safeTop || y > bottom) return;
		t.charColor(r, g, b);
		t.print(glyph, x, y);
	};
	if (t.secs >= state.nextAmbient && state.bursts.length === 0) {
		state.nextAmbient = t.secs + 2.6;
		launchBurst({ x: Math.sin(t.secs * 1.7) * Math.max(4, right - 8), y: safeTop + 3 }, '', false);
	}
	t.printAlign('center', 'middle');
	for (let x = left; x <= right; x++) {
		const roofY = bottom - Math.min(maxSkyline, 3 + (Math.abs(Math.floor((x - left) / 4) * 7 + 3) % 5));
		t.cellColor(8, 12, 26);
		for (let y = safeTop; y < roofY; y += 2) {
			if ((x - left) % 2 !== 0 || Math.abs(x * 37 + y * 17) % 29 !== 0) continue;
			const glow = Math.round(145 + Math.sin(t.secs * 2.5 + x + y) * 65);
			plot(x, y, glow > 180 ? '+' : '.', glow, glow + 15, 235);
		}
		t.cellColor(18, 24, 44);
		for (let y = roofY; y <= bottom; y++) {
			const lit = (x - left) % 4 !== 0 && y > roofY && Math.sin(t.secs * 0.9 + x * 1.7 + y * 2.3) > 0.2;
			t.charColor(lit ? 255 : 58, lit ? 205 : 75, lit ? 95 : 118);
			t.print(y === roofY ? '_' : lit ? '#' : '|', x, y);
		}
	}
	state.bursts = state.bursts.filter((burst) => burst.life > 0.03);
	t.cellColor(8, 12, 26);
	for (const burst of state.bursts) {
		burst.radius += 0.24;
		burst.life -= 0.015;
		const [f, steps, bx, by] = [burst.life, Math.max(10, Math.round(burst.radius * 5)), burst.x, burst.y];
		const outer = [Math.round(255 * f), Math.round(210 * f), Math.round(95 * f)];
		const inner = [Math.round(105 * f), Math.round(245 * f), Math.round(180 * f)];
		for (let i = 0; i < steps; i++) {
			const [ca, sa] = [
				Math.cos((i / steps) * 6.283) * burst.radius,
				Math.sin((i / steps) * 6.283) * burst.radius,
			];
			plot(Math.round(bx + ca * 1.25), Math.round(by + sa), f > 0.5 ? '*' : '.', ...outer);
			plot(Math.round(bx + ca * 0.65), Math.round(by + sa * 0.52), '+', ...inner);
		}
		if (burst.id) plot(clamp(bx, left + 2, right - 2), clamp(by, safeTop, bottom), `#${burst.id}`, 105, 245, 180);
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const rows = [
		['TEXTMODIFIER.TOUCHSTARTED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SKYLINE FIREWORK LAUNCHER', [140, 210, 255]],
		['Fires once each time touch begins.', [140, 160, 190]],
		[`BURSTS: ${state.count % 1000} | ID #${state.id} ${state.pos}`, [140, 255, 200]],
		['TOUCH OR CLICK SKY TO LAUNCH BURST', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	labelLayer.fontSize(getFontSize());
});
