/**
 * @title TextmodeCamera.eyeX
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

let camera;
let eyeX = 0;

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

function drawMonoliths(time) {
	t.ambientLight(30, 40, 70);
	t.pointLight(255, 200, 150, eyeX * 0.5, 16, 20);

	// The field shifts from teal at low X to amber at high X.
	for (let x = -24; x <= 24; x += 8) {
		for (let z = -24; z <= 24; z += 8) {
			const wave = Math.sin(x * 0.15 + z * 0.15 + time) * 0.5 + 0.5;
			const height = Math.floor(wave * 12 + 4);
			const red = Math.floor(80 + (x + 24) * 3.5);
			const blue = Math.floor(240 - (z + 24) * 3.5);

			t.push();
			t.translate(x, height / 2, z);
			t.charColor(red, 180, blue);
			t.cellColor(10, 18, 32);
			t.char('#');
			t.box(4, height, 4);
			t.pop();
		}
	}
}

t.draw(() => {
	t.background(8, 10, 24);
	const time = t.frameCount * 0.04;
	const sweepX = Math.sin(time) * 32;

	// The eye slides sideways while it keeps looking at the centre.
	camera.setPosition(sweepX, 14, 38).lookAt(0, 4, 0);
	eyeX = camera.eyeX;
	t.setCamera(camera);

	drawMonoliths(time);
	t.resetCamera();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.EYEX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LATERAL EYE SLIDE', [140, 210, 255]],
		["cam.eyeX reads the eye's world X.", [140, 160, 190]],
		['The eye slides past a field of towers.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`EYE X: ${eyeX.toFixed(1)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
