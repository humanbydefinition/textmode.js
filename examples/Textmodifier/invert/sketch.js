/**
 * @title Textmodifier.invert
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const MODES = ['RIGHT ONLY', 'ALL INVERT', 'LEFT ONLY', 'NONE'];
let modeIndex = 0;

function cycleMode() {
	modeIndex = (modeIndex + 1) % MODES.length;
}
t.mouseClicked(cycleMode);
t.keyPressed((event) => {
	if (event.key === ' ') cycleMode();
});
function drawCrest(centerX, topY, inverted, scanRow) {
	t.cellColor(24, 48, 72);
	t.charColor(245, 236, 210);
	t.invert(inverted);
	for (let row = 0; row < 10; row++) {
		let line = '';
		for (let col = 0; col < 14; col++) {
			const dist = Math.abs(col - 6.5) + Math.abs(row - 4.5) * 1.4;
			if (row === scanRow) line += '=';
			else if (dist < 4) line += '#';
			else if (dist < 7) line += '+';
			else line += ':';
		}
		t.print(line, centerX - 7, topY + row);
	}
	t.invert(false);
	t.cellColor(12, 14, 20);
	t.charColor(inverted ? 255 : 140, inverted ? 200 : 210, inverted ? 80 : 255);
	t.print(inverted ? '[ INVERT: TRUE  ]' : '[ INVERT: FALSE ]', centerX - 8, topY + 11);
}
t.draw(() => {
	t.background(12, 14, 20);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const scanRow = Math.floor(t.frameCount * 0.16) % 10;
	const invertLeft = modeIndex === 1 || modeIndex === 2;
	const invertRight = modeIndex === 0 || modeIndex === 1;
	drawCrest(-10, safeTop + 2, invertLeft, scanRow);
	drawCrest(10, safeTop + 2, invertRight, scanRow);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.INVERT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SPLIT LITHOGRAPH PROOF', [140, 210, 255]],
		['invert() swaps glyph and cell colors.', [140, 160, 190]],
		['INVERT REGION: ' + MODES[modeIndex], [140, 255, 200]],
		['CLICK OR SPACE: CYCLE PROOF MODE', [255, 200, 80]],
	];
	t.clear();
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	for (let index = 0; index < rows.length; index++) {
		t.charColor(...rows[index][1]);
		t.print(rows[index][0], left + 3, top + 3 + index);
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(cellSize());
	for (const layer of t.layers.all) layer.fontSize(cellSize());
});
