/**
 * @title TextmodeLayer.ortho
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const fortLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const state = { isOrtho: true, autoCycle: true };

function toggleProjection() {
	state.autoCycle = false;
	state.isOrtho = !state.isOrtho;
}

t.mouseClicked(toggleProjection);
t.keyPressed((e) => {
	if (e.key === ' ') toggleProjection();
});

t.draw(() => {
	t.background(14, 10, 24);
	// Base layer stays perspective so the starfield shows depth regardless of fortLayer.
	t.perspective(72, 0.5, 220);
	t.camera(0, 0, 36, 0, 0, 0);
	t.ambientLight(48, 34, 82);
	t.pointLight(210, 145, 255, 0, 0, 28);
	t.char('*');
	t.charColor(175, 130, 245);
	for (let i = 0; i < 8; i += 1) {
		const angle = i * 0.785 + t.secs * 0.4;
		t.push();
		t.translate(Math.cos(angle) * 14, Math.sin(angle) * 9, ((i * 5 + t.secs * 8) % 40) - 26);
		t.rotateY(t.secs * 60 + i * 35);
		t.box(1.4, 1.4, 1.4);
		t.pop();
	}
	if (state.autoCycle) state.isOrtho = Math.floor(t.secs / 3.2) % 2 === 0;
});

fortLayer.draw(() => {
	const dist = (fortLayer.grid.rows * 0.5) / Math.tan((55 * Math.PI) / 360);
	const unit = Math.min(fortLayer.grid.cols / 44, fortLayer.grid.rows / 30);
	const far = Math.max(240, dist * 3);
	if (state.isOrtho) fortLayer.ortho(0.5, far);
	else fortLayer.perspective(55, 0.5, far);
	fortLayer.camera(dist * 0.44, -dist * 0.32, dist * 0.84, 0, -2.2 * unit, 0);
	t.clear();
	t.ambientLight(42, 58, 88);
	t.pointLight(215, 240, 255, 18 * unit, -22 * unit, 24 * unit);
	// Four matched bastion towers: equal height in ortho, foreshortened in perspective.
	for (let i = 0; i < 4; i += 1) {
		t.push();
		t.translate((i % 2 === 0 ? -1 : 1) * 7.2 * unit, 2.2 * unit, (i < 2 ? 1 : -1) * dist * 0.28);
		t.rotateY(t.secs * 22);
		t.char('#');
		t.charColor(125, 230, 255);
		t.box(3.2 * unit, 7.6 * unit, 3.2 * unit);
		t.translate(0, -5.6 * unit, 0);
		t.rotateZ(180);
		t.char('^');
		t.charColor(255, 210, 95);
		t.cone(1.9 * unit, 2.8 * unit);
		t.pop();
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const rows = [
		['TEXTMODELAYER.ORTHO', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: LAYER-SCOPED ORTHO', [140, 210, 255]],
		['fortLayer toggles; nebula stays 3D.', [140, 160, 190]],
		[`FORT: ${state.isOrtho ? 'ORTHO (ISO)' : 'PERSP (55 DEG)'}`, [140, 255, 200]],
		['CLICK OR SPACE: TOGGLE PROJECTION', [255, 200, 80]],
	];
	const panelW = Math.max(...rows.map(([text]) => text.length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 2 + (panelW - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(panelW, rows.length + 2);
	t.resetMatrix();
	rows.forEach(([text, color], i) => {
		t.charColor(...color);
		t.print(text, left + 3, top + 3 + i, { markup: false });
	});
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fs = getFontSize();
	t.fontSize(fs);
	for (const layer of t.layers.all) layer.fontSize(fs);
});
