/**
 * @title Textmodifier.mousePressed
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const shocks = [];
let pressCount = 0;
let lastDown = 'NONE';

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

// mousePressed fires on the down-stroke only.
t.mousePressed(() => {
	if (t.mouse.x === Number.NEGATIVE_INFINITY) return;
	pressCount += 1;
	lastDown = `(${t.mouse.x}, ${t.mouse.y})`;
	shocks.unshift({ x: t.mouse.x, y: t.mouse.y, age: 0, maxAge: 40 });
	if (shocks.length > 10) shocks.length = 10;
});

t.draw(() => {
	t.background(18, 18, 20);
	for (let i = shocks.length - 1; i >= 0; i--) {
		shocks[i].age += 1;
		if (shocks[i].age >= shocks[i].maxAge) shocks.splice(i, 1);
	}
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	// Diagonals every seven cells weave the lattice that each press fractures.
	for (let y = -halfHeight; y <= halfHeight; y += 1) {
		for (let x = -halfWidth; x <= halfWidth; x += 1) {
			const onSlash = (x + y) % 7 === 0;
			const onBackslash = (x - y) % 7 === 0;
			let glyph = ' ';
			if (onSlash && onBackslash) glyph = '+';
			else if (onSlash) glyph = '/';
			else if (onBackslash) glyph = '\\';

			let shock = 0;
			for (const wave of shocks) {
				const ringGap = Math.abs(Math.hypot(x - wave.x, y - wave.y) - wave.age * 1.2);
				if (ringGap < 2.5) shock += (1 - ringGap / 2.5) * (1 - wave.age / wave.maxAge);
			}
			if (glyph === ' ' && shock <= 0.1) continue;

			if (shock > 0.4) {
				t.charColor(255, 255, 255);
				t.cellColor(255, 0, 85);
				t.print(glyph === ' ' ? '#' : '+', x, y);
			} else if (shock > 0.15) {
				t.charColor(255, 107, 107);
				t.cellColor(70, 0, 30);
				t.print(glyph === ' ' ? '=' : glyph, x, y);
			} else {
				t.charColor(42, 46, 61);
				t.cellColor(18, 18, 20);
				t.print(glyph, x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MOUSEPRESSED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DOWN-STROKE EVENT', [140, 210, 255]],
		['Fires only on the down-stroke.', [140, 160, 190]],
		[`PRESSES: ${pressCount % 1000}  LAST: ${lastDown}`, [140, 255, 200]],
		['PRESS TO FRACTURE THE HATCH', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
