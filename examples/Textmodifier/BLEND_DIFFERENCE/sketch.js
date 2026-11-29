/**
 * @title Textmodifier.BLEND_DIFFERENCE
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const blendLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16, blendMode: t.BLEND_DIFFERENCE });
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const state = { useBlend: true };
const palette = [
	[40, 185, 120],
	[240, 195, 65],
	[220, 70, 90],
	[75, 95, 130],
];

function toggleBlend() {
	state.useBlend = !state.useBlend;
	blendLayer.blendMode(state.useBlend ? t.BLEND_DIFFERENCE : t.BLEND_NORMAL);
}
t.mouseClicked(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});

t.draw(() => {
	t.background(14, 18, 28);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const areaHeight = Math.max(9, Math.floor(t.grid.rows / 2) - safeTop - 1);
	const rowHeight = Math.max(3, Math.floor(areaHeight / 3));
	const totalWidth = Math.max(24, Math.min(54, t.grid.cols - 8));
	const splits = [0.22, 0.34, 0.18, 0.26];
	for (let row = 0; row < 3; row += 1) {
		let cursorX = -Math.floor(totalWidth / 2);
		const y = safeTop + Math.floor(rowHeight / 2) + row * rowHeight;
		for (let col = 0; col < 4; col += 1) {
			const blockWidth = Math.max(4, Math.floor(totalWidth * splits[(col + row) % 4]));
			const color = palette[(col + row * 2) % 4];
			t.push();
			t.translate(cursorX + Math.floor(blockWidth / 2), y);
			t.char('+');
			t.cellColor(color[0], color[1], color[2]);
			t.charColor(color[0] + 25, color[1] + 25, color[2] + 25);
			t.rect(blockWidth, rowHeight);
			t.pop();
			cursorX += blockWidth;
		}
	}
});

blendLayer.draw(() => {
	t.clear();
	const safeTop = -Math.floor(blendLayer.grid.rows / 2) + 12;
	const areaHeight = Math.max(9, Math.floor(blendLayer.grid.rows / 2) - safeTop - 1);
	const centerY = safeTop + Math.floor(areaHeight / 2);
	const glideX = Math.cos(t.secs * 1.15) * Math.max(5, Math.floor(blendLayer.grid.cols * 0.2));
	const ringHeight = Math.max(6, Math.min(12, areaHeight - 2));
	t.push();
	t.translate(glideX, centerY);
	t.char('O');
	t.cellColor(255, 255, 255);
	t.charColor(220, 220, 220);
	t.ellipse(ringHeight * 2, ringHeight);
	t.char('*');
	t.cellColor(80, 235, 240);
	t.charColor(255, 255, 255);
	t.ellipse(ringHeight, Math.max(3, Math.floor(ringHeight * 0.5)));
	t.pop();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5);
	t.rect(38, 7);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('TEXTMODIFIER.BLEND_DIFFERENCE', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('Rings compute abs(base - top) parity', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`MODE: ${state.useBlend ? 'DIFFERENCE' : 'NORMAL'}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: TOGGLE BLEND MODE', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
