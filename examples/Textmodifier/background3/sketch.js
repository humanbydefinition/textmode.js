/**
 * @title Textmodifier.background3
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const ZONES = [
	{ name: 'REEF', rgb: [20, 128, 138], meters: '20M' },
	{ name: 'TWILIGHT', rgb: [16, 48, 96], meters: '450M' },
	{ name: 'TRENCH', rgb: [10, 14, 34], meters: '3800M' },
];
const state = { index: 0, rgb: [20, 128, 138] };
const nextZone = () => {
	state.index = (state.index + 1) % ZONES.length;
};

t.mousePressed(nextZone);
t.keyPressed((data) => {
	if (data.key === ' ') nextZone();
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const spanRows = Math.max(4, rows - 14);
	const goal = ZONES[state.index].rgb;

	for (let ch = 0; ch < 3; ch++) state.rgb[ch] += (goal[ch] - state.rgb[ch]) * 0.08;
	t.background(Math.round(state.rgb[0]), Math.round(state.rgb[1]), Math.round(state.rgb[2]));

	t.cellColor(0, 0, 0, 0);
	t.charColor(175, 238, 255);
	for (let idx = 0; idx < 18; idx++) {
		const colX = left + 4 + Math.floor(((idx * 7 + 3) % 19) * ((cols - 12) / 19));
		const rise = (t.frameCount * (0.18 + (idx % 3) * 0.07) + idx * 3.7) % spanRows;
		const bubbleY = Math.round(safeTop + 1 + spanRows - 1 - rise);
		const wobbleX = colX + Math.round(Math.sin(t.frameCount * 0.06 + idx) * 1);
		t.print(idx % 4 === 0 ? 'O' : 'o', wobbleX, bubbleY);
	}

	const gaugeX = left + cols - 5;
	const markerY = safeTop + 1 + Math.round((state.index / 2) * (spanRows - 2));
	t.charColor(90, 165, 200);
	for (let y = safeTop + 1; y < safeTop + spanRows; y++) t.print('|', gaugeX, y);
	t.cellColor(40, 210, 235);
	t.charColor(10, 20, 32);
	t.print('==', gaugeX - 1, markerY);
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const red = Math.round(state.rgb[0]);
	const green = Math.round(state.rgb[1]);
	const blue = Math.round(state.rgb[2]);
	const zone = ZONES[state.index];
	const lines = [
		['TEXTMODIFIER.BACKGROUND3', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RGB THREE-CHANNEL BACKDROP', [140, 210, 255]],
		['Three numbers set red, green, blue.', [140, 160, 190]],
		['Submarine descends across sea zones.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RGB(${red}, ${green}, ${blue}) ${zone.meters}`, [140, 255, 200]],
		['CLICK/SPACE: CYCLE DEPTH ZONE', [255, 200, 80]],
	];
	t.clear();
	t.char(' ');
	t.charColor(6, 10, 22);
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 20.5, top + 6.5);
	t.rect(38, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	for (let row = 0; row < lines.length; row++) {
		t.charColor(lines[row][1][0], lines[row][1][1], lines[row][1][2]);
		t.print(lines[row][0], left + 3, top + 3 + row);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
