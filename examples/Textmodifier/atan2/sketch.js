/**
 * @title Textmodifier.atan2
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let offsetX = 0;
let offsetY = 0;
let angle = 0;

t.draw(() => {
	t.background(4, 7, 16);
	const radiusX = 16;
	const radiusY = 8;

	// The target wanders through all four quadrants, so the ray must turn to follow it.
	offsetX = t.sin(t.frameCount * 0.027) * 18 + t.cos(t.frameCount * 0.05) * 4;
	offsetY = t.cos(t.frameCount * 0.039) * 8 + t.sin(t.frameCount * 0.043) * 3;
	angle = t.atan2(offsetY, offsetX);

	// The dotted orbit shows the target path around the origin.
	t.char('.');
	t.charColor(45, 60, 95);
	for (let i = 0; i < 40; i++) {
		const orbitAngle = (i / 40) * Math.PI * 2;
		t.push();
		t.translate(Math.round(t.cos(orbitAngle) * radiusX), Math.round(t.sin(orbitAngle) * radiusY));
		t.point();
		t.pop();
	}

	// The ray reaches past the orbit, so it always passes through the target.
	t.char('*');
	t.charColor(255, 215, 100);
	t.line(0, 0, Math.round(t.cos(angle) * 22), Math.round(t.sin(angle) * 11));

	t.char('@');
	t.charColor(120, 255, 170);
	t.push();
	t.translate(Math.round(offsetX), Math.round(offsetY));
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
		['TEXTMODIFIER.ATAN2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.atan2(y, x) returns an angle', [140, 210, 255]],
		['It reads both offsets, so the ray', [140, 160, 190]],
		['can point into any quadrant.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`X ${offsetX.toFixed(1)} Y ${offsetY.toFixed(1)}  ANGLE ${angle.toFixed(2)} rad`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
