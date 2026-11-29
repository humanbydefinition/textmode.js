/**
 * @title Textmodifier.TRIANGLES
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const SHARD_GLYPHS = ['^', '*', '#', '+', '%', '&'];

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

t.draw(() => {
	const time = t.frameCount * 0.03;
	const ringRadiusX = Math.min(16, ((t.grid.cols - 6) / 2) * 0.78);
	const ringRadiusY = Math.min(12, Math.max(4, (t.grid.rows - 14) / 2) * 0.88);
	const shardCount = SHARD_GLYPHS.length;
	const spread = 0.24;

	t.background(5, 14, 18);

	t.push();
	// Keep the ring of shards below the label panel.
	t.translate(0, 5);

	// TRIANGLES fills each group of three vertices as its own triangle.
	t.beginShape(t.TRIANGLES);
	for (let i = 0; i < shardCount; i++) {
		const angle = (i * Math.PI) / 3 + time * 0.45;
		const pulse = 0.65 + 0.35 * Math.sin(time * 1.8 + i * 0.5);
		const innerRadius = 0.28 + 0.14 * pulse;
		const outerRadius = 0.72 + 0.26 * pulse;

		t.char(SHARD_GLYPHS[i]);
		t.charColor(120 + i * 22, 240 - i * 16, 200 + (i % 2) * 50);
		t.cellColor(14 + i * 6, 38 + (i % 3) * 14, 54 + i * 10);
		t.vertex(Math.cos(angle) * ringRadiusX * innerRadius, Math.sin(angle) * ringRadiusY * innerRadius);
		t.vertex(
			Math.cos(angle - spread) * ringRadiusX * outerRadius,
			Math.sin(angle - spread) * ringRadiusY * outerRadius
		);
		t.vertex(
			Math.cos(angle + spread) * ringRadiusX * outerRadius,
			Math.sin(angle + spread) * ringRadiusY * outerRadius
		);
	}
	t.endShape();
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TRIANGLES', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: INDEPENDENT TRIANGLES', [140, 210, 255]],
		['Every three vertices fill one', [140, 160, 190]],
		['triangle, separate from the rest.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['MODE: t.TRIANGLES', [140, 255, 200]],
		['SHARDS: 6 INDEPENDENT TRIANGLES', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
