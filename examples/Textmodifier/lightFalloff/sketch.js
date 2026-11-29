/**
 * @title Textmodifier.lightFalloff
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const CURVES = [
	{ name: 'UNIFORM', vals: [1, 0, 0] },
	{ name: 'LINEAR', vals: [1, 0.1, 0] },
	{ name: 'QUADRATIC', vals: [1, 0, 0.012] },
];
const COLUMN_ZS = [12, 4, -4, -12, -20, -28];
let curveIndex = 0;
function ink(glyph, fg, bg) {
	t.char(glyph);
	t.charColor(...fg);
	t.cellColor(...bg);
}
t.mouseClicked(() => (curveIndex = (curveIndex + 1) % CURVES.length));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') curveIndex = (curveIndex + 1) % CURVES.length;
	if (event.key === 'ArrowLeft') curveIndex = (curveIndex - 1 + CURVES.length) % CURVES.length;
});
t.draw(() => {
	t.background(8, 10, 18);
	const { cols, rows } = t.grid;
	const aspect = cols / Math.max(1, rows);
	const zoom = Math.max(1, 1.05 / Math.max(0.35, aspect));
	const curve = CURVES[curveIndex].vals;
	const torchY = -0.5 + Math.sin(t.secs * 6) * 0.8;
	const swayX = Math.sin(t.secs * 1.4) * 2.8;
	t.perspective(54, 0.1, 4096);
	t.camera(-2 + 20 * zoom + swayX, 3 - 11 * zoom, -6 + 38 * zoom, -2, 3, -6);
	t.ambientLight(16, 18, 28);
	// Fixed world coordinates keep column distances constant across screen sizes.
	t.lightFalloff(curve[0], curve[1], curve[2]);
	t.pointLight(255, 205, 130, 3.2, torchY, 13);
	ink('=', [170, 165, 155], [28, 28, 36]);
	t.push();
	t.translate(-1.5, 11.0, -8);
	t.box(10, 1.4, 52);
	t.pop();
	for (const zPos of COLUMN_ZS) {
		t.push();
		t.translate(-1.5, 4.0, zPos);
		ink('#', [235, 225, 205], [54, 48, 42]);
		t.cylinder(1.25, 10.5);
		t.char('@');
		t.translate(0, -5.8, 0);
		t.box(3.4, 1.2, 3.4);
		t.translate(0, 11.6, 0);
		t.box(3.4, 1.2, 3.4);
		t.pop();
	}
	// Self-luminous front torch marker and orbiting sparks at pointLight position.
	t.noLights();
	t.translate(3.2, torchY, 13);
	ink('*', [255, 225, 130], [160, 85, 20]);
	t.sphere(1.25 + Math.sin(t.secs * 10) * 0.28);
	for (const angle of [0, 2.1, 4.2]) {
		t.push();
		t.translate(Math.cos(t.secs * 4.2 + angle) * 2.1, -1.2 - angle * 0.35, Math.sin(t.secs * 4.2 + angle) * 2.1);
		ink('+', [255, 195, 95], [110, 48, 12]);
		t.sphere(0.45);
		t.pop();
	}
	t.translate(0, 5.2, 0);
	ink('|', [115, 125, 145], [22, 26, 36]);
	t.cylinder(0.35, 9.5);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const lines = [
		['TEXTMODIFIER.LIGHTFALLOFF', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DISTANCE ATTENUATION', [140, 210, 255]],
		['lightFalloff(c,l,q) dims over dist.', [140, 160, 190]],
		[`MODE: ${CURVES[curveIndex].name} (${CURVES[curveIndex].vals.join(',')})`, [140, 255, 200]],
		['CLICK / SPACE / ARROWS: CYCLE MODE', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	lines.forEach(([text, color], index) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + index, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	labelLayer.fontSize(size);
});
