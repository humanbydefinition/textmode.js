/**
 * @title Textmodifier.degrees
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let bearingDegrees = 0;
let bearingRadians = 0;

function plot(x, y, glyph, color) {
	t.push();
	t.translate(x, y);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	t.point();
	t.pop();
}

t.draw(() => {
	t.background(4, 9, 18);
	const { cols, rows } = t.grid;
	const centerX = cols * 0.14;
	const centerY = rows * 0.14;
	const radius = Math.max(6, Math.min(cols * 0.3, rows / 2 - centerY - 2.5, cols / 2 - centerX - 3));
	bearingRadians = (t.frameCount * 0.012) % (Math.PI * 2);
	bearingDegrees = t.degrees(bearingRadians);

	// The two axes cross at the compass center.
	t.char('-');
	t.charColor(24, 40, 62);
	t.line(centerX - radius, centerY, centerX + radius, centerY);
	t.char('|');
	t.line(centerX, centerY - radius, centerX, centerY + radius);
	// Placing a tick needs radians(); the bright arc counts the sweep.
	for (let tickDegrees = 0; tickDegrees < 360; tickDegrees += 15) {
		const angle = t.radians(tickDegrees);
		const isMajor = tickDegrees % 45 === 0;
		const glyph = tickDegrees % 90 === 0 ? 'ESWN'[tickDegrees / 90] : '+';
		const cosAngle = t.cos(angle);
		const sinAngle = t.sin(angle);
		plot(centerX + cosAngle * radius, centerY + sinAngle * radius, glyph, isMajor ? [62, 96, 132] : [36, 58, 88]);
	}
	for (let arcDegrees = 0; arcDegrees <= bearingDegrees; arcDegrees += 3) {
		const angle = t.radians(arcDegrees);
		plot(centerX + t.cos(angle) * (radius + 2), centerY + t.sin(angle) * (radius + 2), 'o', [120, 225, 160]);
	}

	t.push();
	t.translate(centerX, centerY);
	// rotate() takes the same angle in degrees, so it needs no conversion.
	t.rotate(bearingDegrees);
	t.char('-');
	t.charColor(70, 200, 255);
	t.line(0, 0, radius, 0);
	t.pop();
	plot(centerX + t.cos(bearingRadians) * radius, centerY + t.sin(bearingRadians) * radius, '@', [190, 255, 240]);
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
		['TEXTMODIFIER.DEGREES', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DEGREES IN, RADIANS OUT', [140, 210, 255]],
		['rotate() turns by the degrees, while', [140, 160, 190]],
		['the ticks need radians() for cos().', [140, 160, 190]],
		[`DEG ${bearingDegrees.toFixed(1)}  RAD ${bearingRadians.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
