/**
 * @title Textmodifier.TRIANGLE_FAN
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
	const rimCount = 48;

	t.background(10, 8, 24);

	// TRIANGLE_FAN reuses the first recorded vertex as one corner of every wedge.
	t.beginShape(t.TRIANGLE_FAN);
	t.char('@');
	t.charColor(255, 245, 180);
	t.cellColor(65, 40, 20);
	t.vertex(0, 0);

	for (let i = 0; i <= rimCount; i++) {
		const progress = i / rimCount;
		const angle = progress * Math.PI * 2 + time;
		const radius = 12 + Math.sin(angle * 6 - time * 3) * 2;

		t.char(i % 3 === 0 ? '#' : '*');
		t.charColor(255, 130 + Math.sin(angle) * 70, 90 + Math.cos(angle) * 60);
		t.cellColor(55 + Math.sin(angle) * 20, 18, 12);
		t.vertex(Math.cos(angle) * radius, Math.sin(angle) * radius);
	}
	t.endShape();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TRIANGLE_FAN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SHARED FIRST VERTEX', [140, 210, 255]],
		['The first vertex sits at the center,', [140, 160, 190]],
		['and every wedge reuses it.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['MODE: t.TRIANGLE_FAN', [140, 255, 200]],
		['WEDGES: 48 AROUND ONE CENTER', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
