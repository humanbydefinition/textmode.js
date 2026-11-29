/**
 * @title Textmodifier.map
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const RAMP = '.:-=+*#%@';
let pointerRaw = 50;
let maxBarHeight = 10;
let barHeight = 6;
let barGlyph = '+';

t.draw(() => {
	t.background(8, 12, 20);
	const { cols, rows } = t.grid;
	const railHalf = Math.max(10, Math.floor(cols * 0.4));
	const railY = Math.round(5.5 - Math.max(10, rows - 15) * 0.36);
	const baseY = Math.round(5.5 + Math.max(10, rows - 15) * 0.44);
	maxBarHeight = Math.max(4, baseY - railY - 3);
	// The pointer gives one 0..100 value; rail, guide, and bars reuse it.
	const pointerX = Number.isFinite(t.mouse.x) ? t.mouse.x : t.cos(t.frameCount * 0.05) * railHalf;
	pointerRaw = t.constrain(t.map(pointerX, -railHalf, railHalf, 0, 100), 0, 100);
	const cursorX = t.map(pointerRaw, 0, 100, -railHalf, railHalf);
	const level = t.map(pointerRaw, 0, 100, 0, 1);
	barHeight = t.map(level, 0, 1, 2, maxBarHeight);
	barGlyph = RAMP[Math.round(t.map(level, 0, 1, 0, RAMP.length - 1))];
	t.char('-');
	t.charColor(75, 105, 150);
	t.line(-railHalf, railY, railHalf, railY);
	t.line(-railHalf, baseY - barHeight, railHalf, baseY - barHeight);
	t.charColor(135, 175, 225);
	for (const x of [-railHalf, 0, railHalf]) t.print('|', x, railY);
	t.charColor(255, 210, 90);
	t.print('v', Math.round(cursorX), railY - 1);

	// Each bar's level drives its height, glyph, and color.
	for (let x = -railHalf; x <= railHalf; x += 3) {
		const focus = Math.max(0, 1 - Math.abs(x - cursorX) / Math.max(6, railHalf * 0.65));
		const ripple = 0.14 * (0.5 + 0.5 * Math.sin(t.frameCount * 0.08 - x * 0.3));
		const barLevel = t.constrain(focus * 0.86 + ripple, 0, 1);
		const height = t.map(barLevel, 0, 1, 2, maxBarHeight);
		const glyph = RAMP[Math.round(t.map(barLevel, 0, 1, 0, RAMP.length - 1))];
		const red = Math.round(t.map(barLevel, 0, 1, 55, 255));
		const green = Math.round(t.map(barLevel, 0, 1, 130, 235));
		const blue = Math.round(t.map(barLevel, 0, 1, 220, 110));
		t.push();
		t.translate(x, baseY - height / 2);
		t.char(glyph);
		t.charColor(red, green, blue);
		t.rect(2, height);
		t.pop();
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
	drawLabel([
		['TEXTMODIFIER.MAP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['t.map(value, a1, b1, a2, b2)', [140, 210, 255]],
		['One input, remapped into many ranges.', [140, 160, 190]],
		[`IN ${pointerRaw.toFixed(0)}  H ${barHeight.toFixed(1)}  '${barGlyph}'`, [140, 255, 200]],
		[`RANGE 0..100 -> 2..${maxBarHeight}`, [140, 255, 200]],
		['Move pointer left/right to remap', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
