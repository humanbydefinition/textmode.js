/**
 * @title Textmodifier.BLEND_COLOR_BURN
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const blendLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16, blendMode: t.BLEND_COLOR_BURN });
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const state = { useBlend: true };

function toggleBlend() {
	state.useBlend = !state.useBlend;
	blendLayer.blendMode(state.useBlend ? t.BLEND_COLOR_BURN : t.BLEND_NORMAL);
}
t.mouseClicked(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});

t.draw(() => {
	t.background(24, 34, 48);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const areaHeight = Math.max(8, Math.floor(t.grid.rows / 2) - safeTop - 1);
	const cardWidth = Math.max(6, Math.floor((t.grid.cols - 12) / 5));
	const totalWidth = cardWidth * 5 + 4;
	const startX = -Math.floor(totalWidth / 2) + Math.floor(cardWidth / 2);
	const centerY = safeTop + Math.floor(areaHeight / 2);
	for (let card = 0; card < 5; card += 1) {
		const mix = card / 4;
		const red = Math.round(185 + mix * 65);
		const green = Math.round(230 - mix * 20);
		const blue = Math.round(248 - mix * 68);
		t.push();
		t.translate(startX + card * (cardWidth + 1), centerY);
		t.char('.');
		t.cellColor(red, green, blue);
		t.charColor(red - 35, green - 35, blue - 35);
		t.rect(cardWidth, areaHeight);
		t.pop();
	}
});

blendLayer.draw(() => {
	t.clear();
	const safeTop = -Math.floor(blendLayer.grid.rows / 2) + 12;
	const areaHeight = Math.max(8, Math.floor(blendLayer.grid.rows / 2) - safeTop - 1);
	const centerY = safeTop + Math.floor(areaHeight / 2);
	const stampSize = Math.max(4, Math.min(8, Math.floor(areaHeight * 0.45)));
	const spanX = Math.max(6, Math.floor(blendLayer.grid.cols * 0.28));
	for (let index = 0; index < 3; index += 1) {
		const offset = (index - 1) * Math.floor(spanX * 0.8) + Math.sin(t.secs * 1.3 + index) * 4;
		const crimson = index % 2 === 0;
		t.push();
		t.translate(offset, centerY);
		t.rotateZ(45 + t.secs * (crimson ? 36 : -36));
		t.char('#');
		t.cellColor(crimson ? 220 : 85, crimson ? 75 : 135, crimson ? 95 : 245);
		t.charColor(crimson ? 250 : 140, crimson ? 120 : 185, crimson ? 140 : 255);
		t.rect(stampSize, stampSize);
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
	t.print('TEXTMODIFIER.BLEND_COLOR_BURN', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('Top stamps burn shadows into pastels', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`MODE: ${state.useBlend ? 'COLOR_BURN' : 'NORMAL'}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: TOGGLE BLEND MODE', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
