/**
 * @title TextmodeTileset.fontFramebuffer
 */
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });
const labelLayer = t.layers.add({ fontSize: size });
const state = { tileset: null, tile: 4, zoom: false };

t.setup(async () => {
	const sheet = Object.assign(document.createElement('canvas'), { width: 48, height: 48 });
	const ctx = sheet.getContext('2d');
	for (let i = 0; i < 9; i++) {
		const ox = (i % 3) * 16;
		const oy = Math.floor(i / 3) * 16;
		ctx.fillStyle = '#ffb84d';
		ctx.fillRect(ox + 2 + (i % 3), oy + 2, 12 - (i % 3) * 2, 4);
		ctx.fillRect(ox + 3 + (i % 2) * 2, oy + 7, 4, 7);
		ctx.fillStyle = '#ffebc2';
		ctx.fillRect(ox + 9, oy + 6 + Math.floor(i / 3), 4, 6);
	}
	state.tileset = await t.loadTileset({ source: sheet, columns: 3, rows: 3, fontSize: t.fontSize() }, false);
});
t.keyPressed((e) => {
	if (e.key === 'ArrowRight') state.tile = (state.tile + 1) % 9;
	else if (e.key === 'ArrowLeft') state.tile = (state.tile + 8) % 9;
	else if (e.key === ' ') state.zoom = !state.zoom;
});
t.mouseClicked(() => (state.zoom = !state.zoom));
t.draw(() => {
	t.background(18, 12, 8);
	if (!state.tileset) return;
	const fb = state.tileset.fontFramebuffer;
	const px = fb.readPixels(0);
	const top = -Math.floor(t.grid.rows / 2) + 12;
	const beamY = Math.floor(t.frameCount / 4) % 12;
	const srcX = state.zoom ? (state.tile % 3) * 16 : 0;
	const srcY = state.zoom ? Math.floor(state.tile / 3) * 16 : 0;
	const span = state.zoom ? 16 : fb.width;
	t.printAlign('left', 'top');
	t.cellColor(18, 12, 8);
	t.charColor(255, 224, 170);
	t.print(state.zoom ? `CRT ZOOM TILE ${state.tile}` : `CRT ROM ${fb.width}x${fb.height}`, -17, top);
	t.print('ROM HEX MONITOR', 3, top);
	let scanWord = 0;
	for (let y = 0; y < 12; y++) {
		const isBeam = y === beamY;
		for (let x = 0; x < 18; x++) {
			const pxX = srcX + Math.floor((x / 18) * span);
			const pxY = srcY + Math.floor((y / 12) * span);
			const off = (pxY * fb.width + pxX) * 4;
			const lit = px[off] + px[off + 1] > 120 && px[off + 3] > 20;
			const inSlot = !state.zoom && Math.floor(pxY / 16) * 3 + Math.floor(pxX / 16) === state.tile;
			if (isBeam && x < 16) scanWord = scanWord * 2 + (lit ? 1 : 0);
			t.charColor(...(isBeam ? [255, 240, 200] : lit ? [255, 184, 77] : [115, 74, 36]));
			t.cellColor(...(isBeam ? [82, 48, 16] : inSlot ? [46, 30, 14] : [26, 17, 10]));
			t.print(lit ? '#' : '.', -17 + x, top + 2 + y);
		}
	}
	const hex = scanWord.toString(16).toUpperCase().padStart(4, '0');
	t.cellColor(26, 17, 10);
	t.charColor(255, 236, 195);
	t.print(`ROW ${String(beamY).padStart(2, '0')} | 0x${hex}`, 3, top + 4);
	t.charColor(255, 184, 77);
	t.print(`SLOT ${state.tile}/8 (${(state.tile % 3) * 16},${Math.floor(state.tile / 3) * 16})`, 3, top + 6);
	t.print('012345678'.replace(String(state.tile), `[${state.tile}]`), 3, top + 9, { markup: false });
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const fb = state.tileset ? state.tileset.fontFramebuffer : null;
	const status = `ROM ${fb ? `${fb.width}x${fb.height}PX` : '--'} | ${state.zoom ? `ZOOM TILE ${state.tile}` : 'FULL ROM'}`;
	const rows = [
		['TEXTMODETILESET.FONTFRAMEBUFFER', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: SPRITE ROM ATLAS BUFFER', [140, 210, 255]],
		['fontFramebuffer holds packed texels.', [140, 160, 190]],
		[status, [140, 255, 200]],
		['ARROWS: TILE | SPACE/CLICK: MODE', [255, 200, 80]],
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
