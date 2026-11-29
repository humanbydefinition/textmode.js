/**
 * @title Textmodifier.ceil
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let rawValue = 0;
let steppedValue = 0;

t.draw(() => {
	t.background(16, 8, 20);
	const { cols, rows } = t.grid;
	const steps = Math.min(11, Math.floor((cols - 12) / 3));
	const stepWidth = 3;
	const stepHeight = Math.max(1, Math.floor((rows * 0.34) / steps));
	const baseRow = Math.floor(rows * 0.28);
	const left = -Math.floor((steps * stepWidth) / 2) + 4;

	// Ease the input up the stairs and back down.
	rawValue = 0.15 + (steps - 0.3) * (0.5 - 0.5 * Math.cos(t.frameCount * 0.014));
	steppedValue = t.ceil(rawValue);

	// The staircase is ceil's graph: each step is a filled block with a bright top.
	for (let i = 0; i < steps; i++) {
		const columnHeight = (i + 1) * stepHeight;
		const centerX = left + i * stepWidth + (stepWidth - 1) / 2;
		t.char('█');
		t.charColor(60, 40, 34);
		t.push();
		t.translate(centerX, baseRow - (columnHeight - 1) / 2);
		t.rect(stepWidth, columnHeight);
		t.pop();
		t.char('=');
		t.charColor(255, 196, 104);
		t.push();
		t.translate(centerX, baseRow - columnHeight + 1);
		t.rect(stepWidth, 1);
		t.pop();
	}

	const ghostColumn = Math.round(left + rawValue * stepWidth - 0.5);
	const ghostRow = Math.round(baseRow - rawValue * stepHeight + 1);
	const standRow = Math.round(baseRow - steppedValue * stepHeight + 1);

	// A straight ramp carries the raw value; ceil snaps to the stairs.
	t.char('.');
	t.charColor(96, 92, 128);
	t.line(left - 0.5, baseRow + 1, left + steps * stepWidth - 0.5, baseRow - steps * stepHeight + 1);
	t.charColor(170, 160, 215);
	t.print('.', ghostColumn, ghostRow);
	t.charColor(150, 255, 150);
	t.print('@', ghostColumn, standRow);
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
		['TEXTMODIFIER.CEIL', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.ceil(value) rounds up to a step', [140, 210, 255]],
		['The dot is raw; the @ snaps up a step.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RAW ${rawValue.toFixed(2)}  CEIL ${steppedValue}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
