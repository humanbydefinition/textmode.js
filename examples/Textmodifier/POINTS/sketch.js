/**
 * @title Textmodifier.POINTS
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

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
	const time = t.frameCount * 0.035;
	const pointCount = 36;
	const halfCols = t.grid.cols / 2;
	const offsetX = halfCols > 26 ? 10 : 0;

	t.background(6, 10, 24);
	t.char('*');
	t.charColor(56, 189, 248);

	t.push();
	// On wide grids, nudge the spiral away from the left edge.
	t.translate(offsetX, 0);

	// POINTS draws every vertex on its own, so no two points connect.
	t.beginShape(t.POINTS);
	for (let i = 0; i < pointCount; i++) {
		const angle = i * 0.35 + time;
		// Each point sits farther out than the last, so the marks spiral.
		const radius = 2 + (i / pointCount) * 12;
		const x = Math.round(Math.cos(angle) * radius * 1.5);
		const y = Math.round(Math.sin(angle) * radius);
		t.vertex(x, y);
	}
	t.endShape();
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.POINTS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: INDEPENDENT VERTICES', [140, 210, 255]],
		['beginShape(t.POINTS) draws every', [140, 160, 190]],
		['vertex as its own lone mark.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['MODE: t.POINTS', [140, 255, 200]],
		['VERTICES: 36 SPIRAL POINTS', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
