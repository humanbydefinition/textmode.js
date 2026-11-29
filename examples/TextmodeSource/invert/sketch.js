/**
 * @title TextmodeSource.invert
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const canvasArt = Object.assign(document.createElement('canvas'), { width: 120, height: 80 });
const ctx = canvasArt.getContext('2d');
const sourceTex = t
	.createTexture(canvasArt)
	.characters(' .:-=+*#%@')
	.charColorMode('fixed')
	.charColor(90, 235, 245)
	.cellColorMode('fixed')
	.cellColor(10, 28, 22);
const state = { inverted: false, auto: true, lastFlip: 0 };

function toggleInvert(fromUser) {
	if (fromUser) state.auto = false;
	state.inverted = !state.inverted;
	state.lastFlip = t.frameCount;
}
t.mouseClicked(() => toggleInvert(true));
t.keyPressed((event) => {
	if (event.key === ' ') toggleInvert(true);
});

function paintBeacon(pulse) {
	ctx.fillStyle = '#081410';
	ctx.fillRect(0, 0, 120, 80);
	ctx.strokeStyle = '#ff9141';
	ctx.lineWidth = 6;
	for (let ring = 0; ring < 3; ring++) {
		const radius = 10 + ((ring * 12 + pulse) % 34);
		ctx.beginPath();
		ctx.arc(60, 40, radius, 0, Math.PI * 2);
		ctx.stroke();
	}
	ctx.fillStyle = '#ffffff';
	ctx.fillRect(50, 30, 20, 20);
}

t.draw(() => {
	t.background(8, 18, 14);
	if (state.auto && t.frameCount - state.lastFlip >= 110) toggleInvert(false);
	paintBeacon((t.frameCount * 0.6) % 34);
	sourceTex.invert(state.inverted);
	const topRow = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	t.push();
	t.translate(0, topRow + 6);
	t.image(sourceTex, 28, 12);
	t.pop();
	t.printAlign('left', 'top');
	t.charColor(state.inverted ? 255 : 90, state.inverted ? 145 : 235, state.inverted ? 65 : 245);
	t.cellColor(8, 18, 14);
	t.print(state.inverted ? '[ POLARITY: INVERTED ]' : '[ POLARITY: NORMAL ]', -11, topRow + 13);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODESOURCE.INVERT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SWAP GLYPH POLARITY', [140, 210, 255]],
		['invert(true) swaps ink and cell.', [140, 160, 190]],
		[`STATE: ${state.inverted ? 'TRUE (INVERTED)' : 'FALSE (NORMAL)'}`, [140, 255, 200]],
		['CLICK OR SPACE: FLIP POLARITY', [255, 200, 80]],
	];
	const width = Math.max(...rows.map((item) => [...item[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach((item, index) => {
		t.charColor(item[1][0], item[1][1], item[1][2]);
		t.print(item[0], left + 3, top + 3 + index, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
