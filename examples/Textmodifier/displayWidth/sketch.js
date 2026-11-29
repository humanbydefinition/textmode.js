/**
 * @title Textmodifier.displayWidth
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const labelLayer = t.layers.add({ fontSize });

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
	t.background(7, 10, 18);
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);

	// The wave frequency follows the physical screen width, measured in pixels.
	const frequency = t.displayWidth * 0.001;
	const centerRow = 0;

	for (let y = -halfRows; y <= halfRows; y += 1) {
		for (let x = -halfCols; x <= halfCols; x += 1) {
			const waveRow = Math.round(Math.sin(x * frequency + t.frameCount * 0.04) * (halfRows * 0.4));

			if (y === waveRow) {
				t.charColor(100, 255, 180);
				t.cellColor(15, 45, 30);
				t.print('=', x, y);
			} else if (y === centerRow) {
				t.charColor(40, 70, 100);
				t.cellColor(7, 10, 18);
				t.print('-', x, y);
			} else {
				t.charColor(25, 40, 60);
				t.cellColor(7, 10, 18);
				t.print(x % 10 === 0 ? ':' : '.', x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const windowRatio = Math.round((t.windowWidth / Math.max(1, t.displayWidth)) * 100);
	drawLabel([
		['TEXTMODIFIER.DISPLAYWIDTH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PHYSICAL SCREEN WIDTH', [140, 210, 255]],
		['t.displayWidth returns screen.width.', [140, 160, 190]],
		['It ignores browser window resizing.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SCREEN WIDTH: ${t.displayWidth} PX`, [140, 255, 200]],
		[`WINDOW RATIO: ${windowRatio}%`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
