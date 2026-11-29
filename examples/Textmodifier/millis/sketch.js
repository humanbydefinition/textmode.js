/**
 * @title Textmodifier.millis
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const drumDefs = [
	{ name: 'SECONDS', period: 10000, offsetY: -4 },
	{ name: '100 MS ', period: 1000, offsetY: 0 },
	{ name: '10 MS  ', period: 100, offsetY: 4 },
];
let laps = [];

t.mouseClicked(() => {
	laps.push(t.millis);
	if (laps.length > 4) laps.shift();
});
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') {
		laps.push(t.millis);
		if (laps.length > 4) laps.shift();
	}
	if (event.key === 'ArrowLeft') laps = [];
});

function drawBox(x, y, width, height) {
	t.push();
	t.translate(x, y);
	t.rect(width, height);
	t.pop();
}

t.draw(() => {
	t.background(10, 15, 31);
	const stageY = Math.max(-Math.floor(t.grid.rows / 2) + 20, 5);
	const nowMs = t.millis;

	// Chronometer cobalt housing framing 3 mechanical odometer drums below top + 11.
	t.char(' ');
	t.cellColor(16, 24, 50);
	drawBox(0, stageY, 38, 13);
	t.printAlign('left', 'middle');
	t.cellColor(16, 24, 50);

	for (const drum of drumDefs) {
		const rowY = stageY + drum.offsetY;
		t.charColor(125, 165, 220);
		t.print(drum.name, -17, rowY, { markup: false });
		t.charColor(55, 85, 145);
		t.print('[........................]', -9, rowY, { markup: false });
		t.charColor(196, 155, 255);
		for (const lapMs of laps) {
			const lapCol = -8 + Math.round(((lapMs % drum.period) / drum.period) * 23);
			t.print('!', lapCol, rowY, { markup: false });
		}
		const pipCol = -8 + Math.round(((nowMs % drum.period) / drum.period) * 23);
		t.charColor(110, 231, 255);
		t.print('#', pipCol, rowY, { markup: false });
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.MILLIS', 120, 240, 180],
		['------------------------------------', 70, 100, 140],
		['CONCEPT: ELAPSED MS CHRONOMETER', 140, 210, 255],
		['Drums sweep by 10ms, 100ms, and 10s.', 140, 160, 190],
		['------------------------------------', 70, 100, 140],
		[`MILLIS: ${Math.floor(t.millis)}  LAPS: ${laps.length}`, 140, 255, 200],
		['CLICK / SPACE / RIGHT: LAP  LEFT: CLR', 255, 200, 80],
	];
	const boxW = Math.max(...rows.map((row) => row[0].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	drawBox(left + 1.5 + boxW / 2, top + 2 + (rows.length + 1) / 2, boxW, rows.length + 2);
	rows.forEach((row, index) => {
		t.charColor(row[1], row[2], row[3]);
		t.print(row[0], left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
