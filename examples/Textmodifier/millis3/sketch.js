/**
 * @title Textmodifier.millis3
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const BASE_PERIODS = [400, 800, 1600, 3200];
let halfTempo = false;

const toggleTempo = () => {
	halfTempo = !halfTempo;
};
t.mouseClicked(toggleTempo);
t.keyPressed((event) => {
	if (event.key === ' ') toggleTempo();
});

t.draw(() => {
	t.background(16, 12, 14);
	const shaftTop = -Math.floor(t.grid.rows / 2) + 12;
	const bellY = Math.max(shaftTop + 5, Math.floor((t.grid.rows - 1) / 2) - 3);
	const spanH = Math.max(4, bellY - shaftTop - 1);
	const spacing = Math.max(7, Math.min(11, Math.floor((t.grid.cols - 8) / 4)));
	const scale = halfTempo ? 2 : 1;

	t.printAlign('center', 'middle');
	for (let i = 0; i < BASE_PERIODS.length; i++) {
		const x = Math.round((i - 1.5) * spacing);
		const period = BASE_PERIODS[i] * scale;
		const phase = (t.millis % period) / period;
		const strikerY = shaftTop + Math.round(phase * spanH);
		const ring = Math.max(0, 1 - phase / 0.35);

		t.cellColor(16, 12, 14);
		t.charColor(65, 50, 42);
		for (let y = shaftTop; y < bellY; y++) t.print('|', x, y);
		if (strikerY > shaftTop) {
			t.charColor(160, 105, 60);
			t.print(':', x, strikerY - 1);
		}
		t.charColor(255, 225, 130);
		t.print('*', x, strikerY);

		t.cellColor(Math.round(28 + ring * 26), Math.round(22 + ring * 34), 18);
		t.charColor(ring > 0.2 ? 115 : 225, ring > 0.2 ? 250 : 175, ring > 0.2 ? 195 : 80);
		t.print(ring > 0.45 ? '<###>' : '/===\\', x, bellY, { markup: false });
		t.cellColor(16, 12, 14);
		if (ring > 0.15) {
			t.charColor(Math.min(255, 100 + Math.round(ring * 155)), 250, 195);
			const haloOffset = ring > 0.5 ? 4 : 5;
			t.print('(', x - haloOffset, bellY);
			t.print(')', x + haloOffset, bellY);
		}
		t.charColor(180, 145, 95);
		t.print(`${period}ms`, x, bellY + 2, { markup: false });
	}
});

labelLayer.draw(() => {
	const rows = [
		['TEXTMODIFIER.MILLIS3', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: NESTED MILLIS BELL CARILLON', [140, 210, 255]],
		['t.millis % period times 4 bell shafts.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`TEMPO: ${halfTempo ? '0.5x' : '1.0x'}  MS: ${Math.floor(t.millis % 100000)}`, [140, 255, 200]],
		['CLICK / SPACE: TOGGLE 1x / 0.5x TEMPO', [255, 200, 80]],
	];
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const boxW = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 1.5 + boxW / 2, top + 2.5 + rows.length / 2);
	t.rect(boxW, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
