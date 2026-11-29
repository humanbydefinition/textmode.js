/**
 * @title TextmodeSource.width
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
const PRESETS = [
	[180, 56, 'SCOPE'],
	[100, 90, 'CLASSIC'],
	[48, 128, 'VERTICAL'],
];
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
let presetIndex = 0;
let source = null;

function buildSource() {
	if (source) source.dispose();
	[canvas.width, canvas.height] = PRESETS[presetIndex];
	source = t.createTexture(canvas).characters(' .:-=+*#%@').cellColor(10, 12, 22);
}
function paintCinema(frame) {
	const { width: w, height: h } = canvas;
	ctx.fillStyle = '#0f172a';
	ctx.fillRect(0, 0, w, h);
	const cx = ((frame * 1.8) % (w + 48)) - 24;
	const cy = h * 0.5 + Math.sin(frame * 0.05) * (h * 0.25);
	ctx.fillStyle = '#38bdf8';
	ctx.fillRect(cx - 24, cy - 3, 24, 6);
	ctx.fillStyle = '#fde68a';
	ctx.fillRect(cx - 6, cy - 6, 12, 12);
	const cw = Math.max(8, Math.round(w * 0.14 + Math.sin(frame * 0.04) * 3));
	ctx.fillStyle = '#dc2626';
	ctx.fillRect(0, 0, cw, h);
	ctx.fillRect(w - cw, 0, cw, h);
}
const stepPreset = (delta) => {
	presetIndex = (presetIndex + delta + PRESETS.length) % PRESETS.length;
	buildSource();
};
t.setup(buildSource);
t.mouseClicked(() => stepPreset(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') stepPreset(1);
	else if (e.key === 'ArrowLeft') stepPreset(-1);
});
t.draw(() => {
	t.background(10, 12, 22);
	if (!source) return;
	paintCinema(t.frameCount);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const maxH = Math.max(6, t.grid.rows - 16);
	const fit = Math.min(1, Math.max(10, t.grid.cols - 8) / source.width, maxH / source.height);
	t.translate(0, safeTop + Math.floor(maxH / 2));
	t.image(source, Math.max(4, Math.round(source.width * fit)), Math.max(4, Math.round(source.height * fit)));
	t.resetMatrix();
	const railW = Math.min(34, t.grid.cols - 8);
	const spanCols = Math.max(2, Math.round((source.width / t.grid.cols) * railW));
	const railY = safeTop + maxH + 1;
	t.printAlign('left', 'top');
	t.cellColor(18, 22, 34);
	t.charColor(65, 80, 105);
	t.print('-'.repeat(railW), -Math.floor(railW / 2), railY);
	t.charColor(255, 195, 75);
	t.print(`|${'='.repeat(Math.max(0, spanCols - 2))}|`, -Math.floor(spanCols / 2), railY);
	t.cellColor(10, 12, 22);
	const readout = `WIDTH: ${source.width} / ${t.grid.cols} COLS`;
	t.print(readout, -Math.floor(readout.length / 2), railY + 2);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const cols = t.layers.base.grid.cols;
	const rows = [
		['TEXTMODESOURCE.WIDTH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CINEMA SCREEN ASPECT SCOPE', [140, 210, 255]],
		['width returns fitted grid columns.', [140, 160, 190]],
		[`WIDTH: ${source ? source.width : 0}/${cols} COLS (${PRESETS[presetIndex][2]})`, [140, 255, 200]],
		['CLICK/SPACE/LEFT-RIGHT: CHANGE SCREEN', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 21, top + 5.5);
	t.rect(39, 8);
	t.resetMatrix();
	rows.forEach(([txt, c], i) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + i);
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(fontSize());
	for (const layer of t.layers.all) layer.fontSize(fontSize());
});
