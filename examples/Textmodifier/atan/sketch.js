/**
 * @title Textmodifier.atan
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let slope = 0;
let angle = 0;

t.draw(() => {
	t.background(5, 8, 18);
	const radius = 18;
	slope = t.sin(t.frameCount * 0.035) * 3 + t.cos(t.frameCount * 0.021) * 1.2;
	angle = t.atan(slope);
	const tipX = Math.round(t.cos(angle) * 20);
	const tipY = Math.round(t.sin(angle) * 20);

	// One faint ray per test slope. Larger slopes only push the ray toward vertical.
	t.char('.');
	t.charColor(45, 65, 100);
	for (let i = -4; i <= 4; i++) {
		const testAngle = t.atan(i * 0.6);
		t.line(0, 0, Math.round(t.cos(testAngle) * radius), Math.round(t.sin(testAngle) * radius));
	}

	// The bright ray and its marker follow the current slope.
	t.char('*');
	t.charColor(255, 215, 100);
	t.line(0, 0, tipX, tipY);

	t.char('@');
	t.charColor(120, 255, 170);
	t.push();
	t.translate(tipX, tipY);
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
		['TEXTMODIFIER.ATAN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.atan(slope) returns an angle', [140, 210, 255]],
		['Any slope fits inside -PI/2 to PI/2.', [140, 160, 190]],
		['Steep slopes crowd near the limit.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SLOPE ${slope.toFixed(2)}  ANGLE ${angle.toFixed(2)} rad`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
