/**
 * @title TextmodeSource.cellColorMode
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const canvasArt = Object.assign(document.createElement('canvas'), { width: 128, height: 64 });
const ctx = canvasArt.getContext('2d');
const sampledTex = t.createTexture(canvasArt).characters(' .:-=+*#%@').charColorMode('fixed').charColor(245, 248, 255);
const fixedTex = t.createTexture(canvasArt).characters(' .:-=+*#%@').charColorMode('fixed').charColor(245, 248, 255);
const state = { fixedTint: 0 };

sampledTex.cellColorMode('sampled');
fixedTex.cellColorMode('fixed');

function swapTint() {
	state.fixedTint = (state.fixedTint + 1) % 2;
}
t.mouseClicked(swapTint);
t.keyPressed((event) => {
	if (event.key === ' ') swapTint();
});

function paintSpectrum(shift) {
	for (let band = 0; band < 8; band++) {
		const hue = (band * 40 + shift) % 360;
		ctx.fillStyle = `hsl(${hue}, 82%, 45%)`;
		ctx.fillRect(0, band * 8, 128, 8);
	}
	const barX = (shift * 2) % 128;
	ctx.fillStyle = '#ffffff';
	ctx.fillRect(barX, 0, 14, 64);
}

t.draw(() => {
	t.background(10, 14, 24);
	paintSpectrum(Math.floor(t.frameCount * 1.4));
	if (state.fixedTint === 0) fixedTex.cellColor(58, 18, 66);
	else fixedTex.cellColor(18, 56, 72);
	const topRow = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	t.printAlign('left', 'top');
	t.charColor(85, 225, 255);
	t.cellColor(10, 14, 24);
	t.print('SAMPLED CELL', -15, topRow);
	t.charColor(245, 95, 185);
	t.print('FIXED CELL', 4, topRow);
	t.push();
	t.translate(-9, topRow + 6);
	t.image(sampledTex, 15, 10);
	t.translate(18, 0);
	t.image(fixedTex, 15, 10);
	t.pop();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const tint = state.fixedTint === 0 ? 'MAGENTA' : 'CYAN';
	const rows = [
		['TEXTMODESOURCE.CELLCOLORMODE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SAMPLED VS FIXED CELLS', [140, 210, 255]],
		['sampled reads texture; fixed locks.', [140, 160, 190]],
		[`LEFT: SAMPLED | RIGHT: FIXED (${tint})`, [140, 255, 200]],
		['CLICK OR SPACE: SWAP FIXED TINT', [255, 200, 80]],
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
