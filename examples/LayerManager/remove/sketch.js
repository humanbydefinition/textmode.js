/**
 * @title LayerManager.remove
 */
const currentFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: currentFontSize() });

// Spawn points as fractions of the half-grid, so they stay on screen after a resize.
const SPAWN_POINTS = [
	[-0.62, -0.35],
	[0.45, -0.55],
	[0.12, 0.3],
	[0.66, 0.18],
];
const rings = [];
let spawnCount = 0;
const labelLayer = t.layers.add({ fontSize: currentFontSize() });
function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

function spawnRing() {
	const [fractionX, fractionY] = SPAWN_POINTS[spawnCount % SPAWN_POINTS.length];
	const centerX = Math.round(fractionX * (t.grid.cols / 2));
	const centerY = Math.round(fractionY * (t.grid.rows / 2));
	const layer = t.layers.add({ fontSize: currentFontSize(), blendMode: t.BLEND_ADDITIVE });
	const bornAt = t.frameCount;

	layer.draw(() => {
		t.clear();
		const age = t.frameCount - bornAt;
		const radius = 1 + age * 0.16;

		for (let angle = 0; angle < Math.PI * 2; angle += 0.06) {
			const cos = Math.cos(angle);
			const sin = Math.sin(angle);
			t.charColor(120, 220, 255);
			t.print('*', centerX + Math.round(cos * radius * 2.1), centerY + Math.round(sin * radius));

			if (age > 20) {
				t.charColor(70, 140, 190);
				t.print('.', centerX + Math.round(cos * radius * 1.15), centerY + Math.round(sin * radius * 0.55));
			}
		}
	});

	rings.push({ layer, bornAt });
	spawnCount += 1;
	// New layers are added on top, so move the label back above them.
	t.layers.move(labelLayer, t.layers.all.length - 1);
}

t.draw(() => {
	t.background(3, 7, 18);
	if (t.frameCount > 0 && t.frameCount % 18 === 0) spawnRing();

	for (let i = rings.length - 1; i >= 0; i -= 1) {
		const ring = rings[i];
		const age = t.frameCount - ring.bornAt;
		ring.layer.opacity(Math.max(0, 1 - age / 90));
		if (age > 90) {
			// A faded ring is disposed and leaves the stack.
			t.layers.remove(ring.layer);
			rings.splice(i, 1);
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['LAYERMANAGER.REMOVE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DISPOSE A LAYER', [140, 210, 255]],
		['Ring layers fade, then are removed.', [140, 160, 190]],
		['remove() disposes the layer.', [140, 160, 190]],
		[`ACTIVE RINGS: ${rings.length}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = currentFontSize();
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
