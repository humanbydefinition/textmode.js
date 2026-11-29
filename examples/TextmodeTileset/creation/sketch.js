/**
 * @title TextmodeTileset.creation
 */
const size = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: size });
const tileLayer = t.layers.add({ fontSize: size });
const labelLayer = t.layers.add({ fontSize: size });
tileLayer.useTileColors(true);
let tileset = null;
let stageIndex = 0;

const STAGES = [
	['MEADOW', '0000000000000000/0003300000330000/0002220000222040/0000000300000020/2222002220002222/1111001110001111'],
	['CASTLE', '0000000330000000/1000001111000040/1003000000030011/1111000110011011/1111101111011111/1111111111111111'],
	['BRIDGE', '0000000000000000/0000303030300040/0002222222222020/0001000100010010/2221000100010011/1111000100010011'],
];
// Author a 4x2 game sheet: sky, brick, grass, coin, flag, cloud, hero A, hero B.
const sheet = Object.assign(document.createElement('canvas'), { width: 64, height: 32 });
const ctx = sheet.getContext('2d');
const BG = ['#121836', '#b84634', '#6b4428', '#ffd447', '#e8eef8', '#dce8ff', '#46b8ff', '#46b8ff'];
const FG = ['#7ca2ff', '#6b2218', '#3eb854', '#fff4b0', '#ff4d6d', '#ffffff', '#ff5564', '#ff5564'];
const W = [16, 16, 16, 8, 2, 12, 8, 8];
for (let i = 0; i < 8; i++) {
	const ox = (i % 4) * 16;
	const oy = Math.floor(i / 4) * 16;
	ctx.fillStyle = BG[i];
	ctx.fillRect(ox + (8 - W[i] / 2), oy + (i < 3 ? 0 : 3), W[i], i < 3 ? 16 : i === 5 ? 6 : 11);
	ctx.fillStyle = FG[i];
	ctx.fillRect(ox + (i === 2 ? 0 : 4), oy + (i === 2 ? 0 : 2), i === 0 ? 2 : i === 2 ? 16 : 8, i === 0 ? 2 : 5);
}
ctx.fillStyle = '#ffd5b8';
ctx.fillRect(37, 21, 6, 4);
ctx.fillRect(53, 19, 6, 4);
const nextStage = () => (stageIndex = (stageIndex + 1) % STAGES.length);
t.setup(async () => (tileset = await tileLayer.loadTileset({ source: sheet, columns: 4, rows: 2 })));
t.mouseClicked(nextStage);
t.keyPressed((e) => e.key === ' ' && nextStage());
t.draw(() => {
	t.background(14, 18, 36);
	const topY = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 22) / 2));
	t.cellColor(24, 32, 64);
	t.charColor(130, 185, 255);
	t.print('+================+\n' + '|                |\n'.repeat(6) + '+================+', -9, topY);
	t.cellColor(14, 18, 36);
	t.charColor(255, 214, 90);
	t.print('STAGE ' + (stageIndex + 1) + '/3: ' + STAGES[stageIndex][0], -9, topY + 9);
});
tileLayer.draw(() => {
	t.clear();
	if (!tileset) return;
	const map = STAGES[stageIndex][1].split('/');
	const topY = -Math.floor(tileLayer.grid.rows / 2) + 13 + Math.max(0, Math.floor((tileLayer.grid.rows - 22) / 2));
	const glint = Math.floor(t.frameCount / 10) % 2;
	for (let i = 0; i < 96; i++) {
		const idx = Number(map[Math.floor(i / 16)][i % 16]);
		t.cellColor(idx === 3 && glint ? 42 : 18, idx === 3 && glint ? 34 : 24, idx === 3 && glint ? 16 : 48);
		t.print(tileset.characters[idx].character, -8 + (i % 16), topY + Math.floor(i / 16));
	}
	const cloudX = Math.floor(t.frameCount * 0.08) % 16;
	t.cellColor(18, 24, 48);
	t.print(tileset.characters[5].character, -8 + cloudX, topY);
	t.print(tileset.characters[5].character, -8 + ((cloudX + 9) % 16), topY + 1);
	const step = Math.floor(t.frameCount / 14) % 14;
	const row = map.findIndex((r) => '12'.includes(r[1 + step]));
	const heroY = topY + Math.max(0, (row < 0 ? 5 : row) - 1 - (step % 2));
	t.print(tileset.characters[6 + (step % 2)].character, -7 + step, heroY);
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const stage = 'STAGE: ' + (stageIndex + 1) + '/3 ' + STAGES[stageIndex][0] + ' | TILES: ' + (tileset ? 8 : 0);
	const rows = [
		['TEXTMODETILESET.CREATION', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: 8-BIT PLATFORMER TILESET', [140, 210, 255]],
		['loadTileset packs a 4x2 tile sheet.', [140, 160, 190]],
		[stage, [140, 255, 200]],
		['CLICK OR SPACE: NEXT STAGE', [255, 200, 80]],
	];
	t.clear();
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
