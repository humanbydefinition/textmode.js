/**
 * @title Textmodifier.isLooping
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
t.mouseClicked(() => {
	if (!t.isLooping()) {
		t.loop();
		return;
	}
	// Pause, then repaint once so the frozen palette appears immediately.
	t.noLoop();
	t.redraw();
});

t.draw(() => {
	const running = t.isLooping();
	t.background(running ? 12 : 24, 16, running ? 24 : 16);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.05;
	const glyphs = running ? '/\\|-+#' : '+x:.';

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			// Two drifting centers weave a moire pattern.
			const centerA = Math.hypot(x - Math.cos(time) * 10, y - Math.sin(time) * 6);
			const centerB = Math.hypot(x + Math.cos(time) * 10, y + Math.sin(time) * 6);
			const moire = (Math.sin(centerA * 0.4) + Math.sin(centerB * 0.4)) * 0.5 + 0.5;
			const glyphIndex = Math.floor(moire * (glyphs.length - 1));
			t.push();
			t.translate(x, y);
			if (running) {
				t.charColor(60, Math.floor(180 + moire * 75), Math.floor(140 + moire * 115));
				t.cellColor(16, 28, 40);
			} else {
				t.charColor(240, 180, 60);
				t.cellColor(40, 30, 12);
			}
			t.char(glyphs[glyphIndex]);
			t.point();
			t.pop();
		}
	}
});

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

labelLayer.draw(() => {
	const running = t.isLooping();
	drawLabel([
		['TEXTMODIFIER.ISLOOPING', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LIVE LOOP STATE', [140, 210, 255]],
		['isLooping() reads the current state.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`ISLOOPING: ${running}`, [140, 255, 200]],
		['Click toggles noLoop() and loop().', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
	if (!t.isLooping()) t.redraw();
});
