/**
 * @title TextmodeLayer.hide
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const armorLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const state = { lastSwitch: 0, autoCycle: true };

function toggleArmor(fromUser) {
	if (fromUser) state.autoCycle = false;
	if (armorLayer.isVisible()) armorLayer.hide();
	else armorLayer.show();
	state.lastSwitch = t.frameCount;
}
t.mouseClicked(() => toggleArmor(true));
t.keyPressed((event) => {
	if (event.key === ' ') toggleArmor(true);
});

t.draw(() => {
	t.background(18, 20, 24);
	if (state.autoCycle && t.frameCount - state.lastSwitch >= 120) toggleArmor(false);
	const topRow = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	const pulse = Math.floor(t.frameCount / 8) % 3;
	t.printAlign('left', 'top');
	t.charColor(225, 70, 80);
	t.cellColor(32, 16, 20);
	for (let row = 0; row < 11; row++) {
		const isEdge = row === 0 || row === 10;
		t.print(isEdge ? '+========================+' : '|                        |', -13, topRow + row);
	}
	for (let row = 1; row < 10; row++) {
		for (let col = -10; col <= 10; col++) {
			const dist = Math.abs(col) + Math.abs(row - 5) * 2;
			const glyph = dist <= 3 + pulse ? '@' : dist <= 8 ? '+' : '.';
			t.charColor(dist <= 4 ? 170 : 65, 240, 255);
			t.cellColor(14, dist <= 5 ? 42 : 24, dist <= 5 ? 58 : 34);
			t.print(glyph, col, topRow + row);
		}
	}
	t.charColor(90, 235, 255);
	t.cellColor(18, 20, 24);
	t.print('CORE ACTIVE: X-RAY VIEW', -11, topRow + 12);
});

armorLayer.draw(() => {
	t.clear();
	const topRow =
		-Math.floor(armorLayer.grid.rows / 2) + 12 + Math.max(0, Math.floor((armorLayer.grid.rows - 30) / 2));
	const scanRow = 1 + (Math.floor(t.frameCount / 6) % 9);
	t.printAlign('left', 'top');
	for (let row = 1; row < 10; row++) {
		const isScan = row === scanRow;
		t.charColor(isScan ? 255 : 180, isScan ? 110 : 190, isScan ? 120 : 205);
		t.cellColor(isScan ? 78 : 46, isScan ? 24 : 52, isScan ? 30 : 62);
		const plate = row === 5 ? '| === HULL ARMOR === |' : '| ##  [==]  [==]  ## |';
		t.print(plate, -11, topRow + row, { markup: false });
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const visible = armorLayer.isVisible();
	const rows = [
		['TEXTMODELAYER.HIDE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HIDE LAYER COMPOSITING', [140, 210, 255]],
		['hide() skips drawing and compositing.', [140, 160, 190]],
		[`ARMOR LAYER: ${visible ? 'VISIBLE' : 'HIDDEN'}`, [140, 255, 200]],
		['CLICK OR SPACE: HIDE / SHOW HULL', [255, 200, 80]],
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
