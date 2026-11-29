/**
 * @title Textmodifier.ambientLight
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const MOODS = [
	{ name: 'ABYSS', rgb: [12, 18, 32] },
	{ name: 'KELP', rgb: [24, 128, 88] },
	{ name: 'THERMAL', rgb: [165, 72, 30] },
	{ name: 'DAWN', rgb: [130, 148, 178] },
];
const SPIRES = [
	[-18, 10, -4, 2.6, 13],
	[-12, 11.5, -7, 2.1, 10],
	[12.5, 11, -6, 2.2, 11],
	[18.5, 9.5, -3, 2.8, 14],
];
let moodIndex = 0;

function ink(glyph, fg, bg) {
	t.char(glyph);
	t.charColor(...fg);
	t.cellColor(...bg);
}

t.mouseClicked(() => {
	moodIndex = (moodIndex + 1) % MOODS.length;
});
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') moodIndex = (moodIndex + 1) % MOODS.length;
	if (event.key === 'ArrowLeft') moodIndex = (moodIndex - 1 + MOODS.length) % MOODS.length;
});

t.draw(() => {
	t.background(4, 10, 18);
	const { cols, rows } = t.grid;
	const unit = Math.min(cols / 48, rows / 32);
	const dist = (rows * 0.5) / Math.tan((56 * Math.PI) / 360);
	const fill = MOODS[moodIndex].rgb;
	t.perspective(56, 0.1, 4096);
	t.camera(0, -2 * unit, dist, 0, 3 * unit, 0);
	t.ambientLight(fill[0], fill[1], fill[2]);
	// One dim top-right key light leaves left and lower faces dependent on ambientLight.
	t.pointLight(155, 195, 230, 18 * unit, -14 * unit, 16 * unit);
	ink('^', [145, 165, 185], [24, 34, 48]);
	for (const [x, y, z, radius, height] of SPIRES) {
		t.push();
		t.translate(x * unit, y * unit, z * unit);
		// Cone tips point downward (+Y); rotate 180 degrees to stand trench spires upright.
		t.rotateZ(180);
		t.cone(radius * unit, height * unit);
		t.pop();
	}
	t.translate(0, 4.5 * unit, 0);
	t.rotateY(t.frameCount * 0.55);
	t.rotateZ(Math.sin(t.secs * 0.9) * 4);
	ink('#', [215, 225, 240], [38, 50, 72]);
	t.ellipsoid(6.2 * unit, 4.2 * unit, 4.2 * unit);
	t.push();
	t.translate(-0.8 * unit, -4.5 * unit, 0);
	ink('=', [235, 185, 110], [52, 38, 22]);
	t.cylinder(1.8 * unit, 2.2 * unit);
	t.pop();
	t.translate(5.0 * unit, -0.3 * unit, 0);
	ink('O', [175, 245, 255], [22, 68, 88]);
	t.sphere(2.2 * unit);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const mood = MOODS[moodIndex];
	const lines = [
		['TEXTMODIFIER.AMBIENTLIGHT', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: UNIFORM SHADOW FILL', [140, 210, 255]],
		['ambientLight(r,g,b) lifts shadows.', [140, 160, 190]],
		[`AMBIENT: ${mood.name} (${mood.rgb.join(',')})`, [140, 255, 200]],
		['CLICK / SPACE / ARROWS: CYCLE MOOD', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	lines.forEach(([text, color], index) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + index, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
