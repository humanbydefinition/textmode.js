/**
 * @title Textmodifier.radians
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let degrees = 0;
let radians = 0;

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
	t.background(6, 11, 18);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const dialTop = -halfHeight + 14;
	const dialBottom = halfHeight - 1;
	const radius = Math.max(5, Math.min(halfWidth - 6, Math.floor((dialBottom - dialTop) / 2)));
	const centerY = dialTop + Math.floor((dialBottom - dialTop) / 2);
	// The dial advances on its own; the pointer shifts the angle.
	const pointerDegrees = t.degrees(t.atan2(t.mouse.y - centerY, t.mouse.x));
	const pointerOffset = Number.isFinite(pointerDegrees) ? pointerDegrees : 0;
	degrees = (t.frameCount * 1.2 + pointerOffset + 360) % 360;
	radians = t.radians(degrees);
	// The rim brightens up to the current degree; every tenth tick steps out.
	for (let rimDegrees = 0; rimDegrees < 360; rimDegrees += 3) {
		const rimRadians = t.radians(rimDegrees);
		const rimRadius = rimDegrees % 30 === 0 ? radius + 1 : radius;
		const rimColor = rimDegrees <= degrees ? [90, 200, 170] : [30, 54, 80];
		t.charColor(rimColor[0], rimColor[1], rimColor[2]);
		t.print('.', Math.round(t.cos(rimRadians) * rimRadius), centerY + Math.round(t.sin(rimRadians) * rimRadius));
	}

	const tipX = Math.round(t.cos(radians) * radius);
	const tipY = Math.round(t.sin(radians) * radius);
	// cos gives the x leg and sin the y leg; rotate() takes raw degrees.
	t.push();
	t.translate(0, centerY);
	t.charColor(38, 56, 84);
	t.char('.');
	t.line(-radius, 0, radius, 0);
	t.line(0, -radius, 0, radius);
	t.charColor(56, 104, 146);
	t.line(tipX, 0, tipX, tipY);
	t.line(0, tipY, tipX, tipY);
	t.rotate(degrees);
	t.charColor(255, 200, 110);
	t.char('=');
	t.line(0, 0, radius - 1, 0);
	t.char('*');
	t.charColor(255, 240, 190);
	t.translate(radius, 0);
	t.point();
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.RADIANS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DEGREE TO RADIAN', [140, 210, 255]],
		['sin() and cos() expect radians.', [140, 160, 190]],
		['MOVE POINTER TO SHIFT THE ANGLE', [255, 200, 80]],
		['------------------------------------', [70, 100, 140]],
		[`DEG ${degrees.toFixed(1)}  RAD ${radians.toFixed(2)}`, [140, 255, 200]],
		[`COS ${t.cos(radians).toFixed(2)}  SIN ${t.sin(radians).toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
