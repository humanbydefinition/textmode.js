/**
 * @title TextmodeFramebuffer.height
 */
const HEIGHTS = [6, 10, 14, 18];
const FB_W = 14;
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
let heightIndex = 1;
let autoStep = true;
let lastStepFrame = 0;
const safeHeight = (target) => Math.min(target, Math.max(6, (t.grid ? t.grid.rows : 30) - 14));
const frameBuffer = t.createFramebuffer({ width: FB_W, height: HEIGHTS[heightIndex] });

function stepHeight(delta, fromUser) {
	if (fromUser) autoStep = false;
	heightIndex = (heightIndex + delta + HEIGHTS.length) % HEIGHTS.length;
	lastStepFrame = t.frameCount;
}
t.mouseClicked(() => stepHeight(1, true));
t.keyPressed((e) => {
	if (e.key === 'ArrowUp' || e.key === ' ') stepHeight(1, true);
	else if (e.key === 'ArrowDown') stepHeight(-1, true);
});
t.draw(() => {
	if (autoStep && t.frameCount - lastStepFrame >= 120) stepHeight(1, false);
	const targetH = safeHeight(HEIGHTS[heightIndex]);
	if (frameBuffer.height !== targetH) frameBuffer.resize(FB_W, targetH);
	const fbHeight = frameBuffer.height;
	const cabRow = Math.round((Math.sin(t.frameCount * 0.06) + 1) * 0.5 * (fbHeight - 1));
	frameBuffer.begin();
	t.background(16, 22, 42);
	const fbTop = -Math.floor(fbHeight / 2);
	for (let row = 0; row < fbHeight; row++) {
		const isCab = row === cabRow;
		t.charColor(isCab ? 255 : 110, isCab ? 205 : 155, isCab ? 95 : 210);
		t.cellColor(isCab ? 58 : 18, isCab ? 42 : 26, isCab ? 18 : 48);
		t.print(isCab ? '| [==LIFT==] |' : '|     ::     |', -7, fbTop + row);
	}
	frameBuffer.end();
	t.background(10, 14, 26);
	const shaftTop = -Math.floor(t.grid.rows / 2) + 11;
	t.charColor(255, 205, 95);
	t.cellColor(10, 14, 26);
	t.print('+=== SHAFT ==+', -7, shaftTop - 1);
	t.translate(0, shaftTop + fbHeight / 2);
	t.image(frameBuffer, FB_W, fbHeight);
	t.resetMatrix();
	for (let row = 0; row < fbHeight; row++) {
		const floorNum = String(fbHeight - row).padStart(2, '0');
		const active = row === cabRow;
		t.charColor(active ? 255 : 110, active ? 215 : 245, active ? 110 : 195);
		t.print(`F${floorNum} *`, -13, shaftTop + row);
		t.print(`* F${floorNum}`, 8, shaftTop + row);
	}
	t.charColor(255, 205, 95);
	t.print(`HEIGHT: ${fbHeight} ROWS`, -7, shaftTop + fbHeight + 1);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODEFRAMEBUFFER.HEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: OFFSCREEN ROW COUNT', [140, 210, 255]],
		['height sets vertical cell count.', [140, 160, 190]],
		[`FB.HEIGHT: ${frameBuffer.height} ROWS (WIDTH ${frameBuffer.width})`, [140, 255, 200]],
		['CLICK/SPACE/UP-DOWN: STEP HEIGHT', [255, 200, 80]],
	];
	t.clear();
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
	frameBuffer.resize(FB_W, safeHeight(HEIGHTS[heightIndex]));
});
