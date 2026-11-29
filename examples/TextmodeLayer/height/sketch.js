/**
 * @title TextmodeLayer.height
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

// This layer always uses 8 px cells, so it has twice as many rows as the base.
const sonarLayer = t.layers.add({ fontSize: 8 });
const labelLayer = t.layers.add({ fontSize });

// The three telemetry waves ride at these column offsets, in sonar cells.
const WAVE_COLUMNS = [-14, 0, 14];
let probePixels = 0;

t.draw(() => {
	t.background(4, 14, 22);
});

sonarLayer.draw(() => {
	t.clear();
	const halfCols = Math.floor(sonarLayer.grid.cols / 2);
	const halfRows = Math.floor(sonarLayer.grid.rows / 2);
	const time = t.frameCount * 0.04;

	// Mouse cells come from the topmost grid, which is the label layer.
	const mouseScale = sonarLayer.grid.rows / labelLayer.grid.rows;
	const target = Number.isFinite(t.mouse.y) ? t.mouse.y * mouseScale : Math.sin(time) * (halfRows - 8);
	const probeRow = Math.round(Math.max(-halfRows + 3, Math.min(halfRows - 3, target)));
	probePixels = Math.round(((probeRow + halfRows) / sonarLayer.grid.rows) * sonarLayer.height);

	for (let row = -halfRows + 2; row <= halfRows - 2; row++) {
		const isMajor = (row + halfRows) % 10 === 0;
		const isMinor = (row + halfRows) % 5 === 0;
		const mark = isMajor ? '+' : isMinor ? '-' : '|';
		t.charColor(isMajor ? 40 : 25, isMajor ? 230 : 140, isMajor ? 190 : 170);
		t.print(mark, -halfCols + 2, row);
		t.print(mark, halfCols - 2, row);
	}

	// Three telemetry waves brighten as they cross the beam.
	for (let row = -halfRows + 3; row <= halfRows - 3; row++) {
		const distance = Math.abs(row - probeRow);
		const glow = Math.max(0, 1 - distance / 8);
		const glyph = distance < 2 ? '=' : distance < 5 ? '~' : '.';
		t.charColor(Math.round(30 + glow * 170), Math.round(160 + glow * 95), Math.round(180 + glow * 75));
		WAVE_COLUMNS.forEach((offset, waveIndex) => {
			const angle = (row / halfRows) * Math.PI * 3 + time * 2 + waveIndex * 1.6;
			t.print(glyph, offset + Math.round(Math.sin(angle) * 3), row);
		});
	}

	// The horizontal beam sits at the row reported by layer.height.
	t.char('-');
	t.charColor(40, 230, 190, 210);
	t.cellColor(10, 45, 60, 90);
	t.line(-halfCols + 3, probeRow, halfCols - 3, probeRow);

	t.charColor(255, 225, 120);
	WAVE_COLUMNS.forEach((offset, waveIndex) => {
		const angle = (probeRow / halfRows) * Math.PI * 3 + time * 2 + waveIndex * 1.6;
		t.print('#', offset + Math.round(Math.sin(angle) * 3), probeRow);
	});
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
	const grid = sonarLayer.grid;
	drawLabel([
		['TEXTMODELAYER.HEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER PIXEL HEIGHT', [140, 210, 255]],
		['height counts framebuffer pixels.', [140, 160, 190]],
		[`${grid.rows} ROWS X ${Math.round(grid.cellHeight)}PX = ${sonarLayer.height}PX TALL`, [140, 255, 200]],
		[`PROBE ${probePixels}PX [MOVE MOUSE Y]`, [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
	sonarLayer.fontSize(8);
});
