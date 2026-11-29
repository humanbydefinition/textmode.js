/**
 * @title Textmodifier.LINE_STRIP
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
	const vertexCount = 70;

	t.background(5, 12, 25);
	t.lineWeight(0.8);

	// LINE_STRIP joins consecutive vertices and leaves the ends open.
	t.beginShape(t.LINE_STRIP);
	for (let i = 0; i < vertexCount; i++) {
		const progress = i / (vertexCount - 1);
		const x = -22 + progress * 44;
		const y = Math.sin(progress * Math.PI * 6 + time * 2) * 5 + Math.sin(progress * 19 - time) * 2;

		t.char(i % 4 === 0 ? '@' : '~');
		t.charColor(80 + progress * 160, 170 + Math.sin(progress * 7) * 70, 255);
		t.vertex(x, y);
	}
	t.endShape();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.LINE_STRIP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: OPEN CONNECTED PATH', [140, 210, 255]],
		['Consecutive vertices join into one', [140, 160, 190]],
		['path, and both ends stay open.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['MODE: t.LINE_STRIP', [140, 255, 200]],
		['VERTICES: 70 ALONG ONE PATH', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
