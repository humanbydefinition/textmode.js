/**
 * @title Textmodifier.millis4
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

const LOOP_MS = 4000;
const CUES = [
	{ name: 'INTRO', ms: 0, energy: 0.4, color: [110, 235, 255] },
	{ name: 'DROP', ms: 1000, energy: 1.0, color: [255, 195, 90] },
	{ name: 'BREAK', ms: 2500, energy: 0.65, color: [255, 120, 185] },
];
let cueIndex = 0;

function jumpCue(delta) {
	cueIndex = (cueIndex + delta + CUES.length) % CUES.length;
	t.millis = CUES[cueIndex].ms;
}
t.mouseClicked(() => jumpCue(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') jumpCue(1);
	if (event.key === 'ArrowLeft') jumpCue(-1);
	if (event.key.toLowerCase() === 'r') jumpCue(-cueIndex);
});

t.draw(() => {
	t.background(18, 12, 24);
	const minY = -Math.floor(t.grid.rows / 2) + 12;
	const maxY = Math.floor((t.grid.rows - 1) / 2) - 1;
	const centerY = Math.round((minY + maxY) / 2);
	const trackW = Math.min(44, Math.max(20, t.grid.cols - 8));
	const leftX = -Math.floor(trackW / 2);
	const maxAmp = Math.max(2, Math.min(5, Math.floor((maxY - minY - 6) / 2)));
	const playCol = Math.round(((t.millis % LOOP_MS) / LOOP_MS) * (trackW - 1));

	t.printAlign('left', 'middle');
	t.cellColor(18, 12, 24);
	for (let col = 0; col < trackW; col++) {
		const sampleMs = (col / (trackW - 1)) * LOOP_MS;
		let cue = CUES[0];
		if (sampleMs >= 1000) cue = CUES[1];
		if (sampleMs >= 2500) cue = CUES[2];
		const wave = 0.35 + 0.65 * Math.abs(Math.sin(col * 0.55 + cue.energy * 2));
		const amp = Math.max(1, Math.round(wave * maxAmp * cue.energy));
		const played = col <= playCol;
		t.charColor(played ? cue.color[0] : 78, played ? cue.color[1] : 68, played ? cue.color[2] : 108);
		for (let dy = -amp; dy <= amp; dy++) t.print(dy === 0 ? '=' : '|', leftX + col, centerY + dy);
	}
	const pinY = centerY - maxAmp - 3;
	for (const cue of CUES) {
		const pinX = leftX + Math.round((cue.ms / LOOP_MS) * (trackW - 1));
		t.charColor(...cue.color);
		t.print(`${cue.ms}ms`, pinX, pinY - 1);
		t.print(cue.name, pinX, pinY);
		t.print('v', pinX, pinY + 1);
	}
	t.charColor(255, 250, 220);
	for (let dy = -maxAmp - 1; dy <= maxAmp + 1; dy++) t.print('#', leftX + playCol, centerY + dy);
	t.print('^', leftX + playCol, centerY + maxAmp + 2);
});

labelLayer.draw(() => {
	const loopMs = Math.floor(t.millis % LOOP_MS);
	const rows = [
		['TEXTMODIFIER.MILLIS4', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: WRITABLE MILLIS SCRUBBER', [140, 210, 255]],
		['t.millis = cueMs jumps tape head.', [140, 160, 190]],
		[`PLAYHEAD: ${loopMs}ms / ${LOOP_MS}ms`, [140, 255, 200]],
		['Click/Space/Arrows: cue | R: rewind', [255, 200, 80]],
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
