/**
 * @title Textmodifier.acos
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
	t.background(8, 7, 16);
	const radius = 15;
	input = t.constrain(t.cos(t.frameCount * 0.035) + t.sin(t.frameCount * 0.019) * 0.25, -1, 1);
	angle = t.acos(input);
	const chordX = Math.round(input * radius);
	const chordY = Math.round(t.sin(angle) * radius);

	// The arc is the lower half of a circle: acos returns 0 to PI.
	for (let i = 0; i <= 36; i++) {
		const stepAngle = t.radians(i * 5);
		const x = Math.round(t.cos(stepAngle) * radius);
		const y = Math.round(t.sin(stepAngle) * radius);
		pointAt(x, y, '.', [45, 65, 100]);
	}

	// cos(angle) is the input, so a vertical chord at that x meets the arc.
	t.char('|');
	t.charColor(95, 145, 210);
	t.line(chordX, 0, chordX, chordY);

	// The radius line from the center turns the input back into an angle.
	t.char('*');
	t.charColor(255, 205, 100);
	t.line(0, 0, chordX, chordY);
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
		['TEXTMODIFIER.ACOS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.acos(value) returns an angle', [140, 210, 255]],
		['The input is a cosine, an x position.', [140, 160, 190]],
		['The chord meets the arc at that x.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`X ${input.toFixed(2)}  ANGLE ${angle.toFixed(2)} rad`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
