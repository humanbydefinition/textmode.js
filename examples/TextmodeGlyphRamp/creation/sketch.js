/**
 * @title TextmodeGlyphRamp.creation
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const STRATA = [
	{ name: 'SANDSTONE', ramp: t.createGlyphRamp(' .:-=#'), rgb: [248, 196, 98] },
	{ name: 'SHALE', ramp: t.createGlyphRamp(' 123456'), rgb: [152, 232, 128] },
	{ name: 'BASALT', ramp: t.createGlyphRamp(' .,;+*%@'), rgb: [204, 152, 255] },
];
let activeIndex = 0;

function cycleStratum() {
	activeIndex = (activeIndex + 1) % STRATA.length;
}
t.mousePressed(cycleStratum);
t.touchStarted(cycleStratum);
t.keyPressed((d) => {
	if (d.key === ' ') cycleStratum();
	if (d.key === '1' || d.key === '2' || d.key === '3') activeIndex = Number(d.key) - 1;
});

function drawLabel(rows) {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i);
	}
}

t.draw(() => {
	t.background(16, 11, 9);
	t.printAlign('left', 'top');
	const { cols, rows } = t.grid;
	const startY = -Math.floor(rows / 2) + 12;
	const bandHeight = Math.max(3, Math.min(6, Math.floor((Math.max(11, rows - 13) - 2) / 3)));
	const legendX = -Math.floor((cols - 1) / 2) + 2;
	const bandCols = Math.max(14, cols - 18);
	const pulseX = ((t.frameCount * 0.45) % (bandCols + 14)) - 7;

	STRATA.forEach((bed, index) => {
		const bandTop = startY + index * (bandHeight + 1);
		const selected = index === activeIndex;
		const [r, g, b] = bed.rgb;
		const bg = selected ? 14 : 0;
		t.cellColor(selected ? 38 : 22, selected ? 28 : 16, selected ? 20 : 13);
		t.charColor(r, g, b);
		t.print((selected ? '> ' : '  ') + bed.name, legendX, bandTop);
		t.charColor(195, 180, 165);
		t.print(`"${bed.ramp.characters}"`, legendX + 2, bandTop + 1, { markup: false });
		t.print(`LEN: ${bed.ramp.length}`, legendX + 2, bandTop + 2);
		for (let row = 0; row < bandHeight; row++) {
			t.cellColor(r * 0.14 + bg, g * 0.14 + bg, b * 0.14 + bg);
			for (let col = 0; col < bandCols; col++) {
				const pulse = Math.exp(-Math.pow(col - pulseX, 2) / 20) * (selected ? 0.55 : 0.35);
				const density = t.constrain(0.4 + Math.sin(col * 0.25 + row * 0.9 + index * 2) * 0.25 + pulse, 0, 1);
				const shade = 0.5 + density * 0.5;
				t.charColor(r * shade, g * shade, b * shade);
				t.print(bed.ramp.at(density), legendX + 14 + col, bandTop + row, { markup: false });
			}
		}
	});
});

labelLayer.draw(() => {
	const bed = STRATA[activeIndex];
	drawLabel([
		['TEXTMODEGLYPHRAMP.CREATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: BUILD CUSTOM GLYPH RAMPS', [140, 210, 255]],
		['createGlyphRamp builds shading ramps.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`BED: ${bed.name} | LEN: ${bed.ramp.length}`, [140, 255, 200]],
		['CLICK OR 1/2/3/SPACE TO SELECT BED', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
