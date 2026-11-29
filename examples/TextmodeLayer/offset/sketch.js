/**
 * @title TextmodeLayer.offset
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const backLayer = t.layers.add({ blendMode: t.BLEND_ADDITIVE, fontSize });
const foreLayer = t.layers.add({ blendMode: t.BLEND_ADDITIVE, fontSize });
const labelLayer = t.layers.add({ fontSize });
t.printAlign('left', 'top');
t.draw(() => {
	t.background(8, 16, 32);

	const mouseOnCanvas = Number.isFinite(t.mouse.x) && Number.isFinite(t.mouse.y);
	const time = t.frameCount * 0.02;

	// Target offset in grid cells; offset() expects pixels, so convert.
	const targetX = mouseOnCanvas ? t.mouse.x : Math.sin(time) * t.grid.cols * 0.25;
	const targetY = mouseOnCanvas ? t.mouse.y : Math.cos(time * 0.8) * t.grid.rows * 0.15;

	// Half strength keeps the near panel on screen.
	const foreX = Math.round(targetX * t.grid.cellWidth * 0.5);
	const foreY = Math.round(targetY * t.grid.cellHeight * 0.5);

	// The near layer follows the target; the far layer moves 30% as fast.
	foreLayer.offset(foreX, foreY);
	backLayer.offset(Math.round(foreX * 0.3), Math.round(foreY * 0.3));
});

backLayer.draw(() => {
	t.clear();
	const { cols, rows } = t.grid;

	// A wide dotted plane makes the slower parallax easy to see.
	t.charColor(40, 80, 140);
	for (let row = -rows; row <= rows; row += 4) {
		for (let column = -cols; column <= cols; column += 6) {
			t.print('+', column, row);
		}
	}
});

foreLayer.draw(() => {
	t.clear();
	t.charColor(100, 200, 255);
	t.cellColor(16, 32, 64, 180);
	t.char('#');
	t.rect(16, 8);
	t.charColor(240, 250, 255);
	t.print('PARALLAX LAYER', -7, 0);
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
	const fore = foreLayer.offset();
	const back = backLayer.offset();
	drawLabel([
		['TEXTMODELAYER.OFFSET', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PARALLAX LAYER OFFSET', [140, 210, 255]],
		['offset() shifts a layer in pixels.', [140, 160, 190]],
		['Fore moves 100%, back moves 30%.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`FORE: ${fore.x},${fore.y} PX`, [140, 255, 200]],
		[`BACK: ${back.x},${back.y} PX`, [140, 255, 200]],
		['MOVE MOUSE TO SHIFT LAYERS', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextFontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextFontSize);
	for (const layer of t.layers.all) layer.fontSize(nextFontSize);
});
