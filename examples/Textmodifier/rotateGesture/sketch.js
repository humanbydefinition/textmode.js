/**
 * @title Textmodifier.rotateGesture
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const helm = { angle: 0, total: 0, dir: 'IDLE', centerY: 0 };

function applyRotation(deltaDeg) {
	const step = ((deltaDeg + 540) % 360) - 180;
	helm.angle = (((helm.angle + step) % 360) + 360) % 360;
	helm.total += step;
	if (Math.abs(step) > 0.2) helm.dir = step > 0 ? 'CW' : 'CCW';
}

t.rotateGesture((data) => applyRotation(data.deltaRotation));
t.mouseDragged((data) => {
	const { position: pos, previousPosition: prev } = data;
	if (!Number.isFinite(pos.x) || !Number.isFinite(prev.x)) return;
	const aspect = t.grid.cellHeight / Math.max(1, t.grid.cellWidth);
	if (Math.hypot(pos.x, pos.y - helm.centerY) < 1 || Math.hypot(prev.x, prev.y - helm.centerY) < 1) return;
	const a0 = Math.atan2((prev.y - helm.centerY) * aspect, prev.x);
	const a1 = Math.atan2((pos.y - helm.centerY) * aspect, pos.x);
	applyRotation(((a1 - a0) * 180) / Math.PI);
});

t.draw(() => {
	t.background(10, 16, 24);
	const halfW = Math.floor(t.grid.cols / 2) - 1;
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const bottom = Math.floor((t.grid.rows - 1) / 2);
	const stageY = Math.round((safeTop + bottom) / 2);
	helm.centerY = stageY;
	const ry = Math.max(4, Math.min(10, Math.floor((bottom - safeTop - 2) / 2)));
	const rx = Math.max(7, Math.min(halfW - 3, Math.round((ry * t.grid.cellHeight) / Math.max(1, t.grid.cellWidth))));
	t.printAlign('center', 'middle');
	t.cellColor(10, 16, 24);
	t.charColor(48, 115, 160);
	for (let x = -halfW; x <= halfW; x += 2) {
		const sway = Math.sin(x * 0.35 + t.secs * 2.4) > 0;
		t.print(sway ? '~' : '-', x, safeTop);
		t.print(sway ? '-' : '~', x, bottom);
	}
	// Binnacle compass ring and 8 rotating oak spokes with cyan North pointer.
	t.translate(0, stageY);
	for (let i = 0; i < 16; i += 1) {
		const a = (i / 16) * Math.PI * 2;
		const pulse = i % 4 === Math.floor(t.secs * 5) % 4;
		t.charColor(pulse ? 85 : 55, pulse ? 245 : 140, pulse ? 255 : 175);
		t.print(i % 4 === 0 ? '+' : ':', Math.round(Math.cos(a) * rx), Math.round(Math.sin(a) * ry));
	}
	const baseRad = ((helm.angle - 90) * Math.PI) / 180;
	for (let k = 0; k < 8; k += 1) {
		const ra = baseRad + (k / 8) * Math.PI * 2;
		t.char(k === 0 ? '^' : '*');
		t.charColor(k === 0 ? 85 : 235, k === 0 ? 245 : 175, k === 0 ? 255 : 95);
		t.line(0, 0, Math.round(Math.cos(ra) * (rx - 2)), Math.round(Math.sin(ra) * (ry - 1)));
		t.charColor(k === 0 ? 120 : 255, k === 0 ? 250 : 215, k === 0 ? 255 : 140);
		t.print(k === 0 ? 'N' : 'o', Math.round(Math.cos(ra) * rx * 0.78), Math.round(Math.sin(ra) * ry * 0.78));
	}
	t.charColor(255, 225, 130);
	t.print('@', 0, 0);
	t.resetMatrix();
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const hdg = String(Math.round(helm.angle)).padStart(3, '0');
	const turns = Math.max(-99, Math.min(99, helm.total / 360)).toFixed(2);
	const rows = [
		['TEXTMODIFIER.ROTATEGESTURE', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SCHOONER WOODEN HELM', [140, 210, 255]],
		['Twist or drag around helm to steer.', [140, 160, 190]],
		[`HDG:${hdg} DEG | ${helm.dir} | T:${turns}`, [140, 255, 200]],
		['TWIST 2 FINGERS OR DRAG AROUND HELM', [255, 200, 80]],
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
	labelLayer.fontSize(fs);
});
