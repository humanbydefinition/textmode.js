/**
 * @title Textmodifier.applyMatrix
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

let matrixAngle = 0;

t.draw(() => {
	t.background(6, 10, 24);
	const time = t.frameCount * 0.035;
	const cos = Math.cos(time);
	const sin = Math.sin(time);
	matrixAngle = ((time * 180) / Math.PI) % 360;
	t.push();
	// Keep the crosshair clear of the label panel on wide screens.
	t.translate(t.grid.cols > 52 ? 10 : 0, 0);
	// Static guide crosshair, drawn before the matrix changes the space.
	t.charColor(24, 38, 70);
	t.char('+');
	t.line(-14, 0, 14, 0);
	t.line(0, -8, 0, 8);

	// Four columns describe a Z rotation; flat() gives the 16 values.
	const zRotation = [
		[cos, sin, 0, 0],
		[-sin, cos, 0, 0],
		[0, 0, 1, 0],
		[0, 0, 0, 1],
	];
	t.applyMatrix(zRotation.flat());

	for (let spoke = 0; spoke < 4; spoke++) {
		// Spoke ends trace an ellipse, so the turn is easy to see.
		const spokeX = Math.round(Math.cos((spoke * Math.PI) / 2) * 10);
		const spokeY = Math.round(Math.sin((spoke * Math.PI) / 2) * 5);
		t.charColor(56, 189, 248);
		t.char('-');
		t.line(0, 0, spokeX, spokeY);

		// The matrix turns the spoke end, so each block rides its spoke.
		t.push();
		t.translate(spokeX, spokeY);
		t.charColor(244, 114, 182);
		t.cellColor(30, 10, 24, 180);
		t.char('#');
		t.rect(4, 2);
		t.pop();
	}
	t.pop();
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.APPLYMATRIX', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CUSTOM 4x4 MATRIX', [140, 210, 255]],
		['Multiplies the current transform state.', [140, 160, 190]],
		['Rotation columns use cos and sin.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`MATRIX ANGLE: ${matrixAngle.toFixed(0)} DEG`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
