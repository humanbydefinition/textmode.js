/**
 * @title Textmodifier.requestPointerLock
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
// Text cells are taller than wide, so the dial flattens its vertical axis.
const CELL_ASPECT = 1.6;
let rotationX = 0;
let rotationY = 0;
let pointerIsLocked = false;
// The library discards the lock promise, so catch its rejection here.
const lockRequest = t.canvas.requestPointerLock.bind(t.canvas);
t.canvas.requestPointerLock = () => Promise.resolve(lockRequest()).catch(() => {});

// A click toggles the lock; locked movement arrives as unbounded X/Y deltas.
t.mouseClicked(() => {
	if (pointerIsLocked) t.exitPointerLock();
	else t.requestPointerLock();
});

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
	t.background(5, 8, 10);
	pointerIsLocked = document.pointerLockElement === t.canvas;
	if (pointerIsLocked) {
		rotationX += t.movedX * 0.35;
		rotationY += t.movedY * 0.35;
	} else {
		rotationX += 0.25; // Idle drift shows the dial is live.
	}
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const radius = Math.floor(Math.min(halfWidth, halfHeight) * 0.65);
	const angleOffset = (rotationX * 0.05) % (Math.PI * 2);
	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const distance = Math.hypot(x, y * CELL_ASPECT);
			const cellAngle = Math.atan2(y * CELL_ASPECT, x) + Math.PI;
			const onRing = Math.abs(distance - radius) < 0.8 || Math.abs(distance - radius * 0.5) < 0.8;
			const onAxis = (x === 0 && Math.abs(y) <= radius + 2) || (y === 0 && Math.abs(x) <= radius + 2);
			const isTick = onRing && Math.abs((cellAngle + angleOffset) % (Math.PI / 4)) < 0.08;
			if (!onRing && !onAxis) continue;
			t.push();
			t.translate(x, y);
			if (!pointerIsLocked) {
				t.charColor(68, 85, 102);
				t.char(onAxis ? '+' : '.');
			} else if (distance < 3) {
				t.charColor(255, 51, 51);
				t.cellColor(90, 0, 0);
				t.char('+');
			} else if (isTick) {
				t.charColor(255, 200, 0);
				t.char('#');
			} else {
				t.charColor(255, 153, 0);
				t.char(onAxis ? (x === 0 ? '|' : '-') : '*');
			}
			t.point();
			t.pop();
		}
	}
});
labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.REQUESTPOINTERLOCK', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RELATIVE MOUSE DELTAS', [140, 210, 255]],
		['Locked, movedX/movedY have no edge.', [140, 160, 190]],
		[`POINTER LOCK: ${pointerIsLocked ? 'LOCKED' : 'UNLOCKED'}`, [140, 255, 200]],
		[`ROT X/Y: ${(rotationX % 360).toFixed(1)} / ${(rotationY % 360).toFixed(1)}`, [140, 255, 200]],
		['CLICK TO TOGGLE POINTER LOCK', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
