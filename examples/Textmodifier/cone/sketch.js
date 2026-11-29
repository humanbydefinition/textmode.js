/**
 * @title Textmodifier.cone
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
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

const labelValues = { radius: 4, height: 10, beam: 0 };
// A cone points its tip down the screen, so rotate 180 degrees to stand it on its base.
function standCone(row, radius, height, glyph, color, spinY = 0, spinZ = 180, dropY = 0) {
	t.push();
	t.translate(0, row, 0);
	if (spinY) t.rotateY(spinY);
	t.rotateZ(spinZ);
	if (dropY) t.translate(0, dropY, 0);
	t.char(glyph);
	t.charColor(color[0], color[1], color[2]);
	t.cone(radius, height);
	t.pop();
}
t.draw(() => {
	t.background(6, 12, 26);
	const { cols, rows } = t.grid;
	const span = Math.min(cols * 0.44, Math.max(10, rows - 15));
	labelValues.height = Math.max(7, span * 0.68);
	labelValues.radius = Math.max(2.4, labelValues.height * 0.34);
	const beamHeight = Math.max(8, Math.min(cols * 0.36, span * 1.05));
	const beamRadius = Math.max(2.2, beamHeight * 0.32);
	const towerRow = 5.5 + span * 0.14;
	const beaconRow = towerRow - labelValues.height * 0.44;
	const spin = (t.frameCount * 1.8) % 360;
	const radians = (spin * Math.PI) / 180;
	labelValues.beam = Math.round(spin);
	const viewDistance = (rows * 0.5) / Math.tan((54 * Math.PI) / 360);
	t.perspective(54, 0.1, viewDistance * 4);
	t.camera(0, 0, viewDistance, 0, 0, 0);
	t.noLights();
	// A thin wave rolls along the ground behind the tower.
	t.cellColor(6, 12, 26);
	for (let x = -Math.floor(cols * 0.4); x <= Math.floor(cols * 0.4); x += 4) {
		const wave = Math.sin(x * 0.4 + t.frameCount * 0.08) * 0.4;
		t.push();
		t.translate(x, towerRow + labelValues.height * 0.5 + 1 + wave, -1);
		t.char('~');
		t.charColor(45, 95, 145);
		t.point();
		t.pop();
	}

	t.ambientLight(34, 52, 92);
	// The point light orbits the tower and shades its curved sides.
	const lightX = Math.cos(radians) * span * 0.5;
	const lightZ = -Math.sin(radians) * span * 0.5 + labelValues.radius * 2.4;
	t.pointLight([255, 224, 130], { x: lightX, y: beaconRow - 2, z: lightZ });

	standCone(towerRow, labelValues.radius, labelValues.height, '#', [232, 238, 250]);
	standCone(beaconRow - 0.8, labelValues.radius * 0.46, Math.max(2.2, labelValues.height * 0.22), '^', [235, 78, 86]);
	standCone(beaconRow, beamRadius, beamHeight, ':', [255, 212, 108], spin, 98, -beamHeight * 0.5);
});
labelLayer.draw(() => {
	t.clear();
	drawLabel([
		['TEXTMODIFIER.CONE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RADIUS + HEIGHT', [140, 210, 255]],
		['cone(radius, height) draws a 3D cone.', [140, 160, 190]],
		['Tower, beacon and beam are cones.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`RADIUS ${labelValues.radius.toFixed(1)}  HEIGHT ${labelValues.height.toFixed(1)}`, [140, 255, 200]],
		[`BEAM ${labelValues.beam} DEG`, [140, 255, 200]],
	]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
