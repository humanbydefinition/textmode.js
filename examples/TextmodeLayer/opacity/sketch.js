/**
 * @title TextmodeLayer.opacity
 */
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });

const pulseLayer = t.layers.add({ blendMode: t.BLEND_ADDITIVE, fontSize: size });
const labelLayer = t.layers.add({ fontSize: size });
let currentOpacity = 1;

function drawLabel(lines) {
	const { cols, rows } = labelLayer.grid;
	const [left, top] = [-Math.floor((cols - 1) / 2), -Math.floor(rows / 2)];
	const width = Math.max(...lines.map(([text]) => [...text].length)) + 2;
	t.push();
	t.translate(left + (width + 3) / 2, top + (lines.length + 5) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, lines.length + 2);
	t.resetMatrix();
	t.printAlign('left', 'top');
	lines.forEach(([text, color], i) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + i);
	});
	t.pop();
}

t.draw(() => {
	t.background(6, 10, 22);

	const time = t.frameCount * 0.04;
	const opacity = 0.5 + 0.5 * Math.sin(time);

	currentOpacity = opacity;
	pulseLayer.opacity(opacity);

	t.push();
	t.charColor(40, 50, 80);
	t.char('.');
	t.rect(t.grid.cols, t.grid.rows);
	t.pop();
});

pulseLayer.draw(() => {
	t.clear();

	t.push();
	t.charColor(255, 140, 180);
	t.char('#');
	t.rect(12, 6);
	t.pop();
});

labelLayer.draw(() => {
	t.clear();
	const blocks = Math.round(currentOpacity * 20);
	drawLabel([
		['TEXTMODELAYER.OPACITY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER ALPHA', [140, 210, 255]],
		['Pulse layer fades in and out.', [140, 160, 190]],
		['Opacity is clamped from 0 to 1.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`METER: ${'#'.repeat(blocks)}${'.'.repeat(20 - blocks)}`, [140, 255, 200]],
		[`OPACITY: ${currentOpacity.toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
