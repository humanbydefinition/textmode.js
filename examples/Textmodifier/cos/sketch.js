/**
 * @title Textmodifier.cos
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let cosValue = 0;

t.draw(() => {
	t.background(17, 6, 20);
	const { cols, rows } = t.grid;
	const radius = Math.min(cols * 0.26, (rows - 18) / 2, 13);
	const centerX = Math.min(cols * 0.16, 8);
	const centerY = Math.floor(rows * 0.04);
	const axisY = centerY + radius + 2;
	const phase = t.frameCount * 0.025;
	// cos returns only the horizontal offset of the orbiting point.
	cosValue = t.cos(phase);
	const pointX = centerX + cosValue * radius;
	const pointY = centerY + t.sin(phase) * radius;

	t.char('.');
	t.charColor(122, 62, 132);
	for (let i = 0; i < 60; i++) {
		const orbitAngle = (i / 60) * Math.PI * 2;
		t.push();
		t.translate(centerX + t.cos(orbitAngle) * radius, centerY + t.sin(orbitAngle) * radius);
		t.point();
		t.pop();
	}
	// The radius reaches the point; its shadow lands on the axis below.
	t.char('-');
	t.charColor(88, 82, 120);
	t.line(centerX, centerY, pointX, pointY);
	t.char('-');
	t.charColor(96, 130, 150);
	t.line(centerX - radius, axisY, centerX + radius, axisY);
	t.char('|');
	t.line(pointX, pointY, pointX, axisY);
	t.char('=');
	t.charColor(110, 255, 190);
	t.lineWeight(4);
	t.line(centerX, axisY, pointX, axisY);
	t.lineWeight(1);
	t.char('#');
	t.charColor(255, 214, 110);
	t.push();
	t.translate(pointX, axisY);
	t.rect(1, 2);
	t.pop();
	t.char('@');
	t.charColor(255, 190, 120);
	t.push();
	t.translate(pointX, pointY);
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
		['TEXTMODIFIER.COS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SHADOW OF A CIRCLE', [140, 210, 255]],
		['cos projects the radius on one axis.', [140, 160, 190]],
		['The radius swings, the shadow slides.', [140, 160, 190]],
		[`COS ${cosValue.toFixed(2)}  OUTPUT RANGE -1..1`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
