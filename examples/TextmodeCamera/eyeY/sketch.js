/**
 * @title TextmodeCamera.eyeY
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const TARGET_Y = -2;
let camera;
let eyeY = 0;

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
	t.perspective(56, 0.1, 4096);
});

// Positive Y points down the screen, so the widest tier sits lowest.
function drawTemple() {
	t.char('#');
	t.cellColor(18, 14, 28);
	for (let tier = 0; tier < 3; tier++) {
		t.push();
		t.translate(0, 8 - tier * 3.6, 0);
		t.charColor(215 + tier * 20, 150 + tier * 32, 100 + tier * 24);
		t.box(20 - tier * 5.8, 3.6, 20 - tier * 5.8);
		t.pop();
	}

	// A turned cone makes the spire that points up the screen.
	t.push();
	t.translate(0, -3.5, 0);
	t.rotateZ(180);
	t.char('^');
	t.charColor(125, 240, 210);
	t.cone(4.6, 5);
	t.pop();

	// Four pillars frame the temple and read as depth cues.
	t.char('|');
	t.charColor(150, 205, 250);
	for (const x of [-10, 10]) {
		for (const z of [-10, 10]) {
			t.push();
			t.translate(x, 4.2, z);
			t.cylinder(1.5, 10);
			t.pop();
		}
	}
}

t.draw(() => {
	t.background(10, 12, 24);
	const time = t.frameCount * 0.045;
	// The eye slides up and down while it keeps aiming at the temple.
	camera.setPosition(24, Math.sin(time) * 26 - 4, 38).lookAt(0, TARGET_Y, 0);
	eyeY = camera.eyeY;
	t.setCamera(camera);
	t.ambientLight(70, 80, 110);
	t.pointLight(255, 220, 155, Math.sin(time * 1.3) * 26, -16, 28);
	drawTemple();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODECAMERA.EYEY', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: VERTICAL EYE SLIDE', [140, 210, 255]],
		["cam.eyeY reads the eye's Y position.", [140, 160, 190]],
		['The eye climbs past the temple tiers.', [140, 160, 190]],
		['Positive Y draws lower on the screen.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`EYE Y: ${eyeY.toFixed(1)} ${eyeY > TARGET_Y ? 'BELOW' : 'ABOVE'} TARGET`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
