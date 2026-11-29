/**
 * @title Textmodifier.texture
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const SHAPES = ['CUBE', 'CYLINDER', 'SPHERE'];
let shapeIndex = 0;
let ctx2d = null;
let beaconTex = null;

t.setup(() => {
	const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
	ctx2d = canvas.getContext('2d');
	beaconTex = t.createTexture(canvas).characters(' .:-=+*#%@').charColorMode('sampled').cellColorMode('sampled');
});
t.mouseClicked(() => {
	shapeIndex = (shapeIndex + 1) % SHAPES.length;
});
t.keyPressed((event) => {
	if (event.key === ' ') shapeIndex = (shapeIndex + 1) % SHAPES.length;
});

function paintBeaconTexture() {
	ctx2d.fillStyle = '#183856';
	ctx2d.fillRect(0, 0, 128, 128);
	const shift = Math.floor((t.secs * 44) % 64);
	// Coarse 32px blocks stay crisp and legible across ASCII cells on the 3D surface.
	for (let row = -2; row < 6; row++) {
		for (let col = 0; col < 4; col++) {
			if ((row + col) % 2 !== 0) continue;
			ctx2d.fillStyle = col % 2 === 0 ? '#9dff4f' : '#ffb838';
			ctx2d.fillRect(col * 32, row * 32 + shift, 32, 32);
			ctx2d.fillStyle = '#183856';
			ctx2d.fillRect(col * 32 + 8, row * 32 + shift + 10, 16, 12);
		}
	}
	ctx2d.fillStyle = '#ffffff';
	ctx2d.fillRect(0, Math.floor((t.secs * 72) % 128), 128, 12);
}

t.draw(() => {
	t.background(12, 12, 20);
	if (!beaconTex) return;
	paintBeaconTexture();
	const { cols, rows } = t.grid;
	const safeRows = Math.max(12, rows - 12);
	const centerY = -Math.floor(rows / 2) + 12 + Math.floor(safeRows / 2);
	const heroSize = Math.min(cols * 0.72, safeRows * 0.68);
	const dist = (rows * 0.5) / Math.tan((52 * Math.PI) / 360);
	t.perspective(52, 0.1, 4096);
	t.camera(0, 0, dist, 0, 0, 0);
	t.ambientLight(86, 92, 108);
	t.pointLight(255, 245, 220, 24, -18, dist * 0.75);
	t.pointLight(110, 240, 255, -22, 16, dist * 0.45);
	t.texture(beaconTex);
	t.translate(0, centerY, 0);
	t.rotate(22, t.secs * 34, 14);
	if (shapeIndex === 0) t.box(heroSize * 0.8, heroSize * 0.8, heroSize * 0.8);
	else if (shapeIndex === 1) t.cylinder(heroSize * 0.46, heroSize * 0.92);
	else t.sphere(heroSize * 0.56);
	t.resetMatrix();
	t.noTexture();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODIFIER.TEXTURE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: 3D TEXTURED CARGO BEACON', [140, 210, 255]],
		['Maps 2D canvas onto lit 3D geometry.', [140, 160, 190]],
		[`SHAPE: ${SHAPES[shapeIndex]} | 128x128`, [140, 255, 200]],
		['CLICK OR SPACE: CYCLE 3D SHAPE', [255, 200, 80]],
	];
	const width = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
