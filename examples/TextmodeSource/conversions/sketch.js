/**
 * @title TextmodeSource.conversions
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });

const makeBand = (brightnessStart, brightnessEnd, characters, charColor, cellColor) => ({
	mode: 'brightness',
	brightnessStart,
	brightnessEnd,
	characters,
	charColor,
	cellColor,
});
const BANDS = [
	makeBand(0, 85, '.:-', [95, 180, 255], [8, 18, 36]),
	makeBand(86, 170, '=+*', [75, 235, 150], [10, 28, 22]),
	makeBand(171, 255, '#%@', [255, 210, 85], [96, 18, 28]),
];
const STACKS = [BANDS, [BANDS[0]], [BANDS[1]], [BANDS[2]]];
const NAMES = ['ALL 3 BANDS', 'DRIZZLE (0..85)', 'RAIN (86..170)', 'STORM CORE (171..255)'];
const TAGS = ['0-85 DRIZ', '86-170 RAIN', '171+ CORE'];
const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 80 });
const ctx = canvas.getContext('2d');
let source = null;
let presetIndex = 0;

function stepPreset(delta) {
	presetIndex = (presetIndex + delta + STACKS.length) % STACKS.length;
	if (source) source.conversions(STACKS[presetIndex]);
}
function paintDopplerRadar(seconds) {
	ctx.clearRect(0, 0, 128, 80);
	ctx.fillStyle = '#122238';
	ctx.beginPath();
	ctx.arc(64, 40, 36, 0, Math.PI * 2);
	ctx.fill();
	const cx = 64 + Math.sin(seconds * 0.7) * 20;
	const cy = 40 + Math.cos(seconds * 0.55) * 10;
	const cloud = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30);
	cloud.addColorStop(0, '#ffffff');
	cloud.addColorStop(0.5, '#999999');
	cloud.addColorStop(1, 'rgba(30, 30, 30, 0)');
	ctx.fillStyle = cloud;
	ctx.fillRect(cx - 30, cy - 30, 60, 60);
}
t.setup(() => {
	source = t.createTexture(canvas).charColorMode('fixed').conversions(STACKS[presetIndex]);
});
t.mouseClicked(() => stepPreset(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') stepPreset(1);
	else if (e.key === 'ArrowLeft') stepPreset(-1);
});
t.draw(() => {
	t.background(6, 12, 22);
	if (!source) return;
	paintDopplerRadar(t.secs);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const radarH = Math.max(8, Math.min(18, Math.floor(t.grid.rows / 2) - safeTop - 4));
	t.translate(0, safeTop + 1 + Math.floor(radarH / 2));
	t.image(source, Math.min(Math.round(radarH * 1.8), t.grid.cols - 4), radarH);
	t.resetMatrix();
	t.printAlign('center', 'top');
	t.cellColor(6, 12, 22);
	for (let i = 0; i < 3; i++) {
		const active = presetIndex === 0 || presetIndex === i + 1;
		t.charColor(...(active ? BANDS[i].charColor : [70, 82, 102]));
		t.print(TAGS[i], (i - 1) * 12, safeTop + radarH + 3, { markup: false });
	}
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
	t.print('TEXTMODESOURCE.CONVERSIONS', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('CONCEPT: WEATHER DOPPLER RADAR', left + 3, top + 5);
	t.charColor(140, 160, 190);
	t.print('Stacks brightness bands per pass.', left + 3, top + 6);
	t.charColor(140, 255, 200);
	t.print('VIEW: ' + NAMES[presetIndex], left + 3, top + 7);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE/ARROWS: CYCLE BANDS', left + 3, top + 8);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	labelLayer.fontSize(getFontSize());
});
