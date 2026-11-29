/**
 * @title Textmodifier.millis2
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const LANES = [
	{ name: 'HI-HAT', baseMs: 300, color: [255, 118, 138] },
	{ name: 'SNARE ', baseMs: 450, color: [110, 240, 185] },
	{ name: 'KICK  ', baseMs: 900, color: [255, 206, 86] },
];
const TEMPO_LABELS = ['1.0x', '1.5x', '0.75x', '0.5x'];
const TEMPO_SCALES = [1, 1 / 1.5, 1 / 0.75, 2];
let tempoIndex = 0;

function stepTempo(delta) {
	tempoIndex = (tempoIndex + delta + TEMPO_SCALES.length) % TEMPO_SCALES.length;
}
t.mouseClicked(() => stepTempo(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') stepTempo(1);
	if (event.key === 'ArrowLeft') stepTempo(-1);
});

t.draw(() => {
	t.background(12, 14, 24);
	const minY = -Math.floor(t.grid.rows / 2) + 12;
	const maxY = Math.floor((t.grid.rows - 1) / 2) - 1;
	const halfW = Math.min(22, Math.floor((t.grid.cols - 8) / 2));
	const trackStart = -halfW + 14;
	const trackLen = Math.max(8, halfW - trackStart);
	const scale = TEMPO_SCALES[tempoIndex];

	t.printAlign('left', 'middle');
	for (let i = 0; i < LANES.length; i++) {
		const lane = LANES[i];
		const period = Math.round(lane.baseMs * scale);
		const phase = (t.millis % period) / period;
		const hit = phase < 0.28;
		const laneY = Math.round(minY + 2 + (i * Math.max(6, maxY - minY - 6)) / 2);
		t.cellColor(...(hit ? lane.color.map((c) => Math.round(c * 0.45)) : [24, 28, 44]));
		t.charColor(...lane.color);
		t.print(hit ? '[###]' : '[---]', -halfW, laneY, { markup: false });
		t.cellColor(12, 14, 24);
		t.charColor(hit ? 255 : lane.color[0], hit ? 255 : lane.color[1], hit ? 255 : lane.color[2]);
		t.print(lane.name, -halfW + 6, laneY);
		t.charColor(130, 145, 175);
		t.print(`${period}ms`, -halfW + 6, laneY + 1);
		t.charColor(65, 78, 108);
		t.print(`[${'.'.repeat(trackLen)}]`, trackStart, laneY, { markup: false });
		t.charColor(...lane.color);
		t.print(hit ? '@' : '#', trackStart + 1 + Math.round(phase * (trackLen - 1)), laneY);
		t.print(hit ? 'HIT!' : '    ', -halfW, laneY + 1);
	}
	const barPeriod = Math.round(900 * scale);
	t.charColor(140, 210, 255);
	t.print(`BAR PHASE: ${Math.round(((t.millis % barPeriod) / barPeriod) * 100)}%`, -halfW, maxY);
});

labelLayer.draw(() => {
	const scale = TEMPO_SCALES[tempoIndex];
	const msList = LANES.map((lane) => Math.round(lane.baseMs * scale)).join('/');
	const rows = [
		['TEXTMODIFIER.MILLIS2', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: MILLISECOND BEAT MODULO', [140, 210, 255]],
		['t.millis % period triggers 3 lanes.', [140, 160, 190]],
		[`TEMPO: ${TEMPO_LABELS[tempoIndex]} (${msList}ms)`, [140, 255, 200]],
		['Click / Space / Arrows: cycle tempo', [255, 200, 80]],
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
