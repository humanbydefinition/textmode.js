/**
 * @title Textmodifier.beginShape2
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
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

// Apex and four base corners, in order around the square.
const apex = [0, -8, 0];
const corners = [
	[-8, 5, -8],
	[8, 5, -8],
	[8, 5, 8],
	[-8, 5, 8],
];
// Each mesh triangle needs three vertex(x, y, z) calls.
function triangle(first, second, third) {
	t.vertex(first[0], first[1], first[2]);
	t.vertex(second[0], second[1], second[2]);
	t.vertex(third[0], third[1], third[2]);
}
let spin = 0;

t.draw(() => {
	t.background(5, 8, 18);
	spin = (t.frameCount * 1.05) % 360;
	t.perspective(58, 0.1, 4096);
	t.camera(16, -11, 42, 0, 0, 0);
	t.ambientLight(64, 70, 86);
	t.pointLight([255, 224, 160], { x: -20, y: -16, z: 24 });
	t.push();
	t.translate(4, 1, 0);
	t.rotateY(spin);
	t.rotateX(16);
	t.char('#');
	t.cellColor(10, 20, 38);

	// Four side faces share the apex, then the base splits in two.
	t.beginShape(t.TRIANGLES);
	for (let i = 0; i < corners.length; i++) {
		t.charColor(110 + i * 36, 215, 255);
		triangle(apex, corners[i], corners[(i + 1) % corners.length]);
	}
	t.charColor(255, 200, 110);
	triangle(corners[0], corners[1], corners[2]);
	triangle(corners[0], corners[2], corners[3]);
	t.endShape();
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.BEGINSHAPE2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CUSTOM 3D MESH FROM TRIANGLES', [140, 210, 255]],
		['beginShape(t.TRIANGLES) draws faces.', [140, 160, 190]],
		['Each vertex(x, y, z) adds a corner.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SPIN: ${spin.toFixed(0)}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
