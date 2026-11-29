/**
 * @title LayerManager.move
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

// Low intensity keeps a faint glyph; high intensity picks a denser one.
const GLYPHS = '..+@';
const warmLayer = t.layers.add({ fontSize });
const tealLayer = t.layers.add({ fontSize, blendMode: t.BLEND_SCREEN, opacity: 0.55 });
const violetLayer = t.layers.add({ fontSize, blendMode: t.BLEND_ADDITIVE, opacity: 0.4 });
const labelLayer = t.layers.add({ fontSize });
// The fields in stack order; move() sends the first one to the top slot.
const layers = [warmLayer, tealLayer, violetLayer];
const fieldNames = ['WARM', 'TEAL', 'VIOLET'];
let bottomIndex = 0;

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

// Draw one interference field: intensityAt returns 0..1 for each cell.
function drawField(intensityAt, minimum, charRgb) {
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	for (let y = -halfRows; y <= halfRows; y += 1) {
		for (let x = -halfCols; x <= halfCols; x += 1) {
			const intensity = intensityAt(x, y);
			if (intensity < minimum) continue;
			const glyphIndex = Math.min(GLYPHS.length - 1, Math.floor(intensity * GLYPHS.length));
			t.charColor(charRgb[0], charRgb[1], charRgb[2]);
			t.print(GLYPHS[glyphIndex], x, y);
		}
	}
}

warmLayer.draw(() => {
	t.clear();
	const time = t.frameCount * 0.02;
	const intensityAt = (x, y) => Math.abs(Math.sin(x * 0.12 + time) * Math.cos(y * 0.14 + time * 0.7));
	drawField(intensityAt, 0.12, [200, 120, 60]);
});
tealLayer.draw(() => {
	t.clear();
	const time = t.frameCount * 0.022;
	const intensityAt = (x, y) => Math.abs(Math.sin((x + y) * 0.11 + time) * Math.sin((x - y) * 0.11 + time * 0.8));
	drawField(intensityAt, 0.1, [60, 200, 160]);
});
violetLayer.draw(() => {
	t.clear();
	const time = t.frameCount * 0.025;
	const intensityAt = (x, y) => {
		const distance = Math.sqrt(x * x * 0.9 + y * y) * 0.16;
		return Math.abs(Math.sin(distance - time) / (distance * 0.2 + 1));
	};
	drawField(intensityAt, 0.08, [150, 80, 220]);
});

t.draw(() => {
	t.background(6, 10, 22);
	// Every 75 frames move the bottom field above the other two.
	if (t.frameCount > 0 && t.frameCount % 75 === 0) {
		t.layers.move(layers[bottomIndex], layers.length - 1);
		bottomIndex = (bottomIndex + 1) % layers.length;
	}
});

labelLayer.draw(() => {
	drawLabel([
		['LAYERMANAGER.MOVE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: REORDER THE STACK', [140, 210, 255]],
		['move() puts a layer at a new index.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`BOTTOM FIELD: ${fieldNames[bottomIndex]}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
