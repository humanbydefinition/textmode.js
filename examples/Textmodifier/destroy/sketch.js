/**
 * @title Textmodifier.destroy
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const stages = ['ARMED', 'CHECK', 'READY', 'STANDBY'];
let stageIndex = 0;
let sweepCol = -1;

t.mouseClicked(() => {
	stageIndex = (stageIndex + 1) % stages.length;
});
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') {
		stageIndex = (stageIndex + 1) % stages.length;
	} else if (data.key.toLowerCase() === 'd' && sweepCol < 0) {
		sweepCol = 0;
	}
});

t.draw(() => {
	t.background(20, 10, 12);
	if (sweepCol >= 0) sweepCol += 0.45;
	const top = -Math.floor(t.grid.rows / 2);
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const bayTop = Math.max(top + 13, -3);
	const bayHeight = Math.max(6, Math.min(10, bottom - bayTop - 2));

	t.printAlign('center', 'middle');
	for (let col = 0; col < 12; col++) {
		const x = -17 + col * 3;
		const cleared = sweepCol >= 0 && col < Math.floor(sweepCol);
		const pulseRow = (Math.floor(t.frameCount * 0.45) + col * (stageIndex + 2)) % bayHeight;
		for (let row = 0; row < bayHeight; row++) {
			const isSpark = sweepCol >= 0 && col === Math.floor(sweepCol);
			const isNode = !cleared && !isSpark && row === pulseRow;
			t.cellColor(isNode ? 88 : 34, isNode ? 34 : 14, isNode ? 14 : 16);
			t.charColor(isNode || isSpark ? 255 : 185, isNode ? 215 : 85, isNode ? 95 : 85);
			let glyph = ' | ';
			if (cleared) glyph = ' . ';
			else if (isSpark) glyph = '!#!';
			else if (isNode) glyph = '[*]';
			t.print(glyph, x, bayTop + row, { markup: false });
		}
	}
	t.cellColor(42, 16, 20);
	t.charColor(255, 205, 110);
	t.print(`[ BAY: ${stages[stageIndex]} ]`, 0, bayTop + bayHeight + 1, { markup: false });
	// destroy() runs after the final sweep clears all circuit columns.
	if (sweepCol >= 12 && !t.isDisposed) t.destroy();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		{ text: 'TEXTMODIFIER.DESTROY', color: [120, 240, 180] },
		{ text: '------------------------------------', color: [70, 100, 140] },
		{ text: 'CONCEPT: INSTANCE TEARDOWN SWEEP', color: [140, 210, 255] },
		{ text: 'destroy() shuts down and frees canvas.', color: [140, 160, 190] },
		{ text: `STAGE: ${stages[stageIndex]}  SWEEP: ${sweepCol >= 0 ? 'ACTIVE' : 'IDLE'}`, color: [140, 255, 200] },
		{ text: 'CLICK/SPACE: STAGE | D: DESTROY', color: [255, 200, 80] },
	];
	const boxWidth = Math.max(...rows.map((row) => row.text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (boxWidth - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(boxWidth, rows.length + 2);
	t.pop();
	let rowY = top + 3;
	for (const row of rows) {
		t.charColor(row.color[0], row.color[1], row.color[2]);
		t.print(row.text, left + 3, rowY++, { markup: false });
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
