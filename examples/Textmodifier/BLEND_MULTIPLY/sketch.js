/**
 * @title Textmodifier.BLEND_MULTIPLY
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const blendLayer = t.layers.add({ fontSize, blendMode: t.BLEND_MULTIPLY });
const labelLayer = t.layers.add({ fontSize });
const state = { multiply: true };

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
	state.multiply = !state.multiply;
});
t.keyPressed((data) => {
	if (data.key === ' ') state.multiply = !state.multiply;
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2);
	const quiltH = rows - 12;
	const quiltY = top + 12 + (quiltH - 1) / 2;

	t.background(235, 228, 205);
	for (let col = left + 4, band = 0; col < left + cols - 2; col += 8, band++) {
		const isAqua = band % 2 === 0;
		const fg = isAqua ? [98, 182, 194] : [215, 138, 118];
		const bg = isAqua ? [156, 234, 239] : [255, 196, 176];
		drawRect(col, quiltY, 5, quiltH, isAqua ? '~' : '+', fg, bg);
	}
});

blendLayer.draw(() => {
	const rows = blendLayer.grid.rows;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const centerY = Math.round((safeTop + top + rows) / 2);
	const yTop = Math.max(safeTop, centerY - 7);
	const yBot = centerY + 7;
	const glide = Math.round(Math.sin(t.frameCount * 0.03) * 8);

	t.clear();
	blendLayer.blendMode(state.multiply ? t.BLEND_MULTIPLY : t.BLEND_NORMAL);
	blendLayer.opacity(1.0);

	t.char('/');
	t.charColor(35, 165, 205);
	t.cellColor(75, 215, 245);
	t.triangle(-13 + glide, yTop, -5 + glide, yTop, 7 + glide, yBot);
	t.triangle(-13 + glide, yTop, 7 + glide, yBot, -1 + glide, yBot);

	t.char('\\');
	t.charColor(215, 145, 32);
	t.cellColor(255, 195, 70);
	t.triangle(5 - glide, yTop, 13 - glide, yTop, 1 - glide, yBot);
	t.triangle(5 - glide, yTop, 1 - glide, yBot, -7 - glide, yBot);
});

labelLayer.draw(() => {
	const { cols, rows } = labelLayer.grid;
	const left = -Math.floor((cols - 1) / 2);
	const top = -Math.floor(rows / 2);
	const lines = [
		['TEXTMODIFIER.BLEND_MULTIPLY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SUBTRACTIVE INK FILTER', [140, 210, 255]],
		['Cyan and amber bars dye the pastel', [140, 160, 190]],
		['columns into rich stained glass.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`BLEND: ${state.multiply ? 'MULTIPLY' : 'NORMAL'}`, [140, 255, 200]],
		['CLICK/SPACE: TOGGLE MULT / NORMAL', [255, 200, 80]],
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
