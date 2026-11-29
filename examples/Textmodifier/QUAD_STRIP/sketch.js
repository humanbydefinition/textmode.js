/**
 * @title Textmodifier.QUAD_STRIP
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// The pair index alternates the glyph, and the tones travel along the band.
const PAIR_COUNT = 28;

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

	t.background(8, 8, 24);

	// Each loop step records one pair of vertices: the two edges of the band
	// at that point. Every step between pairs fills one quad across the ribbon.
	t.beginShape(t.QUAD_STRIP);
	for (let i = 0; i < PAIR_COUNT; i++) {
		const progress = i / (PAIR_COUNT - 1);
		const x = -20 + progress * 40;
		const centerY = Math.sin(progress * Math.PI * 4 + time * 2) * 5;
		const halfWidth = 2 + Math.cos(time + i) * 0.8;

		t.char(i % 2 === 0 ? '#' : '=');
		t.charColor(255 - progress * 80, 140 + progress * 90, 210);
		t.cellColor(40 + progress * 30, 16, 45 + progress * 40);
		t.vertex(x, centerY - halfWidth);
		t.vertex(x, centerY + halfWidth);
	}
	t.endShape();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.QUAD_STRIP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CONNECTED QUAD BAND', [140, 210, 255]],
		['Each pair adds one four-sided quad.', [140, 160, 190]],
		['The gap in each pair sets the width.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`VERTEX PAIRS: ${PAIR_COUNT}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
