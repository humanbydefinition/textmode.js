/**
 * @title Textmodifier.color3
 */
const cellSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: cellSize() });
const labelLayer = t.layers.add({ fontSize: cellSize() });

const SPICE_SETS = [
	{ name: 'MEDITERRANEAN', spices: ['#F2B705', 'rgb(214, 69, 45)', '#3D9970'], steam: 'rgba(255, 224, 140, 0.8)' },
	{ name: 'NORDIC', spices: ['#E89830', 'rgb(188, 44, 68)', '#6AA6A0'], steam: 'rgba(220, 238, 245, 0.8)' },
	{ name: 'TERRACOTTA', spices: ['#E07A5F', 'rgb(156, 46, 62)', '#81B29A'], steam: 'rgba(248, 210, 185, 0.8)' },
];
const state = { setIndex: 0 };

function cycleSet(step = 1) {
	state.setIndex = (state.setIndex + step + SPICE_SETS.length) % SPICE_SETS.length;
}
t.mouseClicked(() => cycleSet(1));
t.keyPressed((event) => {
	if (event.key === ' ' || event.key === 'ArrowRight') cycleSet(1);
	else if (event.key === 'ArrowLeft') cycleSet(-1);
});

function drawSpiceBowl(cx, cy, spiceColor, steamColor, index) {
	const ceramic = t.color('#E8DDD0');
	const wood = t.color('rgb(142, 92, 58)');
	t.printAlign('center', 'middle');
	t.charColor(steamColor);
	t.cellColor(t.color('#1A1412'));
	for (let step = 0; step < 3; step += 1) {
		const sway = Math.round(Math.sin(t.secs * 2.2 + index * 1.7 + step) * 1.2);
		t.print(step % 2 === 0 ? '~' : '(', cx + sway, cy - 3 - step);
	}
	t.charColor(wood);
	t.print('/', cx + 3, cy - 2);
	t.print('/', cx + 4, cy - 3);
	t.cellColor(spiceColor);
	t.charColor(t.color('rgba(255, 248, 232, 0.9)'));
	t.print('*******', cx, cy - 1);
	t.print('*******', cx, cy);
	t.cellColor(ceramic);
	t.charColor(wood);
	t.print('---------', cx, cy + 1);
	t.print('-----', cx, cy + 2);
	t.cellColor(spiceColor);
	t.print('      ', cx, cy + 4);
}

t.draw(() => {
	t.background(t.color('#1A1412'));
	const { cols, rows } = t.grid;
	const safeTop = -Math.floor(rows / 2) + 10;
	const areaH = Math.max(10, Math.floor(rows / 2) - safeTop - 1);
	const bowlY = safeTop + Math.floor(areaH * 0.52);
	const spacing = Math.max(10, Math.min(15, Math.floor((cols - 6) / 3)));
	const set = SPICE_SETS[state.setIndex];
	const steamColor = t.color(set.steam);

	t.push();
	t.translate(0, bowlY + 3);
	t.char(' ');
	t.cellColor(t.color('rgb(46, 32, 26)'));
	t.rect(Math.min(48, cols - 4), 4);
	t.pop();
	for (let i = 0; i < set.spices.length; i += 1) {
		drawSpiceBowl((i - 1) * spacing, bowlY, t.color(set.spices[i]), steamColor, i);
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const set = SPICE_SETS[state.setIndex];
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5);
	t.rect(38, 7);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('TEXTMODIFIER.COLOR3', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('t.color(css) parses hex & rgba()', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`${set.name} | ${set.spices[0]}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE/ARROWS: CYCLE SPICES', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = cellSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
