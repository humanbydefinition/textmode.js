/**
 * @title plugins.TextmodePluginContext.on (layerDisposed)
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
let t;
let disposedCount = 0;
let debrisFrame = -999;
const rings = [];

const shedPlugin = {
	name: 'ring-shed',
	install(_textmodifier, context) {
		context.on('layerDisposed', () => {
			disposedCount += 1;
			debrisFrame = t.frameCount;
		});
	},
};
t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: fontSize(),
	plugins: [shedPlugin],
});

const ringRow = (rows, level) => Math.floor(rows * 0.12) - level * 3;

function addRing(level) {
	const layer = t.layers.add({ fontSize: fontSize() });
	layer.draw(() => {
		t.clear();
		const halfWidth = Math.max(6, Math.min(12, Math.floor(t.grid.cols * 0.24)));
		const row = ringRow(t.grid.rows, level);
		t.cellColor(32, 12, 52);
		t.charColor(170 + level * 25, 120, 255);
		t.print(`[${'#'.repeat(halfWidth * 2 - 2)}]\n|${':'.repeat(halfWidth * 2 - 2)}|`, -halfWidth, row);
	});
	t.layers.move(layer, 0);
	rings.push({ layer, level });
}
for (let level = 0; level < 3; level += 1) addRing(level);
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
function shedTopRing() {
	const ring = rings[rings.length - 1];
	if (!ring) return;
	// remove() fires layerDisposed, then the layer frees its framebuffer.
	t.layers.remove(ring.layer);
	rings.pop();
}
t.mouseClicked(() => shedTopRing());
t.draw(() => {
	const { cols, rows } = t.grid;
	t.background(8, 4, 18);
	// A dim ground line stays under the ring stack.
	t.charColor(84, 62, 128);
	t.print('='.repeat(Math.min(26, cols - 8)), -Math.min(13, Math.floor(cols / 2) - 4), ringRow(rows, -1) + 2);
	const age = t.frameCount - debrisFrame;
	if (age < 42) {
		for (let i = 0; i < 26; i += 1) {
			t.charColor(255, 140 + i * 3, 90);
			const x = Math.round(Math.cos(i * 2.4) * (3 + age * 0.35) + Math.sin(i * 2.4) * 4);
			t.print(i % 3 ? '.' : '*', x, ringRow(rows, rings.length) + Math.round(age * 0.3));
		}
	}
	if (rings.length > 0 && t.frameCount % 160 === 0) shedTopRing();
	if (rings.length === 0 && t.frameCount % 160 === 80) for (let level = 0; level < 3; level += 1) addRing(level);
});
labelLayer.draw(() => {
	drawLabel([
		['PLUGINCONTEXT.ON (LAYERDISPOSED)', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['TEARDOWN CALLBACK FOR EACH LAYER', [140, 210, 255]],
		['remove() frees the layer after the hook.', [140, 160, 190]],
		[`DISPOSED: ${disposedCount}   RINGS: ${rings.length}`, [140, 255, 200]],
		['CLICK TO SHED THE TOP RING', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(fontSize());
	for (const layer of t.layers.all) layer.fontSize(fontSize());
});
