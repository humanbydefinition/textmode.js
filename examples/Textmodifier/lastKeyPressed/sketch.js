/**
 * @title Textmodifier.lastKeyPressed
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });

const PIPE_COUNT = 16;
let trackedKey = null;
let resonance = 0;

function formatKeyName(rawKey) {
	if (rawKey === null) return 'NONE';
	if (rawKey === ' ') return 'SPACE';
	return rawKey.toUpperCase().slice(0, 12);
}

t.draw(() => {
	t.background(12, 13, 20);
	// Poll t.lastKeyPressed directly; it keeps the latest key name after release.
	const currentKey = t.lastKeyPressed;
	if (currentKey !== trackedKey) {
		trackedKey = currentKey;
		resonance = 1;
	}
	resonance = Math.max(0, resonance - 0.025);
	const activePipe = currentKey === null ? -1 : (currentKey.charCodeAt(0) * 3 + currentKey.length) % PIPE_COUNT;
	const energy = currentKey !== null && t.isKeyPressed(currentKey) ? 1 : resonance;
	const left = -Math.floor(t.grid.cols / 2);
	const right = left + t.grid.cols - 1;
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const baseY = Math.floor((t.grid.rows - 1) / 2) - 3;
	const maxHeight = Math.max(5, baseY - safeTop);

	t.printAlign('center', 'middle');
	for (let i = 0; i < PIPE_COUNT; i++) {
		const pipeX = Math.round(left + 3 + (i / (PIPE_COUNT - 1)) * (t.grid.cols - 7));
		const pipeTop = baseY - Math.max(4, Math.round(maxHeight * (0.45 + 0.55 * (Math.abs(i - 7.5) / 7.5))));
		const isLit = i === activePipe && energy > 0.05;
		for (let y = pipeTop; y <= baseY; y++) {
			const wave = Math.sin(t.secs * 2.5 + i * 0.5 - y * 0.35);
			let glyph = '|';
			if (y === pipeTop) glyph = '^';
			else if (y === baseY - 1) glyph = '=';
			else if (isLit && wave > 0.15) glyph = '*';
			t.cellColor(isLit ? 16 : 22, isLit ? 46 : 24, isLit ? 64 : 36);
			const shade = Math.round(125 + wave * 28);
			t.charColor(isLit ? 95 : shade, isLit ? 235 : shade + 12, isLit ? 255 : shade + 40);
			t.print(glyph, pipeX, y);
		}
	}

	t.cellColor(28, 24, 34);
	t.charColor(185, 150, 85);
	t.print('='.repeat(Math.max(4, t.grid.cols - 4)), 0, baseY + 1);
	t.cellColor(38, 28, 48);
	t.charColor(255, 220, 120);
	t.print(` [ ${formatKeyName(currentKey)} ] `, 0, baseY + 1, { markup: false });

	t.cellColor(12, 13, 20);
	t.charColor(energy > 0.1 ? 95 : 75, energy > 0.1 ? 235 : 130, energy > 0.1 ? 255 : 185);
	for (let x = left + 2; x <= right - 2; x++) {
		const ripple = Math.sin(x * 0.35 - t.secs * 4) + energy * Math.cos(x * 0.5 + t.secs * 9);
		let glyph = '-';
		if (ripple > 0.55) glyph = '^';
		else if (ripple > -0.2) glyph = '~';
		t.print(glyph, x, baseY + 2);
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.LASTKEYPRESSED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LATEST KEY-DOWN MEMORY', [140, 210, 255]],
		['Remembers Shift, Arrows, or letters.', [140, 160, 190]],
		[`LAST KEY: ${formatKeyName(t.lastKeyPressed)}`, [140, 255, 200]],
		['PRESS ANY KEY TO SOUND A PIPE', [255, 200, 80]],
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
