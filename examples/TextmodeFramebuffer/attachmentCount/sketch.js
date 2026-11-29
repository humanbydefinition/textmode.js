/**
 * @title TextmodeFramebuffer.attachmentCount
 */
const TRACK_RGB = [255, 195, 75, 85, 225, 245, 255, 110, 95];
const CHANNELS = ['A0:GLYPH', 'A1:FG-RGB', 'A2:BG-RGB', 'A3:EXTRA'];
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
let attachCount = 3;
let autoCycle = true;
let lastStepFrame = 0;
let frameBuffer = t.createFramebuffer({ width: 28, height: 8, attachments: attachCount });

function setAttachments(nextCount, fromUser) {
	if (fromUser) autoCycle = false;
	attachCount = ((nextCount - 1 + 4) % 4) + 1;
	lastStepFrame = t.frameCount;
	frameBuffer.dispose();
	frameBuffer = t.createFramebuffer({ width: 28, height: 8, attachments: attachCount });
}
t.mouseClicked(() => setAttachments(attachCount + 1, true));
t.keyPressed((e) => {
	if (e.key === 'ArrowRight' || e.key === ' ') setAttachments(attachCount + 1, true);
	else if (e.key === 'ArrowLeft') setAttachments(attachCount - 1, true);
});
t.draw(() => {
	if (autoCycle && t.frameCount - lastStepFrame >= 120) setAttachments(attachCount + 1, false);
	const count = frameBuffer.attachmentCount;
	frameBuffer.begin();
	if (count === 1) t.clear();
	else t.background(28, 22, 32);
	for (let bar = 0; bar < 7; bar++) {
		const c = (bar % 3) * 3;
		const barH = 2 + Math.round((Math.sin(t.frameCount * 0.09 + bar * 0.9) + 1) * 3);
		t.charColor(TRACK_RGB[c], TRACK_RGB[c + 1], TRACK_RGB[c + 2]);
		t.cellColor(TRACK_RGB[c] * 0.22, TRACK_RGB[c + 1] * 0.22, TRACK_RGB[c + 2] * 0.22);
		for (let row = 8 - barH; row < 8; row++) t.print(row === 8 - barH ? '==' : '||', -13 + bar * 4, row - 4);
	}
	frameBuffer.end();
	t.background(16, 14, 18);
	const topRow = -Math.floor(t.grid.rows / 2) + 11 + Math.max(0, Math.floor((t.grid.rows - 30) / 2));
	t.charColor(255, 195, 75);
	t.cellColor(30, 24, 34);
	t.print('+-- 4-TRACK STUDIO CONSOLE --+', -15, topRow);
	if (count > 1) {
		t.translate(0, topRow + 5);
		t.image(frameBuffer, 28, 8);
		t.resetMatrix();
	} else {
		// 1-attachment FBOs lack A1 color, so decode A0 glyph indices via readPixels(0).
		const raw = frameBuffer.readPixels(0);
		t.charColor(235, 235, 245);
		t.cellColor(16, 14, 18);
		for (let i = 0; i < 224; i++) {
			const g = raw[i * 4] + raw[i * 4 + 1] * 256;
			if (g > 0 && t.font.characters[g])
				t.print(t.font.characters[g].character, -14 + (i % 28), topRow + 1 + Math.floor(i / 28));
		}
	}
	for (let ch = 0; ch < 4; ch++) {
		const on = ch < count;
		const lvl = on ? Math.round((Math.sin(t.frameCount * 0.1 + ch * 1.3) + 1) * 2.5) : 0;
		const x = -21 + ch * 11;
		t.charColor(on ? 235 : 85, on ? 235 : 80, on ? 245 : 95);
		t.cellColor(on ? 34 : 20, on ? 30 : 18, on ? 40 : 24);
		t.print(`[${'|'.repeat(lvl).padEnd(5, '.')}]`, x, topRow + 10);
		t.charColor(on ? 255 : 95, on ? 195 : 85, on ? 75 : 100);
		t.print(CHANNELS[ch], x, topRow + 11);
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const n = frameBuffer.attachmentCount;
	const rows = [
		['TEXTMODEFRAMEBUFFER.ATTACHMENTCOUNT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: 4-TRACK MRT ATTACHMENTS', [140, 210, 255]],
		['Counts glyph & color buffer targets.', [140, 160, 190]],
		[`ATTACH: ${n}/4 (${CHANNELS[n - 1]})`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: REBUILD (1-4)', [255, 200, 80]],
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
});
