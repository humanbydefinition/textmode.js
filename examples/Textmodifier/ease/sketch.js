/**
 * @title Textmodifier.ease
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
const duration = 120;
const curves = [
	{ name: 'linear', char: 'o', y: -6, color: [120, 190, 255] },
	{ name: 'inQuad', char: 'q', y: -3, color: [255, 210, 120] },
	{ name: 'outSine', char: 's', y: 0, color: [255, 140, 180] },
	{ name: 'inOutCubic', char: '@', y: 3, color: [120, 255, 170] },
	{ name: 'outBounce', char: 'b', y: 6, color: [190, 160, 255] },
];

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
	t.background(5, 8, 18);
	t.printAlign('left', 'top');

	// One shared amount cycles from 0 to 1; every curve shapes it differently.
	const amount = (t.frameCount % duration) / duration;

	// Build the track layout from the current grid instead of fixed columns.
	const nameWidth = Math.max(...curves.map((curve) => curve.name.length));
	const trackWidth = Math.max(8, Math.min(24, t.grid.cols - nameWidth - 10));
	const totalWidth = nameWidth + 2 + trackWidth;
	const nameX = -Math.floor(totalWidth / 2);
	const trackX = nameX + nameWidth + 2;

	// The five tracks keep fixed rows, and each name sits one row above them.
	curves.forEach((curve) => {
		const eased = t.ease(curve.name, amount);
		const markerX = Math.round(t.lerp(trackX, trackX + trackWidth, eased));
		t.charColor(curve.color[0], curve.color[1], curve.color[2]);
		t.print(curve.name, nameX, curve.y - 1);
		t.charColor(70, 95, 140);
		t.print('-'.repeat(trackWidth + 1), trackX, curve.y);
		t.charColor(curve.color[0], curve.color[1], curve.color[2]);
		t.print(curve.char, markerX, curve.y);
	});
});

labelLayer.draw(() => {
	const amount = (t.frameCount % duration) / duration;
	drawLabel([
		['TEXTMODIFIER.EASE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: EASING CURVES', [140, 210, 255]],
		['One amount feeds all five curves.', [140, 160, 190]],
		['Each curve shapes it differently.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`AMOUNT: ${amount.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
