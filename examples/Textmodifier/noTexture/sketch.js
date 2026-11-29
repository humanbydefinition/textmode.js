/**
 * @title Textmodifier.noTexture
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });
const VESSELS = ['CYLINDER', 'CONE', 'SPHERE', 'TORUS'];
let shapeIndex = 0;
let glazeTex = null;

function cycleVessel() {
	shapeIndex = (shapeIndex + 1) % VESSELS.length;
}
t.setup(() => {
	const canvas = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
	const ctx2d = canvas.getContext('2d');
	ctx2d.fillStyle = '#1e40af';
	ctx2d.fillRect(0, 0, 96, 96);
	ctx2d.fillStyle = '#facc15';
	ctx2d.fillRect(0, 14, 96, 12);
	ctx2d.fillRect(0, 70, 96, 12);
	ctx2d.fillStyle = '#60a5fa';
	for (let x = 4; x < 96; x += 24) ctx2d.fillRect(x, 38, 14, 20);
	glazeTex = t.createTexture(canvas).characters(' .:-=+*#%@').cellColorMode('fixed').cellColor(16, 26, 54);
});
t.mouseClicked(cycleVessel);
t.keyPressed((event) => {
	if (event.key === ' ') cycleVessel();
});

function drawVessel(x, y, scale, spin) {
	t.push();
	t.translate(x, y, 0);
	t.rotateX(shapeIndex === 3 ? 52 : 20);
	t.rotateY(spin);
	if (shapeIndex === 0) t.cylinder(4.6 * scale, 9.2 * scale);
	else if (shapeIndex === 1) t.cone(5.2 * scale, 10 * scale);
	else if (shapeIndex === 2) t.sphere(5.5 * scale);
	else t.torus(4.8 * scale, 2.0 * scale);
	t.pop();
}
t.draw(() => {
	t.background(14, 16, 24);
	if (!glazeTex) return;
	const dist = (t.grid.rows * 0.5) / Math.tan((58 * Math.PI) / 360);
	const scale = Math.max(0.75, Math.min(1.25, t.grid.cols / 50));
	const offsetX = Math.max(8, Math.min(15, Math.floor(t.grid.cols * 0.2)));
	const vesselY = Math.round(t.grid.rows * 0.14);
	const spin = t.secs * 48;
	t.perspective(58, 0.1, 4096);
	t.camera(0, -2, dist, 0, 0, 0);
	t.ambientLight(42, 42, 48);
	t.pointLight(255, 225, 170, 20, -16, 30);
	t.texture(glazeTex);
	drawVessel(-offsetX, vesselY, scale, spin);
	t.noTexture();
	t.char('#');
	t.charColor(214, 118, 76);
	t.cellColor(54, 24, 16);
	drawVessel(offsetX, vesselY, scale, spin);
	t.translate(0, vesselY + 6.8 * scale, 0);
	t.char('=');
	t.charColor(125, 138, 160);
	t.cellColor(24, 28, 38);
	t.box(offsetX * 2 + 13 * scale, 1.4 * scale, 12 * scale);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.NOTEXTURE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GLAZED VS RAW CLAY BENCH', [140, 210, 255]],
		['noTexture() unbinds active texture', [140, 160, 190]],
		['VESSEL: ' + VESSELS[shapeIndex], [140, 255, 200]],
		['CLICK OR SPACE: CYCLE CLAY SHAPE', [255, 200, 80]],
	];
	t.clear();
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
