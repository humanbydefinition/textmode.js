/**
 * @title Textmodifier.cellColor3
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const MOODS = [
	{ name: 'SOLAR', a: [245, 165, 35], b: [220, 60, 75], c: [255, 225, 95] },
	{ name: 'AURORA', a: [35, 225, 165], b: [65, 145, 255], c: [175, 95, 245] },
	{ name: 'RUBY', a: [235, 55, 125], b: [135, 75, 235], c: [255, 145, 185] },
];
let moodIndex = 0;

function cycleMood(delta) {
	moodIndex = (moodIndex + delta + MOODS.length) % MOODS.length;
}
t.mousePressed(() => cycleMood(1));
t.keyPressed((data) => {
	if (data.key === ' ' || data.key === 'ArrowRight') cycleMood(1);
	if (data.key === 'ArrowLeft') cycleMood(-1);
});

t.draw(() => {
	const { cols, rows } = t.grid;
	const top = -Math.floor(rows / 2);
	const safeTop = top + 12;
	const halfW = Math.min(18, Math.floor((cols - 6) / 2));
	const winH = Math.min(18, rows - 14);
	const centerY = Math.round((safeTop + top + rows) / 2);
	const winTop = Math.max(safeTop, centerY - Math.floor(winH / 2));
	const winBottom = winTop + winH - 1;
	const mood = MOODS[moodIndex];
	const time = t.frameCount * 0.035;

	t.background(10, 12, 20);
	for (let y = winTop; y <= winBottom; y++) {
		const archShrink = y < winTop + 5 ? (winTop + 5 - y) * 2 : 0;
		const rowHalfW = Math.max(2, halfW - archShrink);
		for (let x = -rowHalfW; x <= rowHalfW; x++) {
			const isBorder = Math.abs(x) === rowHalfW || y === winBottom || y === winTop;
			if (isBorder || (x + y) % 4 === 0 || (x - y) % 4 === 0) {
				t.cellColor(14, 16, 24, 255);
				t.charColor(64, 72, 92);
				t.print(isBorder ? '#' : '+', x, y);
				continue;
			}
			const paneU = Math.floor((x + y) / 4);
			const paneV = Math.floor((x - y) / 4);
			const wave = 0.5 + 0.5 * Math.sin(paneU * 0.9 - paneV * 0.7 + time);
			const base = Math.abs(paneU + paneV) % 2 === 0 ? mood.a : mood.b;
			const r = Math.round(base[0] + (mood.c[0] - base[0]) * wave);
			const g = Math.round(base[1] + (mood.c[1] - base[1]) * wave);
			const b = Math.round(base[2] + (mood.c[2] - base[2]) * wave);
			const alpha = Math.round(180 + 75 * Math.sin(Math.hypot(x * 0.5, y - centerY) * 0.55 - time * 1.4));
			t.cellColor(r, g, b, alpha);
			t.charColor(245, 248, 255);
			t.print(alpha > 200 ? '*' : ':', x, y);
		}
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const lines = [
		['TEXTMODIFIER.CELLCOLOR3', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RGB(A) STAINED-GLASS', [140, 210, 255]],
		['cellColor(r, g, b, a) tints panes.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`MOOD: ${MOODS[moodIndex].name}  ALPHA: 105..255`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE MOOD', [255, 200, 80]],
	];
	t.clear();
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 20.5, top + 6);
	t.rect(38, lines.length + 2);
	t.pop();
	t.printAlign('left', 'top');
	for (let row = 0; row < lines.length; row++) {
		t.charColor(...lines[row][1]);
		t.print(lines[row][0], left + 3, top + 3 + row);
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
