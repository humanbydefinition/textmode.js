/**
 * @title Textmodifier.translate
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let elbowDegrees = 0;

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

// One link: pivot on the origin, draw the body, then move the origin to its far end.
function drawLink(length, angle, glyph, bodyColor, jointGlyph, jointColor) {
	const armLength = Math.max(2, length);
	t.rotateZ(angle);
	t.char(jointGlyph);
	t.charColor(...jointColor);
	t.rect(2, 2);
	t.translate(armLength / 2, 0);
	t.char(glyph);
	t.charColor(...bodyColor);
	t.rect(armLength, 2);
	t.translate(armLength / 2, 0);
}

t.draw(() => {
	t.background(8, 12, 22);
	const span = Math.min(t.grid.cols * 0.55, t.grid.rows * 0.75);
	const baseY = t.grid.rows / 2 - 3;
	const time = t.frameCount * 0.032;
	const shoulderDegrees = -90 + Math.sin(time) * 38;
	const pincer = Math.max(2, span * 0.16);
	elbowDegrees = Math.sin(time * 1.45 + 0.6) * 62;
	// The chain starts at one origin; each link then moves it before the next.
	t.push();
	t.translate(0, baseY);
	t.char('=');
	t.charColor(100, 130, 175);
	t.translate(0, 1);
	t.rect(Math.max(8, span * 0.65), 2);
	t.translate(0, -1);
	drawLink(span * 0.38, shoulderDegrees, '#', [75, 195, 255], 'O', [255, 225, 120]);
	drawLink(span * 0.31, elbowDegrees, '%', [255, 185, 85], '@', [140, 255, 200]);
	t.rotateZ(Math.cos(time * 1.9) * 42);
	const jaw = ((18 + 12 * Math.sin(time * 2.6)) * Math.PI) / 180;
	t.char('-');
	t.charColor(120, 255, 195);
	for (const side of [-1, 1]) t.line(0, 0, Math.cos(jaw) * pincer, side * Math.sin(jaw) * pincer);
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TRANSLATE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STACKED LOCAL ORIGINS', [140, 210, 255]],
		['t.translate(x, y) moves the origin here;', [140, 160, 190]],
		['each joint starts where the last ended.', [140, 160, 190]],
		[`ELBOW JOINT: ${Math.round(elbowDegrees)} DEG`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
