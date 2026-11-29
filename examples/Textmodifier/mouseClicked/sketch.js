/**
 * @title Textmodifier.mouseClicked
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const RAMP = ' .:=+*#%@';
const ripples = [];
let clickCount = 0;
let lastClick = 'NONE';

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

// mouseClicked fires once for each full press and release.
t.mouseClicked(() => {
	if (t.mouse.x === Number.NEGATIVE_INFINITY) return;
	clickCount += 1;
	lastClick = `(${t.mouse.x}, ${t.mouse.y})`;
	ripples.unshift({ x: t.mouse.x, y: t.mouse.y, life: 1 });
	if (ripples.length > 12) ripples.length = 12;
});
t.draw(() => {
	t.background(10, 8, 24);
	for (const ripple of ripples) ripple.life -= 0.016;
	for (let i = ripples.length - 1; i >= 0; i--) if (ripples[i].life <= 0) ripples.splice(i, 1);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.04;

	for (let y = -halfHeight; y <= halfHeight; y += 1) {
		for (let x = -halfWidth; x <= halfWidth; x += 1) {
			// The ambient interference keeps the field moving between clicks.
			const ambient = (Math.sin(x * 0.15 + time) * Math.cos(y * 0.15 - time * 0.8) + 1) * 0.2;
			let ripple = 0;
			for (const ring of ripples) {
				const gap = Math.abs(Math.hypot(x - ring.x, y - ring.y) - (1 - ring.life) * 45);
				if (gap < 3.5) ripple += Math.cos((gap / 3.5) * Math.PI * 0.5) * ring.life;
			}
			const value = Math.min(1, ambient + ripple);
			if (value <= 0.08) continue;
			if (ripple > 0.3) {
				const heat = Math.min(1, (ripple - 0.3) / 0.7);
				t.charColor(220 + heat * 35, 170 + heat * 85, 51 + heat * 204);
				t.cellColor(40 * heat, 20 * heat, 60 * heat);
			} else {
				t.charColor(26 + value * 40, 58 + value * 100, 75 + value * 120);
				t.cellColor(0, 0, 0);
			}
			t.print(RAMP[Math.min(RAMP.length - 1, Math.floor(value * RAMP.length))], x, y);
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MOUSECLICKED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DISCRETE CLICK EVENT', [140, 210, 255]],
		['Fires once per full press and release.', [140, 160, 190]],
		[`CLICKS: ${clickCount % 1000}  LAST: ${lastClick}`, [140, 255, 200]],
		['CLICK CANVAS TO EMIT A RIPPLE', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
