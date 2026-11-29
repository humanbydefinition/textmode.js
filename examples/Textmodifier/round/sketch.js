/**
 * @title Textmodifier.round
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let raw = 0;
let coarse = 0;
let decimal = 0;

t.draw(() => {
	t.background(5, 8, 16);
	raw = t.sin(t.frameCount * 0.037) * 12 + t.cos(t.frameCount * 0.019) * 3;
	coarse = t.round(raw);
	decimal = t.round(raw, 1);

	for (let x = -22; x <= 22; x++) {
		const isCoarse = x === coarse;
		t.push();
		t.translate(x, 2 + t.sin(x * 0.4 + t.frameCount * 0.04) * 4);
		t.char(isCoarse ? '#' : '.');
		t.charColor(isCoarse ? 255 : 55, isCoarse ? 215 : 80, isCoarse ? 100 : 120);
		t.point();
		t.pop();
	}

	t.char('@');
	t.charColor(120, 245, 255);
	t.push();
	t.translate(decimal, -6);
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
		['TEXTMODIFIER.ROUND', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: NEAREST VALUE', [140, 210, 255]],
		['round() snaps to the closest cell.', [140, 160, 190]],
		['round(value, 1) keeps one decimal.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RAW: ${raw.toFixed(2)}`, [140, 255, 200]],
		[`ROUND: ${coarse}`, [140, 255, 200]],
		[`ROUND.1: ${decimal.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
