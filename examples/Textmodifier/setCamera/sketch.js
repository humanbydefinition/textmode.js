/**
 * @title Textmodifier.setCamera
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

t.perspective(54, 0.1, 4096);
const frontCamera = t.createCamera();
const planCamera = t.createCamera();
let usePlanCamera = false;
let lastSwapFrame = 0;

function toggleCamera() {
	usePlanCamera = !usePlanCamera;
	lastSwapFrame = t.frameCount;
}
t.mouseClicked(toggleCamera);

function drawPart(x, y, z, glyph, color, draw, rotateY = 0, rotateZ = 0) {
	t.push();
	t.translate(x, y, z);
	if (rotateY) t.rotateY(rotateY);
	if (rotateZ) t.rotateZ(rotateZ);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	draw();
	t.pop();
}

t.draw(() => {
	t.background(6, 8, 18);
	if (t.frameCount - lastSwapFrame >= 150) toggleCamera();
	const distance = 26 / Math.min(1, t.grid.cols / Math.max(1, t.grid.rows));
	frontCamera.setPosition(-0.38 * distance, -0.23 * distance, distance).lookAt(-2, -3.2, 0);
	planCamera
		.setPosition(0, -1.15 * distance, 0.19 * distance)
		.lookAt(-2, 0, -1)
		.setUp(0, 0, 1);
	t.setCamera(usePlanCamera ? planCamera : frontCamera);
	t.ambientLight(34, 42, 64);
	t.pointLight([255, 220, 150], { x: 20, y: -24, z: 18 });
	// Plinth, dome, and asymmetric solar wings
	t.cellColor(14, 24, 44);
	drawPart(0, 4.5, 0, '=', [150, 165, 190], () => t.cylinder(6.5, 1.8));
	drawPart(0, 1.2, 0, '@', [150, 220, 255], () => t.sphere(4.4));
	drawPart(-8.5, 2, -1.2, '+', [75, 175, 255], () => t.box(8, 0.5, 3.8));
	drawPart(7.5, 2.6, 2.8, '+', [95, 235, 200], () => t.box(5.4, 0.5, 2.8));
	// Angled telescope barrel and the orbiting beacon
	t.cellColor(44, 28, 12);
	drawPart(3.8, -3.5, 0.8, '#', [255, 195, 95], () => t.cylinder(1, 9), 18, -48);
	const angle = t.frameCount * 0.03;
	const beaconX = Math.cos(angle) * 11.5;
	const beaconY = -2 + Math.sin(angle * 2) * 1.2;
	const beaconZ = Math.sin(angle) * 11.5;
	drawPart(beaconX, beaconY, beaconZ, '*', [255, 215, 90], () => t.box(1.8), (t.frameCount * 2) % 360);
});
labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.SETCAMERA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SWITCH CAMERA OBJECTS', [140, 210, 255]],
		['setCamera() applies a camera object.', [140, 160, 190]],
		[`ACTIVE: ${usePlanCamera ? 'PLAN CAMERA' : 'FRONT CAMERA'}`, [140, 255, 200]],
		['CLICK TO SWITCH CAMERA', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
