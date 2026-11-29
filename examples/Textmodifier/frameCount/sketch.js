/**
 * @title Textmodifier.frameCount
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
// Gear rings span 3 to 8 cells, with 1.5-cell teeth.
const TOOTH_COUNT = 8;
const INNER_RADIUS = 3;
const OUTER_RADIUS = 8;
const TOOTH_HEIGHT = 1.5;
// A tooth appears wherever the sine of the tooth angle is positive.
function isGearCell(x, y, centerX, angle) {
	const distance = Math.hypot(x - centerX, y);
	const toothAngle = Math.atan2(y, x - centerX) + angle;
	const hasTooth = Math.sin(toothAngle * TOOTH_COUNT) > 0;
	return distance >= INNER_RADIUS && distance <= OUTER_RADIUS + (hasTooth ? TOOTH_HEIGHT : 0);
}

t.draw(() => {
	t.background(12, 14, 18);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	// frameCount increases once per rendered frame, so both angles follow it.
	const gearAngle = t.frameCount * 0.04;
	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const isGear1 = isGearCell(x, y, OUTER_RADIUS, gearAngle);
			const isGear2 = isGearCell(x, y, -OUTER_RADIUS, -gearAngle);
			t.push();
			t.translate(x, y);
			t.cellColor(12, 14, 18);
			if (isGear1) {
				t.charColor(240, 180, 70);
				t.cellColor(40, 28, 10);
				t.char('#');
			} else if (isGear2) {
				t.charColor(200, 120, 60);
				t.cellColor(35, 20, 10);
				t.char('=');
			} else {
				t.charColor(40, 50, 70);
				t.char('.');
			}
			t.point();
			t.pop();
		}
	}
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
		['TEXTMODIFIER.FRAMECOUNT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['FRAME-DRIVEN GEAR ROTATION', [140, 210, 255]],
		['frameCount advances once per frame.', [140, 160, 190]],
		['Each angle is frameCount * 0.04.', [140, 160, 190]],
		[`FRAME COUNT: ${t.frameCount % 100000}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
