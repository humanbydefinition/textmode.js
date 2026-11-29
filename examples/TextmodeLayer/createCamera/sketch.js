/**
 * @title TextmodeLayer.createCamera
 */
const RIGS = ['COAST', 'PEAK', 'ORBIT'];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const islandLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let rigIndex = 0;
let cams = [];

function drawShape(x, y, z, glyph, fg, bg, fn, rz = 0) {
	t.push();
	t.translate(x, y, z);
	if (rz) t.rotateZ(rz);
	t.char(glyph);
	t.charColor(...fg);
	t.cellColor(...bg);
	fn();
	t.pop();
}

t.mouseClicked(() => {
	rigIndex = (rigIndex + 1) % RIGS.length;
});
t.keyPressed((e) => {
	if (e.key === ' ' || e.key === 'ArrowRight') rigIndex = (rigIndex + 1) % RIGS.length;
	if (e.key === 'ArrowLeft') rigIndex = (rigIndex + 2) % RIGS.length;
});
t.setup(() => {
	islandLayer.perspective(46, 0.5, 400);
	cams = [islandLayer.createCamera(), islandLayer.createCamera(), islandLayer.createCamera()];
});
t.draw(() => {
	t.background(10, 18, 32);
	const hw = Math.floor(t.grid.cols / 2);
	const hh = Math.floor(t.grid.rows / 2);
	t.printAlign('left', 'top');
	t.cellColor(10, 18, 32);
	t.charColor(32, 62, 92);
	for (let y = -hh + 2; y < hh; y += 6) {
		t.print('+ - - - '.repeat(Math.ceil(t.grid.cols / 8)).slice(0, t.grid.cols), -hw, y);
		t.print('~ ~', -hw + ((t.secs * 3 + y * 5) % Math.max(4, t.grid.cols - 4)), y + 2);
	}
	t.charColor(85, 215, 155);
	t.print('  N  \nW-+-E\n  S  ', hw - 5, hh - 4);
	if (!cams.length) return;
	const z = Math.max(1, (islandLayer.grid.rows / Math.max(1, islandLayer.grid.cols)) * 1.5);
	cams[0].setPosition(17 * z, -8 * z, 28 * z).lookAt(0, -1, 0);
	cams[1].setPosition(-13 * z, -24 * z, 16 * z).lookAt(0, 0, 0);
	cams[2].setPosition(Math.cos(t.secs * 0.7) * 26 * z, -10 * z, Math.sin(t.secs * 0.7) * 26 * z).lookAt(0, -1, 0);
	islandLayer.setCamera(cams[rigIndex]);
});
islandLayer.draw(() => {
	t.clear();
	t.ambientLight(34, 48, 72);
	t.pointLight(255, 215, 145, 16, -22, 20);
	drawShape(0, 5.2, 0, '#', [105, 125, 150], [18, 28, 44], () => t.box(16, 2.2, 12));
	drawShape(-5.2, 2.2, -1.8, '#', [235, 245, 255], [34, 46, 64], () => t.box(3.4, 5.6, 3.2));
	drawShape(0, 0.8, 0, '#', [235, 245, 255], [36, 46, 62], () => t.cylinder(1.8, 7.6));
	drawShape(0, -3.4, 0, '*', [255, 210, 95], [56, 44, 18], () => t.cylinder(1.5, 1.6));
	drawShape(0, -4.9, 0, '^', [85, 215, 155], [18, 44, 42], () => t.cone(2.0, 1.8), 180);
	t.noLights();
	const a = t.secs * 2.2;
	drawShape(Math.cos(a) * 3.4, -3.4, Math.sin(a) * 3.4, '*', [255, 215, 110], [22, 30, 48], () => t.sphere(0.65));
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const cam = cams[rigIndex];
	const eye = cam ? `${Math.round(cam.eyeX)},${Math.round(cam.eyeY)},${Math.round(cam.eyeZ)}` : '0,0,0';
	const rows = [
		['TEXTMODELAYER.CREATECAMERA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER-SCOPED CAMERAS', [140, 210, 255]],
		['Chart stays flat; islandLayer swaps.', [140, 160, 190]],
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
	for (const layer of t.layers.all) layer.fontSize(size);
});
