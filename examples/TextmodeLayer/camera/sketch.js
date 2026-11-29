/**
 * @title TextmodeLayer.camera
 */
const NAMES = ['HARBOR', 'CLIFFSIDE', 'HELI-CAM'];
const EYES = [0, -4, 42, 36, -12, 16, -18, -32, 28];
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const sceneLayer = t.layers.add({ fontSize });
const labelLayer = t.layers.add({ fontSize });
const state = { view: 0, auto: true, eyeX: 0, eyeY: -4, eyeZ: 42 };

t.setup(() => sceneLayer.perspective(42, 0.5, 200));
function switchView(delta) {
	state.auto = false;
	state.view = (state.view + delta + 3) % 3;
}
function drawPart(x, y, z, glyph, color, drawShape) {
	t.push();
	t.translate(x, y, z);
	t.char(glyph);
	t.charColor(...color);
	drawShape();
	t.pop();
}
t.mouseClicked(() => switchView(1));
t.keyPressed((e) => {
	if (e.key === 'ArrowRight' || e.key === ' ') switchView(1);
	else if (e.key === 'ArrowLeft') switchView(-1);
});

t.draw(() => {
	t.background(8, 14, 26);
	if (state.auto) state.view = Math.floor(t.frameCount / 120) % 3;
	const zoom = Math.max(1, sceneLayer.grid.rows / Math.max(1, sceneLayer.grid.cols));
	const idx = state.view * 3;
	state.eyeX += (EYES[idx] * zoom - state.eyeX) * 0.08;
	state.eyeY += (EYES[idx + 1] * zoom - state.eyeY) * 0.08;
	state.eyeZ += (EYES[idx + 2] * zoom - state.eyeZ) * 0.08;
	sceneLayer.camera(state.eyeX, state.eyeY, state.eyeZ, 0, -4.5, 0);
});

sceneLayer.draw(() => {
	t.clear();
	const beam = t.frameCount * 0.05;
	t.ambientLight(32, 48, 72);
	t.pointLight([255, 200, 110], { x: Math.cos(beam) * 14, y: -10, z: Math.sin(beam) * 14 });
	drawPart(0, 9.5, 0, '~', [24, 62, 92], () => t.box(26, 0.8, 26));
	drawPart(0, 7.9, 0, '#', [75, 85, 100], () => t.box(13, 2.8, 13));
	for (let i = 0; i < 3; i++) {
		const color = i === 1 ? [215, 65, 70] : [240, 236, 224];
		drawPart(0, 4.8 - i * 2.8, 0, '#', color, () => t.cylinder(2.4 - i * 0.3, 3.2 - i * 0.4));
	}
	drawPart(0, -2.9, 0, '*', [255, 195, 75], () => {
		t.sphere(1.4);
		t.translate(0, -1.8, 0);
		t.rotateZ(180);
		t.char('^');
		t.charColor(200, 60, 65);
		t.cone(1.9, 2.4);
	});
	const gullY = -4.8 + Math.sin(beam * 2) * 0.8;
	drawPart(Math.cos(beam) * 9, gullY, Math.sin(beam) * 9, 'v', [235, 245, 255], () => t.box(1.8, 0.6, 0.8));
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const pos = `${Math.round(state.eyeX)},${Math.round(state.eyeY)},${Math.round(state.eyeZ)}`;
	const rows = [
		['TEXTMODELAYER.CAMERA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER EYE & TARGET', [140, 210, 255]],
		['camera() glides between viewpoints.', [140, 160, 190]],
		[`VIEW ${NAMES[state.view]} (${pos})`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: SWITCH VIEW', [255, 200, 80]],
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
