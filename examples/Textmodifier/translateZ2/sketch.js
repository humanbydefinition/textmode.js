/**
 * @title Textmodifier.translateZ2
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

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

let podDepth = 0;
let podScale = 1;

t.draw(() => {
	t.background(2, 6, 13);
	// One unit per cell at z = 0; perspective shrinks everything deeper.
	const viewDistance = t.grid.rows / 1.155;
	t.perspective(60, 0.1, viewDistance * 40);
	t.camera(0, -viewDistance * 0.2, viewDistance, 0, -viewDistance * 0.24, -viewDistance * 0.45, 0, 1, 0);
	t.ambientLight(55);
	t.pointLight(255, 230, 200, -viewDistance * 0.9, -viewDistance * 0.6, viewDistance * 0.35);
	const gateWidth = Math.min(t.grid.cols * 0.6, 36);
	const gateHeight = Math.min(t.grid.rows * 0.46, gateWidth * 0.95);
	podDepth = -36 * (0.5 - 0.5 * Math.cos(t.frameCount * 0.02));
	podScale = viewDistance / (viewDistance - podDepth);

	// Lane dots on the floor converge on the vanishing point.
	t.char('.');
	t.charColor(64, 108, 150);
	for (let lane = 0; lane < 14; lane++) {
		const laneDepth = 2 - lane * 3.4;
		t.push();
		t.translate(-gateWidth * 0.26, gateHeight / 2 + 2, laneDepth);
		t.point();
		t.translate(gateWidth * 0.52, 0, 0);
		t.point();
		t.pop();
	}
	// The gates never move, so perspective alone shrinks the far ones.
	t.char('#');
	t.charColor(115, 175, 225);
	for (const gateZ of [4, -10, -24, -38]) {
		for (const gateY of [-gateHeight / 2, gateHeight / 2]) {
			t.push();
			t.translate(0, gateY, gateZ);
			t.box(gateWidth, 1.2, 1.2);
			t.pop();
		}
		for (const gateX of [-gateWidth / 2, gateWidth / 2]) {
			t.push();
			t.translate(gateX, 0, gateZ);
			t.box(1.2, gateHeight, 1.2);
			t.pop();
		}
	}

	const podSize = Math.min(gateWidth, gateHeight * 1.2) * 0.5;
	t.push();
	t.translate(0, 0, podDepth); // the featured call: moves the pod in depth
	t.rotateY(-28); // a fixed tilt so the lit box reads as a solid
	t.rotateX(14);
	t.char('#');
	t.charColor(255, 186, 104);
	t.box(podSize, podSize * 0.7, podSize);
	t.pop();
});
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.TRANSLATEZ2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: DEPTH CHANGES SIZE', [140, 210, 255]],
		['t.translateZ(z) moves the pod in depth;', [140, 160, 190]],
		['perspective then changes its size.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`Z ${podDepth.toFixed(1)}  SCALE ${podScale.toFixed(2)}`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
