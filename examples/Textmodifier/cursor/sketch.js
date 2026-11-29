/**
 * @title Textmodifier.cursor
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

// One CSS cursor name per quadrant, so hovering shows a different pointer.
const quadrants = [
	{ cursor: 'crosshair', glyph: '+', glyphColor: [0, 229, 255], cellColor: [0, 40, 60] },
	{ cursor: 'grab', glyph: '#', glyphColor: [0, 255, 136], cellColor: [0, 50, 30] },
	{ cursor: 'not-allowed', glyph: 'X', glyphColor: [255, 51, 85], cellColor: [60, 0, 20] },
	{ cursor: 'pointer', glyph: '>', glyphColor: [255, 204, 0], cellColor: [60, 45, 0] },
];

let activeCursor = 'default';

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
	t.background(10, 12, 18);
	const mouseX = t.mouse.x;
	const mouseY = t.mouse.y;
	const pointerInside = Number.isFinite(mouseX);
	// Quadrants are listed left to right, top row first.
	const column = mouseX < 0 ? 0 : 1;
	const row = mouseY < 0 ? 0 : 1;
	const activeIndex = pointerInside ? row * 2 + column : -1;

	// t.cursor() styles the whole canvas, so the hovered quadrant picks the name.
	activeCursor = activeIndex >= 0 ? quadrants[activeIndex].cursor : 'default';
	t.cursor(activeCursor);

	// A crosshair splits the screen; the hovered quadrant fills with glyphs.
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	for (let y = -halfRows + 1; y <= halfRows - 1; y += 1) {
		for (let x = -halfCols + 1; x <= halfCols - 1; x += 1) {
			const onAxis = x === 0 || y === 0;
			const cellIndex = (x < 0 ? 0 : 1) + (y < 0 ? 0 : 2);
			if (!onAxis && cellIndex !== activeIndex) continue;

			t.push();
			t.translate(x, y);
			if (onAxis) {
				t.charColor(40, 50, 75);
				t.char(x === 0 && y === 0 ? '+' : x === 0 ? '|' : '-');
			} else {
				const quadrant = quadrants[activeIndex];
				t.charColor(quadrant.glyphColor[0], quadrant.glyphColor[1], quadrant.glyphColor[2]);
				t.cellColor(quadrant.cellColor[0], quadrant.cellColor[1], quadrant.cellColor[2]);
				t.char(quadrant.glyph);
			}
			t.point();
			t.pop();
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.CURSOR', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CSS CURSOR VALUES', [140, 210, 255]],
		['Each quadrant picks a CSS cursor name.', [140, 160, 190]],
		[`ACTIVE CURSOR: ${activeCursor.toUpperCase()}`, [140, 255, 200]],
		['HOVER A QUADRANT TO SWITCH', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
