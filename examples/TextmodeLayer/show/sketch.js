/**
 * @title TextmodeLayer.show
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const performerLayer = t.layers.add({ visible: false, fontSize: window.innerWidth < 700 ? 8 : 16 });
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const state = { lastCue: 0, autoCue: true };

function toggleStage(fromUser) {
	if (fromUser) state.autoCue = false;
	if (performerLayer.isVisible()) performerLayer.hide();
	else performerLayer.show();
	state.lastCue = t.frameCount;
}
t.mouseClicked(() => toggleStage(true));
t.keyPressed((event) => {
	if (event.key === ' ') toggleStage(true);
});

t.draw(() => {
	t.background(24, 8, 14);
	if (state.autoCue && t.frameCount - state.lastCue >= 55) toggleStage(false);
	const topRow = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	const beamX = Math.round(Math.sin(t.frameCount * 0.06) * 7);
	t.printAlign('left', 'top');
	t.charColor(245, 200, 85);
	t.cellColor(72, 16, 30);
	t.print('====== PROSCENIUM STAGE ======', -15, topRow);
	for (let row = 1; row < 10; row++) {
		t.charColor(185, 45, 68);
		t.cellColor(54, 14, 24);
		t.print('|||', -15, topRow + row);
		t.print('|||', 12, topRow + row);
		t.cellColor(20, 10, 14);
		t.print(' '.repeat(24), -12, topRow + row);
		t.charColor(255, 220, 130);
		t.cellColor(48, 30, 18);
		t.print('...', beamX - 1, topRow + row);
	}
	const chase = Math.floor(t.frameCount / 8) % 6;
	t.cellColor(38, 18, 12);
	for (let bulb = 0; bulb < 6; bulb++) {
		t.charColor(bulb === chase ? 255 : 155, bulb === chase ? 235 : 115, bulb === chase ? 120 : 50);
		t.print(bulb === chase ? '***' : ' ^ ', -14 + bulb * 5, topRow + 10);
	}
});

performerLayer.draw(() => {
	t.clear();
	const topRow =
		-Math.floor(performerLayer.grid.rows / 2) + 12 + Math.max(0, Math.floor((performerLayer.grid.rows - 30) / 2));
	const sway = Math.round(Math.sin(t.frameCount * 0.08) * 3);
	const pose = Math.floor(t.frameCount / 18) % 2 === 0 ? '\\o/' : '_o_';
	t.printAlign('left', 'top');
	t.charColor(255, 240, 190);
	t.cellColor(56, 34, 18, 150);
	t.print(' . * ', sway - 2, topRow + 3);
	t.print(' . * ', -sway - 8, topRow + 3);
	t.print(' . * ', -sway + 4, topRow + 3);
	t.charColor(255, 245, 220);
	t.cellColor(82, 32, 42, 210);
	t.print(pose, sway - 1, topRow + 6, { markup: false });
	t.print(pose, -sway - 7, topRow + 6, { markup: false });
	t.print(pose, -sway + 5, topRow + 6, { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODELAYER.SHOW', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: REVEAL HIDDEN LAYER', [140, 210, 255]],
		['Starts hidden; show() puts onstage.', [140, 160, 190]],
		[`STAGE CUE: ${performerLayer.isVisible() ? 'SHOWING' : 'HIDDEN'}`, [140, 255, 200]],
		['CLICK OR SPACE: CUE PERFORMERS', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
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
