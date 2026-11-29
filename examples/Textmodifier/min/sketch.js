/**
 * @title Textmodifier.min
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const BAR_COUNT = 15;
const BAR_SPACING = 3;
const BAR_TOP_Y = 6;
const FIRST_BAR_X = -21;
let lowest = 0;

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
	t.background(4, 8, 17);

	const values = [];
	for (let i = 0; i < BAR_COUNT; i++) {
		// Two slow waves change the bar lengths, so the shortest bar moves.
		const swell = t.sin(t.frameCount * 0.035 + i * 0.7) * 7;
		const offset = t.cos(i) * 3;
		values.push(t.round(swell + offset));
	}

	lowest = t.min(values);

	// Every bar hangs from the same row, so its length shows the value.
	for (let i = 0; i < values.length; i++) {
		const isLowest = values[i] === lowest;
		t.push();
		t.translate(FIRST_BAR_X + i * BAR_SPACING, BAR_TOP_Y - values[i] / 2);
		t.char(isLowest ? '@' : '#');
		t.charColor(isLowest ? 255 : 80, isLowest ? 215 : 140, isLowest ? 110 : 230);
		t.rect(1, t.abs(values[i]) + 1);
		t.pop();
	}

	// The orange line marks the end of the lowest bar across the field.
	t.char('-');
	t.charColor(255, 160, 110);
	t.line(FIRST_BAR_X - 2, BAR_TOP_Y - lowest, FIRST_BAR_X + 44, BAR_TOP_Y - lowest);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MIN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SMALLEST VALUE', [140, 210, 255]],
		['min(values) finds the smallest.', [140, 160, 190]],
		['The @ bar sets the orange line.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`MIN: ${lowest}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
