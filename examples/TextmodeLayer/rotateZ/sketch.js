/**
 * @title TextmodeLayer.rotateZ
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const orbitLayer = t.layers.add({ blendMode: t.BLEND_ADDITIVE, fontSize });
const labelLayer = t.layers.add({ fontSize });
t.printAlign('left', 'top');
const speedRates = [1.2, 2.4, -1.6];
let speedIndex = 0;
let angle = 0;
t.mouseClicked(() => {
	speedIndex = (speedIndex + 1) % speedRates.length;
});
function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	for (const [index, [text, color]] of rows.entries()) {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + index);
	}
	t.pop();
}
t.draw(() => {
	t.background(6, 8, 20);
	// rotateZ() spins the whole layer while it is composited.
	angle = (angle + speedRates[speedIndex] + 360) % 360;
	orbitLayer.rotateZ(angle);
	// A fixed field of dot rings gives the turning layer a reference.
	const maxRadius = Math.min(Math.floor(t.grid.rows / 2) - 2, 18);
	for (let radius = 6; radius <= maxRadius; radius += 6) {
		for (let step = 0; step < 24; step++) {
			const theta = (step * Math.PI) / 12;
			const x = Math.round(Math.cos(theta) * radius * 1.6);
			const y = Math.round(Math.sin(theta) * radius);
			t.push();
			t.translate(x, y);
			t.charColor(24, 38, 70);
			t.char(step % 6 === 0 ? '+' : '.');
			t.point();
			t.pop();
		}
	}
});
orbitLayer.draw(() => {
	t.clear();
	const arms = 6;
	const steps = 14;
	const time = t.frameCount * 0.03;
	// Each arm curves outward, so the layer turns as a spiral.
	for (let arm = 0; arm < arms; arm++) {
		const baseAngle = (arm * Math.PI * 2) / arms;
		for (let step = 1; step <= steps; step++) {
			const radius = step * 1.2;
			const spiral = baseAngle + step * 0.15 + Math.sin(time) * 0.2;
			const x = Math.round(Math.cos(spiral) * radius * 1.6);
			const y = Math.round(Math.sin(spiral) * radius);
			const glow = step / steps;

			t.push();
			t.translate(x, y);
			t.charColor(Math.floor(60 + glow * 195), Math.floor(140 + (1 - glow) * 115), 255);
			t.char(step === steps ? '@' : step > 8 ? '*' : '+');
			t.point();
			t.pop();
		}
	}

	// This marker stays on the layer centre, the rotation pivot.
	t.push();
	t.charColor(255, 230, 140);
	t.char('O');
	t.point();
	t.pop();
});
labelLayer.draw(() => {
	const rate = speedRates[speedIndex];
	drawLabel([
		['TEXTMODELAYER.ROTATEZ', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER Z ROTATION', [140, 210, 255]],
		['Rotates layer cells around its origin.', [140, 160, 190]],
		[`ANGLE: ${angle.toFixed(1)} DEG`, [140, 255, 200]],
		[`RATE: ${rate > 0 ? '+' : ''}${rate.toFixed(1)} DEG/FRAME`, [140, 255, 200]],
		['CLICK: CYCLE SPEED AND DIRECTION', [255, 200, 80]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextFontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextFontSize);
	for (const layer of t.layers.all) layer.fontSize(nextFontSize);
});
