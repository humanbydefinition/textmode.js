/**
 * @title Textmodifier.LINE_LOOP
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
	const vertexCount = 64;

	t.background(7, 10, 24);
	t.lineWeight(0.7);

	// LINE_LOOP joins consecutive vertices and closes the last to the first.
	t.beginShape(t.LINE_LOOP);
	for (let i = 0; i < vertexCount; i++) {
		const angle = (i / vertexCount) * Math.PI * 2;
		const radius = 10 + Math.sin(angle * 5 + time * 2) * 2 + Math.cos(angle * 3 - time) * 1.5;

		t.char(i % 5 === 0 ? '#' : '+');
		t.charColor(120 + Math.sin(angle) * 80, 210, 180 + Math.cos(angle) * 60);
		t.vertex(Math.cos(angle) * radius, Math.sin(angle) * radius);
	}
	t.endShape();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.LINE_LOOP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CLOSED CONNECTED PATH', [140, 210, 255]],
		['Consecutive vertices join, and the', [140, 160, 190]],
		['last vertex links back to the first.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['MODE: t.LINE_LOOP', [140, 255, 200]],
		['VERTICES: 64 AROUND THE RING', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
