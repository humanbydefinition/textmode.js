/**
 * @title Textmodifier.ellipse
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(lines) {
	const { cols, rows } = labelLayer.grid;
	const [left, top] = [-Math.floor((cols - 1) / 2), -Math.floor(rows / 2)];
	const width = Math.max(...lines.map(([text]) => [...text].length)) + 2;
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (lines.length + 1) / 2);
	t.rect(width, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	lines.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i);
	});
}

let sunW = 0;
let sunH = 0;

t.draw(() => {
	const time = t.frameCount * 0.02;
	const halfW = (t.grid.cols - 5) / 2;
	const halfH = (t.grid.rows - 15) / 2;
	const bottom = 5.5 + halfH;
	t.background(26, 10, 26);

	const horizon = 5.5 + halfH * 0.2;
	sunW = Math.round(halfW * 1.55);
	sunH = Math.max(2, Math.round(Math.min(halfH * (0.5 + 0.42 * Math.sin(time * 2.2)), sunW * 0.6)));

	// One wide, flat ellipse for the sun, then shrinking water streaks.
	const sunY = horizon - sunH / 2 - 1.5;
	t.push();
	t.translate(0, sunY);
	t.char('#');
	t.charColor(255, 116, 68);
	t.cellColor(92, 30, 44);
	t.ellipse(sunW, sunH);
	t.char('#');
	t.charColor(255, 232, 158);
	t.cellColor(148, 72, 28);
	t.ellipse(sunW * 0.58, Math.max(1, sunH * 0.6));
	t.pop();

	t.char('~');
	t.charColor(126, 46, 74);
	t.cellColor(26, 10, 26);
	for (let i = 1; i <= 4; i++) {
		t.push();
		t.translate(0, horizon + ((bottom - horizon) * i) / 5);
		t.ellipse(sunW * (1 - i * 0.15), Math.max(1, sunH * 0.2));
		t.pop();
	}

	t.char('-');
	t.charColor(70, 38, 72);
	t.line(-halfW, horizon, halfW, horizon);
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.ELLIPSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: WIDTH AND HEIGHT', [140, 210, 255]],
		['ellipse(w, h) fills an oval area.', [140, 160, 190]],
		['One center, two independent axes.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`WIDTH: ${sunW} CELLS`, [140, 255, 200]],
		[`HEIGHT: ${sunH} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
