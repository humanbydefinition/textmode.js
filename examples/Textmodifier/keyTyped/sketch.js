/**
 * @title Textmodifier.keyTyped
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [headline, typedCount, lastTyped, strikeFrames] = ['OPENING NIGHT ', 0, 'NONE', 0];
// Fires only for printable character keys; Shift, Ctrl, and Arrows are ignored.
t.keyTyped((data) => {
	typedCount += 1;
	lastTyped = data.key === ' ' ? 'SPACE' : data.key;
	headline = (headline + data.key).slice(-40);
	strikeFrames = 10;
});
// Backspace is non-printable, so handle erasing in keyPressed.
t.keyPressed((data) => data.key === 'Backspace' && headline.length > 0 && (headline = headline.slice(0, -1)));
function drawBulb(x, y, phase) {
	const lit = Math.abs(x + y - phase) % 3 === 0;
	t.cellColor(lit ? 68 : 38, lit ? 22 : 14, lit ? 34 : 24);
	t.charColor(lit ? 255 : 155, lit ? 220 : 90, lit ? 95 : 45);
	t.print(lit ? 'o' : '.', x, y);
}
t.draw(() => {
	t.background(18, 10, 16);
	if (strikeFrames > 0) strikeFrames -= 1;
	const [left, bottom] = [-Math.floor(t.grid.cols / 2), Math.floor((t.grid.rows - 1) / 2)];
	const [right, mTop] = [left + t.grid.cols - 1, -Math.floor(t.grid.rows / 2) + 11];
	const [mBot, mLeft, phase] = [Math.min(mTop + 5, bottom - 4), left + 2, Math.floor(t.secs * 6)];
	const innerW = Math.max(8, right - mLeft - 3);
	t.printAlign('left', 'middle');
	for (let x = mLeft; x <= mLeft + innerW + 1; x++) {
		drawBulb(x, mTop, phase);
		drawBulb(x, mBot, phase);
	}
	for (let y = mTop + 1; y < mBot; y++) {
		const isBanner = y === mTop + 1;
		t.cellColor(isBanner ? 38 : 246, isBanner ? 14 : 232, isBanner ? 26 : 198);
		t.charColor(255, 105, 155);
		t.print(isBanner ? 'TONIGHT AT THE MARQUEE'.padEnd(innerW).slice(0, innerW) : ' '.repeat(innerW), mLeft + 1, y);
		drawBulb(mLeft, y, phase);
		drawBulb(mLeft + innerW + 1, y, phase);
	}
	const [textY, shown] = [Math.floor((mTop + 2 + mBot - 1) / 2), headline.slice(-Math.max(4, innerW - 4))];
	t.cellColor(246, 232, 198);
	t.charColor(28, 14, 22);
	t.print(shown, mLeft + 2, textY, { markup: false });
	const lit = strikeFrames > 0 || Math.floor(t.secs * 3) % 2 === 0;
	t.cellColor(strikeFrames > 0 ? 255 : 246, strikeFrames > 0 ? 195 : 232, strikeFrames > 0 ? 85 : 198);
	t.charColor(strikeFrames > 0 ? 40 : 215, strikeFrames > 0 ? 18 : 65, strikeFrames > 0 ? 28 : 115);
	t.print(lit ? '#' : '_', mLeft + 2 + shown.length, textY);
	for (let x = left; x <= right; x++) {
		const fold = Math.sin(x * 0.65 + t.secs * 1.4);
		t.cellColor(Math.round(38 + fold * 16), 10, 18);
		t.charColor(Math.round(135 + fold * 45), 32, 58);
		for (let y = mBot + 1; y < bottom; y++) t.print(fold > 0.35 ? '|' : ':', x, y);
		t.cellColor(28, 12, 20);
		t.charColor(255, 215, 95);
		t.print(Math.abs(x) % 4 === 0 ? '^' : '_', x, bottom);
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const rows = [
		['TEXTMODIFIER.KEYTYPED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PRINTABLE KEY INPUT', [140, 210, 255]],
		['Ignores Shift, Ctrl, and Arrows.', [140, 160, 190]],
		[`TYPED: ${Math.min(typedCount, 9999)} | KEY: ${lastTyped}`, [140, 255, 200]],
		['TYPE LETTERS OR SPACE (BKSP ERASES)', [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	labelLayer.fontSize(getFontSize());
});
