/**
 * @title plugins.TextmodePluginContext.on (layerPreRender)
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
let t;
let preRenderCalls = 0;
const towerGeometry = (cols, rows) => ({
	centerCol: Math.round(cols * 0.3),
	baseRow: Math.floor(rows * 0.29),
	topRow: -Math.floor(rows * 0.15),
	halfWidth: Math.max(3, Math.min(8, Math.floor(cols * 0.16))),
});
const buildProgress = () => Math.min(1, (t.frameCount % 200) / 160);

const planPlugin = {
	name: 'tower-plan',
	install(_textmodifier, context) {
		context.on('layerPreRender', (layer) => {
			if (layer !== t.layers.base || !layer.drawFramebuffer) return;
			preRenderCalls += 1;
			const { centerCol, baseRow, topRow, halfWidth } = towerGeometry(layer.grid.cols, layer.grid.rows);
			layer.drawFramebuffer.begin();
			try {
				t.background(4, 7, 16);
				// Dim full-height rails: the plan exists before the build does.
				for (let row = baseRow; row >= topRow; row -= 1) {
					const step = baseRow - row;
					t.cellColor(4, 12, 24);
					t.charColor(step % 3 ? 26 : 46, step % 3 ? 60 : 100, step % 3 ? 88 : 140);
					t.print(':', centerCol - halfWidth, row);
					t.print(':', centerCol + halfWidth, row);
					if (step % 3 === 0) t.print('-'.repeat(halfWidth * 2 - 1), centerCol - halfWidth + 1, row);
				}
				t.charColor(22, 38, 56);
				t.print('-'.repeat(layer.grid.cols), -Math.floor(layer.grid.cols / 2), baseRow + 1);
			} finally {
				layer.drawFramebuffer.end();
			}
		});
	},
};
t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: fontSize(),
	plugins: [planPlugin],
});
const labelLayer = t.layers.add({ fontSize: fontSize() });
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
	const { centerCol, baseRow, topRow, halfWidth } = towerGeometry(t.grid.cols, t.grid.rows);
	const progress = buildProgress();
	const topBuilt = Math.round(baseRow - (baseRow - topRow) * progress);
	for (let row = baseRow; row >= topBuilt; row -= 1) {
		const phase = (baseRow - row) % 12;
		t.cellColor(10, 42, 60);
		t.charColor(120, 245, 255);
		t.print('='.repeat(halfWidth * 2 - 1), centerCol - halfWidth + 1, row);
		t.charColor(176, 148, 255);
		if (phase < halfWidth) t.print('\\', centerCol - halfWidth + phase, row);
		if (phase >= 6 && phase - 6 < halfWidth) t.print('/', centerCol + halfWidth - phase + 6, row);
	}
	t.charColor(255, 214, 120);
	t.print('*', centerCol + Math.round(Math.sin(t.secs * 7) * halfWidth), topBuilt + 1);
});
labelLayer.draw(() => {
	drawLabel([
		['PLUGINCONTEXT.ON (LAYERPRERENDER)', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['PLAN PAINTED BEFORE THE DRAW', [140, 210, 255]],
		['The hook paints before the draw runs.', [140, 160, 190]],
		[`PRE-RENDER CALLS: ${preRenderCalls}`, [140, 255, 200]],
		[`TOWER BUILT: ${Math.round(buildProgress() * 100)}%`, [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(fontSize());
	for (const layer of t.layers.all) layer.fontSize(fontSize());
});
