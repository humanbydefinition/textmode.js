/**
 * @title Textmodifier.color
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });

const CONTRASTS = [
	{ name: 'HIGH', lit: 240, mid: 145, dark: 36 },
	{ name: 'SOFT', lit: 205, mid: 135, dark: 64 },
	{ name: 'ECLIPSE', lit: 150, mid: 88, dark: 28 },
];
const PHASES = [-0.72, -0.42, -0.14, 0, 0.14, 0.42, 0.72];
const state = { mode: 0, focus: 3, red: 240, norm: 0.94 };

t.mouseClicked(() => (state.mode = (state.mode + 1) % CONTRASTS.length));
t.keyPressed((event) => {
	if (event.key === ' ') state.mode = (state.mode + 1) % CONTRASTS.length;
});

function drawMoon(cx, cy, radius, bias, palette) {
	const litTone = t.color(palette.lit, 245);
	const midTone = t.color(palette.mid, 230);
	const darkTone = t.color(palette.dark, 215);
	for (let dy = -radius; dy <= radius; dy += 1) {
		const terminator = Math.sqrt(Math.max(0, radius * radius - dy * dy)) * bias;
		for (let dx = -radius; dx <= radius; dx += 1) {
			if (dx * dx + dy * dy > radius * radius + 0.6) continue;
			const lit = bias <= 0 ? dx >= terminator : dx <= terminator;
			t.push();
			t.translate(cx + dx, cy + dy);
			t.cellColor(lit ? (Math.abs(dx - terminator) < 0.75 ? midTone : litTone) : darkTone);
			t.charColor(lit ? palette.dark + 25 : palette.mid);
			t.char((dx + dy) % 3 === 0 ? 'o' : '.');
			t.point();
			t.pop();
		}
	}
}

t.draw(() => {
	t.background(8, 10, 16);
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 10;
	const areaH = Math.max(10, Math.floor(rows / 2) - safeTop - 1);
	const moonY = safeTop + Math.floor(areaH * 0.45);
	const spacing = Math.max(4, Math.min(7, Math.floor((cols - 6) / PHASES.length)));
	const radius = spacing >= 6 ? 2 : 1;
	const palette = CONTRASTS[state.mode];
	state.focus = Math.floor(t.secs * 0.85) % PHASES.length;
	const sampleTone = t.color(palette.lit - Math.abs(state.focus - 3) * 28, 240);
	state.red = sampleTone.r;
	state.norm = sampleTone.normalized[0];

	for (let i = 0; i < PHASES.length; i += 1) {
		const moonX = (i - 3) * spacing;
		drawMoon(moonX, moonY, radius, PHASES[i], palette);
		if (i === state.focus) {
			t.stroke(t.color(235, 240));
			t.printAlign('center', 'middle');
			t.print('[', moonX - radius - 1, moonY, { markup: false });
			t.print(']', moonX + radius + 1, moonY, { markup: false });
		}
	}
	t.printAlign('center', 'middle');
	t.charColor(t.color(130, 220));
	t.cellColor(8, 10, 16);
	t.print(`PHASE ${state.focus + 1}/7  .r=${state.red}  n=${state.norm.toFixed(2)}`, 0, safeTop + areaH - 2);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5);
	t.rect(38, 7);
	t.resetMatrix();
	const status = `${CONTRASTS[state.mode].name} | P${state.focus + 1} .r=${state.red} n=${state.norm.toFixed(2)}`;
	t.charColor(120, 240, 180);
	t.print('TEXTMODIFIER.COLOR', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('t.color(gray, a?) lunar albedos', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(status, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: STEP LUNAR CONTRAST', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
