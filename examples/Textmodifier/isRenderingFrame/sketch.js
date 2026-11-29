/**
 * @title Textmodifier.isRenderingFrame
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const drawRail = [];
const rafRail = [];
let inDraw = false;
let outsideDraw = false;
let paused = false;

function pushSample(list, value) {
	if (paused) return;
	list.push(value ? 1 : 0);
	if (list.length > 120) list.shift();
}
function sampleOutsideDraw() {
	if (t.isDisposed) return;
	outsideDraw = t.isRenderingFrame;
	pushSample(rafRail, outsideDraw);
	requestAnimationFrame(sampleOutsideDraw);
}
requestAnimationFrame(sampleOutsideDraw);

t.mouseClicked(() => (paused = !paused));
t.keyPressed((e) => (e.key === ' ' || e.key === 'ArrowRight') && (paused = !paused));

function paintCell(x, y, ch, fg, bg) {
	t.charColor(fg[0], fg[1], fg[2]);
	t.cellColor(bg[0], bg[1], bg[2]);
	t.print(ch, x, y, { markup: false });
}

t.draw(() => {
	t.background(8, 12, 16);
	inDraw = t.isRenderingFrame;
	// Alternate pulse width on active draw frames so live scroll is visible.
	pushSample(drawRail, inDraw && Math.floor(t.frameCount / 3) % 2 === 0);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const midY = Math.round((safeTop + Math.floor((t.grid.rows - 1) / 2)) / 2);
	const scopeW = Math.min(44, Math.max(24, t.grid.cols - 4));
	const scopeLeft = -Math.floor(scopeW / 2);
	const ch1Y = midY - 3;
	const ch2Y = midY + 2;

	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(12, 18, 26);
	t.translate(scopeLeft + (scopeW - 1) / 2, midY - 0.5);
	t.rect(scopeW + 2, 10);
	t.resetMatrix();

	paintCell(scopeLeft, ch1Y - 1, `CH1 draw(): ${String(inDraw).toUpperCase()}`, [100, 255, 175], [14, 34, 26]);
	paintCell(scopeLeft, ch2Y - 1, `CH2 rAF():  ${String(outsideDraw).toUpperCase()}`, [110, 165, 225], [14, 22, 34]);
	const tag = paused ? '[PAUSED]' : '[SCROLL]';
	paintCell(scopeLeft + scopeW - tag.length, ch1Y - 1, tag, [255, 200, 80], [16, 24, 34]);

	for (let col = 0; col < scopeW; col++) {
		const x = scopeLeft + col;
		const high = drawRail[drawRail.length - scopeW + col] === 1;
		paintCell(x, ch1Y, high ? '#' : ' ', [100, 255, 175], high ? [18, 62, 42] : [10, 16, 22]);
		paintCell(x, ch1Y + 1, high ? '|' : '_', [70, 185, 130], [10, 16, 22]);
		const rHigh = rafRail[rafRail.length - scopeW + col] === 1;
		paintCell(x, ch2Y, rHigh ? '#' : col % 4 === 0 ? '.' : ' ', [85, 130, 185], [10, 16, 22]);
		paintCell(x, ch2Y + 1, rHigh ? '|' : '_', [95, 145, 210], [12, 20, 32]);
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.ISRENDERINGFRAME', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ACTIVE RENDER-PASS FLAG', [140, 210, 255]],
		['True in draw(); false outside draw.', [140, 160, 190]],
		[`DRAW:${inDraw}  RAF:${outsideDraw}  ${paused ? 'PAUSE' : 'LIVE'}`, [140, 255, 200]],
		['CLICK OR SPACE: PAUSE / RESUME', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let r = 0; r < rows.length + 2; r++) t.print(' '.repeat(38), left + 2, top + 2 + r);
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
