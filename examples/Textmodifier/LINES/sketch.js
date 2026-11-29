/**
 * @title Textmodifier.LINES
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
	const segmentCount = 12;
	const halfWidth = Math.floor(t.grid.cols / 2);

	t.background(6, 12, 20);
	t.push();
	// On wide grids the pattern shifts right, clear of the label panel.
	t.translate(halfWidth > 26 ? 10 : 0, 0);
	t.char('-');
	t.charColor(52, 211, 153);

	// LINES groups vertices in pairs, so each pair draws one loose segment.
	t.beginShape(t.LINES);
	for (let i = 0; i < segmentCount; i++) {
		const innerAngle = (i / segmentCount) * Math.PI * 2 + time;
		const outerAngle = ((i + 1) / segmentCount) * Math.PI * 2 - time * 0.5;
		const innerRadius = 4;
		const outerRadius = 10 + Math.sin(time * 2 + i) * 2;

		t.vertex(Math.round(Math.cos(innerAngle) * innerRadius * 1.5), Math.round(Math.sin(innerAngle) * innerRadius));
		t.vertex(Math.round(Math.cos(outerAngle) * outerRadius * 1.5), Math.round(Math.sin(outerAngle) * outerRadius));
	}
	t.endShape();
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.LINES', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: VERTEX PAIRS', [140, 210, 255]],
		['beginShape(t.LINES) draws one', [140, 160, 190]],
		['segment for each vertex pair.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['MODE: t.LINES', [140, 255, 200]],
		['SEGMENTS: 12 RADIAL PAIRS', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
