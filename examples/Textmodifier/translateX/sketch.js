/**
 * @title Textmodifier.translateX
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const RAMP = ' .:-=+*#%@';
const MAX_SHIFT = 8;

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

let topRowShift = 0;

t.draw(() => {
	t.background(6, 10, 24);
	const left = -Math.floor((t.grid.cols - 1) / 2);
	const right = left + t.grid.cols - 1;
	const top = -Math.floor(t.grid.rows / 2);
	const bottom = top + t.grid.rows - 1;
	const time = t.frameCount * 0.05;

	topRowShift = Math.sin(time * 1.8 + top * 0.2) * MAX_SHIFT;

	for (let y = top; y <= bottom; y++) {
		const shift = Math.sin(time * 1.8 + y * 0.2) * MAX_SHIFT;

		t.push();
		t.translate(0, y);
		t.translateX(shift); // the featured call: this row slides along X only

		for (let x = left; x <= right; x++) {
			const wave = Math.sin((x + shift) * 0.25 + time);
			const brightness = (wave + 1) * 0.5;

			t.push();
			t.translate(x, 0);
			t.char(RAMP[Math.floor(brightness * (RAMP.length - 1))]);
			t.charColor(100 + brightness * 155, 220 - brightness * 60, 255 - brightness * 100);
			t.cellColor(8 + brightness * 14, 24 + brightness * 16, 40 + brightness * 20);
			t.point();
			t.pop();
		}

		t.pop();
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TRANSLATEX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: X-ONLY ORIGIN SHIFT', [140, 210, 255]],
		['t.translateX(dx) moves the origin', [140, 160, 190]],
		['along X and leaves Y and Z alone.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TOP ROW SHIFT: ${topRowShift.toFixed(1)} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
