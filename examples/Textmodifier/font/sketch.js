/**
 * @title Textmodifier.font
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const state = { page: 0, glyphs: 0, cellSpec: '0x0', activeCode: 'U+0000' };

function stepPage(delta) {
	state.page = (state.page + delta + 4) % 4;
}

t.mouseClicked(() => stepPage(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight' || event.key === 'ArrowUp') stepPage(1);
	if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') stepPage(-1);
});

t.draw(() => {
	t.background(18, 12, 10);
	const characters = t.font.characters;
	const dims = t.font.maxGlyphDimensions;
	state.glyphs = characters.length;
	state.cellSpec = `${dims.width}x${dims.height}PX`;

	const startY = -Math.floor(t.grid.rows / 2) + 13;
	const scanSlot = Math.floor(t.frameCount / 6) % 48;

	for (let row = 0; row < 4; row++) {
		for (let col = 0; col < 12; col++) {
			const slot = row * 12 + col;
			const entry = characters[(state.page * 48 + slot) % characters.length];
			const x = -16 + col * 3;
			const y = startY + row * 3;
			const isScanned = slot === scanSlot;
			if (isScanned) {
				state.activeCode = `U+${entry.unicode.toString(16).toUpperCase().padStart(4, '0')}`;
			}
			t.push();
			t.translate(x, y);
			t.cellColor(isScanned ? 58 : 34, isScanned ? 150 : 24, isScanned ? 115 : 20);
			t.charColor(isScanned ? 245 : 140, isScanned ? 255 : 235, isScanned ? 240 : 190);
			t.char(entry.character);
			t.rect(2, 2);
			t.pop();
		}
	}
});

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	let width = 38;
	for (const row of rows) width = Math.max(width, row[0].length + 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	for (let i = 0; i < rows.length; i++) {
		const color = rows[i][1];
		t.charColor(color[0], color[1], color[2]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
}

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.FONT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ACTIVE FONT SPECIMEN', [140, 210, 255]],
		['t.font reads glyphs & cell metrics.', [140, 160, 190]],
		[`PAGE ${state.page + 1}/4 | ${state.glyphs} GLYPHS (${state.cellSpec})`, [140, 255, 200]],
		[`SCANNER CODE: ${state.activeCode}`, [140, 255, 200]],
		['Click / Space / Arrows: turn page', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
