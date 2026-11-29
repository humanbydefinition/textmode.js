/**
 * @title Textmodifier.max
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let highest = 0;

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
	t.background(6, 6, 17);

	const values = [];
	for (let i = 0; i < 15; i++) {
		// Two slow waves keep the bars moving, so the tallest bar changes.
		values.push(t.round(t.cos(t.frameCount * 0.032 + i * 0.62) * 7 + t.sin(i * 0.8) * 3));
	}
	highest = t.max(values);

	// Bars straddle the middle line; the tallest sets the green crest.
	for (let i = 0; i < values.length; i++) {
		const isHighest = values[i] === highest;
		t.push();
		t.translate(-21 + i * 3, 6 - values[i] / 2);
		t.char(isHighest ? '@' : '#');
		t.charColor(isHighest ? 120 : 80, isHighest ? 255 : 140, isHighest ? 170 : 230);
		t.rect(1, Math.abs(values[i]) + 1);
		t.pop();
	}

	t.char('-');
	t.charColor(120, 245, 180);
	t.line(-23, 6 - highest, 23, 6 - highest);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MAX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: TALLEST VALUE', [140, 210, 255]],
		['max(values) finds the largest.', [140, 160, 190]],
		['The @ bar sets the green line.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`MAX: ${highest.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
