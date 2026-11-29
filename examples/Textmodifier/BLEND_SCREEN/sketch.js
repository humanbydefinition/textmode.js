/**
 * @title Textmodifier.BLEND_SCREEN
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const blendLayer = t.layers.add({ fontSize, blendMode: t.BLEND_SCREEN });
const labelLayer = t.layers.add({ fontSize });
const state = { screen: true };

function drawRect(x, y, w, h, ch, fg, bg) {
	t.char(ch);
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.push();
	t.translate(x, y);
	t.rect(w, h);
	t.pop();
}

t.mousePressed(() => {
	state.screen = !state.screen;
});
t.keyPressed((data) => {
	if (data.key === ' ') state.screen = !state.screen;
});

t.draw(() => {
	const rows = t.grid.rows;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const centerY = Math.round((safeTop + top + rows) / 2);

	t.background(36, 26, 58);
	for (let x = -16; x <= 16; x += 8) {
		drawRect(x, centerY, 5, 14, '|', [102, 78, 140], [65, 45, 95]);
		drawRect(x, centerY + 1, 3, 10, 'H', [175, 150, 210], [115, 85, 140]);
		drawRect(x, Math.max(safeTop, centerY - 6), 5, 2, '=', [255, 250, 255], [232, 224, 245]);
	}
});

blendLayer.draw(() => {
	const rows = blendLayer.grid.rows;
	const top = -Math.floor(rows / 2);
	const centerY = Math.round((top + 12 + top + rows) / 2);
	const drift = Math.round(Math.sin(t.frameCount * 0.032) * 7);

	t.clear();
	blendLayer.blendMode(state.screen ? t.BLEND_SCREEN : t.BLEND_NORMAL);
	blendLayer.opacity(0.92);

	t.char('*');
	t.charColor(195, 255, 232);
	t.cellColor(120, 235, 195);
	t.push();
	t.translate(-7 + drift, centerY);
	t.ellipse(15, 13);
	t.pop();

	t.char('+');
	t.charColor(225, 208, 255);
	t.cellColor(168, 132, 240);
	t.push();
	t.translate(7 - drift, centerY);
	t.ellipse(15, 13);
	t.pop();
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const lines = [
		['TEXTMODIFIER.BLEND_SCREEN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SCREEN LIGHT LIFT', [140, 210, 255]],
		['Projectors brighten dark arches,', [140, 160, 190]],
		['while pale keystones stay bright.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`BLEND: ${state.screen ? 'SCREEN' : 'NORMAL'}`, [140, 255, 200]],
		['CLICK/SPACE: TOGGLE SCR / NORMAL', [255, 200, 80]],
	];
	t.clear();
	drawRect(left + 20.5, top + 6.5, 38, lines.length + 2, ' ', [6, 10, 22], [6, 10, 22]);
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
