/**
 * @title Textmodifier.scale
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const RAMP = ' .:-=+*#%@';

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

let scaleX = 1;
let scaleY = 1;

t.draw(() => {
	t.background(6, 10, 24);
	const left = -Math.floor((t.grid.cols - 1) / 2);
	const right = left + t.grid.cols - 1;
	const top = -Math.floor(t.grid.rows / 2);
	const bottom = top + t.grid.rows - 1;
	const time = t.frameCount * 0.04;

	// Two out-of-phase waves stretch the lattice along X and Y.
	scaleX = 1 + Math.sin(time * 1.5) * 0.4;
	scaleY = 1 + Math.cos(time * 1.2) * 0.4;

	t.push();
	t.scale(scaleX, scaleY); // the featured call: every cell below is stretched

	for (let y = top; y <= bottom; y++) {
		for (let x = left; x <= right; x++) {
			const distance = Math.hypot(x, y);
			const wave = Math.sin(distance * 0.25 - time * 2) * Math.cos((x + y) * 0.15);
			const brightness = (wave + 1) * 0.5;

			t.push();
			t.translate(x, y);
			t.char(RAMP[Math.floor(brightness * (RAMP.length - 1))]);
			t.charColor(255, 140 + scaleX * 60, 100 + scaleY * 80);
			t.cellColor(8 + brightness * 14, 12 + brightness * 16, 28 + brightness * 20);
			t.point();
			t.pop();
		}
	}

	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.SCALE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: NON-UNIFORM SCALE', [140, 210, 255]],
		['t.scale(x, y) multiplies the matrix,', [140, 160, 190]],
		['so the lattice stretches on both axes.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SCALE X ${scaleX.toFixed(2)}  Y ${scaleY.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
