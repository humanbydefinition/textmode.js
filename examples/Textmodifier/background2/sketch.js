/**
 * @title Textmodifier.background2
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const SHADES = [
	{ gray: 242, name: 'LIGHT' },
	{ gray: 168, name: 'FOG' },
	{ gray: 48, name: 'SLATE' },
	{ gray: 12, name: 'SOOT' },
];
const state = { index: 0 };
const cycle = (delta) => {
	state.index = (state.index + delta + SHADES.length) % SHADES.length;
};

t.mousePressed(() => cycle(1));
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') cycle(1);
	if (data.key === 'ArrowLeft') cycle(-1);
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const centerY = Math.round((safeTop + top + rows) / 2);
	const shade = SHADES[state.index];
	const isLight = shade.gray > 140;
	const phase = t.frameCount * 0.11;

	t.background(shade.gray);
	t.cellColor(shade.gray);
	t.charColor(isLight ? 130 : 88);
	for (let x = left + 3; x <= left + cols - 4; x++) {
		t.print('-', x, centerY);
		if (x % 6 === 0) t.print('|', x, Math.max(safeTop, centerY - 5));
	}

	t.char('*');
	t.charColor(isLight ? 20 : 232);
	let prevY = centerY;
	for (let x = left + 3; x <= left + cols - 4; x++) {
		const burst = Math.pow(0.5 + 0.5 * Math.sin(x * 0.14 - phase * 0.42), 3);
		const offset = Math.round(Math.sin(x * 0.48 - phase) * (1.5 + burst * 4.5));
		const waveY = Math.max(safeTop, Math.min(top + rows - 2, centerY + offset));
		if (x > left + 3) t.line(x - 1, prevY, x, waveY);
		prevY = waveY;
	}
	t.cellColor(isLight ? 20 : 235);
	t.charColor(isLight ? 242 : 18);
	t.print('@', left + cols - 4, prevY);
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const shade = SHADES[state.index];
	const lines = [
		['TEXTMODIFIER.BACKGROUND2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GRAYSCALE BACKDROP', [140, 210, 255]],
		['One number sets R, G, and B equal.', [140, 160, 190]],
		['Ink flips to keep high contrast.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SHADE: ${shade.gray} (${shade.name})`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE SHADE', [255, 200, 80]],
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
