/**
 * @title LayerManager.swap
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });

const RAMP = ' .:-=+*#%@';
const warmLayer = t.layers.add({ fontSize });
const coolLayer = t.layers.add({ fontSize });
const labelLayer = t.layers.add({ fontSize });
// coolLayer is added last, so it starts above the warm stripes.
let warmOnTop = false;

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;

	t.clear();
	t.printAlign('left', 'top');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.cellColor(6, 10, 22);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
	t.pop();
}

// Paint one field; valueAt returns 0..1 per cell.
function paint(valueAt, threshold, color) {
	const halfCols = Math.floor(t.grid.cols / 2);
	const halfRows = Math.floor(t.grid.rows / 2);
	t.cellColor(color[0] * 0.15, color[1] * 0.15, color[2] * 0.15);
	for (let y = -halfRows; y <= halfRows; y += 1) {
		for (let x = -halfCols; x <= halfCols; x += 1) {
			const value = valueAt(x, y);
			if (value < threshold) continue;
			const shade = 0.45 + value * 0.55;
			t.charColor(color[0] * shade, color[1] * shade, color[2] * shade);
			t.print(RAMP[Math.floor(value * (RAMP.length - 1))], x, y);
		}
	}
}

warmLayer.draw(() => {
	t.clear();
	const time = t.frameCount * 0.012;
	const valueAt = (x, y) => {
		// Bands drift diagonally; the modulo folds them into repeating stripes.
		const drift = Math.sin(x * 0.07 + time) * 4 + Math.cos(y * 0.06 + time * 0.7) * 4;
		return 1 - Math.abs((((x + y + drift) * 0.16) % 2) - 1);
	};
	paint(valueAt, 0.36, [235, 130, 35]);
});

coolLayer.draw(() => {
	t.clear();
	const time = t.frameCount * 0.011;
	const valueAt = (x, y) => {
		let brightest = 0;
		for (let orb = 0; orb < 7; orb += 1) {
			const orbX = Math.sin(orb * 1.9 + time * 0.6) * (t.grid.cols / 4);
			const orbY = Math.cos(orb * 1.5 + time * 0.45) * (t.grid.rows / 4);
			brightest = Math.max(brightest, Math.exp(-Math.hypot(x - orbX, y - orbY) * 0.16));
		}
		return brightest;
	};
	paint(valueAt, 0.38, [60, 175, 240]);
});

t.draw(() => {
	t.background(4, 7, 18);
	// Every 120 frames the two fields exchange stack positions.
	if (t.frameCount > 0 && t.frameCount % 120 === 0) {
		t.layers.swap(warmLayer, coolLayer);
		warmOnTop = !warmOnTop;
	}
});

labelLayer.draw(() => {
	drawLabel([
		['LAYERMANAGER.SWAP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SWAP LAYER ORDER', [140, 210, 255]],
		['swap() exchanges two stack positions.', [140, 160, 190]],
		[`TOP LAYER: ${warmOnTop ? 'WARM STRIPES' : 'COOL ORBS'}`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
