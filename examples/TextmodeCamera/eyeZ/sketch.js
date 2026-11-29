/**
 * @title TextmodeCamera.eyeZ
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

let camera;
let eyeZ = 0;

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

t.setup(() => {
	camera = t.createCamera();
	t.perspective(58, 0.1, 4096);
});

// The planet and its ring share a tilt, and the dolly makes the planet grow.
function drawPlanet() {
	t.push();
	t.translate(0, -8, 0);
	t.char('#');
	t.charColor(228, 182, 124);
	t.cellColor(36, 23, 15);
	t.sphere(8);

	// The ring tilts around the same centre as the planet.
	t.rotateX(22);
	t.char('-');
	t.charColor(154, 192, 236);
	t.cellColor(14, 22, 34);
	t.torus(10.5, 1.1);
	t.pop();

	// The moon sits far behind, so it grows slowly during the dolly.
	t.char('o');
	t.charColor(170, 206, 250);
	t.cellColor(16, 26, 42);
	t.push();
	t.translate(16, -24, -55);
	t.sphere(3.5);
	t.pop();
}

t.draw(() => {
	t.background(6, 8, 18);
	const time = t.frameCount * 0.03;

	// The eye dollies along Z while it keeps aiming at the planet.
	camera.setPosition(0, -14, 62 + Math.sin(time) * 16).lookAt(0, -14, 0);
	eyeZ = camera.eyeZ;
	t.setCamera(camera);

	t.ambientLight(22, 28, 44);
	t.pointLight(255, 214, 168, -26, -30, 24);
	drawPlanet();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.EYEZ', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DOLLY ALONG Z', [140, 210, 255]],
		["cam.eyeZ reads the eye's depth.", [140, 160, 190]],
		['Closer Z makes the planet grow.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`EYE Z: ${eyeZ.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
