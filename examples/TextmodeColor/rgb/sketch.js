/**
 * @title TextmodeColor.rgb
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const RAMP = ' .:-=+*#%@';
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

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
	t.background(6, 6, 16);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.04;

	// Three glow centres drift apart. The 1.5 and 3.0 radian offsets
	// keep red, green, and blue out of phase.
	const redX = Math.sin(time * 1.2) * halfWidth * 0.6;
	const redY = Math.cos(time * 0.8) * halfHeight * 0.6;
	const greenX = Math.cos(time * 0.9 + 1.5) * halfWidth * 0.6;
	const greenY = Math.sin(time * 1.3 + 1.5) * halfHeight * 0.6;
	const blueX = Math.sin(time * 0.7 + 3.0) * halfWidth * 0.6;
	const blueY = Math.cos(time * 1.1 + 3.0) * halfHeight * 0.6;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const redDistance = Math.hypot(x - redX, y - redY);
			const greenDistance = Math.hypot(x - greenX, y - greenY);
			const blueDistance = Math.hypot(x - blueX, y - blueY);

			const redValue = Math.floor(Math.max(0, 255 - redDistance * 14));
			const greenValue = Math.floor(Math.max(0, 255 - greenDistance * 14));
			const blueValue = Math.floor(Math.max(0, 255 - blueDistance * 14));

			const color = t.color(redValue, greenValue, blueValue);
			const [red, green, blue] = color.rgb;
			// The brightest channel sets the glyph weight.
			const brightest = Math.max(red, green, blue);
			if (brightest > 30) {
				const rampIndex = Math.min(RAMP.length - 1, Math.floor((brightest / 255) * RAMP.length));
				t.charColor(red, green, blue);
				t.cellColor(Math.floor(red * 0.18), Math.floor(green * 0.18), Math.floor(blue * 0.18));
				t.print(RAMP[rampIndex], x, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const sample = t.color(240, 120, 60);
	const [red, green, blue] = sample.rgb;
	drawLabel([
		['TEXTMODECOLOR.RGB', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: READ RGB AS A TUPLE', [140, 210, 255]],
		['col.rgb returns [red, green, blue].', [140, 160, 190]],
		['Each value is an integer 0-255.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SAMPLE RGB: [${red}, ${green}, ${blue}]`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
