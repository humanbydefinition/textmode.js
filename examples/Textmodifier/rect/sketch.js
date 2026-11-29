/**
 * @title Textmodifier.rect
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

let rectWidth = 0;
let rectHeight = 0;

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
	t.background(6, 12, 26);
	const time = t.frameCount * 0.03;
	const frameWidth = 2 * Math.min(15, Math.floor(((t.grid.cols - 6) * 0.7) / 2));
	const frameHeight = 2 * Math.min(8, Math.floor(Math.max(4, (t.grid.rows - 14) * 0.68) / 2));
	rectWidth = 2 * Math.max(2, Math.round((frameWidth * (0.48 + 0.28 * Math.sin(time))) / 2));
	rectHeight = 2 * Math.max(2, Math.round((frameHeight * (0.48 + 0.28 * Math.cos(time * 0.75))) / 2));

	t.push();
	// Shift the blueprint below the label panel on every viewport.
	t.translate(0, 5);

	// The first rect() sketches the drafting frame.
	t.char('.');
	t.charColor(40, 72, 118);
	t.cellColor(10, 20, 42);
	t.rect(frameWidth, frameHeight);
	t.cellColor(14, 28, 56);
	t.rect(Math.round(frameWidth * 0.72), Math.round(frameHeight * 0.72));
	t.char('#');
	t.charColor(120, 230, 255);
	t.cellColor(24, 62, 108);
	t.rect(rectWidth, rectHeight);

	// Calipers along the outer filled cells measure the live rectangle.
	const edgeX = rectWidth / 2 - 0.5;
	const edgeY = rectHeight / 2 - 0.5;
	const caliperY = frameHeight / 2 + 1.5;
	const caliperX = frameWidth / 2 + 1.5;
	t.cellColor(6, 12, 26);
	t.charColor(255, 205, 110);
	t.char('-');
	t.line(-edgeX, caliperY, edgeX, caliperY);
	t.char('|');
	t.line(-edgeX, caliperY - 1, -edgeX, caliperY + 1);
	t.line(edgeX, caliperY - 1, edgeX, caliperY + 1);
	t.charColor(120, 245, 190);
	t.line(caliperX, -edgeY, caliperX, edgeY);
	t.char('-');
	for (const capY of [-edgeY, edgeY]) t.line(caliperX - 1, capY, caliperX + 1, capY);
	t.char('+');
	t.charColor(255, 235, 140);
	t.cellColor(32, 82, 136);
	for (const cornerY of [-edgeY, edgeY]) {
		t.print('+', -edgeX, cornerY);
		t.print('+', edgeX, cornerY);
	}
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.RECT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CENTERED RECTANGLE', [140, 210, 255]],
		['t.rect(w, h) fills centered cells.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SIZE: ${rectWidth} x ${rectHeight} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
