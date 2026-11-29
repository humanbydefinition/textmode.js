/**
 * @title Textmodifier.BLEND_ADDITIVE
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const blendLayer = t.layers.add({ fontSize, blendMode: t.BLEND_ADDITIVE });
const labelLayer = t.layers.add({ fontSize });
let useAdditive = true;

function toggleBlend() {
	useAdditive = !useAdditive;
}
t.mousePressed(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});

function drawBox(x, y, w, h, ch, fg, bg) {
	t.char(ch);
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.push();
	t.translate(x, y);
	t.rect(w, h);
	t.pop();
}

function getStage(grid) {
	const top = -Math.floor(grid.rows / 2);
	const centerY = Math.round((top + 11 + top + grid.rows - 1) / 2);
	const radius = Math.max(5, Math.min(Math.floor(grid.cols * 0.19), Math.floor((grid.rows - 12) * 0.42)));
	return { centerY, radius, spread: Math.round(radius * 0.55) };
}

t.draw(() => {
	const { centerY, radius, spread } = getStage(t.grid);
	t.background(8, 10, 18);
	// Overlap red (left) and blue (right) cones into a magenta lens on the stage.
	for (let dy = -radius; dy <= radius; dy++) {
		for (let dx = -spread - radius; dx <= spread + radius; dx++) {
			const inRed = (dx + spread) * (dx + spread) + dy * dy <= radius * radius;
			const inBlue = (dx - spread) * (dx - spread) + dy * dy <= radius * radius;
			if (inRed && inBlue) drawBox(dx, centerY + dy, 1, 1, '*', [255, 100, 255], [220, 35, 225]);
			else if (inRed) drawBox(dx, centerY + dy, 1, 1, ':', [245, 70, 75], [215, 15, 20]);
			else if (inBlue) drawBox(dx, centerY + dy, 1, 1, '.', [75, 130, 255], [15, 35, 215]);
		}
	}
});

blendLayer.draw(() => {
	const { centerY, radius, spread } = getStage(blendLayer.grid);
	const sweepX = Math.round(Math.sin(t.secs * 0.85) * (spread + radius * 0.4));
	const sweepY = centerY + Math.round(Math.sin(t.secs * 1.7) * Math.max(2, radius * 0.35));

	t.clear();
	blendLayer.blendMode(useAdditive ? t.BLEND_ADDITIVE : t.BLEND_NORMAL);
	t.char('+');
	t.charColor(65, 255, 100);
	t.cellColor(15, 220, 25);
	t.push();
	t.translate(sweepX, sweepY);
	t.ellipse(radius * 2, radius * 2);
	t.pop();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const lines = [
		['TEXTMODIFIER.BLEND_ADDITIVE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ADD RGB LIGHT CHANNELS', [140, 210, 255]],
		['R+G=Yellow, G+B=Cyan, R+G+B=White.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`MODE: ${useAdditive ? 'BLEND_ADDITIVE' : 'BLEND_NORMAL'}`, [140, 255, 200]],
		['CLICK/SPACE: TOGGLE BLEND MODE', [255, 200, 80]],
	];
	const width = Math.max(...lines.map(([text]) => text.length)) + 2;
	const panelX = left + 2 + (width - 1) / 2;
	const panelY = top + 2 + (lines.length + 1) / 2;
	t.clear();
	drawBox(panelX, panelY, width, lines.length + 2, ' ', [6, 10, 22], [6, 10, 22]);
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
