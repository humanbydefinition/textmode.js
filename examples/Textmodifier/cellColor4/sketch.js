/**
 * @title Textmodifier.cellColor4
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const inks = [t.color(24, 74, 120), t.color(150, 44, 92), t.color(232, 154, 62), t.color(40, 138, 118)];
let inkIndex = 0;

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

t.draw(() => {
	t.background(8, 9, 16);
	const { cols, rows } = t.grid;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2);
	const probeX = left + Math.floor(cols / 2);
	const probeY = top + Math.floor(rows / 2);

	for (let row = 0; row < rows; row++) {
		const y = top + row;
		for (let column = 0; column < cols; column++) {
			const x = left + column;
			// Two noise octaves at different scales make the marble veins.
			const broad = t.noise(x * 0.055, y * 0.07, t.secs * 0.12);
			// Offset the second octave so its veins do not copy the first.
			const fine = t.noise(x * 0.11 + 5, y * 0.05 - 3, t.secs * 0.09);
			const swirl = Math.sin(x * 0.1 + y * 0.16 + broad * 7 - fine * 5 + t.secs * 0.5);
			const index = Math.min(inks.length - 1, Math.floor(((swirl + 1) / 2) * inks.length));
			t.cellColor(inks[index]);
			t.print(' ', x, y);
			if (x === probeX && y === probeY) inkIndex = index;
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.CELLCOLOR4', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: OBJECT CELL FILL', [140, 210, 255]],
		['cellColor(ink) reuses one color object.', [140, 160, 190]],
		['Noise swirls the four inks like marble.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`CENTRE INK ${inkIndex}: ${inks[inkIndex].rgb.join(', ')}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
