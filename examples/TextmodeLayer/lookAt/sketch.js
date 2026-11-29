/**
 * @title TextmodeLayer.lookAt
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const sceneLayer = t.layers.add({ fontSize });
const labelLayer = t.layers.add({ fontSize });
const state = { angle: 0.4, autoOrbit: true, px: 14, py: 2.5, pz: 4, aimX: 14, aimY: 2.5, aimZ: 4 };

t.setup(() => sceneLayer.perspective(46, 0.5, 200));
t.mouseClicked(() => (state.autoOrbit = !state.autoOrbit));
t.keyPressed((e) => {
	if (e.key === ' ') state.autoOrbit = !state.autoOrbit;
	else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
		state.autoOrbit = false;
		state.angle += e.key === 'ArrowRight' ? 0.25 : -0.25;
	}
});

t.draw(() => {
	t.background(8, 12, 24);
	if (state.autoOrbit) state.angle += 0.022;
	state.px = Math.cos(state.angle) * 16;
	state.py = 2.5 + Math.sin(state.angle * 2) * 1.5;
	state.pz = Math.sin(state.angle) * 11;
	state.aimX += (state.px - state.aimX) * 0.1;
	state.aimY += (state.py - state.aimY) * 0.1;
	state.aimZ += (state.pz - state.aimZ) * 0.1;
	const zoom = Math.max(1, sceneLayer.grid.rows / Math.max(1, sceneLayer.grid.cols));
	sceneLayer.camera(0, -14 * zoom, 42 * zoom);
	sceneLayer.lookAt(state.aimX, state.aimY - 5.5, state.aimZ);
});

sceneLayer.draw(() => {
	t.clear();
	t.ambientLight(34, 48, 72);
	t.pointLight([255, 215, 130], { x: 0, y: -1, z: 6 });
	t.push();
	t.translate(0, 2.5, 0);
	t.char('*');
	t.charColor(255, 205, 75);
	t.sphere(3.2);
	t.pop();
	t.char('#');
	t.charColor(95, 110, 145);
	for (const x of [-20, -8, 8, 20]) {
		t.push();
		t.translate(x, 6, Math.abs(x) > 12 ? -14 : -19);
		t.box(2.4, 6, 2.4);
		t.pop();
	}
	t.push();
	t.translate(state.px, state.py, state.pz);
	t.char('@');
	t.charColor(100, 240, 255);
	t.sphere(2.2);
	t.rotateX(72);
	t.rotateZ(18);
	t.char('=');
	t.charColor(175, 245, 255);
	t.torus(4.2, 0.55);
	t.pop();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const mode = state.autoOrbit ? 'ORBIT' : 'LOCKED';
	const rows = [
		['TEXTMODELAYER.LOOKAT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PAN FIXED EYE TO TARGET', [140, 210, 255]],
		['lookAt() aims camera at orbiting orb.', [140, 160, 190]],
		[`AIM: X=${state.aimX.toFixed(1)} Z=${state.aimZ.toFixed(1)} | ${mode}`, [140, 255, 200]],
		['ARROWS: STEER | CLICK/SPACE: PAUSE', [255, 200, 80]],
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
