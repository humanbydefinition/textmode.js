/**
 * @title Textmodifier.asin
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let input = 0;
let angle = 0;

function pointAt(x, y, glyph, color) {
	t.push();
	t.translate(x, y);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	t.point();
	t.pop();
}

t.draw(() => {
	t.background(4, 10, 18);
	const radius = 14;
	input = t.constrain(t.sin(t.frameCount * 0.04) + t.cos(t.frameCount * 0.017) * 0.25, -1, 1);
	angle = t.asin(input);
	const chordY = Math.round(input * radius);

	// asin returns -PI/2 to PI/2, so only the right half of the circle is drawn.
	for (let i = -16; i <= 16; i++) {
		const stepAngle = t.radians(i * 6);
		const x = Math.round(t.cos(stepAngle) * radius);
		const y = Math.round(t.sin(stepAngle) * radius);
		pointAt(x, y, '.', [50, 70, 105]);
	}

	// The horizontal chord sits at the sine height of the input value.
	t.char('-');
	t.charColor(80, 130, 180);
	t.line(-radius, chordY, radius, chordY);

	// The ray points at the arc; its direction is the recovered angle.
	t.char('*');
	t.charColor(255, 210, 100);
	t.line(0, 0, Math.round(t.cos(angle) * radius), Math.round(t.sin(angle) * radius));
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
		['TEXTMODIFIER.ASIN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.asin(value) returns an angle', [140, 210, 255]],
		['The input is a sine, a y position.', [140, 160, 190]],
		["The right half is asin's range.", [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`Y ${input.toFixed(2)}  ANGLE ${angle.toFixed(2)} rad`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
