/**
 * @title Textmodifier.pow
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let exponent = 1;

t.draw(() => {
	t.background(6, 8, 17);
	exponent = 0.5 + t.norm(t.sin(t.frameCount * 0.03) + t.cos(t.frameCount * 0.017) * 0.4, -1.4, 1.4) * 3;

	for (let i = 0; i <= 40; i++) {
		const u = i / 40;
		const shaped = t.pow(u, exponent);
		const x = -20 + i;
		const y = 8 - shaped * 16;
		const heat = shaped;
		t.push();
		t.translate(x, y);
		t.char(heat > 0.7 ? '#' : heat > 0.3 ? '+' : '.');
		t.charColor(90 + heat * 150, 150 + heat * 80, 255 - heat * 90);
		t.point();
		t.pop();
	}

	t.char('-');
	t.charColor(65, 85, 125);
	t.line(-20, 8, 20, 8);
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
		['TEXTMODIFIER.POW', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CURVE SHAPING', [140, 210, 255]],
		['pow(base, exp) bends 0..1.', [140, 160, 190]],
		['Small exponents lift the curve.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`EXPONENT: ${exponent.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
