/**
 * @title Textmodifier.tan
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const glyphRamp = '..+#';
let angle = 0;
let tangent = 0;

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
	t.background(8, 5, 17);

	const plotHalf = Math.max(8, Math.min(18, Math.floor(t.grid.cols / 2) - 4));
	const halfHeight = 10;
	angle = t.sin(t.frameCount * 0.025) * t.radians(75);
	tangent = t.tan(angle);
	const slope = t.constrain(tangent, -5, 5);

	// Rails mark the unstable edges beside the asymptotes.
	t.char('|');
	t.charColor(70, 80, 125);
	t.line(-plotHalf, -halfHeight, -plotHalf, halfHeight);
	t.line(plotHalf, -halfHeight, plotHalf, halfHeight);

	// The tangent curve scrolls sideways as the sample angle advances.
	for (let x = -plotHalf; x <= plotHalf; x++) {
		const y = t.round(t.constrain(t.tan(x * 0.08 + angle), -halfHeight, halfHeight));
		const heat = t.norm(t.abs(y), 0, halfHeight);
		t.charColor(90 + heat * 160, 120, 255 - heat * 80);
		t.print(glyphRamp[t.round(heat * 3)], x, y);
	}

	// The gold segment shows the slope at the sample angle.
	t.char('*');
	t.charColor(255, 215, 100);
	t.line(-6, t.round(-slope * 3), 6, t.round(slope * 3));
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TAN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STEEP RISE', [140, 210, 255]],
		['tan(angle) is the slope at that angle.', [140, 160, 190]],
		['It leaves the plot near 90 degrees.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TAN: ${tangent.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
