/**
 * @title Textmodifier.pointLight
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const MODES = [
	{ name: 'ORBIT', rgb: [255, 205, 95], pos: null },
	{ name: 'LEFT', rgb: [255, 220, 145], pos: [-13, 1, 10] },
	{ name: 'RIGHT', rgb: [130, 225, 255], pos: [13, 1, 10] },
	{ name: 'LOW', rgb: [255, 165, 85], pos: [0, 11, 11] },
];
let modeIndex = 0;

function stepMode(delta) {
	modeIndex = (modeIndex + delta + MODES.length) % MODES.length;
}

function drawPart(x, y, z, glyph, fg, bg, drawFn) {
	t.push();
	t.translate(x, y, z);
	t.char(glyph);
	t.charColor(...fg);
	t.cellColor(...bg);
	drawFn();
	t.pop();
}

t.mouseClicked(() => stepMode(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') stepMode(1);
	else if (e.key === 'ArrowLeft') stepMode(-1);
});

t.draw(() => {
	t.background(10, 14, 22);
	const { cols, rows } = t.grid;
	const u = Math.min(cols / 50, rows / 34);
	const dist = (rows * 0.5) / Math.tan((54 * Math.PI) / 360);
	const mode = MODES[modeIndex];
	const lx = (mode.pos ? mode.pos[0] : Math.cos(t.secs * 1.1) * 12) * u;
	const ly = (mode.pos ? mode.pos[1] : 1 + Math.sin(t.secs * 1.6) * 3.5) * u;
	const lz = (mode.pos ? mode.pos[2] : Math.sin(t.secs * 1.1) * 10 + 3) * u;
	t.perspective(54, 0.5, 500);
	t.camera(0, -1.5 * u, dist, 0, -2.2 * u, 0);
	t.ambientLight(24, 30, 44);
	t.pointLight(mode.rgb[0], mode.rgb[1], mode.rgb[2], lx, ly, lz);

	drawPart(0, 10.8 * u + Math.sin(t.secs * 1.8) * 0.25 * u, 0, '~', [55, 140, 195], [14, 26, 44], () =>
		t.box(26 * u, 0.9 * u, 14 * u)
	);
	drawPart(0, 9.2 * u, 0, '#', [125, 138, 156], [24, 30, 42], () => t.box(15 * u, 3.2 * u, 10 * u));
	drawPart(-6.5 * u, 9.8 * u, 2 * u, ':', [110, 124, 142], [22, 26, 38], () => t.box(4.5 * u, 2.2 * u, 4.5 * u));
	drawPart(0, 5.8 * u, 0, '#', [225, 220, 210], [38, 40, 52], () => t.cylinder(3.4 * u, 4.0 * u));
	drawPart(0, 2.1 * u, 0, '=', [215, 85, 75], [48, 22, 24], () => t.cylinder(2.9 * u, 3.4 * u));
	drawPart(0, -1.3 * u, 0, '#', [225, 220, 210], [38, 40, 52], () => t.cylinder(2.4 * u, 3.4 * u));
	drawPart(0, -3.3 * u, 0, '-', [115, 130, 150], [24, 28, 40], () => t.cylinder(3.0 * u, 0.7 * u));
	drawPart(0, -4.5 * u, 0, '*', [255, 205, 95], [60, 44, 18], () => t.cylinder(1.9 * u, 1.8 * u));
	drawPart(0, -6.4 * u, 0, '^', [205, 75, 68], [44, 20, 22], () => {
		t.rotateZ(180);
		t.cone(2.5 * u, 2.2 * u);
	});
	// Draw an unlit orb at (lx, ly, lz) so the pointLight source is unmistakable.
	t.noLights();
	drawPart(lx, ly, lz, '*', mode.rgb, [24, 28, 44], () => t.sphere(1.1 * u));
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.POINTLIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LIGHTHOUSE SEARCHLIGHT', [140, 210, 255]],
		['pointLight(rgb,x,y,z) shades 3D.', [140, 160, 190]],
		[`ORB: ${MODES[modeIndex].name} (${modeIndex + 1}/4)`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE LIGHT', [255, 200, 80]],
	];
	const panelW = Math.max(...rows.map((r) => r[0].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (panelW - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(panelW, rows.length + 2);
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
