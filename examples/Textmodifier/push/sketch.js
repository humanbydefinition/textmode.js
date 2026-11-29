/**
 * @title Textmodifier.push
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const BRANCH_COUNT = 6;
const SUB_BRANCHES = 2;
const NODE_COUNT = BRANCH_COUNT * (1 + SUB_BRANCHES);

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

let swayDegrees = 0;

t.draw(() => {
	t.background(6, 12, 20);
	const time = t.frameCount * 0.035;
	swayDegrees = Math.sin(time * 2) * 15;

	t.push();
	t.translate(6, 0);
	for (let branch = 0; branch < BRANCH_COUNT; branch++) {
		// push() saves the mandala centre for this branch frame.
		t.push();
		t.rotateZ((branch * 60 + time * 15) % 360);

		t.charColor(52, 211, 153);
		t.char('|');
		t.line(0, 0, 0, 7);

		t.translate(0, 7);
		for (let side = -1; side <= 1; side += 2) {
			// push() saves the arm tip before this sub-branch tilts.
			t.push();
			t.rotateZ(side * (30 + swayDegrees));
			t.charColor(250, 204, 21);
			t.char('-');
			t.line(0, 0, 0, 5);
			t.charColor(244, 63, 94);
			t.print('*', 0, 5);
			t.pop(); // pop() restores the arm tip for the other side.
		}

		t.pop(); // pop() restores the centre for the next branch.
	}
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.PUSH', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SAVING A FRAME', [140, 210, 255]],
		['push() saves the matrix and style', [140, 160, 190]],
		['so each branch draws in its own frame.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`SWAY: ${swayDegrees.toFixed(1)} DEG`, [140, 255, 200]],
		[`NODES: ${NODE_COUNT} IN 2 LEVELS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
