/**
 * @title TextmodeSource.charColorMode
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const canvasArt = Object.assign(document.createElement('canvas'), { width: 128, height: 80 });
const ctx = canvasArt.getContext('2d');
const sampledInk = t.createTexture(canvasArt).characters('.:-=+*#%@').cellColorMode('fixed').cellColor(18, 20, 28);
const fixedInk = t.createTexture(canvasArt).characters('.:-=+*#%@').cellColorMode('fixed').cellColor(18, 20, 28);
const state = { goldInk: true };

sampledInk.charColorMode('sampled');
fixedInk.charColorMode('fixed');

function swapInk() {
	state.goldInk = !state.goldInk;
}
t.mouseClicked(swapInk);
t.keyPressed((event) => {
	if (event.key === ' ') swapInk();
});

function paintSunrise(phase) {
	ctx.fillStyle = '#18182a';
	ctx.fillRect(0, 0, 128, 80);
	const sunY = 42 - Math.sin(phase) * 18;
	const sunGrad = ctx.createRadialGradient(64, sunY, 4, 64, sunY, 54);
	sunGrad.addColorStop(0, '#fff4b8');
	sunGrad.addColorStop(0.5, '#ff8c42');
	sunGrad.addColorStop(1, '#4a2048');
	ctx.fillStyle = sunGrad;
	ctx.fillRect(0, 0, 128, 80);
	ctx.fillStyle = '#382a38';
	ctx.fillRect(0, 58, 128, 22);
}

t.draw(() => {
	t.background(12, 12, 16);
	paintSunrise(t.frameCount * 0.04);
	if (state.goldInk) fixedInk.charColor(255, 215, 90);
	else fixedInk.charColor(250, 244, 225);
	const topRow = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	t.printAlign('left', 'top');
	t.charColor(250, 244, 225);
	t.cellColor(12, 12, 16);
	t.print('SAMPLED INK', -15, topRow);
	t.charColor(255, 210, 85);
	t.print('FIXED INK', 4, topRow);
	t.push();
	t.translate(-9, topRow + 6);
	t.image(sampledInk, 15, 10);
	t.translate(18, 0);
	t.image(fixedInk, 15, 10);
	t.pop();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const tint = state.goldInk ? 'GOLD' : 'IVORY';
	const rows = [
		['TEXTMODESOURCE.CHARCOLORMODE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SAMPLED VS FIXED INK', [140, 210, 255]],
		['sampled tints glyphs; fixed locks.', [140, 160, 190]],
		[`LEFT: SAMPLED | RIGHT: FIXED (${tint})`, [140, 255, 200]],
		['CLICK OR SPACE: SWAP FIXED INK', [255, 200, 80]],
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
