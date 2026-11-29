/**
 * @title Textmodifier.stroke
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });

const RATIOS = [
	{ label: '1:2', fx: 1, fy: 2 },
	{ label: '2:3', fx: 2, fy: 3 },
	{ label: '3:4', fx: 3, fy: 4 },
];
const state = { ratioIndex: 0, ink: [140, 255, 185] };

function stepRatio(step = 1) {
	state.ratioIndex = (state.ratioIndex + step + RATIOS.length) % RATIOS.length;
}
t.mouseClicked(() => stepRatio(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') stepRatio(1);
	else if (event.key === 'ArrowLeft') stepRatio(-1);
});

t.draw(() => {
	t.background(10, 18, 14);
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 10;
	const areaH = Math.max(10, Math.floor(rows / 2) - safeTop - 1);
	const centerY = safeTop + Math.floor(areaH / 2);
	const screenW = Math.max(24, Math.min(44, cols - 6));
	const ampX = Math.floor(screenW * 0.42);
	const ampY = Math.max(3, Math.floor(areaH * 0.4));

	t.push();
	t.translate(0, centerY);
	t.char(' ');
	t.cellColor(14, 26, 20);
	t.rect(screenW, areaH);
	t.pop();
	t.cellColor(14, 26, 20);
	t.stroke(28, 72, 48);
	t.char('.');
	t.line(-ampX, centerY, ampX, centerY);
	t.line(0, centerY - ampY, 0, centerY + ampY);

	const ratio = RATIOS[state.ratioIndex];
	const steps = 64;
	const phase = t.secs * 0.85;
	const head = (t.secs * 0.35) % 1;
	let prevX = Math.sin(phase) * ampX;
	let prevY = centerY;
	for (let i = 1; i <= steps; i += 1) {
		const progress = i / steps;
		const angle = progress * Math.PI * 2;
		const px = Math.sin(ratio.fx * angle + phase) * ampX;
		const py = centerY + Math.sin(ratio.fy * angle) * ampY;
		const trail = (1 + head - progress) % 1;
		const glow = 0.25 + 0.75 * Math.pow(1 - trail, 2);
		t.stroke(Math.round(40 + 120 * glow), Math.round(120 + 135 * glow), Math.round(70 + 120 * glow));
		t.char(trail < 0.08 ? '@' : '+');
		t.line(prevX, prevY, px, py);
		prevX = px;
		prevY = py;
	}
	t.stroke(140, 255, 185);
	const activeInk = t.stroke();
	state.ink = [activeInk.r, activeInk.g, activeInk.b];
	t.printAlign('left', 'bottom');
	t.print(`FREQ ${ratio.label}  INK(${state.ink.join(',')})`, -Math.floor(screenW / 2) + 1, safeTop + areaH - 1);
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
	t.charColor(120, 240, 180);
	t.print('TEXTMODIFIER.STROKE', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('t.stroke() sets & reads line ink', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`RATIO ${RATIOS[state.ratioIndex].label} | INK(${state.ink.join(', ')})`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE/ARROWS: STEP RATIO', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
