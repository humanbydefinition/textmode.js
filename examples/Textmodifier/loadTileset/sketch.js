/**
 * @title Textmodifier.loadTileset
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const LAYOUTS = ['COURTYARD', 'ISLAND', 'LABYRINTH'];
let layoutIndex = 0;

t.setup(async () => {
	const ctx = Object.assign(document.createElement('canvas'), { width: 64, height: 32 }).getContext('2d');
	const paint = (tile, ...rects) => {
		const [ox, oy] = [(tile % 4) * 16, Math.floor(tile / 4) * 16];
		for (let i = 0; i < rects.length; i += 5) {
			ctx.fillStyle = rects[i + 4];
			ctx.fillRect(ox + rects[i], oy + rects[i + 1], rects[i + 2], rects[i + 3]);
		}
	};
	// 0: grass, 1: cobble, 2-3: water shimmer, 4: pine, 5: brick, 6: flowers, 7: lantern.
	paint(0, 0, 0, 16, 16, '#2d6a3e', 3, 4, 2, 4, '#56b860', 10, 8, 2, 4, '#7ed975');
	paint(1, 0, 0, 16, 16, '#5c5449', 1, 1, 6, 6, '#9c9281', 9, 2, 6, 5, '#b8ae9c', 2, 9, 12, 6, '#a89e8c');
	paint(2, 0, 0, 16, 16, '#15598a', 2, 4, 6, 2, '#5cc8ed', 8, 10, 6, 2, '#bdf4ff');
	paint(3, 0, 0, 16, 16, '#15598a', 7, 4, 6, 2, '#bdf4ff', 2, 11, 6, 2, '#5cc8ed');
	paint(4, 0, 0, 16, 16, '#2d6a3e', 6, 11, 4, 5, '#6e4324', 2, 7, 12, 5, '#194a2b', 4, 2, 8, 6, '#369952');
	paint(5, 0, 0, 16, 16, '#4a2620', 1, 1, 6, 6, '#a64536', 9, 1, 6, 6, '#c45b47', 4, 9, 8, 6, '#b54f3e');
	paint(6, 0, 0, 16, 16, '#2d6a3e', 3, 4, 4, 4, '#ff6b9d', 9, 9, 4, 4, '#ffd93d', 4, 5, 2, 2, '#ffffff');
	paint(7, 6, 11, 4, 5, '#3b3532', 4, 4, 8, 7, '#ff9d2e', 6, 5, 4, 5, '#ffe875');
	await t.loadTileset({ source: ctx.canvas, columns: 4, rows: 2 });
	t.fontSize(getFontSize());
	t.useTileColors(true);
});
t.mouseClicked(() => (layoutIndex = (layoutIndex + 1) % LAYOUTS.length));
t.keyPressed((e) => e.key === ' ' && (layoutIndex = (layoutIndex + 1) % LAYOUTS.length));

function pickTile(x, y, halfW, halfH, wave) {
	const [ax, ay] = [Math.abs(x), Math.abs(y)];
	if (layoutIndex === 0) {
		if (ax === halfW || ay === halfH) return ax <= 1 || ay <= 1 ? 1 : 5;
		if (ax <= 2 && ay <= 1) return wave;
		if (ax === 4 && ay === 2) return 7;
		if (x === 0 || y === 0) return 1;
		if (ax >= halfW - 2 && ay >= halfH - 2) return 4;
		return (x + y) % 3 === 0 ? 6 : 0;
	}
	if (layoutIndex === 1) {
		if (ax >= halfW - 2 || ay >= halfH - 1) return x === 0 && y > 0 ? 1 : wave;
		if (ax <= 1 && ay <= 1) return 5;
		if (ax === 3 && ay === 2) return 7;
		return (ax + ay) % 4 === 0 ? 4 : 0;
	}
	if (ax === halfW || ay === halfH || (ax % 4 === 2 && ay <= halfH - 2 && y !== 0)) return 5;
	if (ax === 4 && y === 0) return 7;
	return x === 0 || y === 0 || ay === halfH - 1 ? 1 : wave;
}
t.draw(() => {
	t.background(14, 18, 22);
	if (t.font.characters.length > 8) return;
	const halfW = Math.min(13, Math.floor((t.grid.cols - 6) / 2));
	const halfH = Math.max(4, Math.floor((t.grid.rows - 14) / 2));
	const centerY = -Math.floor(t.grid.rows / 2) + 11 + halfH;
	const flicker = 75 + Math.round(Math.sin(t.secs * 11) * 20);
	for (let y = -halfH; y <= halfH; y++) {
		for (let x = -halfW; x <= halfW; x++) {
			const tile = pickTile(x, y, halfW, halfH, (x + y + Math.floor(t.secs * 3)) % 2 === 0 ? 2 : 3);
			t.push();
			t.translate(x, centerY + y);
			t.cellColor(tile === 7 ? flicker + 85 : 34, tile === 7 ? flicker + 15 : 44, tile === 7 ? 24 : 36);
			t.char(tile);
			t.point();
			t.pop();
		}
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const put = (row, text, r, g, b) => {
		t.charColor(r, g, b);
		t.print(text, left + 3, top + 3 + row, { markup: false });
	};
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.pop();
	put(0, 'TEXTMODIFIER.LOADTILESET', 120, 240, 180);
	put(1, '------------------------------------', 70, 100, 140);
	put(2, 'CONCEPT: SPRITE TILE ATLAS', 140, 210, 255);
	put(3, 'loadTileset() slices a 4x2 sheet.', 140, 160, 190);
	put(4, `MAP: ${LAYOUTS[layoutIndex]} (8 TILES)`, 140, 255, 200);
	put(5, 'Click / Space: next map layout', 255, 200, 80);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	t.fontSize(getFontSize());
	for (const layer of t.layers.all) layer.fontSize(getFontSize());
});
