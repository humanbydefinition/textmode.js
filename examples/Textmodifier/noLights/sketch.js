/**
 * @title Textmodifier.noLights
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let holoUnlit = true;

function ink(glyph, fg, bg) {
	t.char(glyph);
	t.charColor(...fg);
	t.cellColor(...bg);
}

t.mouseClicked(() => {
	holoUnlit = !holoUnlit;
});
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight' || event.key === 'ArrowLeft') holoUnlit = !holoUnlit;
});

t.draw(() => {
	t.background(12, 12, 18);
	const { cols, rows } = t.grid;
	const unit = Math.min(cols / 48, rows / 32) * 0.88;
	const dist = (rows * 0.5) / Math.tan((56 * Math.PI) / 360);
	t.perspective(56, 0.1, 4096);
	t.camera(0, -1 * unit, dist * 1.12, 0, 0, 0);
	t.ambientLight(22, 16, 12);
	t.pointLight(255, 200, 125, -18 * unit, -12 * unit, 20 * unit);

	// Outer concentric bronze clockwork remains shaded by scene lighting.
	t.translate(0, 5.2 * unit, 0);
	ink('#', [215, 160, 95], [48, 30, 16]);
	t.push();
	t.rotateY(Math.sin(t.secs * 0.5) * 18);
	t.rotateX(75);
	t.torus(11.5 * unit, 1.6 * unit);
	t.pop();
	t.push();
	t.rotateZ(t.secs * 20);
	t.rotateX(28);
	t.torus(8.4 * unit, 1.1 * unit);
	t.pop();
	for (const angle of [0, 90, 180, 270]) {
		t.push();
		t.rotateZ(angle);
		t.translate(13.2 * unit, 0, 0);
		t.box(2.0 * unit, 2.0 * unit, 2.0 * unit);
		t.pop();
	}

	// Call noLights() before the inner hologram so it draws at full unlit brightness.
	if (holoUnlit) t.noLights();
	t.push();
	t.rotateY(t.secs * 50);
	t.rotateX(65);
	ink('o', [105, 255, 240], [16, 78, 90]);
	t.torus(4.8 * unit, 0.7 * unit);
	t.pop();
	t.rotateY(-t.secs * 45);
	t.rotateX(35);
	t.rotateZ(25);
	ink('*', [180, 255, 255], [24, 118, 134]);
	t.box(3.8 * unit, 3.8 * unit, 3.8 * unit);
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const stateText = holoUnlit ? 'UNLIT (noLights)' : 'SHADED BY SCENE';
	const lines = [
		['TEXTMODIFIER.NOLIGHTS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: UNLIT EMISSIVE GEOMETRY', [140, 210, 255]],
		['noLights() draws at full brightness.', [140, 160, 190]],
		[`CORE: ${stateText}`, [140, 255, 200]],
		['CLICK / SPACE: TOGGLE CORE LIGHTING', [255, 200, 80]],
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
