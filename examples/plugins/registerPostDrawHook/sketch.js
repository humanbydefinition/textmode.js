/**
 * @title plugins.TextmodePluginContext.on (postDraw)
 */
let presentedFrames = 0;

// postDraw runs after the frame is presented, so its state lands in the next frame.
const frameCounterPlugin = {
	name: 'frame-counter',
	install(_textmodifier, context) {
		context.on('postDraw', () => {
			presentedFrames += 1;
		});
	},
};
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	plugins: [frameCounterPlugin],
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

function petalGlyph(level) {
	if (level > 0.7) return '@';
	if (level > 0.4) return '*';
	if (level > 0.2) return '+';
	return '.';
}

t.draw(() => {
	t.background(6, 10, 20);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	// The hook stepped presentedFrames after the previous frame.
	const time = presentedFrames * 0.05;

	for (let y = -halfHeight; y <= halfHeight; y += 1) {
		for (let x = -halfWidth; x <= halfWidth; x += 1) {
			const distance = Math.hypot(x, y);
			const angle = Math.atan2(y, x);
			const petal = Math.sin(distance * 0.3 - time * 2) * Math.cos(angle * 6);
			const level = (petal + 1) / 2;

			t.charColor(Math.floor(80 + level * 175), Math.floor(180 + level * 75), Math.floor(255 - level * 100));
			t.cellColor(Math.floor(6 + level * 12), Math.floor(12 + level * 14), Math.floor(28 + level * 18));
			t.print(petalGlyph(level), x, y);
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['PLUGINCONTEXT.ON (POSTDRAW)', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['HOOK STEPS THE NEXT FRAME', [140, 210, 255]],
		['Runs after the frame is presented;', [140, 160, 190]],
		['the next frame reads its count.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`FRAMES PRESENTED: ${presentedFrames % 10000}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
