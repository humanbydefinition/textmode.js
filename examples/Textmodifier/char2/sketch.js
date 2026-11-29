/**
 * @title Textmodifier.char2
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

let scrollPos = 65;
let autoRoll = true;

t.mouseClicked(() => {
	scrollPos = Math.floor(scrollPos) + 16;
});
t.keyPressed((event) => {
	if (event.key === ' ') autoRoll = !autoRoll;
	if (event.key === 'ArrowRight') scrollPos = Math.floor(scrollPos) + 1;
	if (event.key === 'ArrowLeft') scrollPos = Math.floor(scrollPos) - 1;
});

function drawBox(x, y, width, height) {
	t.push();
	t.translate(x, y);
	t.rect(width, height);
	t.pop();
}

t.draw(() => {
	t.background(10, 22, 16);
	const total = Math.max(1, t.font.characters.length);
	if (autoRoll) scrollPos += 0.035;
	const centerIndex = ((Math.floor(scrollPos) % total) + total) % total;
	const frac = scrollPos - Math.floor(scrollPos);
	const stageY = Math.floor((-Math.floor(t.grid.rows / 2) + 12 + Math.floor((t.grid.rows - 1) / 2) - 2) / 2);
	const stepX = Math.min(11, Math.max(9, Math.floor((t.grid.cols - 4) / 3)));

	t.printAlign('center', 'middle');
	for (let slot = -1; slot <= 1; slot++) {
		const isCenter = slot === 0;
		const atlasIndex = (centerIndex + slot + total) % total;
		const cardX = slot * stepX;
		const cardW = isCenter ? Math.min(11, stepX - 1) : Math.min(9, stepX - 1);
		const cardH = isCenter ? 11 : 9;

		t.char(' ');
		t.cellColor(16, 40, 28);
		drawBox(cardX, stageY - 7, cardW, 1);
		t.charColor(185, 255, 90);
		t.print(`#${String(atlasIndex).padStart(3, '0')}`, cardX, stageY - 7, { markup: false });

		t.cellColor(isCenter ? 46 : 20, isCenter ? 92 : 44, isCenter ? 56 : 30);
		drawBox(cardX, stageY, cardW, cardH);
		t.cellColor(isCenter ? 240 : 18, isCenter ? 234 : 34, isCenter ? 216 : 24);
		drawBox(cardX, stageY, cardW - 2, cardH - 2);

		t.push();
		t.translate(cardX, stageY + (autoRoll ? (0.5 - frac) * 0.45 : 0));
		t.scale(isCenter ? 4 : 3);
		t.char(atlasIndex);
		t.charColor(isCenter ? 14 : 155, isCenter ? 32 : 220, isCenter ? 22 : 120);
		t.point();
		t.pop();
	}
	t.cellColor(10, 22, 16);
	t.charColor(185, 255, 90);
	t.print(`t.char(${centerIndex})`, 0, stageY + 7, { markup: false });
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const total = Math.max(1, t.font.characters.length);
	const idx = ((Math.floor(scrollPos) % total) + total) % total;
	const rows = [
		['TEXTMODIFIER.CHAR2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: NUMERIC ATLAS INDEX', [140, 210, 255]],
		['t.char(index) picks a glyph by slot.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`INDEX: #${String(idx).padStart(3, '0')}/${total} (${autoRoll ? 'AUTO' : 'PAUSED'})`, [140, 255, 200]],
		['Arrows: step | Space: roll | Click:+16', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	drawBox(left + 21.5, top + 2 + (rows.length + 1) / 2, 40, rows.length + 2);
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
