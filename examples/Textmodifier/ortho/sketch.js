/**
 * @title Textmodifier.ortho
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let isOrtho = true;

function drawBox(x, y, z, w, h, d, glyph, fg, bg) {
	t.push();
	t.translate(x, y, z);
	t.char(glyph);
	t.charColor(...fg);
	t.cellColor(...bg);
	t.box(w, h, d);
	t.pop();
}

function drawWatchtower(x, z, u) {
	drawBox(x, 1.0 * u, z, 2.4 * u, 8.8 * u, 2.4 * u, '#', [235, 185, 90], [46, 36, 20]);
	drawBox(x, -3.5 * u, z, 3.0 * u, 0.9 * u, 3.0 * u, '=', [95, 225, 180], [20, 46, 40]);
	t.push();
	t.translate(x, -5.1 * u, z);
	t.rotateZ(180);
	t.char('^');
	t.charColor(235, 185, 90);
	t.cone(1.9 * u, 2.4 * u);
	t.pop();
}

t.mouseClicked(() => {
	isOrtho = !isOrtho;
});
t.keyPressed((e) => {
	if (e.key === ' ') isOrtho = !isOrtho;
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const dist = (rows * 0.5) / Math.tan((55 * Math.PI) / 360);
	const u = Math.min(cols / 44, rows / 32);
	const depthZ = dist * 0.34;
	const far = Math.max(260, dist * 3);
	t.background(12, 16, 26);
	if (isOrtho) t.ortho(0.5, far);
	else t.perspective(55, 0.5, far);
	t.camera(Math.sin(t.secs * 0.45) * dist * 0.1, -dist * 0.18, dist * 0.96, 0, -2.0 * u, 0);
	t.ambientLight(42, 50, 68);
	t.pointLight(255, 220, 155, 14 * u, -20 * u, 24 * u);
	drawBox(0, 6.2 * u, 0, 14 * u, 0.8 * u, depthZ * 2.2, '~', [55, 155, 195], [16, 36, 52]);
	for (const x of [-7.8 * u, 7.8 * u])
		drawBox(x, 5.4 * u, 0, 1.8 * u, 2.0 * u, depthZ * 2.2, '#', [115, 130, 155], [24, 30, 42]);
	const bZ = Math.sin(t.secs * 0.8) * depthZ * 0.45;
	const bY = 5.1 * u + Math.sin(t.secs * 2.4) * 0.2 * u;
	drawBox(-2.2 * u, bY, bZ, 2.8 * u, 0.9 * u, 5.4 * u, '=', [235, 185, 90], [42, 32, 18]);
	drawBox(-2.2 * u, bY - 0.8 * u, bZ, 1.8 * u, 0.8 * u, 2.4 * u, '#', [95, 225, 180], [20, 46, 40]);
	t.push();
	t.translate(2.6 * u, 2.2 * u, 0);
	t.rotateY(90);
	t.rotateZ(t.secs * 48);
	t.char('*');
	t.charColor(95, 225, 180);
	t.torus(2.8 * u, 0.45 * u);
	t.box(0.55 * u, 5.4 * u, 0.45 * u);
	t.pop();
	drawWatchtower(-11.5 * u, depthZ, u);
	drawWatchtower(11.5 * u, -depthZ, u);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.ORTHO', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CANAL LOCK WATCHTOWERS', [140, 210, 255]],
		['ortho() keeps near & far equal size.', [140, 160, 190]],
		[`MODE: ${isOrtho ? 'ORTHO (EQUAL)' : 'PERSP 55 (DEPTH)'}`, [140, 255, 200]],
		['CLICK / SPACE: TOGGLE ORTHO/PERSP', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	labelLayer.fontSize(size);
});
