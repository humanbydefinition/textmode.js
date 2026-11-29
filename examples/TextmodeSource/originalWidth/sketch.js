/**
 * @title TextmodeSource.originalWidth
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const DISPLAY_WIDTHS = [14, 24, 38];
const canvas = Object.assign(document.createElement('canvas'), { width: 180, height: 64 });
const ctx = canvas.getContext('2d');
let widthIndex = 1;
let smoothCols = 24;
let drawCols = 24;
let source = null;
const stepWidth = (delta) => {
	widthIndex = (widthIndex + delta + DISPLAY_WIDTHS.length) % DISPLAY_WIDTHS.length;
};
function paintAlpinePanorama(seconds) {
	const sky = ctx.createLinearGradient(0, 0, 0, 50);
	sky.addColorStop(0, '#0c0e1a');
	sky.addColorStop(1, '#ffaf5f');
	ctx.fillStyle = sky;
	ctx.fillRect(0, 0, 180, 64);
	ctx.fillStyle = '#fff0b8';
	ctx.beginPath();
	ctx.arc(90 + Math.sin(seconds * 0.4) * 18, 34, 9, 0, Math.PI * 2);
	ctx.fill();
	const peaks = [44, 24, 36, 16, 32, 14, 34, 20, 42];
	ctx.fillStyle = '#ebf5ff';
	ctx.beginPath();
	ctx.moveTo(0, 52);
	for (let i = 0; i < peaks.length; i++) ctx.lineTo(i * 22.5, peaks[i]);
	ctx.lineTo(180, 52);
	ctx.fill();
	ctx.fillStyle = '#ffaf5f';
	ctx.fillRect(0, 52, 180, 3);
}
t.setup(() => (source = t.createTexture(canvas).characters(' .:-=+*#%@').cellColor(12, 14, 26)));
t.mouseClicked(() => stepWidth(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') stepWidth(1);
	else if (e.key === 'ArrowLeft') stepWidth(-1);
});
t.draw(() => {
	t.background(12, 14, 26);
	if (!source) return;
	paintAlpinePanorama(t.secs);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const viewH = Math.max(7, Math.min(14, t.grid.rows - 18));
	smoothCols += (Math.min(DISPLAY_WIDTHS[widthIndex], t.grid.cols - 8) - smoothCols) * 0.16;
	drawCols = Math.max(10, Math.round(smoothCols));
	t.translate(0, safeTop + Math.floor(viewH / 2) + 1);
	t.image(source, drawCols, viewH);
	t.resetMatrix();
	const leftEdge = -Math.floor(drawCols / 2) - 2;
	t.printAlign('left', 'top');
	t.cellColor(12, 14, 26);
	t.charColor(235, 190, 95);
	for (let r = 0; r < viewH; r++) {
		t.print(r === 0 || r === viewH - 1 ? '+' : '[', leftEdge, safeTop + 1 + r);
		t.print(r === 0 || r === viewH - 1 ? '+' : ']', leftEdge + drawCols + 3, safeTop + 1 + r);
	}
	const span = Math.min(20, Math.max(8, t.grid.cols - 22));
	const barLeft = -Math.floor((span + 16) / 2);
	const fill = Math.max(2, Math.round((drawCols / 38) * span));
	const bar = '#'.repeat(fill) + '.'.repeat(span - fill);
	t.charColor(255, 175, 95);
	t.print(`DRAWN:${String(drawCols).padStart(2, ' ')} COLS [${bar}]`, barLeft, safeTop + viewH + 3);
	t.charColor(140, 255, 200);
	t.print(`ORIG :${source.originalWidth} PX  [${'='.repeat(span)}]`, barLeft, safeTop + viewH + 5);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('TEXTMODESOURCE.ORIGINALWIDTH', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('CONCEPT: ALPINE TELEPHOTO FINDER', left + 3, top + 5);
	t.charColor(140, 160, 190);
	t.print('originalWidth stays 180 px on zoom.', left + 3, top + 6);
	t.charColor(140, 255, 200);
	t.print(`ORIG: ${source ? source.originalWidth : 180} PX | DRAWN: ${drawCols} COLS`, left + 3, top + 7);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE/ARROWS: STEP WIDTH', left + 3, top + 8);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	labelLayer.fontSize(getFontSize());
});
