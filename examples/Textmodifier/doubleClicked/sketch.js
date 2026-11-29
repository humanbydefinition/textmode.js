/**
 * @title Textmodifier.doubleClicked
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const WAVE_LIMIT = 26; // Cells a wave travels before it expires.
let shockwaves = [];
let doubleClickCount = 0;

// doubleClicked fires when the pointer is pressed twice in quick succession.
t.doubleClicked((event) => {
	doubleClickCount += 1;
	shockwaves.push({ x: event.position.x, y: event.position.y, radius: 0 });
	if (shockwaves.length > 6) shockwaves.shift();
});

t.draw(() => {
	t.background(6, 8, 20);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);

	for (const wave of shockwaves) wave.radius += 0.4;
	shockwaves = shockwaves.filter((wave) => wave.radius <= WAVE_LIMIT);

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			let shock = 0;
			for (const wave of shockwaves) {
				// Cells just inside the moving radius form the bright part of the ring.
				const gap = Math.abs(Math.hypot(x - wave.x, y - wave.y) - wave.radius);
				if (gap < 1.5) shock = Math.max(shock, 1 - gap / 1.5);
			}
			if (shock > 0.6) {
				t.charColor(255, 220, 80);
				t.cellColor(45, 30, 10);
				t.print('@', x, y);
			} else if (shock > 0.2) {
				t.charColor(100, 220, 255);
				t.cellColor(15, 35, 50);
				t.print('*', x, y);
			} else {
				// A faint two-glyph field gives the idle canvas some texture.
				t.charColor(20, 35, 60);
				t.cellColor(6, 8, 20);
				t.print(Math.sin(x * 0.2) + Math.cos(y * 0.2) > 0.2 ? '+' : '.', x, y);
			}
		}
	}
});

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
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.DOUBLECLICKED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DOUBLE-CLICK EVENT', [140, 210, 255]],
		['Fires on two quick clicks in a row.', [140, 160, 190]],
		[`DOUBLE-CLICKS: ${doubleClickCount % 1000}  WAVES: ${shockwaves.length}`, [140, 255, 200]],
		['DOUBLE-CLICK TO EMIT A WAVE', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
