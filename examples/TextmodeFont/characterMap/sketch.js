/**
 * @title TextmodeFont.characterMap
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const PHRASES = ['CQ CQ TEXTMODE', 'ATLAS MAP READY', 'SIGNAL DECODED'];
let phraseIndex = 0;
let tape = PHRASES[0];
let cursor = 0;

function cyclePhrase() {
	phraseIndex = (phraseIndex + 1) % PHRASES.length;
	tape = PHRASES[phraseIndex];
	cursor = 0;
}
t.keyTyped((e) => {
	if (e.key.length === 1 && e.key !== ' ') {
		tape = (tape + e.key).slice(-16);
		cursor = tape.length - 1;
	}
});
t.keyPressed((e) => e.key === ' ' && cyclePhrase());
t.mouseClicked(cyclePhrase);

t.draw(() => {
	t.background(16, 18, 22);
	if (t.frameCount % 28 === 0) cursor = (cursor + 1) % tape.length;
	const { cols, rows } = t.grid;
	const ribbonTop = -Math.floor(rows / 2) + 11;
	const boardW = Math.min(38, cols - 4);
	const boardLeft = -Math.floor(boardW / 2);
	const vis = Math.min(tape.length, Math.floor((boardW - 2) / 2));
	const scrollStart = Math.max(0, Math.min(tape.length - vis, cursor - Math.floor(vis / 2)));

	t.printAlign('left', 'top');
	t.cellColor(26, 30, 36);
	t.print(' '.repeat(boardW), boardLeft, ribbonTop);
	for (let i = 0; i < vis; i++) {
		const head = scrollStart + i === cursor;
		t.charColor(head ? 16 : 238, head ? 18 : 232, head ? 22 : 218);
		t.cellColor(head ? 255 : 26, head ? 190 : 30, head ? 75 : 36);
		t.print(tape[scrollStart + i], boardLeft + 1 + i * 2, ribbonTop, { markup: false });
	}
	t.charColor(255, 190, 75);
	t.cellColor(16, 18, 22);
	t.print('^', boardLeft + 1 + (cursor - scrollStart) * 2, ribbonTop + 1);

	const ledgerRows = Math.max(3, Math.min(5, rows - 16));
	const winStart = Math.max(0, Math.min(tape.length - ledgerRows, cursor - Math.floor(ledgerRows / 2)));
	for (let r = 0; r < ledgerRows && winStart + r < tape.length; r++) {
		const ch = tape[winStart + r];
		const entry = t.font.characterMap.get(ch);
		const color = entry ? entry.color : [0, 0, 0];
		const hex = entry ? entry.unicode.toString(16).toUpperCase().padStart(4, '0') : '----';
		const head = winStart + r === cursor;
		const rowY = ribbonTop + 3 + r;
		const rowText = ` [${ch}] U+${hex} (${color[0].toFixed(2)},${color[1].toFixed(2)})`.padEnd(boardW - 5);
		t.cellColor(head ? 42 : 22, head ? 36 : 25, head ? 22 : 30);
		t.charColor(head ? 255 : 80, head ? 190 : 225, head ? 75 : 155);
		t.print(head ? ' >' : ' *', boardLeft, rowY);
		t.charColor(238, 232, 218);
		t.print(rowText, boardLeft + 2, rowY, { markup: false });
		t.cellColor(color[0] * 255, color[1] * 255, color[2] * 255);
		t.print('   ', boardLeft + boardW - 3, rowY);
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const ch = tape[cursor] || ' ';
	const entry = t.font.characterMap.get(ch);
	const hex = entry ? entry.unicode.toString(16).toUpperCase().padStart(4, '0') : '----';
	const c = entry ? entry.color : [0, 0, 0];
	const rows = [
		['TEXTMODEFONT.CHARACTERMAP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CHAR-TO-GLYPH LOOKUP MAP', [140, 210, 255]],
		['characterMap.get(ch) reads RGB key.', [140, 160, 190]],
		[`HEAD '${ch}' U+${hex} (${c[0].toFixed(2)},${c[1].toFixed(2)},0)`, [140, 255, 200]],
		['TYPE KEY: APPEND | CLICK/SPACE: PHRASE', [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	for (let r = 0; r < rows.length + 2; r++) t.print(' '.repeat(width), left + 2, top + 2 + r);
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
