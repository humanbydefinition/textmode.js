/**
 * @title Textmodifier.QUADS
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();

	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

t.draw(() => {
	const time = t.frameCount * 0.04;
	const spacing = 4;

	t.background(6, 10, 20);

	// QUADS fills each group of four vertices as its own patch.
	t.beginShape(t.QUADS);
	for (let row = -2; row <= 2; row++) {
		for (let column = -4; column <= 4; column++) {
			const centerX = column * spacing + Math.sin(time + row);
			const centerY = row * spacing + Math.cos(time + column);
			const halfSize = 1.4 + Math.sin(time * 2 + column + row) * 0.5;
			const isLightPatch = (column + row) % 2 === 0;

			t.char(isLightPatch ? '+' : '#');
			t.charColor(120 + column * 14, 190 + row * 12, 250);
			t.cellColor(12 + column * 3, 22 + row * 6, 45);
			t.vertex(centerX - halfSize, centerY - halfSize);
			t.vertex(centerX + halfSize, centerY - halfSize);
			t.vertex(centerX + halfSize, centerY + halfSize);
			t.vertex(centerX - halfSize, centerY + halfSize);
		}
	}
	t.endShape();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.QUADS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: INDEPENDENT QUAD PATCHES', [140, 210, 255]],
		['Every four vertices fill one patch.', [140, 160, 190]],
		['Each patch moves on its own.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['MODE: t.QUADS', [140, 255, 200]],
		['PATCHES: 45 INDEPENDENT QUADS', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
