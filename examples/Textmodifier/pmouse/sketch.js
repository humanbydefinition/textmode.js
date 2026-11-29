/**
 * @title Textmodifier.pmouse
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const trail = [];

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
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
	const [halfWidth, halfHeight] = [Math.floor(t.grid.cols / 2), Math.floor(t.grid.rows / 2)];
	t.background(10, 14, 23);
	const isInside = t.mouse.x !== Number.NEGATIVE_INFINITY && t.pmouse.x !== Number.NEGATIVE_INFINITY;
	// The current pointer cell joins the trail with its frame-to-frame speed.
	if (isInside) {
		const speed = Math.hypot(t.mouse.x - t.pmouse.x, t.mouse.y - t.pmouse.y);
		trail.unshift({ x: t.mouse.x, y: t.mouse.y, speed, life: 1 });
		if (trail.length > 35) trail.length = 35;
	}

	// A slow wave field gives the empty canvas texture.
	const waveTime = t.frameCount * 0.02;
	t.charColor(24, 35, 60);
	for (let y = -halfHeight; y <= halfHeight; y += 3) {
		for (let x = -halfWidth; x <= halfWidth; x += 3) {
			const wave = Math.sin(x * 0.08 + waveTime) + Math.cos(y * 0.08 - waveTime);
			let glyph = '-';
			if (wave > 0.8) glyph = '/';
			else if (wave > 0) glyph = '|';
			else if (wave > -0.8) glyph = '\\';
			t.print(glyph, x, y);
		}
	}

	// Trail cells fade out and change glyph with the recorded speed.
	for (let index = trail.length - 1; index >= 0; index--) {
		const node = trail[index];
		if ((node.life -= 0.025) <= 0) {
			trail.splice(index, 1);
			continue;
		}
		const x = Math.round(node.x);
		const y = Math.round(node.y);
		if (Math.abs(x) > halfWidth || Math.abs(y) > halfHeight) continue;
		if (node.speed > 3) {
			t.charColor(255, 255, 255);
			t.cellColor(0, 140, 200);
			t.print('█', x, y);
		} else if (node.speed > 1) {
			t.charColor(0, 212, 255);
			t.cellColor(0, 50, 80);
			t.print('▓', x, y);
		} else {
			t.charColor(60, 130, 190);
			t.print('▒', x, y);
		}
	}
});

labelLayer.draw(() => {
	const isInside = t.mouse.x !== Number.NEGATIVE_INFINITY && t.pmouse.x !== Number.NEGATIVE_INFINITY;
	const speed = isInside ? Math.hypot(t.mouse.x - t.pmouse.x, t.mouse.y - t.pmouse.y) : 0;

	drawLabel([
		['TEXTMODIFIER.PMOUSE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: PREVIOUS POINTER VECTOR', [140, 210, 255]],
		[`CURRENT: ${isInside ? `(${t.mouse.x}, ${t.mouse.y})` : 'OUTSIDE'}`, [140, 255, 200]],
		[`PREVIOUS: ${isInside ? `(${t.pmouse.x}, ${t.pmouse.y})` : 'OUTSIDE'}`, [140, 255, 200]],
		[`SPEED: ${speed.toFixed(2)}`, [140, 255, 200]],
		['MOVE POINTER TO DRAW TRAIL', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
