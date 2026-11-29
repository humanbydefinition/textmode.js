/**
 * @title TextmodeSource.brightnessRange
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });

const BANDS = [
	{ min: 0, max: 85, name: 'DEEP SEA', tag: '0-85 SEA', rgb: [75, 165, 255] },
	{ min: 86, max: 170, name: 'COASTAL SLOPE', tag: '86-170 COAST', rgb: [95, 230, 150] },
	{ min: 171, max: 255, name: 'SUMMIT PEAK', tag: '171+ PEAK', rgb: [255, 205, 85] },
	{ min: 0, max: 255, name: 'FULL TERRAIN', tag: '', rgb: [220, 240, 255] },
];
const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 80 });
const ctx = canvas.getContext('2d');
let source = null;
let bandIndex = 3;

function stepBand(delta) {
	bandIndex = (bandIndex + delta + BANDS.length) % BANDS.length;
	if (source) source.brightnessRange(BANDS[bandIndex].min, BANDS[bandIndex].max);
}

function paintVolcanicIsland(seconds) {
	const swell = 44 + Math.sin(seconds * 1.8) * 6;
	const island = ctx.createRadialGradient(58, 38, 4 + Math.sin(seconds * 2.6) * 2.5, 64, 40, swell);
	island.addColorStop(0, '#fff4b0');
	island.addColorStop(0.22, '#ffb040');
	island.addColorStop(0.45, '#b8a848');
	island.addColorStop(0.65, '#36b472');
	island.addColorStop(0.84, '#22669a');
	island.addColorStop(1, '#0e2858');
	ctx.fillStyle = island;
	ctx.fillRect(0, 0, 128, 80);
}

t.setup(() => {
	const band = BANDS[bandIndex];
	source = t.createTexture(canvas).characters(' .:-=+*#%@').cellColor(10, 14, 24).brightnessRange(band.min, band.max);
});
t.mouseClicked(() => stepBand(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') stepBand(1);
	else if (e.key === 'ArrowLeft') stepBand(-1);
});

t.draw(() => {
	t.background(10, 14, 24);
	if (!source) return;
	paintVolcanicIsland(t.secs);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const mapH = Math.max(8, Math.min(18, Math.floor(t.grid.rows / 2) - safeTop - 4));
	t.translate(0, safeTop + 1 + Math.floor(mapH / 2));
	t.image(source, Math.min(Math.round(mapH * 1.8), t.grid.cols - 4), mapH);
	t.resetMatrix();
	t.printAlign('center', 'top');
	t.cellColor(10, 14, 24);
	for (let i = 0; i < 3; i++) {
		const active = bandIndex === 3 || bandIndex === i;
		const c = BANDS[i].rgb;
		t.charColor(active ? c[0] : 75, active ? c[1] : 85, active ? c[2] : 105);
		t.print(BANDS[i].tag, (i - 1) * 12, safeTop + mapH + 3, { markup: false });
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const band = BANDS[bandIndex];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('TEXTMODESOURCE.BRIGHTNESSRANGE', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('CONCEPT: VOLCANIC CONTOUR SLICER', left + 3, top + 5);
	t.charColor(140, 160, 190);
	t.print('Keeps pixels in min..max brightness.', left + 3, top + 6);
	t.charColor(140, 255, 200);
	t.print(`BAND: ${band.name} (${band.min}..${band.max})`, left + 3, top + 7);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE/ARROWS: STEP BAND', left + 3, top + 8);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	labelLayer.fontSize(getFontSize());
});
