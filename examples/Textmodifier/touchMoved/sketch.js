/**
 * @title Textmodifier.touchMoved
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });

const clamp = (val, min, max) => Math.max(min, Math.min(max, Math.round(val)));
let [ribbon, lastDx, lastDy] = [[], 0, 0];

function pickGlyph(dx, dy) {
	if (dx === 0 && dy === 0) return '*';
	if (Math.abs(dx) > Math.abs(dy) * 1.4) return dx > 0 ? '>' : '<';
	if (Math.abs(dy) > Math.abs(dx) * 1.4) return dy > 0 ? 'v' : '^';
	return dx * dy > 0 ? '\\' : '/';
}

function recordMove(pos, prev) {
	if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
	const dx = prev && Number.isFinite(prev.x) ? pos.x - prev.x : 0;
	const dy = prev && Number.isFinite(prev.y) ? pos.y - prev.y : 0;
	lastDx = clamp(dx, -99, 99);
	lastDy = clamp(dy, -99, 99);
	ribbon = [{ x: pos.x, y: pos.y, dx, glyph: pickGlyph(dx, dy), life: 1 }, ...ribbon].slice(0, 28);
}

t.touchMoved((data) => recordMove(data.touch, data.previousTouch));
t.mouseDragged((data) => recordMove(data.position, data.previousPosition));

t.draw(() => {
	t.background(8, 14, 22);
	const [left, bottom] = [-Math.floor(t.grid.cols / 2), Math.floor((t.grid.rows - 1) / 2)];
	const [right, safeTop] = [left + t.grid.cols - 1, -Math.floor(t.grid.rows / 2) + 11];
	const auroraBaseY = Math.min(safeTop + 5, bottom - 6);
	t.printAlign('center', 'middle');
	for (let x = left; x <= right; x++) {
		const ridgeH = 2 + Math.round(Math.abs(Math.sin(x * 0.14) * 2.2 + Math.cos(x * 0.08) * 1.3));
		const peakY = bottom - Math.min(ridgeH, Math.max(2, bottom - safeTop - 4));
		t.cellColor(8, 14, 22);
		for (let y = safeTop; y < peakY; y += 2) {
			if ((x - left) % 2 !== 0 || Math.abs(x * 29 + y * 43) % 31 !== 0) continue;
			const glow = Math.round(145 + Math.sin(t.secs * 2 + x + y) * 55);
			t.charColor(glow, glow + 15, 240);
			t.print(glow > 175 ? '+' : '.', x, y);
		}
		const crestY = Math.round(auroraBaseY + Math.sin(x * 0.16 + t.secs * 1.3) * 1.8);
		for (let h = 0; h < 4; h++) {
			const y = crestY - h;
			if (y < safeTop || y >= peakY) continue;
			t.charColor(h >= 2 ? 165 : 95, h >= 2 ? 110 : 215, h >= 2 ? 235 : 165);
			t.print(h === 0 ? '~' : '|', x, y);
		}
		for (let y = peakY; y <= bottom; y++) {
			const isPeak = y === peakY;
			t.cellColor(isPeak ? 18 : 12, isPeak ? 30 : 28, isPeak ? 48 : 30);
			t.charColor(isPeak ? 220 : 75, isPeak ? 238 : 185, isPeak ? 252 : 130);
			t.print(isPeak ? '^' : Math.abs(x + y) % 2 === 0 ? 'A' : '|', x, y);
		}
	}
	ribbon = ribbon.filter((node) => node.life > 0.03);
	t.cellColor(8, 14, 22);
	for (const node of ribbon) {
		node.life -= 0.014;
		for (let h = 0; h < 4; h++) {
			const [r, g, b] = h >= 2 ? [185, 125, 255] : [110, 255, 185];
			const rx = clamp(node.x + node.dx * h * 0.15, left + 1, right - 1);
			const ry = clamp(node.y - h, safeTop, bottom - 2);
			t.charColor(Math.round(r * node.life), Math.round(g * node.life), Math.round(b * node.life));
			t.print(h === 0 ? node.glyph : '|', rx, ry);
		}
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const rows = [
		['TEXTMODIFIER.TOUCHMOVED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: POLAR AURORA SKY WEAVER', [140, 210, 255]],
		['Tracks drag delta via previousTouch.', [140, 160, 190]],
		[`DELTA: (${lastDx}, ${lastDy}) | NODES: ${ribbon.length}`, [140, 255, 200]],
		['DRAG ACROSS SKY TO WEAVE AURORA', [255, 200, 80]],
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
