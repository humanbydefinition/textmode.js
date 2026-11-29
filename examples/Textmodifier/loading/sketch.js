/**
 * @title Textmodifier.loading
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
	loadingScreen: { transition: 'fade', transitionDuration: 450 },
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
t.setup(async () => {
	t.loading.draw(({ textmodifier: screen, grid }) => {
		const progress = Math.min(1, screen.millis / 900);
		screen.background(3, 9, 10);
		screen.charColor(200, 245, 220);
		screen.print('SIGNAL ACQUISITION', -9, -6);
		const amplitude = 0.4 + progress * 3.2;
		screen.charColor(70 + progress * 90, 170 + progress * 70, 130 + progress * 60);
		for (let x = -Math.floor(grid.cols / 2); x <= Math.floor(grid.cols / 2); x++) {
			const y = Math.round(Math.sin(x * 0.34 + screen.secs * 5) * amplitude);
			screen.print('~', x, y - 1);
		}
		const filled = Math.floor(progress * 24);
		screen.charColor(120, 244, 190);
		screen.print('='.repeat(filled), -12, 4);
		screen.charColor(26, 62, 58);
		screen.print('.'.repeat(24 - filled), -12 + filled, 4);
		screen.charColor(120, 240, 180);
		screen.print(`${Math.round(progress * 100)}%`, -1, 6);
		screen.charColor(58, 108, 106);
		screen.print('SETUP AWAITS', -6, 8);
	});
	await new Promise((resolve) => setTimeout(resolve, 900));
});

t.draw(() => {
	t.background(3, 7, 8);
	const halfWidth = Math.floor(t.grid.cols / 2);
	const halfHeight = Math.floor(t.grid.rows / 2);
	const laneCount = Math.max(1, Math.floor(t.grid.rows / 16));
	for (let lane = 0; lane < laneCount; lane++) {
		const center = Math.round((lane + 0.5) * (t.grid.rows / laneCount) - t.grid.rows / 2);
		t.charColor(16, 46, 38);
		for (let x = -halfWidth; x <= halfWidth; x += 2) t.print('-', x, center);
		for (let x = -halfWidth; x <= halfWidth; x++) {
			const time = t.secs * 2.2 + lane * 1.7;
			const wave = Math.sin(x * 0.22 + time) * 4 + Math.sin(x * 0.07 - time * 0.6) * 2.5;
			const y = Math.round(center + wave);
			const level = Math.min(1, Math.abs(wave) / 7);
			for (let fillY = Math.min(y, center) + 2; fillY < Math.max(y, center); fillY += 2) {
				t.charColor(14, 62, 50);
				t.print(':', x, fillY);
			}
			const glyph = level > 0.72 ? '@' : level > 0.42 ? '=' : '-';
			t.charColor(90 + level * 130, 220 + level * 30, 160 + level * 80);
			t.print(glyph, x, y);
		}
	}
	const sweep = Math.round(-halfWidth + ((t.secs * 26) % t.grid.cols));
	t.charColor(44, 120, 104);
	t.char('|');
	t.line(sweep, -halfHeight, sweep, halfHeight);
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

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.LOADING', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CUSTOM BOOT SCREEN', [140, 210, 255]],
		['loading.draw() paints while setup runs.', [140, 160, 190]],
		['The overlay then fades to the scene.', [140, 160, 190]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
