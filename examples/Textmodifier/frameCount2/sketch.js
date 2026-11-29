/**
 * @title Textmodifier.frameCount2
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const MAX_FRAME = 120;
let autoLoop = true;

t.mouseClicked(() => {
	t.frameCount = 0;
});
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'r' || event.key === 'R') t.frameCount = 0;
	if (event.key === 'ArrowLeft') autoLoop = !autoLoop;
});

t.draw(() => {
	t.background(14, 16, 26);
	if (autoLoop && t.frameCount > MAX_FRAME) t.frameCount = 0;
	const frame = Math.min(MAX_FRAME, t.frameCount);
	const stageY = Math.max(-Math.floor(t.grid.rows / 2) + 18, 4);
	const spanX = Math.min(32, Math.max(16, t.grid.cols - 10));
	const halfSpan = Math.floor(spanX / 2);
	t.printAlign('center', 'middle');
	t.cellColor(14, 16, 26);

	// 8 ivory/gold dominoes along a gentle arc toppling sequentially across 0..120.
	for (let i = 0; i < 8; i++) {
		const ratio = i / 7;
		const x = Math.round(-halfSpan + ratio * spanX);
		const baseY = stageY + 1 - Math.round(Math.sin(ratio * Math.PI) * 3);
		const progress = (frame - i * 13) / 14;
		t.charColor(102, 86, 68);
		t.print('===', x, baseY + 1);
		if (progress <= 0) {
			t.charColor(244, 236, 212);
			t.print('|\n:\n|', x, baseY - 1);
			t.charColor(250, 204, 80);
			t.print(':', x, baseY - 1);
		} else if (progress < 1) {
			t.charColor(255, 212, 92);
			t.print('*\n/', x, baseY - 1);
		} else {
			t.charColor(196, 146, 78);
			t.print('__.', x + 1, baseY);
		}
	}

	// Frame scrubber bar linking t.frameCount = 0 to the chain rewind.
	const barY = Math.min(Math.floor((t.grid.rows - 1) / 2) - 1, stageY + 5);
	const filled = Math.round((frame / MAX_FRAME) * spanX);
	t.printAlign('left', 'middle');
	t.charColor(255, 204, 92);
	t.print('='.repeat(filled) + '@', -halfSpan, barY);
	t.charColor(68, 80, 108);
	t.print('-'.repeat(spanX - filled), -halfSpan + filled + 1, barY);
});

labelLayer.draw(() => {
	const frame = String(Math.min(MAX_FRAME, t.frameCount)).padStart(3, '0');
	const rows = [
		['TEXTMODIFIER.FRAMECOUNT2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RESET FRAMECOUNT SEQUENCE', [140, 210, 255]],
		['Set t.frameCount = 0 to replay chain.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`FRAME: ${frame}/120  MODE: ${autoLoop ? 'AUTO' : 'HOLD'}`, [140, 255, 200]],
		['CLICK/SPACE/R: REWIND  LEFT: LOOP', [255, 200, 80]],
	];
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const boxW = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxW - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxW, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], index) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
