/**
 * @title Textmodifier.secs
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const WINDS = [
	{ name: 'GENTLE', hz: 1.6, amp: 1.8 },
	{ name: 'BREEZE', hz: 2.8, amp: 2.8 },
	{ name: 'GUST', hz: 4.5, amp: 4.0 },
	{ name: 'CALM', hz: 0.8, amp: 0.9 },
];
let windIdx = 0;

function stepWind(delta) {
	windIdx = (windIdx + delta + WINDS.length) % WINDS.length;
}
t.mouseClicked(() => stepWind(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') stepWind(1);
	if (event.key === 'ArrowLeft') stepWind(-1);
});

t.draw(() => {
	t.background(9, 20, 12);
	const minY = -Math.floor(t.grid.rows / 2) + 12;
	const maxY = Math.floor((t.grid.rows - 1) / 2) - 1;
	const halfW = Math.min(20, Math.floor((t.grid.cols - 6) / 2));
	const wind = WINDS[windIdx];
	t.printAlign('center', 'middle');
	t.cellColor(9, 20, 12);
	t.charColor(55, 125, 72);
	for (let x = -halfW; x <= halfW; x++) t.print('=', x, maxY);
	const maxH = Math.max(7, maxY - minY - 2);
	for (let stalk = 0; stalk < 5; stalk++) {
		const baseX = -14 + stalk * 7;
		const height = Math.max(6, Math.round(maxH * (0.62 + (stalk % 3) * 0.16)));
		for (let h = 1; h <= height; h++) {
			const frac = h / height;
			const bend = Math.sin(t.secs * wind.hz + stalk * 0.5 - frac * 1.6) * wind.amp * frac * frac;
			const x = Math.max(-halfW, Math.min(halfW, Math.round(baseX + bend)));
			const y = maxY - h;
			if (y < minY) continue;
			if (h === height) {
				t.charColor(184, 242, 138);
				t.print('*', x, y);
			} else {
				let stemChar = '|';
				if (bend > 0.6) stemChar = '/';
				else if (bend < -0.6) stemChar = '\\';
				t.charColor(110, 231, 135);
				t.print(stemChar, x, y);
				if (h % 2 === 0 && x - 1 >= -halfW) t.print('(', x - 1, y);
				if (h % 2 === 1 && x + 1 <= halfW) t.print(')', x + 1, y);
			}
		}
	}
});

labelLayer.draw(() => {
	const wind = WINDS[windIdx];
	const rows = [
		['TEXTMODIFIER.SECS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SMOOTH SECONDS OSCILLATION', [140, 210, 255]],
		['t.secs drives continuous fern sway.', [140, 160, 190]],
		[`WIND: ${wind.name} | SECS: ${t.secs.toFixed(1)}s`, [140, 255, 200]],
		['Click / Space / Arrows: cycle wind', [255, 200, 80]],
	];
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + 37 / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(38, rows.length + 2);
	t.pop();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
