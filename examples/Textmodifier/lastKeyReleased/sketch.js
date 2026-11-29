/**
 * @title Textmodifier.lastKeyReleased
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let chimeWave = 99;
let activeString = 3;

function formatKeyName(rawKey) {
	if (rawKey === null) return 'NONE';
	if (rawKey === ' ') return 'SPACE';
	return rawKey.toUpperCase().slice(0, 12);
}

// Lift the damper and start a chime wave on key-up; read t.lastKeyReleased in draw.
t.keyReleased((data) => {
	activeString = (data.key.charCodeAt(0) + data.key.length) % 7;
	chimeWave = 0;
});

t.draw(() => {
	t.background(18, 12, 14);
	chimeWave += 0.35;

	const boardTop = Math.max(11 - Math.floor(t.grid.rows / 2), -5);
	const boardBottom = Math.min(Math.floor((t.grid.rows - 1) / 2) - 2, boardTop + 12);
	const centerY = Math.floor((boardTop + boardBottom) / 2);
	const originX = (activeString - 3) * 4;

	t.printAlign('center', 'middle');
	t.cellColor(58, 30, 28);
	t.charColor(215, 165, 95);
	t.print('+---------------------------+', 0, boardTop, { markup: false });
	t.print('+---------------------------+', 0, boardBottom, { markup: false });
	for (let y = boardTop + 1; y < boardBottom; y++) {
		t.cellColor(32, 18, 20);
		t.print(' '.repeat(29), 0, y, { markup: false });
		for (let index = 0; index < 7; index++) {
			const isStruck = index === activeString && chimeWave < 12;
			let glyph = Math.sin(t.secs * 4 + index * 0.9 + y * 0.45) > 0.45 ? ':' : '|';
			if (isStruck) glyph = ')';
			t.charColor(235, 195, isStruck ? 140 : 92);
			t.print(glyph, (index - 3) * 4, y, { markup: false });
		}
		if (chimeWave >= 13) continue;
		for (let x = -12; x <= 12; x++) {
			if (Math.abs(Math.abs(x - originX) * 0.55 + Math.abs(y - centerY) - chimeWave) >= 0.75) continue;
			t.cellColor(22, 64, 54);
			t.charColor(120, 250, 200);
			t.print(chimeWave < 6 ? 'o' : '+', x, y, { markup: false });
		}
	}
	t.cellColor(82, 74, 72);
	t.charColor(225, 215, 205);
	t.print('[=== DAMPER ===]', 0, boardTop + (chimeWave < 10 ? 1 : 2), { markup: false });
	t.cellColor(24, 48, 42);
	t.charColor(140, 255, 200);
	t.print(` < ${formatKeyName(t.lastKeyReleased)} > `, 0, centerY + 1, { markup: false });
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		{ text: 'TEXTMODIFIER.LASTKEYRELEASED', color: [120, 240, 180] },
		{ text: '------------------------------------', color: [70, 100, 140] },
		{ text: 'CONCEPT: HARP DAMPER RELEASE CHIME', color: [140, 210, 255] },
		{ text: 'Holds the latest key-up name.', color: [140, 160, 190] },
		{ text: `LAST RELEASED: ${formatKeyName(t.lastKeyReleased)}`, color: [140, 255, 200] },
		{ text: 'KEYBOARD: PRESS & RELEASE KEY', color: [255, 200, 80] },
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
