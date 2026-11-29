/**
 * @title Textmodifier.dist
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let pointerDistance = 0;

function plot(x, y) {
	t.push();
	t.translate(x, y);
	t.point();
	t.pop();
}

t.draw(() => {
	t.background(5, 10, 18);
	const beaconX = t.cos(t.frameCount * 0.025) * 8;
	const beaconY = t.sin(t.frameCount * 0.035) * 5;
	const hasPointer = Number.isFinite(t.mouse.x) && Number.isFinite(t.mouse.y);
	pointerDistance = hasPointer ? t.dist(beaconX, beaconY, t.mouse.x, t.mouse.y) : Number.NaN;

	// Every dot brightens as the beacon comes closer.
	for (let y = -10; y <= 10; y += 2) {
		for (let x = -18; x <= 18; x += 2) {
			const distance = t.dist(x, y, beaconX, beaconY);
			const shade = t.constrain(t.map(distance, 0, 20, 210, 35), 35, 210);
			t.char(distance < 4 ? '*' : '.');
			t.charColor(60, shade, 255 - shade * 0.4);
			plot(x, y);
		}
	}

	// The beacon is the bright ellipse the field measures from.
	t.char('o');
	t.charColor(255, 220, 120);
	t.push();
	t.translate(beaconX, beaconY);
	t.ellipse(8, 8);
	t.point();
	t.pop();

	// The pointer only exists once the mouse has entered the canvas.
	if (!hasPointer) return;
	t.char('+');
	t.charColor(120, 255, 180);
	plot(t.mouse.x, t.mouse.y);
	// The line is the gap that dist() measures for the label.
	t.char('-');
	t.charColor(80, 120, 150);
	t.line(beaconX, beaconY, t.mouse.x, t.mouse.y);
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
	const distanceText = Number.isFinite(pointerDistance) ? pointerDistance.toFixed(1) : '--';
	drawLabel([
		['TEXTMODIFIER.DIST', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: POINT DISTANCE', [140, 210, 255]],
		['dist() measures between two points.', [140, 160, 190]],
		['Distance drives the field shading.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`MOUSE RANGE: ${distanceText} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
