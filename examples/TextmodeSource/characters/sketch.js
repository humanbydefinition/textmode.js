/**
 * @title TextmodeSource.characters
 */
const RAMPS = [' .:-=+*#%@', ' 01', ' ~+=#', ' .oO@'];
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const canvasArt = Object.assign(document.createElement('canvas'), { width: 96, height: 64 });
const ctx = canvasArt.getContext('2d');
const sourceTex = t
	.createTexture(canvasArt)
	.charColorMode('fixed')
	.charColor(145, 255, 120)
	.cellColorMode('fixed')
	.cellColor(24, 16, 12);
const state = { rampIndex: 0, auto: true, lastStep: 0 };

function stepRamp(delta, fromUser) {
	if (fromUser) state.auto = false;
	state.rampIndex = (state.rampIndex + delta + 4) % 4;
	state.lastStep = t.frameCount;
}
t.mouseClicked(() => stepRamp(1, true));
t.keyPressed((event) => {
	if (event.key === 'ArrowRight' || event.key === ' ') stepRamp(1, true);
	else if (event.key === 'ArrowLeft') stepRamp(-1, true);
});

function paintSphere(phase) {
	ctx.fillStyle = '#140c0a';
	ctx.fillRect(0, 0, 96, 64);
	const lightX = 48 + Math.cos(phase) * 20;
	const lightY = 32 + Math.sin(phase * 0.8) * 12;
	const grad = ctx.createRadialGradient(lightX, lightY, 2, 48, 32, 30);
	grad.addColorStop(0, '#faf0d8');
	grad.addColorStop(0.55, '#8ce068');
	grad.addColorStop(1, '#140c0a');
	ctx.fillStyle = grad;
	ctx.beginPath();
	ctx.arc(48, 32, 28, 0, Math.PI * 2);
	ctx.fill();
}

t.draw(() => {
	t.background(18, 12, 10);
	if (state.auto && t.frameCount - state.lastStep >= 130) stepRamp(1, false);
	paintSphere(t.frameCount * 0.05);
	sourceTex.characters(RAMPS[state.rampIndex]);
	const topRow = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	t.push();
	t.translate(0, topRow + 6);
	t.image(sourceTex, 28, 12);
	t.pop();
	t.printAlign('left', 'top');
	t.charColor(250, 238, 215);
	t.cellColor(18, 12, 10);
	t.print(`RAMP: "${RAMPS[state.rampIndex]}"`, -10, topRow + 13, { markup: false });
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODESOURCE.CHARACTERS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LUMINANCE GLYPH RAMP', [140, 210, 255]],
		['Maps pixel brightness to glyph string.', [140, 160, 190]],
		[`RAMP ${state.rampIndex + 1}/4: "${RAMPS[state.rampIndex]}"`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: SWITCH RAMP', [255, 200, 80]],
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
