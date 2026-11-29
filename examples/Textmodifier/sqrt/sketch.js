/**
 * @title Textmodifier.sqrt
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let value = 0;
let root = 0;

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
	t.background(3, 8, 16);

	const sampleCount = 32;
	const curveWidth = 48;
	value = t.norm(t.sin(t.frameCount * 0.035), -1, 1) * 64 + t.norm(t.cos(t.frameCount * 0.019), -1, 1) * 8;
	root = t.sqrt(value);

	// Each dot plots an input value against its square root.
	for (let i = 0; i < sampleCount; i++) {
		const sampleValue = i * 2;
		const x = -curveWidth / 2 + i * 1.5;
		const y = 8 - t.sqrt(sampleValue) * 2;
		const active = sampleValue <= value;
		t.push();
		t.translate(x, y);
		t.char(active ? '#' : '.');
		t.charColor(active ? 110 : 45, active ? 225 : 65, active ? 255 : 95);
		t.point();
		t.pop();
	}

	// The marker uses the same mapping as the curve.
	t.char('@');
	t.charColor(255, 220, 100);
	t.push();
	t.translate(-curveWidth / 2 + value * 0.75, 8 - root * 2);
	t.point();
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.SQRT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: COMPRESSED GROWTH', [140, 210, 255]],
		['sqrt() grows quickly, then eases.', [140, 160, 190]],
		['The @ sample climbs slowly.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`VALUE: ${value.toFixed(1)}`, [140, 255, 200]],
		[`SQRT: ${root.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
