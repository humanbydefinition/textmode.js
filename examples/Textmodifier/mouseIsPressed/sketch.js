/**
 * @title Textmodifier.mouseIsPressed
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const RAMP = '+xX#░▒▓█';
let pressure = 0;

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
	t.background(5, 5, 10);
	// mouseIsPressed is a boolean read every frame, not an event.
	const isHeld = t.mouseIsPressed && t.mouse.x !== Number.NEGATIVE_INFINITY;
	pressure += ((isHeld ? 1 : 0) - pressure) * 0.12;
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const time = t.frameCount * 0.03;

	for (let y = -halfHeight; y <= halfHeight; y += 1) {
		for (let x = -halfWidth; x <= halfWidth; x += 1) {
			const wave = (Math.sin(x * 0.12 + time) + Math.cos(y * 0.12 - time)) * 0.5 + 0.5;
			let pull = 0;
			let drawX = x;
			let drawY = y;
			if (isHeld) {
				const distance = Math.hypot(x - t.mouse.x, y - t.mouse.y);
				if (distance < 22) {
					// Cells close to the held pointer move toward it.
					pull = Math.pow(1 - distance / 22, 2) * pressure;
					drawX = x - (x - t.mouse.x) * pull * 0.45;
					drawY = y - (y - t.mouse.y) * pull * 0.45;
				}
			}

			const intensity = Math.min(1, wave * 0.4 + pull * 0.85);
			if (intensity <= 0.08) continue;
			if (pull > 0.5) {
				const heat = (pull - 0.5) / 0.5;
				t.charColor(255, 140 + heat * 105, heat * 230);
				t.cellColor(120 * heat, 30 * heat, 0);
			} else if (pull > 0.15) {
				const heat = (pull - 0.15) / 0.35;
				t.charColor(160 + heat * 95, 70 + heat * 70, 30 - heat * 30);
				t.cellColor(0, 0, 0);
			} else {
				t.charColor(28 + intensity * 22, 45 + intensity * 37, 90 + intensity * 78);
				t.cellColor(0, 0, 0);
			}
			const glyph = RAMP[Math.min(RAMP.length - 1, Math.floor(intensity * RAMP.length))];
			t.print(glyph, Math.round(drawX), Math.round(drawY));
		}
	}
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.MOUSEISPRESSED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SYNCHRONOUS HOLD STATE', [140, 210, 255]],
		['Reads a boolean every frame.', [140, 160, 190]],
		[`MOUSE IS PRESSED: ${t.mouseIsPressed ? 'TRUE' : 'FALSE'}`, [140, 255, 200]],
		[`PRESSURE: ${Math.floor(pressure * 100)}%`, [140, 255, 200]],
		['HOLD THE BUTTON TO IMPLODE THE CORE', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
