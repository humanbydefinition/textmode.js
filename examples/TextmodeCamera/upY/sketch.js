/**
 * @title TextmodeCamera.upY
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

// Taller waves pick a denser glyph and a brighter tint.
const RAMP = ['.', ':', '=', '#', '%'];

function drawTowers(time) {
	for (let x = -24; x <= 24; x += 8) {
		for (let z = -24; z <= 24; z += 8) {
			const wave = Math.sin(x * 0.15 + z * 0.15 + time) * 0.5 + 0.5;
			const height = Math.floor(wave * 12 + 4);
			const glyph = RAMP[Math.min(RAMP.length - 1, Math.floor(wave * RAMP.length))];
			t.push();
			t.translate(x, height / 2, z);
			t.char(glyph);
			t.charColor(Math.floor(40 + wave * 140), Math.floor(160 + wave * 80), Math.floor(220 - wave * 60));
			t.cellColor(10, 18, 36);
			t.box(4, height, 4);
			t.pop();
		}
	}
}

t.draw(() => {
	t.background(6, 10, 24);
	const time = t.frameCount * 0.03;
	// upY swings while upZ stays 1, so the whole horizon rolls.
	const upY = Math.sin(time * 0.8) * 1.2;
	cam.setPosition(36, 12, 36).lookAt(0, 2, 0).setUp(0, upY, 1);
	t.setCamera(cam);
	t.ambientLight(25, 35, 60);
	t.pointLight(255, 200, 140, Math.sin(time) * 20, 18, 25);
	drawTowers(time);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.UPY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: HORIZON ROLL', [140, 210, 255]],
		['Up Y rocks while up Z stays 1, so', [140, 160, 190]],
		['the whole horizon rolls.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`UP: [0.00, ${cam.upY.toFixed(2)}, 1.00]`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
