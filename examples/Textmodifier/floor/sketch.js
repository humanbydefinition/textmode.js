/**
 * @title Textmodifier.floor
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let rawHeight = 0;
let steppedHeight = 0;

function plot(x, y, glyph, color) {
	t.push();
	t.translate(x, y);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	t.point();
	t.pop();
}

t.draw(() => {
	t.background(7, 10, 18);
	t.cellColor(0, 0, 0, 0);
	const { cols, rows } = t.grid;
	const halfCols = Math.floor(cols / 2);
	const baseY = Math.floor(rows * 0.22);
	const groundY = Math.floor(rows / 2) - 1;
	const amplitude = Math.max(4, Math.min(rows * 0.34, cols * 0.62));
	const phase = t.frameCount * 0.02;
	// Two wave frequencies give the ridge its broad hills and small bumps.
	const ridge = (x) =>
		amplitude *
		(0.18 + 0.5 * (0.5 + 0.5 * Math.sin(x * 0.3 + phase)) + 0.32 * (0.5 + 0.5 * Math.sin(x * 0.12 - phase * 0.7)));

	// Faint marks fill the dark sky above the terraces.
	for (let i = 0; i < 40; i += 1) {
		const x = ((i * 31) % cols) - halfCols + 0.5;
		const y = ((i * 19) % (baseY + halfCols)) - halfCols;
		plot(x, y, '+', [30, 36, 56]);
	}
	// Each column is a solid terrace: a body, then a bright cap on the step.
	for (let x = -halfCols; x < halfCols; x += 1) {
		const height = ridge(x);
		const topY = baseY - t.floor(height);
		const shade = 0.3 + height / amplitude;
		t.push();
		t.translate(x, (topY + groundY) / 2);
		t.char(' ');
		t.cellColor(14 + shade * 20, 42 + shade * 54, 50 + shade * 42);
		t.rect(1, groundY - topY + 1);
		t.translate(0, (topY - groundY) / 2 + 0.5);
		t.cellColor(150 + shade * 70, 168 + shade * 40, 96 + shade * 30);
		t.rect(1, 1);
		t.pop();
		plot(x, baseY - height, '+', [116, 178, 214]);
	}
	const probeX = t.round(Math.sin(t.frameCount * 0.017) * halfCols * 0.8);
	rawHeight = ridge(probeX);
	steppedHeight = t.floor(rawHeight);
	t.char('|');
	t.charColor(255, 220, 120);
	t.line(probeX, baseY - rawHeight, probeX, baseY - steppedHeight);
	plot(probeX, baseY - rawHeight, '@', [255, 220, 120]);
	plot(probeX, baseY - steppedHeight, '#', [140, 255, 190]);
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
		['TEXTMODIFIER.FLOOR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SNAP DOWN TO A TERRACE', [140, 210, 255]],
		['floor() drops the fraction, so the', [140, 160, 190]],
		['ridge locks onto whole stepped rows.', [140, 160, 190]],
		[`RAW ${rawHeight.toFixed(2)}  FLOOR ${steppedHeight}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
