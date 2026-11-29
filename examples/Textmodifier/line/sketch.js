/**
 * @title Textmodifier.line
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

let swingX = 0;
let swingY = 0;

t.draw(() => {
	t.background(6, 10, 22);
	const time = t.frameCount * 0.025;
	const reachX = Math.min(18, (t.grid.cols - 6) / 2);
	const reachY = Math.min(10, (t.grid.rows - 15) / 2);
	swingX = Math.sin(time) * reachX * 0.6;
	swingY = Math.cos(time * 0.7) * reachY * 0.7;

	// A dim crosshair marks the crossing point.
	t.char('.');
	t.charColor(60, 70, 100);
	t.line(-reachX, 0, reachX, 0);
	t.line(0, -reachY, 0, reachY);

	// The featured call: each segment connects two grid coordinates.
	t.char('#');
	t.charColor(120, 220, 255);
	t.line(-reachX, -swingY, reachX, swingY);
	t.charColor(255, 210, 120);
	t.line(-swingX, -reachY, swingX, reachY);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.LINE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CONNECT TWO POINTS', [140, 210, 255]],
		['t.line(x1, y1, x2, y2) draws a', [140, 160, 190]],
		['segment between grid coordinates.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SWING X: ${swingX.toFixed(1)} CELLS`, [140, 255, 200]],
		[`SWING Y: ${swingY.toFixed(1)} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
