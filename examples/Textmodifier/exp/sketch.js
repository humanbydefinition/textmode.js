/**
 * @title Textmodifier.exp
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let sampledBar = 0;
let sampledHeight = 0;

t.draw(() => {
	t.background(6, 8, 19);
	const { cols, rows } = t.grid;
	const axisY = rows * 0.16;
	const barCount = 10;
	const step = Math.max(3, Math.floor(cols / 13));
	const firstX = -((barCount - 1) * step) / 2;
	const amplitude = Math.min(rows * 0.3, cols * 0.55);
	// The rate breathes, so the ratio between two bars changes in plain sight.
	const rate = 0.16 + 0.13 * t.sin(t.frameCount * 0.018);
	sampledBar = t.floor((t.frameCount * 0.3) % barCount);

	t.char('-');
	t.charColor(30, 50, 76);
	t.line(-cols / 2 + 1, axisY, cols / 2 - 1, axisY);
	// Ten echoes: each bar is exp(-rate) times the height before it.
	for (let i = 0; i < barCount; i++) {
		const fade = t.exp(-i * rate);
		const height = fade * amplitude;
		const x = firstX + i * step;
		t.push();
		t.translate(x, axisY - height / 2);
		t.char(' ');
		t.cellColor(26 + fade * 120, 58 + fade * 140, 128 + fade * 120);
		t.rect(1, height);
		t.pop();
		t.push();
		t.translate(x, axisY + height * 0.3);
		t.cellColor(20 + fade * 40, 40 + fade * 54, 78 + fade * 50);
		t.rect(1, height * 0.6);
		t.pop();
		t.push();
		t.translate(x, axisY - height - 0.6);
		t.char(i === sampledBar ? '#' : 'o');
		t.charColor(110, 205, 255);
		t.point();
		t.pop();
		if (i === sampledBar) sampledHeight = height;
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
		['TEXTMODIFIER.EXP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GEOMETRIC DECAY', [140, 210, 255]],
		['Each bar is exp(-rate) times the last.', [140, 160, 190]],
		[`ECHO ${sampledBar}  HEIGHT ${sampledHeight.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
