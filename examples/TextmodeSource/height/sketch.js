/**
 * @title TextmodeSource.height
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const NAMES = ['RIDGE', 'VISTA', 'CANYON'];
const HEIGHTS = [24, 54, 128];
const offscreen = document.createElement('canvas');
const ctx = offscreen.getContext('2d');
let [preset, source] = [1, null];

function rebuild(delta = 0) {
	preset = (preset + delta + HEIGHTS.length) % HEIGHTS.length;
	if (source) source.dispose();
	offscreen.width = 160;
	offscreen.height = HEIGHTS[preset];
	source = t.createTexture(offscreen).characters(' .:-=+*#%@').cellColor(10, 14, 26);
}
function paintPanorama(sec) {
	const [w, h] = [offscreen.width, offscreen.height];
	const horizon = h * 0.56;
	const sky = ctx.createLinearGradient(0, 0, 0, horizon);
	sky.addColorStop(0, '#0c1836');
	sky.addColorStop(1, '#e87a48');
	ctx.fillStyle = sky;
	ctx.fillRect(0, 0, w, horizon);
	const sx = w * 0.5 + Math.sin(sec * 0.45) * 26;
	ctx.fillStyle = '#fde068';
	ctx.beginPath();
	ctx.arc(sx, horizon - h * 0.16, Math.max(8, h * 0.11), 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = '#1d2d44';
	ctx.beginPath();
	[0, 0.28, 0.54, 0.8, 1].forEach((px, i) => ctx.lineTo(w * px, horizon - h * [0, 0.25, 0.08, 0.28, 0][i]));
	ctx.fill();
	ctx.fillStyle = '#142a46';
	ctx.fillRect(0, horizon, w, h - horizon);
	ctx.fillStyle = '#facc15';
	for (let r = 0; r < 5; r++)
		ctx.fillRect(sx - 13 + r * 2, horizon + 4 + r * 4, 26 - r * 4 + Math.sin(sec * 2.4 + r) * 5, 2);
}
t.setup(() => rebuild(0));
t.mouseClicked(() => rebuild(1));
t.keyPressed((e) => (e.key === ' ' || e.key === 'ArrowDown' ? rebuild(1) : e.key === 'ArrowUp' && rebuild(-1)));
t.draw(() => {
	t.background(8, 12, 22);
	if (!source) return;
	paintPanorama(t.secs);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const availH = Math.max(8, Math.floor(t.grid.rows / 2) - safeTop - 2);
	const fit = Math.min(1, Math.max(12, t.grid.cols - 16) / source.width, availH / source.height);
	const [drawW, drawH] = [Math.max(6, Math.round(source.width * fit)), Math.max(4, Math.round(source.height * fit))];
	const cy = safeTop + Math.floor(availH / 2);
	t.cellColor(18, 28, 48);
	t.char(' ');
	t.translate(-4, cy);
	t.rect(drawW + 2, drawH + 2);
	t.image(source, drawW, drawH);
	t.resetMatrix();
	const railX = Math.floor(drawW / 2);
	const spanTop = cy - Math.floor(drawH / 2);
	t.cellColor(8, 12, 22);
	for (let y = cy - Math.floor(availH / 2); y < cy + Math.ceil(availH / 2); y++) {
		const inside = y >= spanTop && y < spanTop + drawH;
		t.charColor(inside ? 120 : 55, inside ? 245 : 85, inside ? 210 : 120);
		t.print(inside ? '#' : '|', railX, y);
	}
	t.charColor(255, 200, 80);
	t.print(`H:${source.height}`, railX + 2, cy);
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const lines = [
		['TEXTMODESOURCE.HEIGHT', 120, 240, 180],
		['------------------------------------', 70, 100, 140],
		['CONCEPT: ALPINE ELEVATION VIEWPORT', 140, 210, 255],
		['source.height reports fitted rows.', 140, 160, 190],
		[`HEIGHT: ${source ? source.height : 0} ROWS (${HEIGHTS[preset]}PX ${NAMES[preset]})`, 140, 255, 200],
		['CLICK, SPACE OR UP/DOWN: CYCLE HEIGHT', 255, 200, 80],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 21, top + 5.5);
	t.rect(41, 8);
	t.resetMatrix();
	lines.forEach(([txt, r, g, b], i) => {
		t.charColor(r, g, b);
		t.print(txt, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	for (const layer of t.layers.all) layer.fontSize(getFontSize());
});
