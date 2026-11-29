/**
 * @title Textmodifier.BLEND_COLOR_DODGE
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const blendLayer = t.layers.add({ fontSize, blendMode: t.BLEND_COLOR_DODGE });
const labelLayer = t.layers.add({ fontSize });
let useDodge = true;

function toggleBlend() {
	useDodge = !useDodge;
}
t.mousePressed(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});

function drawBlock(x, y, w, h, ch, fg, bg) {
	t.char(ch);
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.push();
	t.translate(x, y);
	t.rect(w, h);
	t.pop();
}

t.draw(() => {
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const stageH = Math.max(12, Math.floor(rows / 2) - safeTop);
	const stageW = Math.max(24, cols - 6);
	const centerY = safeTop + Math.floor(stageH / 2);
	const blockW = Math.max(9, Math.floor(stageW * 0.4));
	const leftX = -Math.floor(stageW * 0.25);
	const rightX = Math.floor(stageW * 0.25);

	t.background(10, 12, 18);
	// Left: cold charcoal/slate anvil blocks stay dark under Color Dodge.
	drawBlock(leftX + 1, centerY - 3, blockW - 2, 4, '#', [38, 44, 58], [20, 24, 34]);
	drawBlock(leftX, centerY + 3, blockW, 5, '=', [28, 34, 46], [14, 17, 24]);

	// Right: warm copper and crimson ingots ignite brightly under Color Dodge.
	drawBlock(rightX, centerY - 4, blockW, 3, '=', [230, 145, 95], [195, 105, 55]);
	drawBlock(rightX, centerY, blockW, 3, '#', [225, 115, 110], [185, 65, 70]);
	drawBlock(rightX, centerY + 4, blockW, 3, '=', [240, 175, 95], [205, 130, 50]);
});

blendLayer.draw(() => {
	const { cols, rows } = blendLayer.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const stageH = Math.max(12, Math.floor(rows / 2) - safeTop);
	const centerY = safeTop + Math.floor(stageH / 2);
	const maxSweep = Math.max(8, Math.floor((cols - 8) * 0.42));
	const beamX = Math.round(Math.sin(t.secs * 1.1) * maxSweep);

	t.clear();
	blendLayer.blendMode(useDodge ? t.BLEND_COLOR_DODGE : t.BLEND_NORMAL);
	drawBlock(beamX, centerY, 7, stageH - 2, '+', [185, 145, 95], [150, 115, 70]);
	drawBlock(beamX, centerY, 3, stageH - 2, '*', [240, 210, 160], [215, 180, 125]);
	drawBlock(beamX, safeTop + 1, 5, 2, '^', [255, 240, 195], [230, 195, 130]);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const lines = [
		['TEXTMODIFIER.BLEND_COLOR_DODGE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DODGE IGNITES BRIGHT BASE', [140, 210, 255]],
		['Cold stone stays dim; ingots ignite.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`MODE: ${useDodge ? 'BLEND_COLOR_DODGE' : 'BLEND_NORMAL'}`, [140, 255, 200]],
		['CLICK/SPACE: TOGGLE BLEND MODE', [255, 200, 80]],
	];
	const width = Math.max(...lines.map(([text]) => text.length)) + 2;
	const panelX = left + 2 + (width - 1) / 2;
	const panelY = top + 2 + (lines.length + 1) / 2;
	t.clear();
	drawBlock(panelX, panelY, width, lines.length + 2, ' ', [6, 10, 22], [6, 10, 22]);
	t.printAlign('left', 'top');
	for (let row = 0; row < lines.length; row++) {
		t.charColor(lines[row][1][0], lines[row][1][1], lines[row][1][2]);
		t.print(lines[row][0], left + 3, top + 3 + row);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
