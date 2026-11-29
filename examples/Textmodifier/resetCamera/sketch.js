/**
 * @title Textmodifier.resetCamera
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

let useCustomCamera = true;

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

t.draw(() => {
	t.background(6, 10, 24);
	const time = t.frameCount * 0.03;
	useCustomCamera = Math.floor(t.frameCount / 120) % 2 === 0;
	if (useCustomCamera) {
		t.perspective(55, 0.1, 4096);
		t.camera(Math.sin(time) * 32, -16, Math.cos(time) * 32, 0, 0, 0);
	} else {
		// Clears the explicit camera; the automatic view returns.
		t.resetCamera();
	}
	t.ambientLight(25, 30, 45);
	t.pointLight([255, 215, 140], { x: 18, y: -16, z: 28 });

	// Four prisms circle a pink core.
	t.push();
	t.rotateY((time * 20) % 360);
	t.char('#');
	t.charColor(56, 189, 248);
	t.cellColor(15, 30, 60, 160);
	for (let i = 0; i < 4; i++) {
		const angle = (i * Math.PI) / 2;
		t.push();
		t.translate(Math.cos(angle) * 10, 0, Math.sin(angle) * 10);
		t.box(4, 6, 4);
		t.pop();
	}
	t.char('*');
	t.charColor(244, 114, 182);
	t.box(5, 5, 5);
	t.pop();
});

labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.RESETCAMERA', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RESTORE DEFAULT CAMERA', [140, 210, 255]],
		['resetCamera() clears custom matrices.', [140, 160, 190]],
		['Point light stays active in both views.', [140, 160, 190]],
		['The view cycles every 120 frames.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`VIEW: ${useCustomCamera ? 'CUSTOM ORBIT' : 'DEFAULT (RESET)'}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
