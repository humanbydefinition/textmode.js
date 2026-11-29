/**
 * @title Textmodifier.TRIANGLE_STRIP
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
	const time = t.frameCount * 0.04;
	const vertexCount = 42;
	const halfWidth = 2.5;

	t.background(5, 12, 26);

	// TRIANGLE_STRIP builds one triangle for each vertex after the second.
	t.beginShape(t.TRIANGLE_STRIP);
	for (let i = 0; i < vertexCount; i++) {
		const progress = i / (vertexCount - 1);
		const x = -20 + progress * 40;
		const wave = Math.sin(progress * Math.PI * 5 + time * 2) * 4;
		// Alternating offsets give the strip its two edges.
		const offset = i % 2 === 0 ? -halfWidth : halfWidth;

		t.char(i % 2 === 0 ? '/' : '\\');
		t.charColor(100 + progress * 120, 240 - progress * 70, 255);
		t.cellColor(8, 28 + progress * 40, 45 + progress * 70);
		t.vertex(x, wave + offset);
	}
	t.endShape();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TRIANGLE_STRIP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CONNECTED TRIANGLE BAND', [140, 210, 255]],
		['Each new vertex adds one triangle', [140, 160, 190]],
		['to the same connected strip.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['MODE: t.TRIANGLE_STRIP', [140, 255, 200]],
		['VERTICES: 42 ALONG ONE STRIP', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
