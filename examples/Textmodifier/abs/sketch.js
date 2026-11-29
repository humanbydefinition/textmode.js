/**
 * @title Textmodifier.abs
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let raw = 0;
let magnitude = 0;

t.draw(() => {
	t.background(6, 7, 16);
	raw = t.sin(t.frameCount * 0.045) * 12 + t.cos(t.frameCount * 0.021) * 3;
	magnitude = t.abs(raw);

	// A number line through zero, with a vertical axis for the arms.
	t.char('-');
	t.charColor(60, 85, 125);
	t.line(-24, 0, 24, 0);
	t.char('|');
	t.line(0, -10, 0, 10);

	// abs() returns one distance, so both arms use the same magnitude.
	for (let i = 0; i <= Math.round(magnitude); i++) {
		const fade = t.norm(i, 0, 12);

		t.push();
		t.translate(i, -5);
		t.char('#');
		t.charColor(90 + fade * 150, 190, 255 - fade * 90);
		t.point();
		t.translate(-i * 2, 10);
		t.point();
		t.pop();
	}

	// The marker sits at the signed input, left or right of zero.
	t.char('@');
	t.charColor(255, 150, 110);
	t.push();
	t.translate(Math.round(raw), 0);
	t.point();
	t.pop();
});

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

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.ABS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.abs(value) returns a distance', [140, 210, 255]],
		['The sign is dropped: +n and -n both', [140, 160, 190]],
		['travel the same length from zero.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RAW ${raw.toFixed(2)}  ABS ${magnitude.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
