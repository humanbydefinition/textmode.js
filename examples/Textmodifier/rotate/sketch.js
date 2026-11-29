/**
 * @title Textmodifier.rotate
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

// Denser glyphs mark higher values in the wave field.
const RAMP = ' .:-=+*#%@';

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

let rotationDegrees = 0;
let fieldCells = 0;

t.draw(() => {
	t.background(6, 8, 20);
	const time = t.frameCount * 0.03;
	rotationDegrees = Math.sin(time) * 16;
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	fieldCells = (halfCols * 2 + 1) * (halfRows * 2 + 1);

	// One rotated coordinate space holds the whole field below.
	t.push();
	t.rotate(rotationDegrees);
	for (let y = -halfRows; y <= halfRows; y++) {
		for (let x = -halfCols; x <= halfCols; x++) {
			const distance = Math.hypot(x, y);
			const angle = Math.atan2(y, x);
			// Two crossing waves make the moire bands.
			const wave = Math.sin(distance * 0.25 - time * 2) * Math.cos(angle * 6 + time);
			const level = (wave + 1) / 2;
			t.charColor(Math.floor(80 + level * 175), Math.floor(180 + level * 75), Math.floor(255 - level * 100));
			t.cellColor(Math.floor(6 + level * 12), Math.floor(12 + level * 14), Math.floor(28 + level * 18));
			t.print(RAMP[Math.floor(level * (RAMP.length - 1))], x, y);
		}
	}
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.ROTATE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: ROTATE THE COORDINATE SPACE', [140, 210, 255]],
		['rotate() turns everything drawn after', [140, 160, 190]],
		['it around the 2D plane origin.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`ROTATION: ${rotationDegrees.toFixed(1)} DEG`, [140, 255, 200]],
		[`FIELD CELLS: ${fieldCells}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
