/**
 * @title TextmodeCamera.move
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const obeliskSpacing = 12;
const flySpeed = 0.6;
t.perspective(58, 0.1, 4096);
// Start above the highway, aiming 40 units ahead of the eye.
const camera = t.createCamera().setPosition(0, 6, 0).lookAt(0, 4, -40);
let nextObeliskDistance = 0;

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

function drawHighway(cameraZ) {
	// The obelisks repeat every 12 units; find the nearest one ahead.
	const nearestObeliskZ = Math.floor(cameraZ / obeliskSpacing) * obeliskSpacing;
	nextObeliskDistance = cameraZ - nearestObeliskZ;
	t.ambientLight(20, 10, 30);
	t.pointLight(255, 100, 200, 0, 10, cameraZ - 15);

	for (let index = 0; index < 16; index++) {
		const obeliskZ = nearestObeliskZ - index * obeliskSpacing;
		t.push();
		t.translate(-14, 4, obeliskZ);
		t.charColor(255, 120, 180);
		t.cellColor(28, 8, 18);
		t.char('#');
		t.box(3, 8, 3);
		t.pop();

		t.push();
		t.translate(14, 4, obeliskZ);
		t.charColor(100, 220, 255);
		t.cellColor(8, 20, 32);
		t.char('#');
		t.box(3, 8, 3);
		t.pop();
	}
}

t.draw(() => {
	t.background(14, 4, 18);

	// move() shifts the eye and the target together, so the aim holds.
	camera.move(0, 0, -flySpeed);
	t.setCamera(camera);
	drawHighway(camera.eyeZ);
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.MOVE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: EYE AND TARGET MOVE TOGETHER', [140, 210, 255]],
		['cam.move(0, 0, -0.6) slides the eye', [140, 160, 190]],
		['and aim point forward in world space.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`NEXT OBELISK: ${nextObeliskDistance.toFixed(1)} UNITS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
