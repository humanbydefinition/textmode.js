/**
 * @title Textmodifier.pixelDensity
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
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

t.mouseClicked(() => {
	const nextDensity = t.pixelDensity() === 1 ? 2 : 1;
	t.pixelDensity(nextDensity);
});

t.draw(() => {
	t.background(6, 10, 22);
	const density = t.pixelDensity();
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	// A smaller ring step on the denser 2x store draws finer bands.
	const step = density === 2 ? 0.4 : 0.2;

	for (let row = -halfRows; row <= halfRows; row++) {
		for (let column = -halfCols; column <= halfCols; column++) {
			const distance = Math.hypot(column, row);
			const moire = Math.sin(distance * step - t.frameCount * 0.05) * Math.cos((column + row) * 0.1);
			const level = Math.abs(moire);

			t.push();
			t.translate(column, row);
			// Three shading bands build the concentric interference rings.
			if (level > 0.6) {
				t.charColor(density === 2 ? 255 : 100, density === 2 ? 180 : 220, 255);
				t.cellColor(15, 30, 55);
				t.char('#');
			} else if (level > 0.3) {
				t.charColor(60, 140, 200);
				t.cellColor(10, 20, 38);
				t.char('+');
			} else {
				t.charColor(20, 40, 70);
				t.cellColor(6, 10, 22);
				t.char(column % 2 === 0 ? ':' : '.');
			}
			t.point();
			t.pop();
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.PIXELDENSITY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BACKING STORE SCALE', [140, 210, 255]],
		['pixelDensity() reports the store scale.', [140, 160, 190]],
		['A denser store packs more grid cells.', [140, 160, 190]],
		['CLICK TO TOGGLE DENSITY 1X / 2X', [255, 200, 80]],
		['------------------------------------', [70, 100, 140]],
		[`PIXEL DENSITY: ${t.pixelDensity()}X`, [140, 255, 200]],
		[`BACKING STORE: ${t.width}X${t.height}`, [140, 255, 200]],
		[`CSS SIZE: ${t.width / t.pixelDensity()}X${t.height / t.pixelDensity()}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
