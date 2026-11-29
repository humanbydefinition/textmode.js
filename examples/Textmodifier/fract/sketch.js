/**
 * @title Textmodifier.fract
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let probeRaw = 0;

function plot(x, y, glyph, color) {
	t.push();
	t.translate(x, y);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	t.point();
	t.pop();
}

t.draw(() => {
	t.background(9, 5, 20);
	t.cellColor(0, 0, 0, 0);
	const { cols, rows } = t.grid;
	const halfCols = Math.floor(cols / 2);
	const period = Math.max(9, Math.floor(cols / 4));
	const topY = Math.max(-rows * 0.3, -Math.floor(rows / 2) + 11);
	const amplitude = Math.min(rows * 0.7, Math.floor(rows / 2) - topY - 1);
	const drift = (t.frameCount * 0.003) % 10;
	// The pattern starts partway through a period, so no column sits on zero.
	const rawAt = (x) => x / period + 2.3 + drift;

	// A guide marks each column where the raw value crosses a whole number.
	for (let x = -halfCols + 1; x <= halfCols; x++) {
		if (t.floor(rawAt(x)) !== t.floor(rawAt(x - 1))) {
			t.char('|');
			t.charColor(62, 44, 100);
			t.line(x, topY - 1, x, topY + amplitude + 1);
		}
	}

	// The top rule marks zero; each thread hangs down from it.
	t.char('-');
	t.charColor(52, 38, 88);
	t.line(-halfCols, topY, halfCols, topY);

	// A thread is as long as the fraction, then the drop repeats.
	for (let x = -halfCols; x <= halfCols; x++) {
		const fraction = t.fract(rawAt(x));
		const endY = topY + fraction * amplitude;
		const threadColor = [100 + fraction * 150, 76 + fraction * 70, 208 - fraction * 24];
		for (let y = topY + 1; y < endY; y += 2) plot(x, y, ':', threadColor);
		plot(x, endY, 'o', [150 + fraction * 105, 110 + fraction * 90, 255 - fraction * 40]);
	}

	probeRaw = rawAt(0);
	plot(0, topY + t.fract(probeRaw) * amplitude, '@', [255, 232, 140]);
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
		['TEXTMODIFIER.FRACT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: WRAP THE FRACTION', [140, 210, 255]],
		['fract() drops to 0 at every integer.', [140, 160, 190]],
		[`RAW ${probeRaw.toFixed(2)}  FRACT ${t.fract(probeRaw).toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
