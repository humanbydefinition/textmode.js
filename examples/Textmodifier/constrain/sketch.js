/**
 * @title Textmodifier.constrain
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

let freeX = 0;
let freeY = 0;
let heldX = 0;
let heldY = 0;

t.draw(() => {
	t.background(5, 13, 20);
	const { cols, rows } = t.grid;
	const halfWidth = Math.min(cols * 0.28, 17);
	const halfHeight = Math.min(rows * 0.25, 26);
	const yardRow = Math.max(6, Math.floor(rows * 0.12));
	const time = t.frameCount * 0.03;

	// A free spark roams past the yard; its twin is kept inside.
	freeX = t.cos(time) * halfWidth * 1.55;
	freeY = t.sin(time * 1.6) * halfHeight * 1.15;
	heldX = t.constrain(freeX, -halfWidth, halfWidth);
	heldY = t.constrain(freeY, -halfHeight, halfHeight);
	const outside = Math.abs(freeX - heldX) > 0.01 || Math.abs(freeY - heldY) > 0.01;

	// The fence marks the limits that constrain() enforces.
	t.char('#');
	t.charColor(72, 132, 186);
	t.line(-halfWidth, yardRow - halfHeight, halfWidth, yardRow - halfHeight);
	t.line(-halfWidth, yardRow + halfHeight, halfWidth, yardRow + halfHeight);
	t.line(-halfWidth, yardRow - halfHeight, -halfWidth, yardRow + halfHeight);
	t.line(halfWidth, yardRow - halfHeight, halfWidth, yardRow + halfHeight);

	// A dim red trail records where the free spark has already been.
	t.char('.');
	t.charColor(170, 96, 86);
	for (let step = 1; step < 10; step++) {
		const past = time - step * 0.11;
		t.push();
		t.translate(t.cos(past) * halfWidth * 1.55, yardRow + t.sin(past * 1.6) * halfHeight * 1.15);
		t.point();
		t.pop();
	}

	// The free spark is a bright glow; the twin is a 5x5 block that presses
	// on the fence when it is limited, so it is drawn last.
	t.char('o');
	t.charColor(255, 150, 96);
	t.push();
	t.translate(freeX, yardRow + freeY);
	t.rect(3, 3);
	t.pop();
	t.push();
	t.translate(heldX, yardRow + heldY);
	t.char('+');
	t.charColor(outside ? 255 : 120, outside ? 190 : 230, outside ? 110 : 200);
	t.rect(5, 5);
	t.char('#');
	t.charColor(120, 255, 200);
	t.rect(3, 3);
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
		['TEXTMODIFIER.CONSTRAIN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.constrain(value, low, high)', [140, 210, 255]],
		['The free spark leaves; its twin stops.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`FREE ${freeX.toFixed(1)},${freeY.toFixed(1)} HELD ${heldX.toFixed(1)},${heldY.toFixed(1)}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
