/**
 * @title Textmodifier.BLEND_OVERLAY
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const blendLayer = t.layers.add({ fontSize: cellSize(), blendMode: t.BLEND_OVERLAY });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const STAIRS = [
	[28, 32, 42],
	[74, 78, 88],
	[128, 130, 138],
	[188, 192, 198],
	[242, 244, 248],
];
let active = true;

function toggleBlend() {
	active = !active;
	blendLayer.blendMode(active ? t.BLEND_OVERLAY : t.BLEND_NORMAL);
}
t.mouseClicked(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});
t.draw(() => {
	t.background(8, 10, 16);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const stageW = Math.min(40, t.grid.cols - 6);
	const stageH = Math.min(18, t.grid.rows - 15);
	const stepW = Math.floor(stageW / STAIRS.length);
	const leftEdge = -Math.floor((stepW * STAIRS.length) / 2);
	for (let step = 0; step < STAIRS.length; step++) {
		const shade = STAIRS[step];
		t.cellColor(shade[0], shade[1], shade[2]);
		t.charColor(shade[0] > 128 ? 60 : 190, shade[1] > 128 ? 62 : 192, shade[2] > 128 ? 68 : 200);
		for (let row = 0; row < stageH; row++) {
			t.print(row % 2 === 0 ? '-'.repeat(stepW) : ':'.repeat(stepW), leftEdge + step * stepW, safeTop + row);
		}
	}
});
blendLayer.draw(() => {
	t.clear();
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const stageW = Math.min(40, t.grid.cols - 6);
	const stageH = Math.min(18, t.grid.rows - 15);
	const stepW = Math.floor(stageW / STAIRS.length);
	const leftEdge = -Math.floor((stepW * STAIRS.length) / 2);
	const totalW = stepW * STAIRS.length;
	const phase = t.frameCount * 0.25;
	for (let row = 0; row < stageH; row++) {
		const wave = Math.floor(row + phase) % 8;
		if (wave < 3 || (wave >= 4 && wave < 7)) {
			const teal = wave < 3;
			const offset = Math.round(Math.sin(row * 0.45 + phase * 0.2) * 3);
			t.cellColor(teal ? 45 : 235, teal ? 210 : 75, teal ? 225 : 175);
			t.charColor(teal ? 22 : 255, teal ? 140 : 150, teal ? 165 : 210);
			t.print((teal ? '>' : '<').repeat(totalW - 6), leftEdge + 3 + offset, safeTop + row);
		}
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.BLEND_OVERLAY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STEPPED TONAL FOIL', [140, 210, 255]],
		['Dark multiplies; highlight screens.', [140, 160, 190]],
		['MODE: ' + (active ? 'BLEND_OVERLAY' : 'BLEND_NORMAL'), [140, 255, 200]],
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
