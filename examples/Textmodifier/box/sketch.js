/**
 * @title Textmodifier.box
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
	t.char(' ');
	t.rect(width, rows.length + 2);
	t.pop();

	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

let crateWidth = 0;
let crateHeight = 0;
let crateDepth = 0;

t.draw(() => {
	t.background(12, 9, 15);
	const { cols, rows } = t.grid;
	const scale = cols / 30;
	const lookY = 6.1 * scale - 5;
	const distance = Math.min(rows * 1.35, cols * 2.4);
	const yaw = -34 + 10 * Math.sin(t.frameCount * 0.015);
	crateWidth = 20 * scale;
	crateHeight = 11 * scale;
	crateDepth = 14 * scale;

	t.perspective(52, 0.1, 4096);
	t.camera(0, lookY - distance * 0.3, distance, 0, lookY, 0);
	t.ambientLight(24, 22, 30);
	t.pointLight([255, 176, 96], { x: -22 * scale, y: -16 * scale, z: 24 * scale });

	// A dock edge behind the crate gives the scene a horizon.
	t.char('-');
	t.charColor(44, 46, 60);
	t.cellColor(10, 10, 16);
	t.push();
	t.translate(0, 6.1 * scale + (crateHeight / 2 + 0.6) * scale, -10 * scale);
	t.box(34 * scale, 0.8 * scale, 1.4 * scale);
	t.pop();

	// Featured call: one box with three independent dimensions.
	t.push();
	t.translate(0, 6.1 * scale, 0);
	t.rotateY(yaw);
	t.rotateX(-7);
	t.char('#');
	t.charColor(245, 186, 118);
	t.cellColor(38, 26, 18);
	t.box(crateWidth, crateHeight, crateDepth);
	// Steel straps reuse the call with thin dimensions.
	t.charColor(132, 142, 164);
	t.cellColor(22, 26, 34);
	for (const offset of [-3.2, 3.2]) {
		t.push();
		t.translate(0, offset * scale, 0);
		t.box(crateWidth + 1.6 * scale, 2 * scale, crateDepth + 1.6 * scale);
		t.pop();
	}
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.BOX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: WIDTH HEIGHT DEPTH', [140, 210, 255]],
		['t.box(w, h, d) builds a 3D box.', [140, 160, 190]],
		[`W ${Math.round(crateWidth)} H ${Math.round(crateHeight)} D ${Math.round(crateDepth)} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
