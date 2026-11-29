/**
 * @title TextmodeTileset.framebuffer
 */
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });
const labelLayer = t.layers.add({ fontSize: size });
let tileset = null;
let sweepX = 0;
let sweepDir = 1;

t.setup(async () => {
	const sheet = Object.assign(document.createElement('canvas'), { width: 96, height: 16 });
	const ctx = sheet.getContext('2d');
	for (let i = 0; i < 6; i++) {
		const ox = i * 16;
		ctx.fillStyle = '#5ff5ff';
		ctx.fillRect(ox + 2 + (i % 2) * 2, 2, 12 - (i % 2) * 4, 3);
		ctx.fillRect(ox + 2, 11, 12, 3);
		ctx.fillRect(ox + 2 + (i % 3) * 4, 2, 4, 12);
		ctx.fillStyle = '#f55fb9';
		ctx.fillRect(ox + 6, 6, 4, 4);
	}
	tileset = await t.loadTileset({ source: sheet, columns: 6, rows: 1 }, false);
});
t.mouseClicked(() => (sweepDir *= -1));
t.keyPressed((e) => e.key === ' ' && (sweepDir *= -1));
t.draw(() => {
	t.background(16, 8, 24);
	if (!tileset) return;
	const fb = tileset.framebuffer;
	const px = fb.readPixels(0);
	const bedW = Math.max(24, Math.min(54, t.grid.cols - 6));
	const bedH = Math.max(10, Math.min(20, t.grid.rows - 16));
	const bedL = -Math.floor(bedW / 2);
	const bedT = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 14 - bedH) / 2));
	sweepX = Math.max(0, Math.min(bedW - 1, sweepX + sweepDir * 0.45));
	if (sweepX === bedW - 1 || sweepX === 0) sweepDir *= -1;
	t.printAlign('left', 'top');
	t.cellColor(16, 8, 24);
	t.charColor(95, 245, 255);
	t.print(`UV EXPOSURE BED | ${fb.width}x${fb.height}PX (${tileset.columns}x${tileset.rows})`, bedL, bedT - 1);
	for (let y = 0; y < bedH; y++) {
		const barX = Math.round(sweepX + (y - bedH / 2) * 0.25);
		const py = Math.floor(((y + 0.5) / bedH) * fb.height);
		for (let x = 0; x < bedW; x++) {
			const off = (py * fb.width + Math.floor(((x + 0.5) / bedW) * fb.width)) * 4;
			const ink = px[off + 3] > 20;
			const lit = sweepDir > 0 ? x <= barX : x >= barX;
			const seam =
				lit && (x === Math.floor(bedW / 3) || x === Math.floor((bedW * 2) / 3) || y === Math.floor(bedH / 2));
			let fg = seam ? [115, 75, 155] : [68, 46, 96];
			let bg = lit ? [22, 14, 38] : [16, 8, 24];
			let ch = seam || ink ? '+' : '.';
			if (lit && ink) [fg, bg, ch] = [[px[off], px[off + 1], px[off + 2]], [30, 18, 56], '#'];
			if (Math.abs(x - barX) <= 1) [fg, bg, ch] = [[255, 230, 140], [95, 35, 115], '|'];
			t.charColor(...fg);
			t.cellColor(...bg);
			t.print(ch, bedL + x, bedT + y);
		}
	}
	t.cellColor(16, 8, 24);
	t.charColor(245, 95, 185);
	t.print(`UV SQUEEGEE: ${sweepDir > 0 ? 'FWD ->' : '<- REV'} (COL ${Math.round(sweepX)})`, bedL, bedT + bedH + 1);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const fb = tileset ? tileset.framebuffer : null;
	const dir = sweepDir > 0 ? 'FWD ->' : '<- REV';
	const status = fb ? `FB ${fb.width}x${fb.height}PX (${tileset.columns}x${tileset.rows}) | ${dir}` : 'FB LOADING...';
	const rows = [
		['TEXTMODETILESET.FRAMEBUFFER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SILKSCREEN UV ATLAS BUFFER', [140, 210, 255]],
		['framebuffer exposes packed texels.', [140, 160, 190]],
		[status, [140, 255, 200]],
		['CLICK OR SPACE: REVERSE SQUEEGEE', [255, 200, 80]],
	];
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	rows.forEach((r, i) => {
		t.charColor(...r[1]);
		t.print(r[0], left + 3, top + 3 + i, { markup: false });
	});
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const next = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(next);
	for (const layer of t.layers.all) layer.fontSize(next);
});
