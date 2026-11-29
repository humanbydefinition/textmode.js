/**
 * @title TextmodeLayer.grid
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

// This layer keeps 8 px cells, so it holds more cells than a 16 px layer.
const DENSE_SIZE = 8;
const denseLayer = t.layers.add({ fontSize: DENSE_SIZE, blendMode: t.BLEND_SCREEN });
const labelLayer = t.layers.add({ fontSize });

// Both frames cover the same pixels: half the cells of the 16 px layer.
function drawFrame(layer, side, color) {
	const { cols, rows } = layer.grid;
	const width = Math.round(cols * 0.28);
	const height = Math.round(rows * 0.31);
	t.push();
	t.translate(cols * 0.2 * side, 0);
	t.charColor(color[0], color[1], color[2], color[3]);
	t.char('+');
	t.rect(width, height);
	t.pop();
}

t.draw(() => {
	t.background(6, 10, 22);
	drawFrame(t.layers.base, -1, [100, 150, 255, 110]);
});

denseLayer.draw(() => {
	t.clear();
	drawFrame(denseLayer, 1, [255, 225, 140, 130]);
});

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

labelLayer.draw(() => {
	const baseGrid = t.layers.base.grid;
	const denseGrid = denseLayer.grid;
	drawLabel([
		['TEXTMODELAYER.GRID', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ONE GRID PER LAYER', [140, 210, 255]],
		["Each layer's grid has its own cells.", [140, 160, 190]],
		['The same frame fills more cells', [140, 160, 190]],
		['when a layer uses a smaller font.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`BASE GRID: ${baseGrid.cols} X ${baseGrid.rows} AT ${t.layers.base.fontSize()}PX`, [140, 255, 200]],
		[`DENSE GRID: ${denseGrid.cols} X ${denseGrid.rows} AT ${denseLayer.fontSize()}PX`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
	denseLayer.fontSize(DENSE_SIZE);
});
