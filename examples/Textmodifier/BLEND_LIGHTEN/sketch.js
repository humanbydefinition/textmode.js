/**
 * @title Textmodifier.BLEND_LIGHTEN
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const blendLayer = t.layers.add({ fontSize, blendMode: t.BLEND_LIGHTEN });
const labelLayer = t.layers.add({ fontSize });
let useLighten = true;

t.mousePressed(() => {
	useLighten = !useLighten;
});
t.keyPressed((event) => {
	if (event.key === ' ') useLighten = !useLighten;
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
	const halfW = Math.ceil(cols / 2) + 1;
	const safeTop = -Math.floor(rows / 2) + 11;
	const bottom = Math.ceil(rows / 2);
	const moonY = safeTop + Math.max(4, Math.floor((rows - 11) * 0.3));
	const moonD = Math.max(6, Math.min(10, Math.floor((rows - 11) * 0.44)));
	const ridgeY = safeTop + Math.floor((rows - 11) * 0.5);
	t.background(18, 14, 38);
	// Bright pale-yellow moon exceeds every channel of the aurora ribbons.
	setPen('O', [255, 250, 215], [245, 240, 200]);
	t.push();
	t.translate(0, moonY);
	t.ellipse(moonD, moonD);
	t.pop();
	// Dark jagged mountain peaks stay below both aurora ribbons in brightness.
	setPen('^', [46, 40, 82], [26, 22, 50]);
	t.triangle(-halfW, bottom, -Math.round(halfW * 0.4), ridgeY - 3, Math.round(halfW * 0.25), bottom);
	t.triangle(-Math.round(halfW * 0.1), bottom, Math.round(halfW * 0.45), ridgeY - 4, halfW, bottom);
	setPen('#', [30, 32, 60], [14, 14, 32]);
	t.triangle(-halfW, bottom, Math.round(halfW * 0.1), ridgeY + 2, halfW, bottom);
});

blendLayer.draw(() => {
	const { cols, rows } = blendLayer.grid;
	const safeTop = -Math.floor(rows / 2) + 11;
	const moonY = safeTop + Math.max(4, Math.floor((rows - 11) * 0.3));
	const halfSpan = Math.max(7, Math.floor(cols * 0.32));
	const driftX = Math.round(Math.sin(t.secs * 0.75) * Math.max(4, Math.floor(cols * 0.18)));
	t.clear();
	blendLayer.blendMode(useLighten ? t.BLEND_LIGHTEN : t.BLEND_NORMAL);
	for (let x = driftX - halfSpan; x <= driftX + halfSpan; x++) {
		const emeraldY = Math.max(safeTop + 1, moonY + Math.round(Math.sin(x * 0.16 - t.secs * 1.4) * 2.5));
		drawRect(x, emeraldY, 1, 3, '~', [85, 225, 165], [45, 195, 130]);
		const roseY = Math.max(safeTop + 1, moonY + 4 + Math.round(Math.cos(x * 0.14 - t.secs * 1.1) * 2.5));
		drawRect(x, roseY, 1, 3, '~', [225, 120, 185], [195, 85, 150]);
	}
});

labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const lines = [
		['TEXTMODIFIER.BLEND_LIGHTEN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: KEEP MAX(BASE, BLEND)', [140, 210, 255]],
		['Aurora lights peaks, hides on moon.', [140, 160, 190]],
		[`MODE: ${useLighten ? 'BLEND_LIGHTEN' : 'BLEND_NORMAL'}`, [140, 255, 200]],
		['CLICK/SPACE: TOGGLE BLEND MODE', [255, 200, 80]],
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
