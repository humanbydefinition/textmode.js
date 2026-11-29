/**
 * @title Textmodifier.clamp
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let drive = 0;
let peak = 0;

function plot(x, y, glyph, color) {
	t.push();
	t.translate(x, y);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	t.point();
	t.pop();
}

t.draw(() => {
	t.background(5, 15, 10);
	const { cols, rows } = t.grid;
	const halfWidth = Math.floor(Math.min(cols - 10, 56) / 2);
	const railHeight = Math.min(rows * 0.15, 9);
	const centerRow = Math.floor(rows * 0.06) + 3;
	drive = 0.92 + 0.55 * t.sin(t.frameCount * 0.021);
	peak = 0;

	// The oscilloscope grid, the zero line, and the two fixed clamp rails.
	t.char('-');
	t.charColor(18, 48, 34);
	for (let gx = -halfWidth; gx <= halfWidth; gx += 12) {
		t.line(gx, centerRow - railHeight * 1.7, gx, centerRow + railHeight * 1.7);
	}
	t.line(-halfWidth, centerRow, halfWidth, centerRow);
	t.charColor(190, 140, 60);
	t.line(-halfWidth, centerRow - railHeight, halfWidth, centerRow - railHeight);
	t.line(-halfWidth, centerRow + railHeight, halfWidth, centerRow + railHeight);

	for (let x = -halfWidth; x <= halfWidth; x++) {
		const raw = t.sin(x * 0.34 + t.frameCount * 0.08) * drive;
		const clipped = t.abs(raw) > 1;
		const output = t.clamp(raw, -1, 1);
		peak = Math.max(peak, t.abs(raw));

		// The raw input keeps moving past the rail.
		plot(x, centerRow + raw * railHeight, '.', [150, 66, 74]);
		// The output stops at the rail; amber marks a clipped sample.
		plot(x, centerRow + output * railHeight, '#', clipped ? [255, 205, 90] : [96, 245, 170]);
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
	drawLabel([
		['TEXTMODIFIER.CLAMP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.clamp(value, low, high) cuts peaks', [140, 210, 255]],
		['Raw dots travel past the amber rails.', [140, 160, 190]],
		['The # output stops on each rail.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`DRIVE ${drive.toFixed(2)}  RAIL 1.00  PEAK ${peak.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
