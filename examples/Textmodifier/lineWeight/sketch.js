/**
 * @title Textmodifier.lineWeight
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.char(' ');
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

const lanes = [
	{ weight: 1, offset: -0.38, glyph: '-', color: [110, 220, 255], background: [16, 40, 56] },
	{ weight: 2, offset: -0.15, glyph: '=', color: [110, 255, 200], background: [16, 48, 42] },
	{ weight: 3, offset: 0.12, glyph: '+', color: [210, 245, 130], background: [34, 48, 22] },
	{ weight: 4, offset: 0.4, glyph: '#', color: [255, 195, 105], background: [52, 34, 16] },
];

let beamWeight = 1;

t.draw(() => {
	t.background(10, 14, 22);
	const safeWidth = Math.max(24, t.grid.cols - 8);
	const safeHeight = Math.max(10, t.grid.rows - 15);
	const laneStartX = -safeWidth * 0.42;
	const laneEndX = -safeWidth * 0.04;

	t.printAlign('right', 'center');
	for (const lane of lanes) {
		const y = 5.5 + lane.offset * safeHeight;
		t.charColor(120, 150, 190);
		t.print(String(lane.weight), laneStartX - 2, y);
		t.lineWeight(lane.weight);
		t.char(lane.glyph);
		t.charColor(lane.color[0], lane.color[1], lane.color[2]);
		t.cellColor(lane.background[0], lane.background[1], lane.background[2]);
		t.line(laneStartX, y, laneEndX, y);
	}

	// A separate beam pulses through weights 1 to 5.
	beamWeight = 1 + 2 * (1 + Math.sin(t.frameCount * 0.032 * 1.35));
	const arm = Math.min(safeWidth * 0.34, safeHeight * 0.72);
	const originX = safeWidth * 0.12;
	const originY = 5.5;
	const beamAngle = Math.sin(t.frameCount * 0.032 * 0.85) * 0.58;

	// A faint dotted arc marks the path the beam sweeps through.
	t.charColor(52, 72, 102);
	t.cellColor(10, 14, 22);
	t.printAlign('center', 'middle');
	for (let step = -3; step <= 3; step++) {
		const angle = step * 0.2;
		t.print('.', Math.round(originX + Math.cos(angle) * arm), Math.round(originY + Math.sin(angle) * arm * 0.68));
	}

	t.lineWeight(beamWeight);
	t.char('#');
	t.charColor(255, 220, 130);
	t.cellColor(54, 38, 16);
	t.line(originX, originY, originX + Math.cos(beamAngle) * arm, originY + Math.sin(beamAngle) * arm * 0.68);
	t.lineWeight(1);
});

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.LINEWEIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: STROKE THICKNESS', [140, 210, 255]],
		['Sets stroke width in grid cells.', [140, 160, 190]],
		[`LANES 1-4   BEAM ${beamWeight.toFixed(1)} CELLS`, [140, 255, 200]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
