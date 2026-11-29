/**
 * @title plugins.TextmodePluginContext.on (layerPostRender)
 */
let postRenderCalls = 0;
let t = null;
function gemBounds(cols, rows) {
	return {
		halfWidth: Math.min(16, Math.floor(cols * 0.28)),
		halfHeight: Math.min(8, Math.floor(rows * 0.24)),
		centerRow: Math.floor(rows * 0.14),
	};
}
const stampPlugin = {
	name: 'scan-frame',
	install(_textmodifier, context) {
		context.on('layerPostRender', (layer) => {
			if (layer !== t.layers.base || !layer.drawFramebuffer) return;
			postRenderCalls += 1;
			const { halfWidth, halfHeight, centerRow } = gemBounds(layer.grid.cols, layer.grid.rows);
			const scanRow = centerRow + Math.round(Math.sin(t.secs * 1.8) * (halfHeight - 1));
			layer.drawFramebuffer.begin();
			try {
				t.resetMatrix();
				t.cellColor(10, 18, 36);
				t.charColor(255, 200, 80);
				t.print('+--[POST]', -halfWidth, centerRow - halfHeight);
				t.print('--+', halfWidth - 2, centerRow - halfHeight);
				t.print('+--', -halfWidth, centerRow + halfHeight);
				t.print('[OK]--+', halfWidth - 6, centerRow + halfHeight);
				t.cellColor(38, 28, 8);
				t.charColor(255, 224, 110);
				t.print(`> ${'='.repeat(halfWidth * 2 - 3)} <`, -halfWidth, scanRow);
			} finally {
				layer.drawFramebuffer.end();
			}
		});
	},
};
t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	plugins: [stampPlugin],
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
t.draw(() => {
	t.background(6, 8, 20);
	const { halfWidth, halfHeight, centerRow } = gemBounds(t.grid.cols, t.grid.rows);
	const pulse = 0.5 + 0.5 * Math.sin(t.secs * 2.6);
	t.printAlign('left', 'top');
	t.cellColor(8, 24 + Math.round(pulse * 20), 42);
	t.charColor(60 + Math.round(pulse * 90), 220, 210);

	for (let row = -halfHeight + 1; row < halfHeight; row += 1) {
		const span = Math.min(halfWidth - 1, Math.floor((halfHeight + 1 - Math.abs(row)) / 0.58));
		let line = '';
		for (let x = -span; x <= span; x += 1) {
			const distance = Math.abs(x) * 0.58 + Math.abs(row);
			const wave = Math.sin(distance * 1.4 - t.secs * 3.5);
			if (distance < 2.2) line += '@';
			else if (wave > 0.35) line += '#';
			else if (wave > -0.2) line += '*';
			else line += '.';
		}
		t.print(line, -span, centerRow + row);
	}
});
labelLayer.draw(() => {
	drawLabel([
		['PLUGINCONTEXT.ON (LAYERPOSTRENDER)', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['HOOK DRAWS AFTER THE LAYER', [140, 210, 255]],
		['Cells stamped after the layer renders.', [140, 160, 190]],
		[`POST-RENDER CALLS: ${postRenderCalls % 1000}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
