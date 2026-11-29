/**
 * @title Textmodifier.BLEND_SOFT_LIGHT
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const blendLayer = t.layers.add({ fontSize: cellSize(), blendMode: t.BLEND_SOFT_LIGHT });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const BLOCKS = [
	[85, 70, 62],
	[145, 130, 118],
	[205, 190, 175],
];
let active = true;

function toggleBlend() {
	active = !active;
	blendLayer.blendMode(active ? t.BLEND_SOFT_LIGHT : t.BLEND_NORMAL);
}
t.mouseClicked(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});
t.draw(() => {
	t.background(12, 10, 12);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const stageW = Math.min(38, t.grid.cols - 6);
	const stageH = Math.min(18, t.grid.rows - 15);
	const leftEdge = -Math.floor(stageW / 2);
	for (let row = 0; row < stageH; row++) {
		for (let col = 0; col < stageW; col += 2) {
			const pill = (Math.floor(col / 6) + Math.floor(row / 3)) % BLOCKS.length;
			const tone = BLOCKS[pill];
			t.cellColor(tone[0], tone[1], tone[2]);
			t.charColor(tone[0] - 25, tone[1] - 25, tone[2] - 25);
			t.print(row % 2 === 0 ? '::' : '||', leftEdge + col, safeTop + row);
		}
	}
});
blendLayer.draw(() => {
	t.clear();
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const stageW = Math.min(38, t.grid.cols - 6);
	const stageH = Math.min(18, t.grid.rows - 15);
	const leftEdge = -Math.floor(stageW / 2);
	const phase = t.frameCount * 0.04;
	const peachX = Math.sin(phase) * (stageW * 0.28);
	const skyX = -Math.sin(phase * 0.85) * (stageW * 0.28);
	for (let row = 0; row < stageH; row++) {
		const dy = row - Math.floor(stageH / 2);
		for (let col = 0; col < stageW; col++) {
			const x = leftEdge + col;
			const inPeach = ((x - peachX) / 10) ** 2 + (dy / 6) ** 2 <= 1;
			const inSky = ((x - skyX) / 10) ** 2 + ((dy - 1) / 6) ** 2 <= 1;
			if (inPeach || inSky) {
				t.cellColor(inPeach ? 235 : 140, inPeach ? 185 : 195, inPeach ? 145 : 235);
				t.char(' ');
				t.print(' ', x, safeTop + row);
			}
		}
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.BLEND_SOFT_LIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STUDIO DUAL-GEL WASH', [140, 210, 255]],
		['Modulates tones without clipping.', [140, 160, 190]],
		['MODE: ' + (active ? 'BLEND_SOFT_LIGHT' : 'BLEND_NORMAL'), [140, 255, 200]],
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
