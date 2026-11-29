/**
 * @title TextmodeFramebuffer.textures
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const frameBuffer = t.createFramebuffer({ width: 32, height: 8 });
const NAMES = ['TEX 0 GEO', 'TEX 1 FG', 'TEX 2 BG'];
const MODES = ['ALL', 'GEO', 'FG', 'BG'];
let activeMode = 0;

function cycleMode() {
	activeMode = (activeMode + 1) % MODES.length;
}
t.mouseClicked(cycleMode);
t.keyPressed((event) => {
	if (event.key === ' ') cycleMode();
});
t.draw(() => {
	t.background(14, 9, 28);
	frameBuffer.begin();
	t.background(24, 14, 46);
	const shift = Math.floor(t.frameCount * 0.2);
	for (let row = -3; row <= 3; row++) {
		for (let col = -15; col <= 15; col += 2) {
			const band = Math.abs(col + row + shift) % 6;
			const pink = band < 3;
			t.charColor(pink ? 255 : 68, pink ? 78 : 232, pink ? 198 : 255);
			t.cellColor(pink ? 64 : 20, pink ? 18 : 42, pink ? 82 : 78);
			if (activeMode === 1) t.charColor(255, 212, 82);
			if (activeMode === 2) t.print('##', col, row);
			else if (activeMode === 3) t.print('  ', col, row);
			else t.print(band % 2 === 0 ? '*:' : '+=', col, row);
		}
	}
	frameBuffer.end();
	const safeTop = -Math.floor(t.grid.rows / 2) + 12;
	t.translate(0, safeTop + 5);
	t.image(frameBuffer);
	t.resetMatrix();
	t.cellColor(14, 9, 28);
	t.charColor(255, 212, 82);
	t.print('+' + '-'.repeat(32) + '+', -17, safeTop);
	t.print('+' + '-'.repeat(32) + '+', -17, safeTop + 9);
	const count = frameBuffer.textures.length;
	for (let index = 0; index < count; index++) {
		const lit = activeMode === 0 || activeMode === index + 1;
		const ready = frameBuffer.textures[index] instanceof WebGLTexture;
		t.cellColor(lit ? 38 : 20, lit ? 20 : 14, lit ? 68 : 38);
		t.charColor(lit ? 255 : 105, lit ? 212 : 95, lit ? 82 : 140);
		t.print('[' + NAMES[index] + ']\n ' + (ready ? 'WebGLTex' : 'WAIT') + ' ', -17 + index * 12, safeTop + 11);
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const texCount = frameBuffer.textures.length;
	const rows = [
		['TEXTMODEFRAMEBUFFER.TEXTURES', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: 3-TEXTURE FBO TARGETS', [140, 210, 255]],
		['textures holds the 3 WebGLTextures.', [140, 160, 190]],
		['TEXTURES: ' + texCount + ' | MODE: ' + MODES[activeMode], [140, 255, 200]],
		['CLICK OR SPACE: CYCLE ATTACHMENT', [255, 200, 80]],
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
