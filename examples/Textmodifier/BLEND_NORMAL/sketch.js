/**
 * @title Textmodifier.BLEND_NORMAL
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const blendLayer = t.layers.add({ fontSize, blendMode: t.BLEND_NORMAL });
const labelLayer = t.layers.add({ fontSize });
const opacities = [1.0, 0.65, 0.35];
let opacityIndex = 0;

t.mousePressed(() => {
	opacityIndex = (opacityIndex + 1) % opacities.length;
});
t.keyPressed((event) => {
	if (event.key === ' ') opacityIndex = (opacityIndex + 1) % opacities.length;
});

function setPen(ch, fg, bg) {
	t.char(ch);
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
}

function drawRect(x, y, w, h, ch, fg, bg) {
	setPen(ch, fg, bg);
	t.push();
	t.translate(x, y);
	t.rect(w, h);
	t.pop();
}

t.draw(() => {
	const { cols, rows } = t.grid;
	const [left, top] = [-Math.floor(cols / 2), -Math.floor(rows / 2)];
	t.background(28, 118, 122);
	drawRect(0, 0, cols, rows, ':', [72, 170, 172], [28, 118, 122]);
	for (let rowIdx = 0; rowIdx * 5 <= rows + 6; rowIdx++) {
		const y = top + 2 + rowIdx * 5;
		const stagger = (rowIdx % 2) * 4;
		for (let x = left - 4 + stagger; x <= left + cols + 4; x += 8) {
			drawRect(x, y, 5, 3, '.', [175, 160, 132], [242, 232, 208]);
			drawRect(x, y, 3, 2, '+', [246, 175, 140], [196, 84, 58]);
		}
	}
});

blendLayer.draw(() => {
	const { cols, rows } = blendLayer.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const stageH = rows - 11;
	const glide = Math.round(Math.sin(t.secs * 0.95) * Math.max(6, Math.floor(cols * 0.28)));
	const y1 = safeTop + Math.round(stageH * 0.22);
	const y2 = safeTop + Math.round(stageH * 0.56);
	t.clear();
	blendLayer.blendMode(t.BLEND_NORMAL);
	blendLayer.opacity(opacities[opacityIndex]);
	setPen('#', [125, 175, 255], [36, 92, 215]);
	t.triangle(glide, y1 - 3, glide - 6, y1, glide + 6, y1);
	t.triangle(glide, y1 + 3, glide - 6, y1, glide + 6, y1);
	setPen('@', [255, 232, 145], [242, 184, 38]);
	t.push();
	t.translate(-glide, y2);
	t.arc(14, 10, 180, 360);
	t.translate(0, 1.5);
	t.rect(14, 3);
	t.pop();
	drawRect(Math.round(glide * 0.8), safeTop + Math.round(stageH * 0.84), 16, 4, '=', [255, 195, 185], [236, 92, 84]);
});

labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const lines = [
		['TEXTMODIFIER.BLEND_NORMAL', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SOURCE-OVER COMPOSITING', [140, 210, 255]],
		['Opacity blends shapes over tiles.', [140, 160, 190]],
		[`MODE: BLEND_NORMAL  OPACITY: ${opacities[opacityIndex].toFixed(2)}`, [140, 255, 200]],
		['CLICK/SPACE: CYCLE OPACITY 1/.65/.35', [255, 200, 80]],
	];
	const width = Math.max(...lines.map(([text]) => text.length)) + 2;
	const panelX = left + 2 + (width - 1) / 2;
	const panelY = top + 2 + (lines.length + 1) / 2;
	t.clear();
	drawRect(panelX, panelY, width, lines.length + 2, ' ', [6, 10, 22], [6, 10, 22]);
	t.printAlign('left', 'top');
	lines.forEach(([text, color], row) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + row);
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
