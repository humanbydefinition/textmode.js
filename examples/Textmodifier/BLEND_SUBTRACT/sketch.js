/**
 * @title Textmodifier.BLEND_SUBTRACT
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const blendLayer = t.layers.add({ fontSize: cellSize(), blendMode: t.BLEND_SUBTRACT });
const labelLayer = t.layers.add({ fontSize: cellSize() });
let active = true;

function toggleBlend() {
	active = !active;
	blendLayer.blendMode(active ? t.BLEND_SUBTRACT : t.BLEND_NORMAL);
}
t.mouseClicked(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});
t.draw(() => {
	t.background(14, 16, 22);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const stageW = Math.min(38, t.grid.cols - 6);
	const stageH = Math.min(18, t.grid.rows - 15);
	const leftEdge = -Math.floor(stageW / 2);
	for (let row = 0; row < stageH; row++) {
		const band = Math.floor(row / 3) % 2 === 0;
		for (let col = 0; col < stageW; col += 2) {
			const checker = (col / 2 + row) % 2 === 0;
			t.cellColor(band ? 242 : 235, band ? 224 : 165, band ? 150 : 115);
			t.charColor(160, 95, 45);
			t.print(checker ? '=+' : ':#', leftEdge + col, safeTop + row);
		}
	}
});
blendLayer.draw(() => {
	t.clear();
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const stageW = Math.min(38, t.grid.cols - 6);
	const stageH = Math.min(18, t.grid.rows - 15);
	const travel = Math.floor(stageW / 2) - 4;
	const phase = t.frameCount * 0.04;
	for (let blade = 0; blade < 4; blade++) {
		const centerX = Math.round(Math.sin(phase + blade * 1.45) * travel);
		const cool = blade % 2 === 0;
		t.cellColor(cool ? 155 : 95, cool ? 85 : 140, cool ? 25 : 40);
		t.charColor(cool ? 185 : 110, cool ? 110 : 165, cool ? 45 : 60);
		for (let row = 0; row < stageH; row++) {
			t.print(cool ? '||||' : '####', centerX - 2, safeTop + row);
		}
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.BLEND_SUBTRACT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SUNLIGHT STENCIL CARVE', [140, 210, 255]],
		['Subtracts top RGB from bottom RGB.', [140, 160, 190]],
		['MODE: ' + (active ? 'BLEND_SUBTRACT' : 'BLEND_NORMAL'), [140, 255, 200]],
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
