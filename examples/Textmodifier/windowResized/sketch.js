/**
 * @title Textmodifier.windowResized
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let resizeCount = 0;

t.draw(() => {
	t.background(6, 10, 22);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const aspect = t.windowWidth / Math.max(1, t.windowHeight);
	const scanAngle = t.frameCount * 0.04;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			// Dividing x by the aspect ratio keeps the range ring round in pixels.
			const aspectX = x / aspect;
			const distance = Math.hypot(aspectX, y);
			const angle = Math.atan2(y, aspectX);
			// Reduce the turn to the shortest difference so the sweep crosses PI cleanly.
			const angleDifference = Math.atan2(Math.sin(angle - scanAngle), Math.cos(angle - scanAngle));
			const isScan = Math.abs(angleDifference) < 0.15 && distance < halfHeight * 0.8;
			const isRing = Math.abs(distance - halfHeight * 0.5) < 0.8;

			if (isScan) {
				t.charColor(100, 255, 180);
				t.cellColor(15, 45, 30);
				t.print('#', x, y);
			} else if (isRing) {
				t.charColor(0, 200, 255);
				t.cellColor(10, 35, 55);
				t.print('=', x, y);
			} else {
				t.charColor(20, 40, 70);
				t.cellColor(6, 10, 22);
				t.print(x % 4 === 0 && y % 4 === 0 ? '+' : '.', x, y);
			}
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
	const aspect = (t.windowWidth / Math.max(1, t.windowHeight)).toFixed(2);
	drawLabel([
		['TEXTMODIFIER.WINDOWRESIZED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: WINDOW RESIZE EVENT', [140, 210, 255]],
		['t.windowResized fires on each resize.', [140, 160, 190]],
		['Ring adapts to the window aspect ratio.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RESIZE EVENTS: ${resizeCount % 1000}`, [140, 255, 200]],
		[`ASPECT RATIO: ${aspect}:1`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	resizeCount += 1;
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
