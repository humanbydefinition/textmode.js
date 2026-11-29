/**
 * @title Textmodifier.noise
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	seed: 'noise-field',
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const ramp = ' .:-=+*#%@';

function drawLabel(lines) {
	const { cols, rows } = labelLayer.grid;
	const [left, top] = [-Math.floor((cols - 1) / 2), -Math.floor(rows / 2)];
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
	t.background(3, 8, 18);
	const left = -Math.floor(t.grid.cols / 2);
	const top = -Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.018;

	for (let y = 0; y < t.grid.rows; y += 1) {
		for (let x = 0; x < t.grid.cols; x += 1) {
			const value = t.noise(x * 0.08, y * 0.08, time);
			const index = Math.floor(value * (ramp.length - 1));
			t.push();
			t.translate(left + x, top + y);
			t.char(ramp[index]);
			t.charColor(60 + value * 180, 150 + value * 90, 255);
			t.point();
			t.pop();
		}
	}
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.NOISE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ORGANIC FIELD', [140, 210, 255]],
		['Nearby inputs return close values.', [140, 160, 190]],
		['Z acts like a smooth time axis.', [140, 160, 190]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
