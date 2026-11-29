/**
 * @title TextmodeColor.rgba
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const RAMP = ' .:-=+*#%@';
const discLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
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
	t.background(10, 10, 18);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);

	// A dim diagonal dot grid gives the translucent discs a backdrop.
	t.charColor(50, 60, 80);
	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			if ((x + y) % 3 === 0) t.print('.', x, y);
		}
	}
});

discLayer.draw(() => {
	t.clear();
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.03;
	const firstX = Math.cos(time) * halfWidth * 0.3;
	const firstY = Math.sin(time) * halfHeight * 0.3;
	const secondX = Math.cos(time + 2.1) * halfWidth * 0.3;
	const secondY = Math.sin(time + 2.1) * halfHeight * 0.3;
	const radius = Math.min(halfWidth, halfHeight) * 0.45;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const insideFirst = Math.hypot(x - firstX, y - firstY) < radius;
			const insideSecond = Math.hypot(x - secondX, y - secondY) < radius;
			if (!insideFirst && !insideSecond) continue;

			// Cyan marks the first disc, amber the second, pale pink the overlap.
			let discColor;
			if (insideFirst && insideSecond) discColor = t.color(240, 220, 240, 220);
			else if (insideFirst) discColor = t.color(40, 200, 240, 140);
			else discColor = t.color(240, 180, 40, 140);

			const [red, green, blue, alpha] = discColor.rgba;
			t.charColor(red, green, blue, alpha);
			t.cellColor(Math.floor(red * 0.2), Math.floor(green * 0.2), Math.floor(blue * 0.2), alpha);
			t.print(RAMP[Math.min(RAMP.length - 1, Math.floor((alpha / 255) * RAMP.length))], x, y);
		}
	}
});

labelLayer.draw(() => {
	const sample = t.color(40, 200, 240, 140);
	const [red, green, blue, alpha] = sample.rgba;
	drawLabel([
		['TEXTMODECOLOR.RGBA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: READ RGBA AS A TUPLE', [140, 210, 255]],
		['col.rgba returns four integers.', [140, 160, 190]],
		['The fourth is alpha, 0-255.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SAMPLE RGBA: ${red}, ${green}, ${blue}, ${alpha}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
