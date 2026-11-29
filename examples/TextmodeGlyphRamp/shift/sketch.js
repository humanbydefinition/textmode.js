/**
 * @title TextmodeGlyphRamp.shift
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const baseRamp = t.createGlyphRamp(' .:-=+*#%@');
let shiftOffset = 2;
let autoRatchet = true;

function stepOffset(delta, wrap) {
	autoRatchet = false;
	shiftOffset = wrap ? ((shiftOffset + delta + 13) % 9) - 4 : t.constrain(shiftOffset + delta, -4, 4);
}
t.mousePressed((d) => stepOffset(d.position.x < 0 ? -1 : 1, true));
t.touchStarted((d) => stepOffset(d.touch.x < 0 ? -1 : 1, true));
t.keyPressed((d) => {
	if (d.key === 'ArrowLeft') stepOffset(-1, false);
	if (d.key === 'ArrowRight') stepOffset(1, false);
	if (d.key === ' ') autoRatchet = true;
});

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(rows[i][1][0], rows[i][1][1], rows[i][1][2]);
		t.print(rows[i][0], left + 3, top + 3 + i);
	}
}

t.draw(() => {
	t.background(18, 12, 8);
	t.printAlign('left', 'top');
	if (autoRatchet && t.frameCount % 45 === 44) shiftOffset = shiftOffset >= 4 ? -4 : shiftOffset + 1;
	const shifted = baseRamp.shift(shiftOffset);
	const { cols, rows } = t.grid;
	const rackX = (cols >= 76 ? Math.floor(cols * 0.25) : 0) - 15;
	const topY = -Math.floor(rows / 2) + (cols >= 76 ? 3 : 12);
	const scanSlot = Math.floor(t.frameCount * 0.1) % baseRamp.length;
	t.cellColor(18, 12, 8);
	t.charColor(235, 185, 95);
	t.print('ORIGINAL shift(0)', rackX, topY);
	t.charColor(255, 220, 140);
	t.print(' '.repeat(scanSlot * 3) + ' ^ ', rackX, topY + 2);
	t.charColor(85, 235, 255);
	t.print(`SHIFTED  shift(${shiftOffset >= 0 ? '+' : ''}${shiftOffset})`, rackX, topY + 4);
	t.charColor(210, 215, 225);
	t.print('   ORIG            SHIFT', rackX + 2, topY + 6);
	t.charColor(235, 185, 95);
	t.cellColor(40, 28, 14);
	t.print(`[${[...baseRamp.characters].join('][')}]`, rackX, topY + 1, { markup: false });
	t.charColor(85, 235, 255);
	t.cellColor(14, 38, 48);
	t.print(`[${[...shifted.characters].join('][')}]`, rackX, topY + 3, { markup: false });

	const barHeight = Math.max(4, rows - (topY + Math.floor(rows / 2) + 8));
	for (let row = 0; row < barHeight; row++) {
		const wave = Math.sin(t.frameCount * 0.06 + row * 0.35) * 0.12;
		const level = t.constrain(1 - row / Math.max(1, barHeight - 1) + wave, 0, 1);
		t.charColor(235, 185, 95);
		t.cellColor(38, 26, 14);
		t.print(baseRamp.at(level).repeat(10), rackX + 2, topY + 7 + row);
		t.charColor(85, 235, 255);
		t.cellColor(14, 38, 48);
		t.print(shifted.at(level).repeat(10), rackX + 18, topY + 7 + row);
	}
});

labelLayer.draw(() => {
	const signed = `${shiftOffset >= 0 ? '+' : ''}${shiftOffset}`;
	drawLabel([
		['TEXTMODEGLYPHRAMP.SHIFT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ROTATE RAMP CHARACTERS', [140, 210, 255]],
		['shift(steps) rotates ramp order.', [140, 160, 190]],
		[`SHIFT(${signed}): "${baseRamp.shift(shiftOffset).characters}"`, [140, 255, 200]],
		['CLICK OR LEFT/RIGHT | SPACE AUTO', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
