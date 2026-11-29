/**
 * @title Textmodifier.background4
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const SWATCHES = [
	{ name: 'COBALT', hex: '#1E3A5F', accent: [130, 215, 255] },
	{ name: 'BURGUNDY', hex: '#5C1D36', accent: [255, 175, 195] },
	{ name: 'PINE', hex: '#1B4332', accent: [150, 245, 185] },
	{ name: 'PLUM', hex: '#3B2854', accent: [215, 175, 255] },
];
const state = { index: 0 };
const cycle = (delta) => {
	state.index = (state.index + delta + SWATCHES.length) % SWATCHES.length;
};

t.mousePressed(() => cycle(1));
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') cycle(1);
	if (data.key === 'ArrowLeft') cycle(-1);
});

t.draw(() => {
	const { rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const centerY = Math.round((safeTop + top + rows) / 2);
	const swatch = SWATCHES[state.index];
	const rollerX = Math.round(Math.sin(t.frameCount * 0.045) * 16);

	t.background(swatch.hex);

	for (let idx = 0; idx < SWATCHES.length; idx++) {
		const panelX = -15 + idx * 10;
		const isActive = idx === state.index;
		const panelY = isActive ? Math.max(safeTop + 2, centerY - 1) : centerY;
		t.char(isActive ? '=' : '-');
		t.charColor(245, 245, 250);
		t.cellColor(SWATCHES[idx].hex);
		t.push();
		t.translate(panelX, panelY);
		t.rect(8, 7);
		t.pop();
	}

	const stripY = Math.max(safeTop + 1, centerY - 6);
	t.cellColor(swatch.accent[0], swatch.accent[1], swatch.accent[2]);
	t.charColor(18, 22, 32);
	for (let x = -18; x <= rollerX; x++) t.print(':', x, stripY);
	t.cellColor(245, 245, 250);
	t.charColor(24, 30, 44);
	t.print('[===]', rollerX - 2, stripY);
	t.cellColor(0, 0, 0, 0);
	t.charColor(240, 240, 245);
	t.print('|', rollerX, stripY + 1);
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const swatch = SWATCHES[state.index];
	const lines = [
		['TEXTMODIFIER.BACKGROUND4', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HEX STRING BACKDROP', [140, 210, 255]],
		['background() accepts #RRGGBB hex.', [140, 160, 190]],
		['Roller coats framed wall swatches.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`HEX: ${swatch.hex} (${swatch.name})`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE SWATCH', [255, 200, 80]],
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
