/**
 * @title Textmodifier.cellColor
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const THEMES = [
	{ base: [52, 118, 72], step: [16, 12, 18] },
	{ base: [132, 62, 54], step: [14, 18, 12] },
];
const state = { theme: 0, sampled: { r: 52, g: 118, b: 72 } };
const swap = () => (state.theme = 1 - state.theme);
const fillBox = (x, y, width, height) => {
	t.push();
	t.translate(x, y);
	t.rect(width, height);
	t.pop();
};

t.mousePressed(swap);
t.keyPressed((data) => data.key === ' ' && swap());

t.draw(() => {
	const { rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const centerY = Math.round((top + 12 + top + rows) / 2);
	const probeIdx = Math.floor(t.frameCount / 18) % 16;
	const theme = THEMES[state.theme];
	const clamp = (val) => Math.min(255, Math.max(20, val));
	t.background(10, 14, 24);
	for (let idx = 0; idx < 16; idx++) {
		const gridCol = idx % 4;
		const gridRow = Math.floor(idx / 4);
		const wave = Math.round(Math.sin(t.frameCount * 0.05 + idx * 0.6) * 24);
		const isProbe = idx === probeIdx;
		t.cellColor(
			clamp(theme.base[0] + gridCol * theme.step[0] + wave),
			clamp(theme.base[1] + gridRow * theme.step[1] - wave),
			clamp(theme.base[2] + (3 - gridCol) * theme.step[2] + wave)
		);
		t.char(isProbe ? '+' : '.');
		t.charColor(isProbe ? 255 : 210, isProbe ? 245 : 225, isProbe ? 120 : 210);
		fillBox(-17 + gridCol * 5, Math.max(top + 13, centerY - 5) + gridRow * 3, 4, 3);
		if (isProbe) state.sampled = t.cellColor();
	}
	const cardY = Math.max(top + 13, centerY - 3);
	const read = state.sampled;
	t.cellColor(read.r, read.g, read.b);
	t.char(' ');
	fillBox(10, cardY, 14, 3);
	t.printAlign('left', 'top');
	const drawBar = (tag, val, red, green, blue, y) => {
		t.cellColor(18, 24, 38);
		t.charColor(210, 220, 235);
		t.print(tag, 3, y);
		t.cellColor(red, green, blue);
		t.print(' '.repeat(Math.max(1, Math.round((val / 255) * 12))), 5, y);
	};
	drawBar('R', read.r, 235, 72, 72, cardY + 3);
	drawBar('G', read.g, 68, 220, 130, cardY + 5);
	drawBar('B', read.b, 75, 165, 245, cardY + 7);
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const lines = [
		['TEXTMODIFIER.CELLCOLOR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SET & READ CELL COLOR', [140, 210, 255]],
		['cellColor(r,g,b) paints quilt tiles.', [140, 160, 190]],
		['cellColor() reads active RGB back.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`READ: ${state.sampled.r}, ${state.sampled.g}, ${state.sampled.b}`, [140, 255, 200]],
		['CLICK/SPACE: SWAP QUILT PALETTE', [255, 200, 80]],
	];
	t.clear();
	t.char(' ');
	t.charColor(6, 10, 22);
	t.cellColor(6, 10, 22);
	fillBox(left + 20.5, top + 6.5, 38, lines.length + 2);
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
