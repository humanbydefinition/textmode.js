/**
 * @title Textmodifier.sin
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let phase = 0;
let sample = 0;

t.draw(() => {
	t.background(3, 7, 18);
	phase = t.frameCount * 0.06;
	const width = t.min(54, t.grid.cols - 8);
	const amp = t.max(4, t.grid.rows * 0.18);
	sample = t.sin(phase);

	for (let x = -t.floor(width / 2); x <= t.floor(width / 2); x++) {
		const a = phase + x * 0.28;
		const y = t.round(t.sin(a) * amp);
		const pulse = t.norm(t.sin(a), -1, 1);
		t.push();
		t.translate(x, y);
		t.char(pulse > 0.7 ? '*' : pulse > 0.35 ? '+' : '.');
		t.charColor(70 + pulse * 170, 130 + pulse * 100, 255);
		t.point();
		t.pop();
	}

	t.char('-');
	t.charColor(55, 75, 115);
	t.line(-t.floor(width / 2), 0, t.floor(width / 2), 0);
	t.char('@');
	t.charColor(255, 220, 100);
	t.push();
	t.translate(0, t.round(sample * amp));
	t.point();
	t.pop();
});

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

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.SIN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SMOOTH OSCILLATION', [140, 210, 255]],
		['sin(angle) flows from -1 to 1.', [140, 160, 190]],
		['The yellow point samples phase.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SIN: ${sample.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
