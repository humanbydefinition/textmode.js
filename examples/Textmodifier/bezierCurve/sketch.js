/**
 * @title Textmodifier.bezierCurve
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
	t.char(' ');
	t.rect(width, rows.length + 2);
	t.pop();

	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

function mark(x, y, glyph, color) {
	t.push();
	t.translate(x, y);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	t.point();
	t.pop();
}

let controlLabel = '';

t.draw(() => {
	const time = t.frameCount * 0.02;
	const halfWidth = (t.grid.cols - 5) / 2;
	const halfHeight = (t.grid.rows - 15) / 2;
	t.background(30, 22, 16);
	t.cellColor(30, 22, 16);

	const start = { x: 0, y: 5.5 + halfHeight * 0.8 };
	const end = { x: 0, y: 5.5 - halfHeight * 0.8 };
	const control1 = { x: -halfWidth * (0.9 + 0.06 * Math.sin(time)), y: 5.5 - halfHeight * 0.4 };
	const control2 = { x: halfWidth * (0.9 + 0.06 * Math.cos(time * 0.8)), y: 5.5 + halfHeight * 0.4 };
	controlLabel = `CP1 ${Math.round(control1.x)},${Math.round(control1.y)}  CP2 ${Math.round(control2.x)},${Math.round(control2.y)}`;

	// Handles tie each control point to one endpoint.
	t.char('.');
	t.charColor(122, 88, 64);
	t.line(start.x, start.y, control1.x, control1.y);
	t.line(end.x, end.y, control2.x, control2.y);
	mark(control1.x, control1.y, '+', [255, 152, 112]);
	mark(control2.x, control2.y, '+', [255, 152, 112]);

	// Featured call: a cubic curve that lineWeight() thickens into a ribbon.
	t.lineWeight(3);
	t.char('#');
	t.charColor(246, 232, 196);
	t.bezierCurve(start.x, start.y, control1.x, control1.y, control2.x, control2.y, end.x, end.y);
	t.lineWeight(1);

	// The pen tip samples the same cubic at a moving parameter.
	const u = (t.frameCount * 0.004) % 1;
	const m = 1 - u;
	const penX = m * m * m * start.x + 3 * m * m * u * control1.x + 3 * m * u * u * control2.x + u * u * u * end.x;
	const penY = m * m * m * start.y + 3 * m * m * u * control1.y + 3 * m * u * u * control2.y + u * u * u * end.y;
	mark(penX, penY, '@', [255, 252, 236]);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.BEZIERCURVE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CUBIC CURVE', [140, 210, 255]],
		['t.bezierCurve() draws a cubic curve', [140, 160, 190]],
		['through four points and two handles.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[controlLabel, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
