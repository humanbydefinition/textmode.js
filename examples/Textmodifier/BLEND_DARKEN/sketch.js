/**
 * @title Textmodifier.BLEND_DARKEN
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const blendLayer = t.layers.add({ fontSize: cellSize(), blendMode: t.BLEND_DARKEN });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const TOWERS = [5, 9, 4, 11, 7, 10, 6, 8, 4, 9];
let active = true;

function toggleBlend() {
	active = !active;
	blendLayer.blendMode(active ? t.BLEND_DARKEN : t.BLEND_NORMAL);
}
t.mouseClicked(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});
t.draw(() => {
	t.background(10, 12, 20);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const stageW = Math.min(40, t.grid.cols - 6);
	const stageH = Math.min(18, t.grid.rows - 15);
	const leftEdge = -Math.floor(stageW / 2);
	for (let row = 0; row < stageH; row++) {
		const ratio = row / Math.max(1, stageH - 1);
		const green = Math.round(210 - ratio * 80);
		const blue = Math.round(120 + ratio * 35);
		t.cellColor(246, green, blue);
		t.charColor(255, Math.min(255, green + 25), blue + 15);
		t.print('~'.repeat(stageW), leftEdge, safeTop + row);
	}
	t.cellColor(24, 28, 48);
	t.charColor(46, 56, 86);
	const towerW = Math.max(3, Math.floor(stageW / TOWERS.length));
	for (let idx = 0; idx < TOWERS.length; idx++) {
		const height = Math.min(stageH - 2, TOWERS[idx]);
		for (let step = 0; step < height; step++) {
			t.print('#'.repeat(towerW - 1), leftEdge + idx * towerW, safeTop + stageH - 1 - step);
		}
	}
});
blendLayer.draw(() => {
	t.clear();
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const stageW = Math.min(40, t.grid.cols - 6);
	const stageH = Math.min(18, t.grid.rows - 15);
	const leftEdge = -Math.floor(stageW / 2);
	const shift = Math.floor(t.frameCount * 0.14) % 4;
	for (let row = 0; row < stageH; row++) {
		const slot = (row + shift) % 4;
		if (slot < 2) {
			const deep = slot === 0;
			t.cellColor(deep ? 35 : 155, deep ? 55 : 165, deep ? 120 : 210);
			t.charColor(deep ? 58 : 175, deep ? 78 : 185, deep ? 145 : 225);
			t.print('='.repeat(stageW), leftEdge, safeTop + row);
		}
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.BLEND_DARKEN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: VENETIAN WINDOW BLINDS', [140, 210, 255]],
		['Keeps the darker min(base, blend).', [140, 160, 190]],
		['MODE: ' + (active ? 'BLEND_DARKEN' : 'BLEND_NORMAL'), [140, 255, 200]],
		['CLICK OR SPACE: TOGGLE BLEND MODE', [255, 200, 80]],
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
