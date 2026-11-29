/**
 * @title TextmodeColor.withAlpha
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const layers = Array.from({ length: 5 }, () => t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 }));
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(lines) {
	const { cols, rows } = labelLayer.grid;
	const [left, top] = [-Math.floor((cols - 1) / 2), -Math.floor(rows / 2)];
	const width = Math.max(...lines.map(([text]) => [...text].length)) + 2;
	t.push();
	t.translate(left + (width + 3) / 2, top + (lines.length + 5) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, lines.length + 2);
	t.resetMatrix();
	t.printAlign('left', 'top');
	lines.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i);
	});
	t.pop();
}

t.draw(() => {
	t.background(0);
});

layers.forEach((layer, i) => {
	layer.draw(() => {
		t.clear();

		const base = t.color(50, 150, 255);
		const opacity = 100 + i * 30;

		t.push();
		t.translate((i - 2) * 5, Math.sin(t.frameCount * 0.05 + i) * 5);
		t.charColor(base.withAlpha(opacity));
		t.cellColor(0, 0, 0, 0);
		t.char(String.fromCharCode(65 + i));
		t.rect(12, 12);
		t.pop();
	});
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODECOLOR.WITHALPHA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CLONE COLOR WITH NEW ALPHA', [140, 210, 255]],
		['Returns copy with adjusted opacity.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['ALPHA: 100 TO 220 ACROSS A-E', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
