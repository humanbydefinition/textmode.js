/**
 * @title Textmodifier.randomGaussian
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const BIN_RAD = 15;
const PRESETS = [
	{ name: 'TIGHT', sd: 1.8 },
	{ name: 'MEDIUM', sd: 3.5 },
	{ name: 'WIDE', sd: 6.0 },
	{ name: 'NARROW', sd: 2.5 },
];
const bins = new Array(BIN_RAD * 2 + 1).fill(0);
const state = { index: 0, count: 0 };
const cycleSpread = (delta) => {
	state.index = (state.index + delta + PRESETS.length) % PRESETS.length;
	bins.fill(0);
	state.count = 0;
};

t.mouseClicked(() => cycleSpread(1));
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') cycleSpread(1);
	if (data.key === 'ArrowLeft') cycleSpread(-1);
});

t.draw(() => {
	const { rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const baseY = top + rows - 3;
	const maxBar = Math.max(7, Math.min(11, baseY - safeTop - 3));
	const preset = PRESETS[state.index];
	t.background(20, 14, 6);
	for (let rep = 0; rep < 3; rep++) {
		const bin = Math.max(-BIN_RAD, Math.min(BIN_RAD, Math.round(t.randomGaussian(0, preset.sd))));
		bins[bin + BIN_RAD] += 1;
		state.count += 1;
	}
	if (state.count >= 260) cycleSpread(0);
	t.printAlign('center', 'middle');
	for (let dx = -BIN_RAD; dx <= BIN_RAD; dx++) {
		const height = Math.min(maxBar, Math.floor(bins[dx + BIN_RAD] / 3));
		const inBand = Math.abs(dx) <= preset.sd;
		const pdf = Math.exp(-(dx * dx) / (2 * preset.sd * preset.sd)) / (preset.sd * Math.sqrt(2 * Math.PI));
		t.cellColor(20, 14, 6);
		t.charColor(255, 236, 155);
		t.print('^', dx, Math.max(safeTop, baseY - 1 - Math.min(maxBar, Math.round((260 * pdf) / 3))));
		t.cellColor(inBand ? 145 : 75, inBand ? 92 : 48, 12);
		t.charColor(inBand ? 255 : 210, inBand ? 205 : 145, inBand ? 78 : 50);
		for (let row = 0; row < height; row++) t.print(inBand ? '#' : '|', dx, baseY - 1 - row);
		const onTick = dx === 0 || Math.abs(dx) === Math.round(preset.sd);
		t.cellColor(20, 14, 6);
		t.charColor(onTick ? 255 : 115, onTick ? 215 : 82, onTick ? 95 : 40);
		let axisGlyph = onTick ? '|' : '-';
		if (dx === 0) axisGlyph = '+';
		t.print(axisGlyph, dx, baseY);
	}
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const preset = PRESETS[state.index];
	const lines = [
		['TEXTMODIFIER.RANDOMGAUSSIAN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: NORMAL BELL DISTRIBUTION', [140, 210, 255]],
		['Values cluster near 0; ^ shows PDF.', [140, 160, 190]],
		['Tail hits grow rare past +/- 1 SD.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SD: ${preset.sd.toFixed(1)} (${preset.name})  N=${state.count}`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE SPREAD', [255, 200, 80]],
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
