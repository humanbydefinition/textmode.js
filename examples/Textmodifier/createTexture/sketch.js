/**
 * @title Textmodifier.createTexture
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const RAMPS = [' .:-=+*#%@', ' .oO#@'];
const RAMP_NAMES = ['CLASSIC', 'BLOCKY'];
let rampIndex = 0;
let ctx2d = null;
let clockTex = null;

function toggleRamp() {
	rampIndex = (rampIndex + 1) % RAMPS.length;
	if (clockTex) clockTex.characters(RAMPS[rampIndex]);
}
t.setup(() => {
	const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 96 });
	ctx2d = canvas.getContext('2d');
	clockTex = t.createTexture(canvas).characters(RAMPS[rampIndex]).charColorMode('sampled');
	clockTex.cellColorMode('fixed').cellColor(10, 16, 24);
});
t.mouseClicked(toggleRamp);
t.keyPressed((event) => {
	if (event.key === ' ') toggleRamp();
});

function strokeLine(x1, y1, x2, y2, width, color) {
	ctx2d.strokeStyle = color;
	ctx2d.lineWidth = width;
	ctx2d.beginPath();
	ctx2d.moveTo(x1, y1);
	ctx2d.lineTo(x2, y2);
	ctx2d.stroke();
}

function paintClockCanvas() {
	const sec = t.secs * ((Math.PI * 2) / 12) - Math.PI / 2;
	const min = t.secs * ((Math.PI * 2) / 72) - Math.PI / 2;
	const swing = Math.sin(t.secs * 2.4) * 0.65;
	const bobX = 64 + Math.sin(swing) * 24;
	const bobY = 62 + Math.cos(swing) * 24;
	ctx2d.fillStyle = '#0a1018';
	ctx2d.fillRect(0, 0, 128, 96);
	ctx2d.fillStyle = '#182436';
	ctx2d.strokeStyle = '#f5ecd7';
	ctx2d.lineWidth = 4;
	ctx2d.beginPath();
	ctx2d.arc(64, 34, 28, 0, Math.PI * 2);
	ctx2d.fill();
	ctx2d.stroke();
	strokeLine(64, 34, 64 + Math.cos(min) * 16, 34 + Math.sin(min) * 16, 5, '#f5ecd7');
	strokeLine(64, 34, 64 + Math.cos(sec) * 22, 34 + Math.sin(sec) * 22, 4, '#ef4444');
	strokeLine(64, 62, bobX, bobY, 3, '#94a3b8');
	ctx2d.fillStyle = '#5eead4';
	ctx2d.beginPath();
	ctx2d.arc(bobX, bobY, 8, 0, Math.PI * 2);
	ctx2d.fill();
}
t.draw(() => {
	t.background(10, 16, 24);
	if (!clockTex) return;
	paintClockCanvas();
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const areaH = Math.max(10, Math.floor(t.grid.rows / 2) - safeTop - 1);
	const drawH = Math.max(8, Math.min(areaH, Math.floor((t.grid.cols - 4) * 0.75)));
	t.translate(0, safeTop + Math.floor(areaH / 2));
	t.image(clockTex, Math.round(drawH * (128 / 96)), drawH);
	t.resetMatrix();
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.CREATETEXTURE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LIVE 2D CANVAS CLOCK', [140, 210, 255]],
		['createTexture(canvas) streams 2D art', [140, 160, 190]],
		['RAMP: ' + RAMP_NAMES[rampIndex] + ' (' + RAMPS[rampIndex].trim() + ')', [140, 255, 200]],
		['CLICK OR SPACE: TOGGLE GLYPH RAMP', [255, 200, 80]],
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
