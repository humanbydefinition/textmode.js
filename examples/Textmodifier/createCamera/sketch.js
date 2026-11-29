/**
 * @title Textmodifier.createCamera
 */
const RIGS = ['WIDE', 'ARCH', 'RIVER'];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let rigIndex = 0;
let cams = [];

const stepRig = (delta) => {
	rigIndex = (rigIndex + delta + RIGS.length) % RIGS.length;
};

function drawBlock(x, y, z, w, h, d, glyph, fg, bg) {
	t.push();
	t.translate(x, y, z);
	t.char(glyph);
	t.charColor(...fg);
	t.cellColor(...bg);
	t.box(w, h, d);
	t.pop();
}

t.mouseClicked(() => stepRig(1));
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') stepRig(1);
	else if (e.key === 'ArrowLeft') stepRig(-1);
});

t.setup(() => {
	t.perspective(48, 0.5, 400);
	cams = [t.createCamera(), t.createCamera(), t.createCamera()];
});

t.draw(() => {
	if (!cams.length) return;
	const zoom = Math.max(1, (t.grid.rows / Math.max(1, t.grid.cols)) * 1.5);
	cams[0].setPosition(16 * zoom, -8 * zoom, 32 * zoom).lookAt(0, -1.5, 0);
	cams[1].setPosition(-9 * zoom, 3.8 * zoom, 15 * zoom).lookAt(2, 0.5, 0);
	cams[2].setPosition(24 * zoom, 2.2 * zoom, 12 * zoom).lookAt(0, 1.0, 0);
	t.setCamera(cams[rigIndex]);

	t.background(10, 14, 24);
	t.ambientLight(34, 42, 64);
	t.pointLight(255, 205, 140, 16, -20, 22);

	for (const cx of [-19.5, 19.5]) drawBlock(cx, 2.8, 0, 5.5, 11, 14, '#', [135, 100, 78], [28, 22, 18]);
	drawBlock(0, 8.2, 0, 34, 0.8, 18, '~', [28, 88, 122], [12, 24, 38]);
	for (let i = 0; i < 3; i++) {
		const waveZ = ((t.secs * 4.5 + i * 6) % 18) - 9;
		drawBlock(0, 7.7, waveZ, 28, 0.35, 1.4, '=', [75, 195, 225], [16, 44, 62]);
	}
	for (const px of [-13.5, -4.5, 4.5, 13.5]) drawBlock(px, 3.4, 0, 2.2, 8.8, 4.2, '#', [235, 185, 115], [46, 34, 20]);
	for (const ax of [-9, 0, 9]) drawBlock(ax, -0.2, 0, 6.8, 1.6, 4.0, '=', [225, 175, 105], [42, 32, 18]);
	drawBlock(0, -1.4, 0, 40, 1.0, 4.6, '=', [245, 200, 130], [50, 38, 22]);
	const trainX = ((t.secs * 7) % 44) - 22;
	drawBlock(trainX, -2.5, 0, 3.4, 1.3, 1.8, '*', [255, 215, 105], [58, 44, 16]);
	for (let c = 1; c <= 3; c++) {
		const fg = c % 2 === 1 ? [75, 195, 225] : [225, 135, 85];
		drawBlock(trainX - c * 3.8, -2.4, 0, 2.8, 1.1, 1.6, '#', fg, [24, 34, 46]);
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const cam = cams[rigIndex];
	const eye = cam ? `${Math.round(cam.eyeX)},${Math.round(cam.eyeY)},${Math.round(cam.eyeZ)}` : '0,0,0';
	const rows = [
		['TEXTMODIFIER.CREATECAMERA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CANYON VIADUCT CAMERAS', [140, 210, 255]],
		['createCamera + setCamera swap views.', [140, 160, 190]],
		[`RIG: ${RIGS[rigIndex]} (${eye})`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: SWITCH RIG', [255, 200, 80]],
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
