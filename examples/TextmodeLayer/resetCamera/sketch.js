/**
 * @title TextmodeLayer.resetCamera
 */
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });

const scene = t.layers.add({ fontSize: size });
const labelLayer = t.layers.add({ fontSize: size });

let useCustomCamera = true;

function drawLabel(lines) {
	const { cols, rows } = labelLayer.grid;
	const [left, top] = [-Math.floor((cols - 1) / 2), -Math.floor(rows / 2)];
	const width = Math.max(...lines.map(([text]) => [...text].length)) + 2;
	t.push();
	t.translate(left + (width + 3) / 2, top + (lines.length + 5) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, lines.length + 2);
	t.resetMatrix();
	t.printAlign('left', 'top');
	lines.forEach(([text, color], i) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + i);
	});
	t.pop();
}

t.draw(() => {
	t.background(8, 10, 18);

	// Alternate every 150 frames so the contrast is clear
	useCustomCamera = Math.floor(t.frameCount / 150) % 2 === 0;

	if (useCustomCamera) {
		// Dramatic off-axis perspective with moving eye
		const camX = Math.sin(t.frameCount * 0.02) * 18;
		scene.camera(camX, -14, 42, 0, 0, 0);
	} else {
		// Discard custom camera — auto view is restored
		scene.resetCamera();
	}
});

scene.draw(() => {
	t.clear();
	t.pointLight([255, 210, 130], { x: -20, y: -25, z: 30 });

	const positions = [
		[-12, 0, 0],
		[0, 0, -12],
		[12, 0, 0],
	];
	const colors = [
		[120, 200, 255],
		[200, 160, 255],
		[255, 180, 120],
	];

	for (let i = 0; i < 3; i++) {
		t.push();
		t.translate(positions[i][0], positions[i][1], positions[i][2]);
		t.char('#');
		t.charColor(colors[i][0], colors[i][1], colors[i][2]);
		t.box(7, 7, 7);
		t.pop();
	}
});

labelLayer.draw(() => {
	t.clear();
	const remaining = 150 - (t.frameCount % 150);
	drawLabel([
		['TEXTMODELAYER.RESETCAMERA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RESET LAYER CAMERA', [140, 210, 255]],
		[useCustomCamera ? 'MODE: CUSTOM CAMERA' : 'MODE: AUTO CAMERA', [140, 255, 200]],
		[useCustomCamera ? 'camera() override is active.' : 'resetCamera restored default.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SWITCH IN: ${remaining} FRAMES`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
