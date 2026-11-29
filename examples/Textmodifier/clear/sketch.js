/**
 * @title Textmodifier.clear
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

let clearEnabled = true;

t.mouseClicked(() => {
	clearEnabled = !clearEnabled;
	if (clearEnabled) t.clear();
});

t.draw(() => {
	if (clearEnabled) t.clear();
	const time = t.frameCount * 0.05;
	t.push();
	t.translate(Math.cos(time) * 15, Math.sin(time) * 6);
	t.charColor(255, 225, 140);
	t.char('#');
	t.rect(4, 2);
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
	const state = clearEnabled ? 'ON' : 'OFF';
	drawLabel([
		['TEXTMODIFIER.CLEAR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CLEAR LAYER BUFFER', [140, 210, 255]],
		['clear() wipes the layer buffer.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`CLEAR: ${state}`, [140, 255, 200]],
		['CLICK TO TOGGLE', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
