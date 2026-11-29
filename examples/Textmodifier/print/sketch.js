/**
 * @title Textmodifier.print
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const PRESETS = [
	{ name: 'STANDARD', leading: 1, letterSpacing: 0, markup: true },
	{ name: 'TALL LEADING', leading: 2, letterSpacing: 0, markup: true },
	{ name: 'WIDE TRACKING', leading: 1, letterSpacing: 1, markup: true },
	{ name: 'RAW MARKUP OFF', leading: 1, letterSpacing: 0, markup: false },
];
let presetIndex = 0;

function nextPreset() {
	presetIndex = (presetIndex + 1) % PRESETS.length;
}
t.mouseClicked(nextPreset);
t.keyPressed((event) => {
	if (event.key === ' ') nextPreset();
});

function drawBox(x, y, width, height) {
	t.push();
	t.translate(x, y);
	t.rect(width, height);
	t.pop();
}

t.draw(() => {
	t.background(22, 18, 16);
	const preset = PRESETS[presetIndex];
	const boardW = Math.min(41, Math.max(29, t.grid.cols - 2));
	const topY = -Math.floor(t.grid.rows / 2) + 12;
	const botY = Math.floor((t.grid.rows - 1) / 2) - 1;
	const boardH = Math.max(11, Math.min(13, botY - topY + 1));
	const boardY = topY + Math.floor((boardH - 1) / 2);

	// Wooden frame and dark slate chalkboard.
	t.char(' ');
	t.cellColor(118, 72, 38);
	drawBox(0, boardY, boardW, boardH);
	t.cellColor(26, 36, 32);
	drawBox(0, boardY, boardW - 2, boardH - 2);

	const menu =
		'[fg=#ffd166]LATTE[/fg] [inv]$4[/inv]\n[fg=#8ce99a]MOCHA[/fg] [inv]$5[/inv]\n[fg=#ff8787]SCONE[/fg] [inv]$3[/inv]';
	const textLeft = -Math.floor((boardW - 1) / 2) + 5;
	const menuTop = boardY - 2;
	t.printAlign('center', 'top');
	t.charColor(245, 240, 224);
	t.print('CAFE SPECIALS', 0, boardY - 4, { markup: false });
	t.printAlign('left', 'top');
	t.charColor(232, 236, 228);
	t.print(menu, textLeft, menuTop, {
		leading: preset.leading,
		letterSpacing: preset.letterSpacing,
		markup: preset.markup,
	});

	// Animated chalk arrow sliding smoothly down the menu items.
	const pointerY = menuTop + Math.round((Math.sin(t.secs * 2.5) * 0.5 + 0.5) * 2) * preset.leading;
	t.charColor(255, 210, 95);
	t.print('->', textLeft - 3, pointerY, { markup: false });
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const preset = PRESETS[presetIndex];
	const rows = [
		['TEXTMODIFIER.PRINT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STYLED MULTI-LINE PRINT', [140, 210, 255]],
		['Tags and options format chalk text.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`${preset.name} (L:${preset.leading} S:${preset.letterSpacing} M:${preset.markup})`, [140, 255, 200]],
		['Click / Space: cycle formatting', [255, 200, 80]],
	];
	let boxW = 38;
	for (const row of rows) boxW = Math.max(boxW, row[0].length + 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	drawBox(left + 2 + (boxW - 1) / 2, top + 2 + (rows.length + 1) / 2, boxW, rows.length + 2);
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
