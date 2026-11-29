/**
 * @title Textmodifier.colorMode
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const glyphRamp = ' .:-=+*#%@';

// One entry per panel: the color mode and its channel maximums.
const panels = [
	{ mode: 'rgb', maxes: [255, 255, 255] },
	{ mode: 'hsb', maxes: [360, 100, 100, 1] },
	{ mode: 'hsl', maxes: [360, 100, 100, 1] },
];
// Each mode reads the same cell numbers in its own space.
function inkCell(mode, u, v, wave, curl, hue) {
	const shimmer = (wave + curl) * 0.5;
	if (mode === 'rgb') {
		t.cellColor(4 + 34 * wave, 8 + 30 * u, 18 + 52 * v);
		t.charColor(70 + 185 * u, 70 + 185 * wave, 250 - 130 * v);
	} else if (mode === 'hsb') {
		t.cellColor(hue, 92, 2 + 24 * wave);
		t.charColor(hue + shimmer * 70, 95, 10 + 90 * wave);
	} else {
		t.cellColor(hue, 65, 8 + 45 * curl);
		t.charColor(hue + shimmer * 120, 95, 8 + 84 * wave);
	}
}
function drawPanel(panel, index, time) {
	const { cols, rows } = t.grid;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2) + 11;
	const panelWidth = Math.floor(cols / 3);
	const startX = left + index * panelWidth;
	const endX = index === 2 ? left + cols : startX + panelWidth;
	const width = endX - startX;
	const height = rows - 13;
	// Set the mode once, then paint every cell of the panel in that space.
	t.colorMode(panel.mode, ...panel.maxes);
	for (let row = 0; row < height; row += 1) {
		const v = row / Math.max(1, height - 1);
		for (let column = 0; column < width; column += 1) {
			const u = column / Math.max(1, width - 1);
			const radius = Math.hypot(u * 2 - 1, v * 2 - 1);
			const angle = Math.atan2(v * 2 - 1, u * 2 - 1);
			const wave = (Math.sin(radius * 12 - time * 2.4 + angle * 5) + 1) * 0.5;
			const curl = (Math.sin((u - v) * 10 + time + index * 1.7) + 1) * 0.5;
			const hue = (angle * 180) / Math.PI + 180 + time * 42 + index * 36;
			const glyph = glyphRamp[Math.floor((wave * 0.65 + curl * 0.35) * (glyphRamp.length - 1))];
			inkCell(panel.mode, u, v, wave, curl, hue);
			t.print(glyph, startX + column, top + row);
		}
	}
}
t.draw(() => {
	t.colorMode('rgb', 255);
	t.background(4, 6, 14);
	const time = t.frameCount * 0.035;
	for (let i = 0; i < panels.length; i += 1) drawPanel(panels[i], i, time);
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
		['TEXTMODIFIER.COLORMODE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: COLOR MODES', [140, 210, 255]],
		['colorMode(mode) reads numbers in', [140, 160, 190]],
		['a different space for each panel.', [140, 160, 190]],
		['Left to right: RGB, HSB, then HSL.', [140, 160, 190]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
