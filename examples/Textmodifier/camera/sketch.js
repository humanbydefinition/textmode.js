/**
 * @title Textmodifier.camera
 */
const initialSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: initialSize });
const labelLayer = t.layers.add({ fontSize: initialSize });

const VIEWS = ['ORBIT', 'GROUND UP', 'ROOF TOP', 'SIDE MILL'];
const state = { view: 0, auto: true, eyeX: 0, eyeY: -9, eyeZ: 28 };

function switchView(delta) {
	state.auto = false;
	state.view = (state.view + delta + VIEWS.length) % VIEWS.length;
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
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') switchView(1);
	else if (event.key === 'ArrowLeft') switchView(-1);
});

t.draw(() => {
	if (state.auto) state.view = Math.floor(t.frameCount / 140) % VIEWS.length;
	const zoom = Math.max(1, t.grid.rows / Math.max(1, t.grid.cols));
	const presets = [
		[Math.sin(t.secs * 0.5) * 28 * zoom, -9 * zoom, Math.cos(t.secs * 0.5) * 28 * zoom],
		[11 * zoom, 5.2, 22 * zoom],
		[-12 * zoom, -24 * zoom, 19 * zoom],
		[27 * zoom, -4.5 * zoom, 7 * zoom],
	];
	const [goalX, goalY, goalZ] = presets[state.view];
	state.eyeX += (goalX - state.eyeX) * 0.08;
	state.eyeY += (goalY - state.eyeY) * 0.08;
	state.eyeZ += (goalZ - state.eyeZ) * 0.08;

	t.background(18, 16, 30);
	t.perspective(48, 0.5, 250);
	t.camera(state.eyeX, state.eyeY, state.eyeZ, 0, -4.4, 0);
	t.ambientLight(52, 46, 66);
	t.pointLight(255, 190, 115, 22, -18, 22);

	drawPart(0, 7.2, 0, ',', [85, 165, 90], () => t.box(16, 1.4, 16));
	drawPart(0, 5.7, 0, '=', [165, 155, 145], () => t.box(7.5, 1.6, 7.5));
	drawPart(0, 3.8, 3.0, '|', [135, 82, 48], () => t.box(1.4, 2.2, 0.6));
	drawPart(0, 1.0, 0, '#', [235, 224, 202], () => t.cylinder(2.9, 7.8));
	drawPart(0, -4.7, 0, '^', [78, 92, 118], () => {
		t.rotateZ(180); // cone tip is at +Y, so rotateZ(180) points roof upright
		t.cone(3.3, 3.8);
	});
	drawPart(0, -1.5, 3.1, 'O', [210, 150, 80], () => t.box(1.1, 1.1, 1.2));
	for (let arm = 0; arm < 4; arm++) {
		t.push();
		t.translate(0, -1.5, 3.4);
		t.rotateZ(t.secs * 48 + arm * 90);
		drawPart(0, -3.5, 0, '|', [160, 105, 62], () => t.box(0.5, 7.0, 0.4));
		drawPart(1.0, -4.2, 0, '+', [248, 240, 215], () => t.box(1.5, 5.0, 0.25));
		t.pop();
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const pos = `${Math.round(state.eyeX)},${Math.round(state.eyeY)},${Math.round(state.eyeZ)}`;
	const rows = [
		['TEXTMODIFIER.CAMERA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DIRECT EYE & TARGET', [140, 210, 255]],
		['camera(eye, target) aims the lens.', [140, 160, 190]],
		[`VIEW: ${VIEWS[state.view]} (${pos})`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: SWITCH VIEW', [255, 200, 80]],
	];
	const width = Math.max(...rows.map((row) => [...row[0]].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], index) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
