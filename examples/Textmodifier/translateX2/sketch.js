/**
 * @title Textmodifier.translateX2
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const RAMP = ' .:-=+*#%@';
const MAX_SHIFT = 8;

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

t.draw(() => {
	t.background(6, 10, 24);
	const left = -Math.floor((t.grid.cols - 1) / 2);
	const right = left + t.grid.cols - 1;
	const top = -Math.floor(t.grid.rows / 2);
	const bottom = top + t.grid.rows - 1;
	const time = t.frameCount * 0.05;

	for (let y = top; y <= bottom; y++) {
		const shift = Math.sin(time * 1.6 + y * 0.25) * MAX_SHIFT;
		for (let x = left; x <= right; x++) {
			const wave = Math.sin((x + shift) * 0.2 + time);
			const brightness = (wave + 1) * 0.5;
			const glyph = RAMP[Math.floor(brightness * (RAMP.length - 1))];

			// Orange curtain: the featured call slides this pass along X only.
			t.push();
			t.translate(0, y);
			t.translateX(shift);
			t.translate(x, 0);
			t.char(glyph);
			t.charColor(255 - brightness * 80, 140 + brightness * 100, 100 + brightness * 120);
			t.cellColor(24 + brightness * 14, 10 + brightness * 12, 6 + brightness * 10);
			t.point();
			t.pop();

			// Teal curtain: the same offset mirrored, so the passes interlace.
			t.push();
			t.translate(0, y);
			t.translateX(-shift);
			t.translate(x, 0);
			t.char(glyph);
			t.charColor(100 + brightness * 120, 240 - brightness * 80, 180 + brightness * 75);
			t.cellColor(6 + brightness * 10, 20 + brightness * 14, 12 + brightness * 12);
			t.point();
			t.pop();
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TRANSLATEX2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: TWO CURTAINS SHEARING', [140, 210, 255]],
		['t.translateX(dx) slides both passes,', [140, 160, 190]],
		['one opposite the other, X only.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SHIFT: +/-${MAX_SHIFT} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
