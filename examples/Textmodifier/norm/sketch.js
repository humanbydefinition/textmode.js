/**
 * @title Textmodifier.norm
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let raw = 0;
let normalized = 0;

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
	t.background(5, 7, 17);

	const low = -18;
	const high = 18;
	const railLength = 36;
	raw = t.sin(t.frameCount * 0.04) * 20 + t.cos(t.frameCount * 0.018) * 4;
	normalized = t.norm(raw, low, high);
	// norm() is not clamped, so the display pins the fill and marker.
	const filled = t.constrain(normalized, 0, 1);
	const markerX = -railLength / 2 + filled * railLength;

	for (let i = 0; i <= railLength; i++) {
		const fraction = i / railLength;
		t.push();
		t.translate(-railLength / 2 + i, 4);
		t.char(fraction <= filled ? '#' : '.');
		t.charColor(80 + fraction * 160, 140 + fraction * 100, 255 - fraction * 100);
		t.point();
		t.pop();
	}

	t.char('|');
	t.charColor(255, 210, 100);
	t.line(markerX, -7, markerX, 9);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.NORM', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RANGE TO 0..1', [140, 210, 255]],
		['norm(value, low, high) maps a range.', [140, 160, 190]],
		['Values past the range pin at a rail.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RAW: ${raw.toFixed(1)}`, [140, 255, 200]],
		[`NORM: ${normalized.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
