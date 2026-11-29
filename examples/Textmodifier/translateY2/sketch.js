/**
 * @title Textmodifier.translateY2
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const RAMP = ' .:-=+*#%@';
const RAIN_TAIL = 8;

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

let firstDrop = 0;

t.draw(() => {
	t.background(6, 10, 24);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const bottom = top + rows - 1;
	const time = t.frameCount * 0.05;

	for (let column = 0; column < cols; column++) {
		// Each column falls at its own phase, then re-enters at the top.
		const head = ((time * 12 + Math.sin(column * 0.4) * 15) % rows) - Math.floor(rows / 2);
		if (column === 0) firstDrop = head;

		t.push();
		t.translate(left + column, 0);
		t.translateY(head * 0.1); // the featured call: the whole column slides down
		for (let y = top; y <= bottom; y++) {
			// The streak is brightest at the head and fades over eight cells.
			const distance = Math.abs(y - head);
			const brightness = Math.max(0, 1 - distance / RAIN_TAIL);

			t.push();
			t.translate(0, y);
			t.char(RAMP[Math.floor(brightness * (RAMP.length - 1))]);
			t.charColor(60 + brightness * 195, 220 + brightness * 35, 180 - brightness * 80);
			t.cellColor(4 + brightness * 12, 16 + brightness * 20, 24 + brightness * 16);
			t.point();
			t.pop();
		}
		t.pop();
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TRANSLATEY2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FALLING COLUMNS', [140, 210, 255]],
		['t.translateY(dy) moves each column', [140, 160, 190]],
		['down; its tail trails above the head.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`FIRST COLUMN FALL: ${firstDrop.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
