/**
 * @title TextmodeLayer.blendMode
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const plates = [
	{ name: 'ADDITIVE', blendMode: t.BLEND_ADDITIVE, color: [255, 80, 150] },
	{ name: 'SCREEN', blendMode: t.BLEND_SCREEN, color: [80, 180, 255] },
	{ name: 'OVERLAY', blendMode: t.BLEND_OVERLAY, color: [255, 200, 80] },
	{ name: 'DIFFERENCE', blendMode: t.BLEND_DIFFERENCE, color: [150, 255, 120] },
	{ name: 'MULTIPLY', blendMode: t.BLEND_MULTIPLY, color: [200, 120, 255] },
];

// One layer per plate, each with its own blend mode and opacity.
for (const plate of plates) {
	plate.layer = t.layers.add({ blendMode: plate.blendMode, opacity: 0.9, fontSize });
}

const labelLayer = t.layers.add({ fontSize });
t.printAlign('left', 'top');
t.draw(() => {
	t.background(10, 15, 26);
	// A field of plus signs shows how each plate blends with the backdrop.
	t.char('+');
	t.charColor(40, 50, 80);
	t.rect(t.grid.cols, t.grid.rows);
});

plates.forEach((plate, index) => {
	plate.layer.draw(() => {
		t.clear();

		// The plates orbit close together so their blend modes overlap.
		const time = t.frameCount * 0.02;
		const angle = (index / plates.length) * Math.PI * 2 + time;
		const radius = 8 + Math.sin(time * 2) * 2;

		t.push();
		t.translate(Math.cos(angle) * radius, Math.sin(angle) * radius);
		t.charColor(plate.color[0], plate.color[1], plate.color[2]);
		t.char('@');
		t.rect(14, 8);
		t.charColor(255, 255, 255);
		t.print(plate.name, -Math.floor(plate.name.length / 2), 0);
		t.pop();
	});
});

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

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

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODELAYER.BLENDMODE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PER-LAYER BLEND MODES', [140, 210, 255]],
		['Five layers, five blend modes.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['LAYERS: 5  OPACITY: 0.90', [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextFontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextFontSize);
	for (const layer of t.layers.all) layer.fontSize(nextFontSize);
});
