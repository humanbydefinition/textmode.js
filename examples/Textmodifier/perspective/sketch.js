/**
 * @title Textmodifier.perspective
 */
const FOVS = [24, 55, 92];
const TAGS = ['TELE', 'NORM', 'WIDE'];
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
const state = { index: 0, fov: 24, auto: true };

function stepLens(delta) {
	state.auto = false;
	state.index = (state.index + delta + FOVS.length) % FOVS.length;
}
function drawBox(x, y, z, w, h, d, glyph, color) {
	t.push();
	t.translate(x, y, z);
	t.char(glyph);
	t.charColor(...color);
	t.box(w, h, d);
	t.pop();
}
t.mouseClicked(() => stepLens(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') stepLens(1);
	else if (e.key === 'ArrowLeft') stepLens(-1);
});

t.draw(() => {
	if (state.auto) state.index = Math.floor(t.frameCount / 130) % FOVS.length;
	state.fov += (FOVS[state.index] - state.fov) * 0.08;
	const unit = Math.min(t.grid.cols / 44, t.grid.rows / 30);
	const zoom = Math.max(1, t.grid.rows / Math.max(1, t.grid.cols));
	const camZ = (13.5 * unit * zoom) / Math.tan((state.fov * Math.PI) / 360);

	t.background(8, 12, 24);
	t.perspective(state.fov, 0.5, Math.max(260, camZ * 3));
	t.camera(Math.sin(t.secs * 0.5) * 1.2 * unit, -2.0 * unit, camZ, 0, -2.0 * unit, 0);
	t.ambientLight(40, 34, 64);
	t.pointLight(95, 240, 255, 0, 0, 7 * unit);
	t.pointLight(240, 95, 165, 12 * unit, -14 * unit, 18 * unit);

	for (let i = 0; i < 5; i++) {
		const z = (-24 + i * 7.8) * unit;
		const rim = i % 2 === 0 ? [240, 95, 165] : [175, 70, 145];
		drawBox(-11.5 * unit, 0, z, 1.4 * unit, 14 * unit, 1.4 * unit, '#', rim);
		drawBox(11.5 * unit, 0, z, 1.4 * unit, 14 * unit, 1.4 * unit, '#', rim);
		drawBox(0, -6.5 * unit, z, 24.4 * unit, 1.3 * unit, 1.4 * unit, '=', rim);
		drawBox(0, 6.5 * unit, z, 24.4 * unit, 1.3 * unit, 1.4 * unit, '=', [110, 85, 140]);
	}

	t.push();
	t.rotateY(t.secs * 50);
	t.rotateX(18);
	t.char('*');
	t.charColor(95, 240, 255);
	t.push();
	t.translate(0, -1.9 * unit, 0);
	t.rotateZ(180);
	t.cone(2.8 * unit, 3.8 * unit);
	t.pop();
	t.translate(0, 1.9 * unit, 0);
	t.cone(2.8 * unit, 3.8 * unit);
	t.pop();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.PERSPECTIVE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: FIELD OF VIEW & DEPTH', [140, 210, 255]],
		['Dolly-zoom keeps core height steady.', [140, 160, 190]],
		[`LENS: ${Math.round(state.fov)} DEG (${TAGS[state.index]})`, [140, 255, 200]],
		['CLICK / SPACE: CYCLE 24/55/92 FOV', [255, 200, 80]],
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
