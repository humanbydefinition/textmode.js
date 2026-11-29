/**
 * @title TextmodeFramebuffer.begin
 */
const DOME_W = 16;
const DOME_H = 12;
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const DOMES = [
	{ name: 'SOLAR DOME', bg: [12, 28, 22], rim: [52, 165, 98], ink: [125, 235, 145], glow: [255, 225, 105] },
	{ name: 'LUNAR DOME', bg: [10, 18, 40], rim: [56, 138, 215], ink: [130, 215, 255], glow: [170, 250, 255] },
];
const buffers = DOMES.map(() => t.createFramebuffer({ width: DOME_W, height: DOME_H }));
const snap = (val, size, gridSize) => Math.round(val) + ((gridSize + size) % 2) * 0.5;
let activeDome = 0;
function drawTerrarium(index, secs) {
	const dome = DOMES[index];
	const sway = Math.round(Math.sin(secs * 1.8) * 1.4);
	// Calling begin() routes all subsequent draw calls into this framebuffer.
	buffers[index].begin();
	t.char(' ');
	t.charColor(255);
	t.cellColor(...dome.bg);
	t.rect(DOME_W, DOME_H);
	t.printAlign('center', 'middle');
	t.charColor(...dome.ink);
	t.print(index === 0 ? '\\|/@\\|/' : '/\\*//*\\', sway, 1);
	t.print('|', Math.round(sway * 0.5), 2);
	t.charColor(...dome.glow);
	t.print(index === 0 ? '(*)' : '<@>', sway, 0);
	for (let i = 0; i < 6; i++) {
		const a = secs * (1.2 + i * 0.25) + i * 1.1;
		t.print(i % 2 === 0 ? '*' : '.', Math.round(Math.cos(a) * 6), Math.round(-2.6 + Math.sin(a * 1.3) * 1.9));
	}
	t.cellColor(dome.bg[0] + 12, dome.bg[1] + 28, dome.bg[2] + 22);
	t.charColor(...dome.ink);
	t.print('  /\\  /||\\  /\\  ', 0.5, 3);
	t.print('~~~~~~~~~~~~~~~~', 0.5, 4);
	t.print('..::..::..::..::', 0.5, 5);
	buffers[index].end();
}
const toggleDome = () => (activeDome = 1 - activeDome);
t.setup(() => DOMES.forEach((_, i) => drawTerrarium(i, i === 0 ? 0.4 : 1.9)));
t.mouseClicked(toggleDome);
t.keyPressed((e) => (e.key === ' ' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') && toggleDome());
t.draw(() => {
	// Only the active framebuffer calls begin(); the other preserves its last frame.
	drawTerrarium(activeDome, t.secs);
	t.background(8, 11, 20);
	const cy = Math.min(6, Math.max(4, Math.floor(t.grid.rows * 0.1)));
	const offsetX = Math.min(13, Math.floor((t.grid.cols - DOME_W - 4) / 2));
	t.printAlign('center', 'middle');
	DOMES.forEach((dome, idx) => {
		const live = idx === activeDome;
		const x = idx === 0 ? -offsetX : offsetX;
		t.char(' ');
		t.cellColor(...(live ? dome.rim : [30, 38, 54]));
		t.translate(snap(x, DOME_W, t.grid.cols), snap(cy, DOME_H, t.grid.rows));
		t.rect(DOME_W + 2, DOME_H + 2);
		t.image(buffers[idx], DOME_W, DOME_H);
		t.resetMatrix();
		t.cellColor(8, 11, 20);
		t.charColor(...(live ? [140, 255, 200] : [115, 135, 165]));
		t.print(live ? `[ ${dome.name} ]` : dome.name, x, cy - 8, { markup: false });
		t.charColor(...(live ? [255, 210, 90] : [95, 115, 145]));
		t.print(live ? 'ACTIVE: BEGIN()' : 'HELD SNAPSHOT', x, cy + 8, { markup: false });
	});
	t.charColor(255, 210, 90);
	t.print(activeDome === 0 ? '<<==' : '==>>', 0, cy, { markup: false });
	t.printAlign('left', 'top');
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODEFRAMEBUFFER.BEGIN', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DUAL TERRARIUM DRAW ROUTER', [140, 210, 255]],
		['begin() directs drawing to one buffer.', [140, 160, 190]],
		[`TARGET: ${DOMES[activeDome].name} (${activeDome === 0 ? 'LEFT' : 'RIGHT'})`, [140, 255, 200]],
		['CLICK, SPACE OR ARROWS: SWITCH TARGET', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 21, top + 5.5);
	t.rect(41, 8);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	for (const target of [t, ...t.layers.all]) target.fontSize(getFontSize());
});
