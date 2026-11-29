/**
 * @title Textmodifier.BLEND_HARD_LIGHT
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const blendLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16, blendMode: t.BLEND_HARD_LIGHT });
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const state = { useBlend: true };

function toggleBlend() {
	state.useBlend = !state.useBlend;
	blendLayer.blendMode(state.useBlend ? t.BLEND_HARD_LIGHT : t.BLEND_NORMAL);
}
t.mouseClicked(toggleBlend);
t.keyPressed((event) => {
	if (event.key === ' ') toggleBlend();
});

t.draw(() => {
	t.background(28, 32, 26);
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const bottom = Math.floor(t.grid.rows / 2) - 1;
	const halfCols = Math.floor(t.grid.cols / 2) - 2;
	let rowIndex = 0;
	for (let y = safeTop + 2; y <= bottom - 1; y += 4) {
		const stagger = rowIndex % 2 === 0 ? 0 : 4;
		for (let x = -halfCols + stagger; x <= halfCols; x += 8) {
			const tone = (rowIndex + Math.floor((x + halfCols) / 8)) % 2;
			t.push();
			t.translate(x, y);
			t.char(tone === 0 ? '#' : ':');
			t.cellColor(tone === 0 ? 95 : 185, tone === 0 ? 110 : 175, tone === 0 ? 90 : 150);
			t.charColor(tone === 0 ? 140 : 215, tone === 0 ? 155 : 205, tone === 0 ? 125 : 180);
			t.rect(7, 3);
			t.pop();
		}
		rowIndex += 1;
	}
});

blendLayer.draw(() => {
	t.clear();
	const safeTop = -Math.floor(blendLayer.grid.rows / 2) + 12;
	const areaHeight = Math.max(8, Math.floor(blendLayer.grid.rows / 2) - safeTop - 1);
	const centerY = safeTop + Math.floor(areaHeight / 2);
	const bladeSize = Math.max(4, Math.min(8, Math.floor(areaHeight * 0.42)));
	const spreadX = Math.max(6, Math.floor(blendLayer.grid.cols * 0.24));
	const spreadY = Math.max(0, Math.floor(areaHeight / 2) - bladeSize - 1);
	t.push();
	t.translate(Math.cos(t.secs * 1.1) * spreadX, centerY + Math.sin(t.secs * 0.9) * spreadY);
	t.rotateZ(t.secs * 46);
	t.char('/');
	t.cellColor(30, 35, 65);
	t.charColor(75, 85, 130);
	t.triangle(-bladeSize, bladeSize * 0.7, bladeSize * 1.1, 0, -bladeSize * 0.6, -bladeSize * 0.7);
	t.pop();
	t.push();
	t.translate(-Math.cos(t.secs * 1.1) * spreadX, centerY - Math.sin(t.secs * 0.9) * spreadY);
	t.rotateZ(-t.secs * 54);
	t.char('*');
	t.cellColor(210, 250, 255);
	t.charColor(245, 255, 255);
	t.triangle(-bladeSize, -bladeSize * 0.7, bladeSize * 1.2, 1, -bladeSize * 0.6, bladeSize * 0.8);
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
	t.print('TEXTMODIFIER.BLEND_HARD_LIGHT', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('Top slice drives Multiply vs Screen', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`MODE: ${state.useBlend ? 'HARD_LIGHT' : 'NORMAL'}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: TOGGLE BLEND MODE', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
