/**
 * @title Textmodifier.createGlyphRamp
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });

const baseShift = t.createGlyphRamp(' .:-=+*#%@');
const RAMPS = [
	{ name: 'CLASSIC', ramp: t.createGlyphRamp(' .:-=+*#%@') },
	{ name: 'MAGMA', ramp: t.createGlyphRamp(' .oO@') },
	{ name: 'ASH', ramp: t.createGlyphRamp(' _.,-~=*#$') },
	{ name: 'SHIFTED', ramp: baseShift.shift(2) || baseShift },
];
let rampIdx = 0;

function stepRamp(delta) {
	rampIdx = (rampIdx + delta + RAMPS.length) % RAMPS.length;
}
t.mouseClicked(() => stepRamp(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') stepRamp(1);
	if (event.key === 'ArrowLeft') stepRamp(-1);
});

t.draw(() => {
	t.background(18, 8, 8);
	const minY = -Math.floor(t.grid.rows / 2) + 12;
	const maxY = Math.floor((t.grid.rows - 1) / 2) - 1;
	const halfW = Math.min(20, Math.floor((t.grid.cols - 6) / 2));
	const ramp = RAMPS[rampIdx].ramp;
	const vent1X = Math.sin(t.secs * 0.8) * halfW * 0.55;
	const vent2X = Math.cos(t.secs * 0.65) * halfW * 0.55;
	const midY = (minY + maxY - 2) / 2;
	const vent1Y = midY + Math.cos(t.secs * 0.7) * 3;
	const vent2Y = midY - Math.sin(t.secs * 0.9) * 3;
	t.printAlign('center', 'middle');
	t.cellColor(18, 8, 8);
	for (let y = minY; y <= maxY - 2; y++) {
		for (let x = -halfW; x <= halfW; x++) {
			const d1 = Math.hypot((x - vent1X) * 0.75, y - vent1Y);
			const d2 = Math.hypot((x - vent2X) * 0.75, y - vent2Y);
			const wave = t.noise(x * 0.25, y * 0.25, t.secs * 0.4) * 24;
			const heat = Math.max(0, Math.min(100, 100 * Math.exp(-d1 * 0.16) + 85 * Math.exp(-d2 * 0.18) + wave));
			t.charColor(
				Math.round(145 + heat * 1.1),
				Math.round(32 + heat * 2.0),
				Math.round(28 + Math.max(0, heat - 45) * 2.2)
			);
			t.print(ramp.at(heat, 0, 100), x, y);
		}
	}
	const count = Math.min(30, halfW * 2);
	for (let i = 0; i < count; i++) {
		const heat = (i / (count - 1)) * 100;
		t.charColor(
			Math.round(160 + heat * 0.95),
			Math.round(40 + heat * 1.9),
			Math.round(35 + Math.max(0, heat - 45) * 2)
		);
		t.print(ramp.at(heat, 0, 100), -Math.floor(count / 2) + i, maxY);
	}
});

labelLayer.draw(() => {
	const entry = RAMPS[rampIdx];
	const rows = [
		['TEXTMODIFIER.CREATEGLYPHRAMP', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SCALAR VALUE TO GLYPH RAMP', [140, 210, 255]],
		['ramp.at(val, min, max) maps heat.', [140, 160, 190]],
		[`RAMP: ${entry.name} (${entry.ramp.characters.length} GLYPHS)`, [140, 255, 200]],
		['Click / Space / Arrows: cycle ramp', [255, 200, 80]],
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
