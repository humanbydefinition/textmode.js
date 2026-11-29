/**
 * @title plugins.TextmodePluginContext.on (preDraw)
 */
let plasmaPhase = 0;

const plasmaPlugin = {
	name: 'plasma-phase',
	install(_textmodifier, context) {
		context.on('preDraw', () => {
			// Step once per frame, before t.draw() reads the phase.
			plasmaPhase += 0.06;
		});
	},
};

const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	plugins: [plasmaPlugin],
});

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

function plasmaGlyph(level) {
	if (level > 0.75) return '@';
	if (level > 0.5) return '#';
	if (level > 0.3) return '+';
	return '.';
}

t.draw(() => {
	t.background(10, 4, 20);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);

	for (let y = -halfHeight; y <= halfHeight; y += 1) {
		for (let x = -halfWidth; x <= halfWidth; x += 1) {
			const waveX = Math.sin(x * 0.15 + plasmaPhase);
			const waveY = Math.sin(y * 0.15 + plasmaPhase * 1.3);
			const waveCross = Math.sin((x + y) * 0.15 + plasmaPhase * 0.8);
			const level = (waveX + waveY + waveCross + 3) / 6;

			t.charColor(Math.floor(180 + level * 75), Math.floor(60 + level * 140), Math.floor(220 - level * 100));
			t.cellColor(Math.floor(16 + level * 14), Math.floor(6 + level * 10), Math.floor(24 + level * 18));
			t.print(plasmaGlyph(level), x, y);
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['PLUGINCONTEXT.ON (PREDRAW)', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['PHASE ADVANCES BEFORE t.draw()', [140, 210, 255]],
		['The preDraw hook runs first, so the', [140, 160, 190]],
		['scene starts from the new phase.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`PHASE RAD: ${(plasmaPhase % (Math.PI * 2)).toFixed(2)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
