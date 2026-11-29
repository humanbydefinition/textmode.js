/**
 * @title TextmodeLayer.perspective
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const astroLayer = t.layers.add({ fontSize });
const labelLayer = t.layers.add({ fontSize });
const state = { fov: 26, targetFov: 86, auto: true };

function toggleLens() {
	state.auto = false;
	state.targetFov = state.targetFov > 55 ? 26 : 86;
}
function drawRing(radius, tube, rx, ry, rz, glyph, color) {
	t.push();
	t.rotateX(rx);
	t.rotateY(ry);
	t.rotateZ(rz);
	t.char(glyph);
	t.charColor(...color);
	t.torus(radius, tube);
	t.pop();
}
t.mouseClicked(toggleLens);
t.keyPressed((e) => {
	if (e.key === ' ') toggleLens();
	else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
		state.auto = false;
		state.targetFov = Math.min(92, Math.max(22, state.targetFov + (e.key === 'ArrowRight' ? 10 : -10)));
	}
});

t.draw(() => {
	t.background(10, 14, 20);
	const cols = t.grid.cols;
	const rows = t.grid.rows;
	t.charColor(36, 58, 78);
	t.char('|');
	for (let x = -Math.floor(cols / 2); x <= Math.floor(cols / 2); x += 8) t.line(x, -rows, x, rows);
	t.char('-');
	for (let y = -Math.floor(rows / 2); y <= Math.floor(rows / 2); y += 6) t.line(-cols, y, cols, y);
	if (state.auto) state.targetFov = Math.floor(t.frameCount / 130) % 2 === 0 ? 86 : 26;
	state.fov += (state.targetFov - state.fov) * 0.08;
});

astroLayer.draw(() => {
	const unit = Math.min(astroLayer.grid.cols / 44, astroLayer.grid.rows / 30);
	const zoom = Math.max(1, astroLayer.grid.rows / Math.max(1, astroLayer.grid.cols));
	const camZ = (14 * unit * zoom) / Math.tan((state.fov * Math.PI) / 360);
	astroLayer.perspective(state.fov, 0.5, Math.max(240, camZ * 3));
	astroLayer.camera(0, -1.8 * unit, camZ, 0, -1.8 * unit, 0);

	t.clear();
	t.ambientLight(48, 40, 30);
	t.pointLight(255, 220, 150, 16 * unit, -20 * unit, 22 * unit);
	t.pointLight(255, 105, 115, 0, 0, 7 * unit);

	const spin = t.secs * 28;
	drawRing(10.5 * unit, 0.65 * unit, 68 + Math.sin(t.secs) * 14, spin * 0.6, 12, '=', [245, 195, 95]);
	drawRing(7.8 * unit, 0.55 * unit, 25, -spin, 42, '+', [225, 170, 80]);
	drawRing(5.0 * unit, 0.45 * unit, spin * 1.3, 35, -25, '*', [255, 215, 130]);
	t.char('@');
	t.charColor(255, 105, 115);
	t.sphere(2.2 * unit);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const tag = state.fov > 55 ? 'WIDE' : 'TELE';
	const rows = [
		['TEXTMODELAYER.PERSPECTIVE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER-SCOPED FOV', [140, 210, 255]],
		['Chart stays flat; rings warp FOV.', [140, 160, 190]],
		[`ASTRO FOV: ${Math.round(state.fov)} DEG (${tag})`, [140, 255, 200]],
		['CLICK / SPACE: 26 vs 86 DEG FOV', [255, 200, 80]],
	];
	const width = Math.max(...rows.map((r) => [...r[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
