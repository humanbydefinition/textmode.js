/**
 * @title TextmodeCamera.upZ
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const cam = t.createCamera();

t.perspective(58, 0.1, 4096);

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

// 25 cubes trace a corkscrew around the Z axis.
function drawHelix(time) {
	for (let step = -12; step <= 12; step += 1) {
		const angle = step * 0.4 + time * 2;
		const depth = (step + 12) / 24;
		t.push();
		t.translate(Math.cos(angle) * 14, Math.sin(angle) * 14, step * 2);
		t.char('O');
		t.charColor(255, Math.floor(70 + depth * 130), Math.floor(150 - depth * 60));
		t.cellColor(34, 8, 28);
		t.box(3, 3, 3);
		t.pop();
	}
}

t.draw(() => {
	t.background(20, 5, 18);
	const time = t.frameCount * 0.04;
	// The eye sits off the Z axis, so changing upZ can roll the view.
	const upZ = Math.sin(time) * 0.9;
	cam.setPosition(44, 16, 38).lookAt(0, 0, 0).setUp(0, 1, upZ);
	t.setCamera(cam);
	t.ambientLight(50, 28, 50);
	t.pointLight(255, 120, 200, 24, -18, 22);
	drawHelix(time);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.UPZ', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HELIX ROLL', [140, 210, 255]],
		['Up Z leans toward the viewer, so the', [140, 160, 190]],
		['view rolls around the look direction.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`UP: [0.00, 1.00, ${cam.upZ.toFixed(2)}]`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
