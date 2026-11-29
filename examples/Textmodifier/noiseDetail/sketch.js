/**
 * @title Textmodifier.noiseDetail
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	seed: 'fractal-ridge',
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

// `row` and `height` are band fractions; the last ridge copies the active preset.
const RIDGES = [
	{ row: 0.34, height: 0.36, offset: 3.1, octaves: 1, falloff: 0.4, fill: [22, 34, 62], crest: [66, 92, 146] },
	{ row: 0.66, height: 0.5, offset: 8.7, octaves: 4, falloff: 0.5, fill: [16, 46, 62], crest: [80, 150, 170] },
	{ row: 1, height: 0.62, offset: 17.3, octaves: 1, falloff: 0.5, fill: [12, 42, 40], crest: [120, 240, 180] },
];

const PRESETS = [
	{ octaves: 1, falloff: 0.5, name: 'SMOOTH' },
	{ octaves: 3, falloff: 0.5, name: 'ROLLING' },
	{ octaves: 6, falloff: 0.55, name: 'RUGGED' },
	{ octaves: 8, falloff: 0.7, name: 'JAGGED' },
];
let active = PRESETS[0];

function labelRows() {
	return [
		['TEXTMODIFIER.NOISEDETAIL', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: OCTAVES AND FALLOFF', [140, 210, 255]],
		['Octaves add finer detail;', [140, 160, 190]],
		['falloff fades each octave faster.', [140, 160, 190]],
		['The near ridge cycles presets.', [140, 160, 190]],
		[`OCT ${active.octaves}  FALL ${active.falloff.toFixed(2)}  ${active.name}`, [140, 255, 200]],
	];
}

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
	t.background(4, 7, 16);
	active = PRESETS[Math.floor(t.frameCount / 220) % PRESETS.length];
	const firstRow = -Math.floor(t.grid.rows / 2) + labelRows().length + 5;
	const bandHeight = Math.floor(t.grid.rows / 2) - 2 - firstRow;
	const nearRidge = RIDGES[RIDGES.length - 1];
	nearRidge.octaves = active.octaves;
	nearRidge.falloff = active.falloff;
	for (const ridge of RIDGES) {
		drawRidge(firstRow + Math.round(bandHeight * ridge.row), Math.round(bandHeight * ridge.height), ridge);
	}
});

// Octave amplitudes start at 0.5 and shrink by falloff; divide by their sum to compare.
function drawRidge(baseRow, height, ridge) {
	t.noiseDetail(ridge.octaves, ridge.falloff);
	const maximum = Math.min(1, (0.5 * (1 - ridge.falloff ** ridge.octaves)) / (1 - ridge.falloff));
	const halfWidth = Math.floor(t.grid.cols / 2);
	t.char(' ');
	t.cellColor(...ridge.fill);
	t.charColor(...ridge.crest);
	for (let x = -halfWidth; x <= halfWidth; x += 1) {
		const level = t.noise(x * 0.075 + 40, ridge.offset, t.frameCount * 0.004) / maximum;
		const columnHeight = Math.max(1, Math.round(level * height));
		t.push();
		t.translate(x, baseRow - columnHeight / 2);
		t.rect(1, columnHeight);
		t.pop();
		t.print('=', x, baseRow - columnHeight);
	}
}

labelLayer.draw(() => {
	drawLabel(labelRows());
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
