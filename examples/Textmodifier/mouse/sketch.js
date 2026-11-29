/**
 * @title Textmodifier.mouse
 */
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });

const labelLayer = t.layers.add({ fontSize: size });

let mx = 0;
let my = 0;
let inside = false;
function drawLabel(lines) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...lines.map(([text]) => [...text].length)) + 2;
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + (width + 3) / 2, top + (lines.length + 5) / 2);
	t.rect(width, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	lines.forEach(([text, color], i) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + i);
	});
}
t.draw(() => {
	t.background(6, 10, 22);
	mx = t.mouse.x;
	my = t.mouse.y;
	inside = mx !== Number.NEGATIVE_INFINITY;
	t.charColor(50, 60, 90);
	t.char('.');
	t.line(-18, 0, 18, 0);
	t.line(0, -10, 0, 10);
	if (inside) {
		t.push();
		t.translate(mx, my);
		t.char('+');
		t.charColor(255, 210, 120);
		t.point();
		t.pop();
	}
});
labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.MOUSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: POINTER POSITION', [140, 210, 255]],
		['Reads current mouse cell position.', [140, 160, 190]],
		['Outside canvas returns infinity.', [140, 160, 190]],
		[`INSIDE: ${inside ? 'TRUE' : 'FALSE'}`, [140, 255, 200]],
		[`CELL: ${inside ? `(${mx}, ${my})` : '--'}`, [140, 255, 200]],
		['MOVE POINTER OVER CANVAS', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
