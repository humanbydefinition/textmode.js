/**
 * @title Textmodifier.noLoop
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
t.mouseClicked(() => {
	// noLoop() halts automatic frames; the next click calls loop() again.
	if (t.isLooping()) {
		t.noLoop();
		t.redraw();
	} else {
		t.loop();
	}
});

t.draw(() => {
	const running = t.isLooping();
	t.background(14, 8, 20);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.04;
	const activeGlyphs = '@#Oo. ';
	const frozenGlyphs = '+x:.';
	const glyphs = running ? activeGlyphs : frozenGlyphs;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			// Radial bands around the center form the coral pattern.
			const distance = Math.hypot(x, y);
			const angle = Math.atan2(y, x);
			const coral = Math.sin(distance * 0.3 - time) * Math.cos(angle * 5 + time);
			const level = (coral + 1) * 0.5;
			const glyphIndex = Math.min(glyphs.length - 1, Math.floor(level * glyphs.length));
			t.push();
			t.translate(x, y);
			if (running) {
				t.charColor(140, 60, 200);
				t.cellColor(28, 12, 40);
			} else {
				t.charColor(200, 240, 255);
				t.cellColor(20, 30, 45);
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
	const hint = running ? 'Click to halt the loop.' : 'Click again to resume the loop.';
	drawLabel([
		['TEXTMODIFIER.NOLOOP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RADIAL CORAL BANDS', [140, 210, 255]],
		['noLoop() halts automatic draw calls.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`ISLOOPING: ${running}`, [140, 255, 200]],
		[`FRAME: ${t.frameCount % 100000}`, [140, 255, 200]],
		[hint, running ? [255, 200, 80] : [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
	if (!t.isLooping()) t.redraw();
});
