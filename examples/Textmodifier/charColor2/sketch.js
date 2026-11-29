/**
 * @title Textmodifier.charColor2
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const GAINS = [
	{ name: 'CALM', amp: 1.0 },
	{ name: 'TREMOR', amp: 1.8 },
	{ name: 'QUAKE', amp: 2.7 },
];
let gainIndex = 0;

function cycleGain(delta) {
	gainIndex = (gainIndex + delta + GAINS.length) % GAINS.length;
}
t.mousePressed(() => cycleGain(1));
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') cycleGain(1);
	if (data.key === 'ArrowLeft') cycleGain(-1);
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const boardW = Math.min(44, cols - 6);
	const traceLeft = -Math.floor(boardW / 2);
	const stylusX = traceLeft + boardW - 2;
	const spanH = Math.max(8, top + rows - 2 - safeTop);
	const gain = GAINS[gainIndex];
	const scroll = t.frameCount * 0.24;

	t.background(12, 14, 20);
	t.cellColor(12, 14, 20);
	for (let ch = 0; ch < 4; ch++) {
		const baseY = safeTop + Math.round(((ch + 0.5) / 4) * spanH);
		t.charColor(70, 95);
		for (let x = traceLeft; x <= stylusX; x += 2) t.print('.', x, baseY);
		t.charColor(180, 190);
		t.print('|', stylusX + 1, baseY);

		let prevOffset = 0;
		for (let x = traceLeft; x <= stylusX; x++) {
			const phase = x * 0.34 - scroll + ch * 1.9;
			const burst = Math.pow(0.5 + 0.5 * Math.sin(phase * 0.28 + ch), 3);
			const offset = Math.max(-2, Math.min(2, Math.round(Math.sin(phase) * gain.amp * burst)));
			const progress = (x - traceLeft) / Math.max(1, stylusX - traceLeft);
			const gray = Math.round(95 + progress * 160);
			const alpha = Math.round(45 + progress * 210);
			let glyph = '-';
			if (x === stylusX) glyph = '@';
			else if (offset > prevOffset) glyph = '\\';
			else if (offset < prevOffset) glyph = '/';
			else if (Math.abs(offset) >= 2) glyph = '*';
			t.charColor(gray, alpha);
			t.print(glyph, x, baseY + offset);
			prevOffset = offset;
		}
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const gain = GAINS[gainIndex];
	const lines = [
		['TEXTMODIFIER.CHARCOLOR2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GRAYSCALE INK + ALPHA', [140, 210, 255]],
		['charColor(gray, a) fades chalk ink.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`GAIN: ${gain.name} (${gain.amp.toFixed(1)}X)`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: SWITCH GAIN', [255, 200, 80]],
	];
	t.clear();
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 20.5, top + 6);
	t.rect(38, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	for (let row = 0; row < lines.length; row++) {
		t.charColor(...lines[row][1]);
		t.print(lines[row][0], left + 3, top + 3 + row);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
