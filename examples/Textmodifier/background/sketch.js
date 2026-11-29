/**
 * @title Textmodifier.background
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

let rgb = '0,0,0';

function cell(x, y, color, w = 1, h = 1) {
	t.push();
	t.translate(x, y);
	t.char(' ');
	t.cellColor(color[0], color[1], color[2]);
	t.rect(w, h);
	t.pop();
}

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

t.draw(() => {
	const { cols, rows } = t.grid;
	const [left, top] = [-Math.floor(cols / 2), -Math.floor(rows / 2)];
	const cycle = 0.5 + 0.5 * Math.sin(t.secs * 0.3);
	const r = Math.round(22 + 205 * cycle);
	const g = Math.round(28 + 92 * cycle);
	const b = Math.round(104 - 42 * cycle);
	rgb = `${r},${g},${b}`;
	t.background(r, g, b);

	const horizon = Math.round(rows * 0.62);
	const sunR = Math.max(2, Math.round(rows * 0.09));
	const sunX = left + Math.round(cols * 0.68);
	const sunY = top + horizon - 1 - Math.round(sunR * 0.4);
	for (let dy = -sunR; dy <= sunR; dy++) {
		const w = 2 * Math.floor(Math.sqrt(sunR * sunR - dy * dy)) + 1;
		cell(sunX, sunY + dy, [255, 214, 138], w, 1);
	}
	for (let x = 0; x < cols; x++) {
		const back = horizon + Math.round(3 * Math.sin(x * 0.08 + 0.4));
		const front = horizon + Math.round(7 + 4 * Math.sin(x * 0.05 + 2.2));
		cell(left + x, top + back + (rows - back) / 2, [62, 36, 48], 1, rows - back);
		cell(left + x, top + front + (rows - front) / 2, [30, 17, 26], 1, rows - front);
	}
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.BACKGROUND', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RGB CANVAS BACKDROP', [140, 210, 255]],
		['Three numbers fill the whole canvas.', [140, 160, 190]],
		['The dusk sky cycles day and night.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RGB: ${rgb}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
