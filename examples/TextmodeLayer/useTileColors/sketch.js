/**
 * @title TextmodeLayer.useTileColors
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const bannerLayer = t.layers.add({ fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
let tilesetReady = false;
let authoredColors = true;

const sheet = Object.assign(document.createElement('canvas'), { width: 64, height: 32 });
const ctx = sheet.getContext('2d');
for (let i = 0; i < 8; i++) {
	const [ox, oy] = [(i % 4) * 16, Math.floor(i / 4) * 16];
	ctx.fillStyle = ['#7c1428', '#163a88', '#185838', '#4c1a70'][i % 4];
	ctx.fillRect(ox, oy, 16, 16);
	ctx.fillStyle = ['#ffd85a', '#eef4ff', '#80f0ff', '#ff9ec8'][i % 4];
	ctx.fillRect(ox + 3 + (i % 2) * 2, oy + 2, 10 - (i % 2) * 4, 12);
	if (i === 2 || i === 4 || i === 5) ctx.fillRect(ox, oy + 6, 16, 4);
}
t.setup(async () => {
	await bannerLayer.loadTileset({ source: sheet, map: ['SCXD', 'BFPG'], columns: 4, rows: 2 });
	bannerLayer.fontSize(fontSize());
	tilesetReady = true;
});
t.mouseClicked(() => (authoredColors = !authoredColors));
t.keyPressed((e) => e.key === ' ' && (authoredColors = !authoredColors));

t.draw(() => {
	t.background(12, 14, 24);
	t.printAlign('left', 'top');
	const { cols, rows } = t.grid;
	const bannerW = Math.min(28, cols - 8);
	const topRow = -Math.floor(rows / 2) + 12 + Math.max(0, Math.floor((rows - 32) / 2));
	t.charColor(235, 195, 95);
	t.cellColor(24, 22, 34);
	t.print(`*${'='.repeat(bannerW)}*`, -Math.floor(bannerW / 2) - 1, topRow - 1);
	t.charColor(175, 195, 225);
	t.cellColor(12, 14, 24);
	t.print(authoredColors ? 'ROYAL TAPESTRY (TRUE)' : 'BLUEPRINT RELIEF (FALSE)', -11, topRow + 10);
});

bannerLayer.draw(() => {
	t.clear();
	if (!tilesetReady) return;
	bannerLayer.useTileColors(authoredColors);
	const { cols, rows } = bannerLayer.grid;
	const bannerW = Math.min(28, cols - 8);
	const leftEdge = -Math.floor(bannerW / 2);
	const topRow = -Math.floor(rows / 2) + 12 + Math.max(0, Math.floor((rows - 32) / 2));
	t.printAlign('left', 'top');
	t.charColor(210, 225, 248);
	t.cellColor(24, 38, 86);
	for (let col = 0; col < bannerW; col++) {
		const wave = Math.round(Math.sin(col * 0.35 - t.secs * 2.5) * 0.7);
		for (let row = 0; row < 7; row++) {
			let tile = 'SCXDF'[(col + row) % 5];
			if (row === 0 || row === 6) tile = col % 2 === 0 ? 'B' : 'G';
			else if (col === 0 || col === bannerW - 1) tile = 'P';
			t.print(tile, leftEdge + col, topRow + row + wave);
		}
	}
});

labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const rows = [
		['TEXTMODELAYER.USETILECOLORS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HERALDIC BANNER WEAVER', [140, 210, 255]],
		['true keeps RGB; false tints cells.', [140, 160, 190]],
		[`MODE: ${authoredColors ? 'TRUE (AUTHORED)' : 'FALSE (TINTED)'}`, [140, 255, 200]],
		['CLICK OR SPACE: SWITCH COLOR MODE', [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = fontSize();
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
