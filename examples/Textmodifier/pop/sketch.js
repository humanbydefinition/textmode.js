/**
 * @title Textmodifier.pop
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
	t.rect(width, rows.length + 2);
	t.pop();

	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

t.draw(() => {
	t.background(6, 10, 22);
	const time = t.frameCount * 0.04;
	const halfWidth = Math.floor(t.grid.cols / 2);

	t.push();
	// Shift the chain right on wide grids so the label stays clear.
	t.translate(halfWidth > 26 ? 10 : 0, 0);

	// Four jointed limbs form one articulated chain.
	for (let joint = 0; joint < 4; joint++) {
		t.push();
		t.rotateZ(Math.sin(time + joint * 0.8) * 35);
		t.charColor(56, 189, 248);
		t.char('-');
		t.line(0, 0, 8, 0);

		// The nested satellite keeps its own frame and style.
		t.push();
		t.translate(8, 0);
		t.rotateZ((time * 60) % 360);
		t.charColor(244, 114, 182);
		t.char('*');
		t.rect(3, 2);
		t.pop(); // pop() restores the joint frame.

		t.pop(); // pop() returns to the chain root.
		t.rotateZ((joint * 90 + time * 10) % 360);
	}
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.POP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: MATRIX STACK RESTORE', [140, 210, 255]],
		['pop() restores the frame saved by', [140, 160, 190]],
		['the matching push(), style included.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		['PUSH: TRANSFORMS ONE LIMB', [140, 255, 200]],
		['POP: RESUMES THE PARENT FRAME', [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
