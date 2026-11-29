/**
 * @title TextmodeSource.clearConversions
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const makePass = (min, max, characters, charColor, cellColor) => ({
	mode: 'brightness',
	brightnessStart: min,
	brightnessEnd: max,
	characters,
	charColor,
	cellColor,
});
const PASSES = [
	makePass(0, 90, '.:-', [80, 235, 175], [8, 22, 32]),
	makePass(91, 175, '=+*', [255, 205, 85], [28, 22, 10]),
	makePass(176, 255, '#%@', [255, 105, 125], [48, 14, 24]),
];
const canvas = Object.assign(document.createElement('canvas'), { width: 160, height: 96 });
const ctx = canvas.getContext('2d');
let source = null;
let isCleared = false;
function toggleRadarStack() {
	isCleared = !isCleared;
	if (source) isCleared ? source.clearConversions() : source.conversions(PASSES);
}
function paintCyclone(seconds) {
	const [cx, cy] = [92, 54];
	ctx.fillStyle = '#08101c';
	ctx.fillRect(0, 0, 160, 96);
	for (let arm = 0; arm < 4; arm++) {
		const baseAngle = arm * (Math.PI / 2) - seconds * 1.3;
		for (let step = 0; step < 22; step++) {
			const radius = 12 + step * 2.9;
			const angle = baseAngle + step * 0.17;
			ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.16, 1 - step / 23) * 0.72})`;
			ctx.beginPath();
			ctx.arc(
				cx + Math.cos(angle) * radius,
				cy + Math.sin(angle) * radius * 0.78,
				3 + step * 0.28,
				0,
				Math.PI * 2
			);
			ctx.fill();
		}
	}
	const eyewall = ctx.createRadialGradient(cx, cy, 4, cx, cy, 20);
	eyewall.addColorStop(0, '#08101c');
	eyewall.addColorStop(0.5, '#ffffff');
	eyewall.addColorStop(1, 'rgba(180, 180, 180, 0)');
	ctx.fillStyle = eyewall;
	ctx.fillRect(cx - 20, cy - 20, 40, 40);
}
t.setup(() => {
	source = t.createTexture(canvas).characters(' .:-=+*#%@').charColorMode('fixed').charColor(210, 220, 235);
	source.cellColor(8, 16, 28).conversions(PASSES);
});
t.mouseClicked(toggleRadarStack);
t.keyPressed((e) => e.key === ' ' && toggleRadarStack());
t.draw(() => {
	t.background(8, 16, 28);
	if (!source) return;
	paintCyclone(t.secs);
	t.image(source, t.grid.cols, t.grid.rows);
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
	t.print('TEXTMODESOURCE.CLEARCONVERSIONS', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('CONCEPT: CYCLONE DOPPLER RADAR', left + 3, top + 5);
	t.charColor(140, 160, 190);
	t.print('clearConversions() resets to raw.', left + 3, top + 6);
	t.charColor(140, 255, 200);
	t.print(isCleared ? 'STATE: CLEARED (RAW MONO)' : 'STATE: 3-BAND RADAR STACK', left + 3, top + 7);
	t.charColor(255, 200, 80);
	t.print('CLICK OR SPACE: TOGGLE STACK', left + 3, top + 8);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	labelLayer.fontSize(getFontSize());
});
