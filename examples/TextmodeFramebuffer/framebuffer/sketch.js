/**
 * @title TextmodeFramebuffer.framebuffer
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const fbo = t.createFramebuffer({ width: 18, height: 10 });
let paused = false;
let waveTick = 0;

function toggleOrStep() {
	paused = !paused;
	if (paused) waveTick += 2;
}
t.mouseClicked(toggleOrStep);
t.keyPressed((event) => {
	if (event.key === ' ') toggleOrStep();
});
t.draw(() => {
	t.background(8, 22, 16);
	if (!paused) waveTick += 0.25;
	fbo.begin();
	t.background(12, 34, 24);
	for (let row = -4; row <= 4; row++) {
		for (let col = -8; col <= 8; col++) {
			const wave = Math.sin(col * 0.5 - waveTick + Math.abs(row) * 0.6);
			t.charColor(wave > 0.3 ? 255 : 95, wave > 0.3 ? 212 : 255, wave > 0.3 ? 82 : 145);
			t.print(wave > 0.3 ? '>' : '=', col, row);
		}
	}
	fbo.end();
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	const gl = t.canvas.getContext('webgl2');
	const handle = fbo.framebuffer;
	const isLive = gl ? gl.isFramebuffer(handle) : handle instanceof WebGLFramebuffer;
	t.translate(-9, safeTop + 6);
	t.image(fbo);
	t.resetMatrix();
	t.cellColor(14, 36, 26);
	t.charColor(95, 255, 145);
	t.print('+------------------+', -19, safeTop);
	t.print('+------------------+', -19, safeTop + 11);
	for (let row = 0; row < 10; row++) t.print('                ', 2, safeTop + 1 + row);
	t.charColor(255, 212, 82);
	t.print('WEBGL FBO BRIDGE', 2, safeTop + 1);
	t.charColor(95, 255, 145);
	t.print('HANDLE: ' + (handle instanceof WebGLFramebuffer ? 'FBO OK' : 'NONE'), 2, safeTop + 3);
	t.print('GL CHECK: ' + (isLive ? 'LIVE' : 'MISSING'), 2, safeTop + 5);
	t.print('SIZE: ' + fbo.width + 'x' + fbo.height, 2, safeTop + 7);
	t.print('WAVE: ' + (paused ? 'HOLD' : 'RUN'), 2, safeTop + 9);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const isFbo = fbo.framebuffer instanceof WebGLFramebuffer;
	const rows = [
		['TEXTMODEFRAMEBUFFER.FRAMEBUFFER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: NATIVE WEBGL FBO BRIDGE', [140, 210, 255]],
		['Exposes the raw WebGLFramebuffer.', [140, 160, 190]],
		['FBO: ' + (isFbo ? 'WebGLFramebuffer' : 'NONE') + ' (' + fbo.width + 'x' + fbo.height + ')', [140, 255, 200]],
		['CLICK OR SPACE: PAUSE / STEP', [255, 200, 80]],
	];
	t.clear();
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	for (let index = 0; index < rows.length; index++) {
		t.charColor(...rows[index][1]);
		t.print(rows[index][0], left + 3, top + 3 + index);
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(cellSize());
	for (const layer of t.layers.all) layer.fontSize(cellSize());
});
