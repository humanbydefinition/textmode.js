/**
 * @title TextmodeCamera.lookAt
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
t.perspective(56, 0.1, 4096);
let beaconX = 0;
let beaconY = 0;
let beaconZ = 0;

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

t.draw(() => {
	t.background(6, 12, 24);
	const time = t.frameCount * 0.035;
	beaconX = Math.cos(time) * 11;
	beaconY = Math.sin(time * 1.4) * 4 - 2;
	beaconZ = Math.sin(time) * 11;

	// lookAt() re-aims the camera at the beacon's current position.
	const camera = t.createCamera().setPosition(0, -16, 46).lookAt(beaconX, beaconY, beaconZ);
	t.setCamera(camera);
	t.ambientLight(64, 76, 110);
	t.pointLight(255, 220, 120, beaconX, beaconY, beaconZ);
	for (let index = 0; index < 6; index++) {
		const angle = (index * Math.PI * 2) / 6;
		const pillarHeight = 11 + (index % 3) * 3.5;
		t.push();
		t.translate(Math.cos(angle) * 17, 9 - pillarHeight / 2, Math.sin(angle) * 17);
		t.char('#');
		t.cellColor(10, 18, 34);
		t.charColor(95 + index * 28, 175, 245 - index * 24);
		t.cylinder(1.8, pillarHeight);
		t.pop();
	}
	// The beacon: a lit sphere inside a spinning halo ring.
	t.push();
	t.translate(beaconX, beaconY, beaconZ);
	t.char('@');
	t.charColor(255, 235, 130);
	t.cellColor(24, 32, 22);
	t.sphere(2.2);
	t.rotateX(65);
	t.rotateY(t.frameCount * 2);
	t.char('o');
	t.charColor(120, 245, 210);
	t.torus(4, 0.65);
	t.pop();
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.LOOKAT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CAMERA AIMS AT A MOVING POINT', [140, 210, 255]],
		['cam.lookAt(x, y, z) re-aims the eye', [140, 160, 190]],
		['at the beacon on every frame.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TARGET: (${beaconX.toFixed(1)}, ${beaconY.toFixed(1)}, ${beaconZ.toFixed(1)})`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
