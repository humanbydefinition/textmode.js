/**
 * @title Textmodifier.mouseScrolled
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let depth = 0;
let wheelDelta = 0;
let wheelCount = 0;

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

// mouseScrolled reports the wheel delta; here it drives a zoom depth.
t.mouseScrolled((data) => {
	const deltaY = data.delta?.y ?? 0;
	depth = Math.max(-1.6, Math.min(1.6, depth + deltaY * 0.006));
	wheelDelta = deltaY;
	wheelCount = (wheelCount + 1) % 1000;
});

t.draw(() => {
	t.background(4, 8, 16);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const zoom = Math.exp(-depth);
	// Dividing by the zoom widens or narrows the sampled noise map.
	const scale = 0.06 / zoom;

	for (let y = -halfHeight; y <= halfHeight; y++) {
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const height = t.noise(x * scale + 3.1, y * scale + 7.4);
			const detail = t.noise(x * scale * 3 + 9, y * scale * 3 + 2);
			const value = height * 0.85 + detail * 0.15;
			const onContour = Math.abs(((value * 7) % 1) - 0.5) < 0.13;
			const isPeak = value > 0.72;
			if (!onContour && !isPeak) continue;

			// Compare the slope east and south to aim the contour glyph.
			const east = t.noise((x + 1) * scale + 3.1, y * scale + 7.4) - height;
			const south = t.noise(x * scale + 3.1, (y + 1) * scale + 7.4) - height;
			const edge = Math.abs(east) > Math.abs(south) ? '|' : east * south > 0 ? '-' : '/';
			if (isPeak && value > 0.82) t.charColor(255, 226, 168);
			else if (isPeak) t.charColor(186, 236, 246);
			else if (value < 0.5) t.charColor(40, 98, 162);
			else t.charColor(72, 154, 198);
			t.print(isPeak ? '#' : edge, x, y);
		}
	}

	// One landmark drifts outward from the centre as the map zooms in.
	const landmarkX = Math.round(7 * zoom);
	const landmarkY = Math.round(4 * zoom);
	t.charColor(255, 190, 90);
	t.print('A', landmarkX, landmarkY);
	t.charColor(120, 84, 40);
	t.print('-', landmarkX - 2, landmarkY);
	t.print('-', landmarkX + 2, landmarkY);
	t.print('|', landmarkX, landmarkY - 1);
	t.print('|', landmarkX, landmarkY + 1);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MOUSESCROLLED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: WHEEL ZOOM', [140, 210, 255]],
		['The wheel delta sets a zoom depth.', [140, 160, 190]],
		[`ZOOM: ${Math.exp(-depth).toFixed(2)}x  WHEEL: ${wheelCount}`, [140, 255, 200]],
		[`DELTA Y: ${wheelDelta}  DEPTH: ${depth.toFixed(2)}`, [140, 255, 200]],
		['SCROLL THE WHEEL TO ZOOM THE MAP', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
