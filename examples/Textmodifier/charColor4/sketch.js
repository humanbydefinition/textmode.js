/**
 * @title Textmodifier.charColor4
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

// [name, topHex, midRgb, lowHex, bulbOnHex, bulbOffRgba]
const THEMES = [
	['DINER', '#FF3366', 'rgb(0, 245, 212)', '#FFD166', '#FFE066', 'rgba(255,224,102,0.28)'],
	['MIAMI', '#FF5E96', 'rgb(80, 235, 255)', '#A8FF78', '#7CF5FF', 'rgba(124,245,255,0.28)'],
	['CYBER', '#00F5D4', 'rgb(255, 190, 11)', '#C77DFF', '#FF006E', 'rgba(255,0,110,0.28)'],
];
let themeIndex = 0;

function cycleTheme() {
	themeIndex = (themeIndex + 1) % THEMES.length;
}
t.mousePressed(cycleTheme);
t.keyPressed((data) => {
	if (data.key === ' ') cycleTheme();
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const signW = Math.min(34, cols - 6);
	const signH = 11;
	const signTop = Math.max(safeTop + 1, Math.round((safeTop + top + rows) / 2) - 5);
	const halfW = Math.floor(signW / 2);
	const [, topInk, midInk, lowInk, bulbOn, bulbOff] = THEMES[themeIndex];
	const chase = Math.floor(t.frameCount / 8);

	t.background(10, 12, 24);
	t.cellColor(18, 22, 38);
	t.char(' ');
	t.translate(0, signTop + 5);
	t.rect(signW, signH);
	t.resetMatrix();

	t.printAlign('center', 'middle');
	let bulb = 0;
	for (let y = signTop; y < signTop + signH; y++) {
		for (let x = -halfW; x <= halfW; x++) {
			if (y !== signTop && y !== signTop + signH - 1 && Math.abs(x) !== halfW) continue;
			const lit = (bulb + chase) % 3 === 0;
			t.charColor(lit ? bulbOn : bulbOff);
			t.print(lit ? 'o' : '*', x, y);
			bulb++;
		}
	}

	t.charColor('rgba(175, 195, 255, 0.4)');
	t.print('-'.repeat(Math.max(10, signW - 6)), 0, signTop + 2);
	t.print('-'.repeat(Math.max(10, signW - 6)), 0, signTop + signH - 3);
	t.charColor(topInk);
	t.print('OPEN', 0, signTop + 3);
	t.charColor(midInk);
	t.print('>> TEXTMODE <<', 0, signTop + 5);
	t.charColor(lowInk);
	t.print('24H ARCADE', 0, signTop + 7);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const [name, topInk] = THEMES[themeIndex];
	const lines = [
		['TEXTMODIFIER.CHARCOLOR4', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CSS STRING GLYPH INK', [140, 210, 255]],
		['charColor() takes hex & rgb() strings.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`THEME: ${name} (${topInk})`, [140, 255, 200]],
		['CLICK/SPACE: CYCLE NEON THEME', [255, 200, 80]],
	];
	t.clear();
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 6);
	t.rect(38, lines.length + 2);
	t.resetMatrix();
	t.printAlign('left', 'top');
	for (let row = 0; row < lines.length; row++) {
		t.charColor(...lines[row][1]);
		t.print(lines[row][0], left + 3, top + 3 + row);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
