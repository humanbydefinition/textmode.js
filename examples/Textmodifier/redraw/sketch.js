/**
 * @title Textmodifier.redraw
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let requestedFrames = 0;

// Paused from the start; only redraw() advances the pattern.
t.setup(() => t.noLoop());

t.mouseClicked(() => {
	requestedFrames = 1;
	t.redraw();
});

t.keyPressed(() => {
	requestedFrames = 5;
	t.redraw(5);
});

t.draw(() => {
	t.background(8, 10, 20);

	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.15;
	const traceRamp = '*o+:.';

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const lissajousA = Math.sin(x * 0.15 + time) * Math.cos(y * 0.2 - time);
			const lissajousB = Math.sin(Math.hypot(x, y) * 0.12 - time * 0.5);
			const level = (lissajousA + lissajousB + 2) / 4;
			const rampIndex = Math.min(traceRamp.length - 1, Math.floor(level * traceRamp.length));
			t.push();
			t.translate(x, y);
			t.charColor(255, Math.floor(170 * level), Math.floor(40 + level * 180));
			t.cellColor(16, 24, 45);
			t.char(traceRamp[rampIndex]);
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
	const lastRequest = requestedFrames === 0 ? 'NONE' : requestedFrames;
	drawLabel([
		['TEXTMODIFIER.REDRAW', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STEPPED LISSAJOUS TRACE', [140, 210, 255]],
		['setup() pauses the automatic loop.', [140, 160, 190]],
		['redraw(n) renders n frames at once.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`FRAMES: ${t.frameCount % 100000}`, [140, 255, 200]],
		[`LAST REQUEST: ${lastRequest}`, [140, 255, 200]],
		['Click: 1 frame | key: 5 frames', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
	if (!t.isLooping()) t.redraw();
});
