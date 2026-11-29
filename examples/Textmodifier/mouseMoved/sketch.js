/**
 * @title Textmodifier.mouseMoved
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const RAMP = ' .:;ilwW@';
const trail = [];
let moveCount = 0;

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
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

// mouseMoved fires on hover, with no button held.
t.mouseMoved(() => {
	if (t.mouse.x === Number.NEGATIVE_INFINITY) return;
	moveCount += 1;
	trail.unshift({ x: t.mouse.x, y: t.mouse.y, life: 1 });
	if (trail.length > 20) trail.length = 20;
});

t.draw(() => {
	t.background(2, 11, 8);
	for (let i = trail.length - 1; i >= 0; i--) {
		trail[i].life -= 0.025;
		if (trail[i].life <= 0) trail.splice(i, 1);
	}

	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const sweepAngle = (t.frameCount * 0.04) % (Math.PI * 2);

	// A low elevation field fills the grid; a narrow arm sweeps across it.
	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const elevation = (Math.sin(x * 0.1 + y * 0.05) + Math.cos(x * 0.05 - y * 0.1) + 2) * 0.25;
			let angleGap = Math.abs(Math.atan2(y, x) + Math.PI - sweepAngle);
			if (angleGap > Math.PI) angleGap = Math.PI * 2 - angleGap;
			const sweep = angleGap < 0.15 ? (1 - angleGap / 0.15) * 0.6 : 0;

			// Every hover sample warms nearby cells as its life fades.
			let heat = 0;
			for (const node of trail) {
				const distance = Math.hypot(x - node.x, y - node.y);
				if (distance < 12) heat = Math.max(heat, (1 - distance / 12) * node.life);
			}

			const value = Math.min(1, elevation * 0.35 + sweep + heat * 0.85);
			if (value <= 0.08) continue;
			const glyph = RAMP[Math.min(RAMP.length - 1, Math.floor(value * RAMP.length))];
			if (heat > 0.4) t.charColor(204, 255, 0);
			else if (sweep > 0.2) t.charColor(0, 229, 255);
			else t.charColor(Math.floor(8 + value * 20), Math.floor(36 + value * 90), Math.floor(27 + value * 70));
			t.print(glyph, x, y);
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MOUSEMOVED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PASSIVE MOVEMENT EVENT', [140, 210, 255]],
		['Fires on hover without clicking.', [140, 160, 190]],
		[`EVENTS: ${moveCount % 1000}  NODES: ${trail.length}`, [140, 255, 200]],
		['HOVER TO LEAVE A HEAT TRAIL', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
