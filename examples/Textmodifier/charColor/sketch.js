/**
 * @title Textmodifier.charColor
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const CARTRIDGES = [
	{ tag: 'RUBY', rgb: [245, 78, 108] },
	{ tag: 'EMERALD', rgb: [72, 235, 162] },
	{ tag: 'GOLD', rgb: [250, 204, 82] },
];
let cartIndex = 0;
let inkR = 245;
let inkG = 78;
let inkB = 108;

function nextCartridge() {
	cartIndex = (cartIndex + 1) % CARTRIDGES.length;
}
t.mouseClicked(nextCartridge);
t.keyPressed((event) => {
	if (event.key === ' ') nextCartridge();
});
t.draw(() => {
	t.background(10, 12, 20);
	const cart = CARTRIDGES[cartIndex];
	t.charColor(cart.rgb[0], cart.rgb[1], cart.rgb[2]);
	const ink = t.charColor();
	inkR = ink.r;
	inkG = ink.g;
	inkB = ink.b;
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const tapeW = Math.min(36, t.grid.cols - 8);
	const leftEdge = -Math.floor(tapeW / 2);
	const phrase = 'TEXTMODE INK:' + cart.tag + ' * ';
	const offset = Math.floor(t.frameCount * 0.22) % phrase.length;
	const ticker = (phrase + phrase + phrase).slice(offset, offset + tapeW - 2);
	t.cellColor(20, 24, 38);
	t.charColor(120, 140, 175);
	t.print('+' + '-'.repeat(tapeW - 2) + '+', leftEdge, safeTop + 1);
	t.print('+' + '-'.repeat(tapeW - 2) + '+', leftEdge, safeTop + 5);
	t.charColor(ink);
	t.print('|' + ticker + '|', leftEdge, safeTop + 3);
	const bars = [
		['R', ink.r, [245, 82, 108]],
		['G', ink.g, [72, 235, 162]],
		['B', ink.b, [88, 175, 255]],
	];
	const barSpan = tapeW - 8;
	const pulse = Math.floor(t.frameCount * 0.3) % Math.max(2, barSpan);
	for (let row = 0; row < bars.length; row++) {
		const fill = Math.max(1, Math.round((bars[row][1] / 255) * barSpan));
		const tint = bars[row][2];
		const rowY = safeTop + 8 + row * 2;
		t.cellColor(14, 18, 30);
		t.charColor(tint[0], tint[1], tint[2]);
		t.print(bars[row][0] + ' [' + '#'.repeat(fill) + '.'.repeat(barSpan - fill) + ']', leftEdge, rowY);
		t.print('*', leftEdge + 3 + (pulse % fill), rowY);
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const tag = CARTRIDGES[cartIndex].tag;
	const rows = [
		['TEXTMODIFIER.CHARCOLOR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: INK CARTRIDGE INSPECTOR', [140, 210, 255]],
		['charColor() reads active RGB ink.', [140, 160, 190]],
		[tag + ': ' + inkR + ', ' + inkG + ', ' + inkB, [140, 255, 200]],
		['CLICK OR SPACE: SWAP CARTRIDGE', [255, 200, 80]],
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
