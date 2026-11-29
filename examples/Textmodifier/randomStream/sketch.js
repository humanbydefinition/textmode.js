/**
 * @title Textmodifier.randomStream
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	seed: 'stream-tapes',
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const GLYPHS = [...'0123456789ABCDEF'];
const TAPE_LENGTH = 41;
const LANE_COLORS = [
	[120, 240, 180],
	[255, 190, 80],
	[130, 190, 255],
];
// Each name derives its own deterministic tape; base uses the shared root.
const lanes = ['alpha', 'beta', 'base'].map((name, index) => {
	const source = name === 'base' ? t : t.randomStream(name);
	return {
		name,
		head: 0,
		rate: index + 1,
		color: LANE_COLORS[index],
		tape: Array.from({ length: TAPE_LENGTH }, () => source.random(GLYPHS)),
	};
});
function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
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
	t.background(4, 7, 16);
	const { cols, rows } = t.grid;
	const bandTop = -Math.floor(rows / 2) + 14;
	const bandBottom = Math.floor(rows / 2) - 2;
	const half = Math.min(30, Math.floor((bandBottom - bandTop - 4) / 2));
	const centerY = bandTop + Math.floor((bandBottom - bandTop) / 2);
	const spacing = Math.round(cols * 0.26);

	if (t.frameCount % 8 === 0) {
		for (const lane of lanes) lane.head += lane.rate;
	}
	for (const [index, lane] of lanes.entries()) {
		const x = (index - 1) * spacing;
		// Two dim rails keep each tape visibly separate.
		t.char('|');
		t.charColor(28, 46, 70);
		t.line(x - 1, centerY - half, x - 1, centerY + half);
		t.line(x + 1, centerY - half, x + 1, centerY + half);
		t.charColor(110, 170, 220);
		t.print(lane.name.toUpperCase(), x - Math.floor(lane.name.length / 2), centerY - half - 2);
		// One deterministic tape per lane, scrolling at its own rate.
		const column = Array.from(
			{ length: half * 2 + 1 },
			(_, step) => lane.tape[(lane.head + step) % TAPE_LENGTH]
		).join('\n');
		t.charColor(70, 110, 150);
		t.print(column, x, centerY - half);
		t.charColor(...lane.color);
		t.print(lane.tape[(lane.head + half) % TAPE_LENGTH], x, centerY);
	}
});
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.RANDOMSTREAM', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: INDEPENDENT STREAMS', [140, 210, 255]],
		['Named lanes keep their own sequences.', [140, 160, 190]],
		['CLICK TO REPLAY THE SAME TAPES', [255, 200, 80]],
	]);
});
t.mousePressed(() => {
	for (const lane of lanes) lane.head = 0;
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
