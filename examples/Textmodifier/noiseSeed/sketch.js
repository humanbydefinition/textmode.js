/**
 * @title Textmodifier.noiseSeed
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const ramp = ' .:-=+*#%@';
const SEED = 'matched-band';

// Seed the noise table once. Every later noise() call reads this table, so
// both patches sample the same field at the same coordinates.
t.noiseSeed(SEED);

function labelRows() {
	const sample = t.noise(2 * 0.12, 3 * 0.12, t.frameCount * 0.01).toFixed(2);
	return [
		['TEXTMODIFIER.NOISESEED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: REPEATABLE FIELDS', [140, 210, 255]],
		['One seed fills the shared noise table.', [140, 160, 190]],
		['Both patches read identical values.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SEED ${SEED}`, [140, 255, 200]],
		[`SAMPLE (2,3) = ${sample}`, [140, 255, 200]],
	];
}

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

// Draw one square patch of glyphs sampled from the seeded noise field.
function drawBand(left, top, size) {
	for (let y = 0; y < size; y += 1) {
		for (let x = 0; x < size; x += 1) {
			const value = t.noise(x * 0.12, y * 0.12, t.frameCount * 0.01);
			const index = Math.floor(value * (ramp.length - 1));
			t.charColor(80 + value * 160, 255, 130 + value * 100);
			t.print(ramp[index], left + x, top + y);
		}
	}
}

t.draw(() => {
	t.background(5, 10, 18);
	const firstRow = -Math.floor(t.grid.rows / 2);
	const lastRow = Math.floor(t.grid.rows / 2);
	const bandTop = firstRow + labelRows().length + 5;
	const gap = 6;
	// Keep the patches square and inside the grid area below the label.
	const maxWidth = Math.floor((t.grid.cols - gap - 4) / 2);
	const maxHeight = lastRow - bandTop - 1;
	const size = Math.max(3, Math.min(maxWidth, maxHeight));
	const patchTop = bandTop + Math.floor((maxHeight - size) / 2);

	drawBand(-size - gap / 2, patchTop, size);
	drawBand(gap / 2, patchTop, size);
});

labelLayer.draw(() => {
	drawLabel(labelRows());
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
