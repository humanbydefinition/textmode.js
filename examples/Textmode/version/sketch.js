/**
 * @title Textmode.version
 */
// textmode.version reports the version of the running textmode.js package.
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const version = textmode.version;

// Each wall hit advances to the next named color.
const PALETTE = [
	['RED', [255, 90, 90]],
	['GREEN', [90, 255, 130]],
	['BLUE', [90, 180, 255]],
	['AMBER', [255, 210, 60]],
	['VIOLET', [210, 90, 255]],
	['CYAN', [60, 240, 220]],
];

let textX = 3;
let textY = 2;
let velocityX = 0.32;
let velocityY = 0.22;
let paletteIndex = 0;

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

t.draw(() => {
	t.background(8, 10, 26);
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);

	// A sparse lattice of dots marks the travel area.
	t.charColor(18, 26, 52);
	for (let col = -halfCols; col <= halfCols; col += 4) {
		for (let row = -halfRows; row <= halfRows; row += 3) {
			if ((col * 7 + row * 13) % 19 !== 0) continue;
			t.print('.', col, row);
		}
	}

	// Move, then reverse at the edges so the version stays inside the grid.
	textX += velocityX;
	textY += velocityY;
	if (textX < 1 - halfCols || textX > halfCols - version.length - 1) {
		velocityX = -velocityX;
		paletteIndex = (paletteIndex + 1) % PALETTE.length;
	}
	if (textY < 1 - halfRows || textY > halfRows - 2) {
		velocityY = -velocityY;
		paletteIndex = (paletteIndex + 1) % PALETTE.length;
	}

	const color = PALETTE[paletteIndex][1];
	t.charColor(color[0], color[1], color[2]);
	t.print(version, Math.round(textX), Math.round(textY));
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODE.VERSION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STATIC VERSION ACCESSOR', [140, 210, 255]],
		['Reads the running library version.', [140, 160, 190]],
		['Bounces; each wall hit shifts color.', [140, 160, 190]],
		[`VERSION: ${version}`, [140, 255, 200]],
		[`COLOR: ${PALETTE[paletteIndex][0]}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
