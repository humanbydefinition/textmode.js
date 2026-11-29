/**
 * @title LayerManager.all
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const pigments = [
	[243, 114, 92],
	[65, 205, 177],
	[105, 127, 246],
	[244, 196, 94],
];
// Screen blend keeps each strand luminous where the strands cross.
const curtains = pigments.map((color) => t.layers.add({ fontSize, blendMode: t.BLEND_SCREEN, opacity: 0.64 }));
const labelLayer = t.layers.add({ fontSize });

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

function stamp(x, y, glyph, charRgb) {
	t.charColor(charRgb[0], charRgb[1], charRgb[2]);
	t.print(glyph, x, y);
}
// One swaying curtain strand, drawn on its own layer.
function drawCurtain(index) {
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.026;
	for (let y = -halfRows; y <= halfRows; y += 1) {
		// Two sine waves set the sideways spine of the strand.
		const spine = Math.sin(y * 0.13 + index * 1.8 + time) * (8 + index * 2) + Math.sin(y * 0.035 - time) * 7;
		for (let offset = -5; offset <= 5; offset += 2) {
			const x = Math.round(spine + offset + Math.sin(y * 0.31 + time * 2) * 2);
			// Stay inside the grid and skip every third cell to keep the strand dotted.
			const inside = Math.abs(x) < halfCols - 2 && (y + offset + index) % 3 !== 0;
			if (inside) stamp(x, y, offset === 0 ? '|' : ':', pigments[index]);
		}
	}
}

curtains.forEach((layer, index) => {
	layer.draw(() => {
		t.clear();
		drawCurtain(index);
	});
});

t.draw(() => {
	t.background(7, 8, 22);
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	for (let x = -halfCols; x <= halfCols; x += 4) {
		for (let y = -halfRows; y <= halfRows; y += 3) {
			if ((x * 3 + y) % 11 === 0) stamp(x, y, '.', [28, 36, 70]);
		}
	}
	// all returns every user layer, so one loop drifts and fades the whole stack.
	const time = t.frameCount * 0.018;
	const userLayers = t.layers.all.filter((layer) => layer !== labelLayer);
	userLayers.forEach((layer, index) => {
		// offset is measured in pixels, so scale the sway by one cell.
		const sway = Math.sin(time + index * 1.7) * t.grid.cellWidth * 2;
		const bob = Math.cos(time * 1.4 + index) * t.grid.cellHeight;
		layer.offset(sway, bob);
		layer.opacity(0.44 + 0.32 * (0.5 + 0.5 * Math.sin(time * 3 + index)));
	});
});
labelLayer.draw(() => {
	drawLabel([
		['LAYERMANAGER.ALL', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ONE STACK OF LAYERS', [140, 210, 255]],
		['all lists every user layer in order.', [140, 160, 190]],
		['All layers drift and fade together.', [140, 160, 190]],
		[`LAYERS IN STACK: ${t.layers.all.length}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
