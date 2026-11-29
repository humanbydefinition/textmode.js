/**
 * @title Textmodifier.BLEND_EXCLUSION
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const blendLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16, blendMode: t.BLEND_EXCLUSION });
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const state = { useBlend: true };
const pillars = [
	[20, 32, 62],
	[128, 128, 128],
	[240, 242, 235],
];

function toggleBlend() {
	state.useBlend = !state.useBlend;
	blendLayer.blendMode(state.useBlend ? t.BLEND_EXCLUSION : t.BLEND_NORMAL);
}
t.mouseClicked(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});

t.draw(() => {
	t.background(16, 20, 32);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const areaHeight = Math.max(8, Math.floor(t.grid.rows / 2) - safeTop - 1);
	const pillarWidth = Math.max(7, Math.min(16, Math.floor((t.grid.cols - 12) / 3)));
	const centerY = safeTop + Math.floor(areaHeight / 2);
	for (let index = 0; index < pillars.length; index += 1) {
		const color = pillars[index];
		const x = (index - 1) * (pillarWidth + 2);
		t.push();
		t.translate(x, centerY);
		t.char('|');
		t.cellColor(color[0], color[1], color[2]);
		t.charColor(
			color[0] > 180 ? 185 : color[0] + 45,
			color[1] > 180 ? 185 : color[1] + 45,
			color[2] > 180 ? 180 : color[2] + 45
		);
		t.rect(pillarWidth, areaHeight);
		t.pop();
	}
});

blendLayer.draw(() => {
	t.clear();
	const safeTop = -Math.floor(blendLayer.grid.rows / 2) + 12;
	const areaHeight = Math.max(8, Math.floor(blendLayer.grid.rows / 2) - safeTop - 1);
	const bandSpan = Math.min(48, blendLayer.grid.cols - 10);
	for (let band = 0; band < 4; band += 1) {
		const waveX = Math.sin(t.secs * 1.6 + band * 1.1) * Math.floor(bandSpan * 0.25);
		const y = safeTop + 2 + Math.floor((band * (areaHeight - 3)) / 3);
		const coral = band % 2 === 0;
		t.push();
		t.translate(waveX, y);
		t.char('~');
		t.cellColor(coral ? 240 : 120, coral ? 125 : 240, coral ? 95 : 185);
		t.charColor(255, 255, 255);
		t.ellipse(Math.max(14, Math.floor(bandSpan * 0.55)), 3);
		t.pop();
	}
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
	t.print('TEXTMODIFIER.BLEND_EXCLUSION', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('Soft inversion leaves 50% gray muted', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`MODE: ${state.useBlend ? 'EXCLUSION' : 'NORMAL'}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: TOGGLE BLEND MODE', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
