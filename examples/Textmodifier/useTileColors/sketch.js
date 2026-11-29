/**
 * @title Textmodifier.useTileColors
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
let [tileset, useColors] = [null, true];

function buildReefSheet() {
	const sheet = Object.assign(document.createElement('canvas'), { width: 64, height: 32 });
	const g = sheet.getContext('2d');
	const drawTile = (i, ...parts) => {
		const [ox, oy] = [(i % 4) * 16, Math.floor(i / 4) * 16];
		g.fillStyle = '#0a1930';
		g.fillRect(ox, oy, 16, 16);
		for (const [col, x, y, w, h] of parts) {
			g.fillStyle = col;
			g.fillRect(ox + x, oy + y, w, h);
		}
	};
	// Every 16x16 tile mixes dark ocean (#0a1930) + 3-4 bright/mid colors so useTileColors(true) pops cleanly.
	drawTile(0, ['#ff6b2b', 3, 5, 10, 6], ['#fff2cc', 6, 5, 3, 6], ['#ffd166', 1, 6, 2, 4], ['#111118', 11, 7, 2, 2]);
	drawTile(1, ['#e03e8c', 4, 7, 8, 8], ['#ff85c0', 2, 3, 3, 6], ['#ff85c0', 11, 4, 3, 5], ['#ffe066', 7, 2, 2, 5]);
	drawTile(2, ['#b86bff', 3, 2, 10, 6], ['#ffffff', 5, 3, 5, 2], ['#7ce8ff', 4, 9, 2, 5], ['#ffd6ff', 10, 9, 2, 5]);
	drawTile(3, ['#ff4769', 6, 2, 4, 12], ['#ff4769', 2, 6, 12, 4], ['#ffd166', 5, 5, 6, 6], ['#ffffff', 7, 7, 2, 2]);
	drawTile(4, ['#8b4e24', 2, 5, 12, 9], ['#ffd166', 2, 7, 12, 2], ['#fff2cc', 4, 4, 8, 2], ['#ff4769', 7, 7, 2, 3]);
	drawTile(5, ['#1f9d55', 6, 2, 4, 14], ['#52e07a', 3, 4, 4, 4], ['#52e07a', 9, 8, 4, 4], ['#eaff99', 6, 2, 4, 2]);
	drawTile(6, ['#2ec4d6', 4, 4, 8, 8], ['#9bf6ff', 5, 5, 4, 4], ['#ffffff', 5, 5, 2, 2], ['#4cc9f0', 11, 2, 3, 3]);
	drawTile(7, ['#4c5c78', 2, 6, 12, 8], ['#ff8fab', 4, 5, 8, 3], ['#ffffff', 6, 5, 4, 4], ['#ffe066', 6, 5, 2, 2]);
	return sheet;
}
t.setup(async () => {
	const source = buildReefSheet();
	tileset = await t.loadTileset({ source, columns: 4, rows: 2, map: ['FCJS', 'TWBP'], fontSize: getFontSize() });
});
t.mouseClicked(() => (useColors = !useColors));
t.keyPressed((e) => e.key === ' ' && (useColors = !useColors));
t.draw(() => {
	t.background(useColors ? 8 : 6, useColors ? 18 : 16, useColors ? 36 : 28);
	if (!tileset) return;
	t.useTileColors(useColors);
	const tankW = Math.min(26, Math.max(14, t.grid.cols - 4));
	const tankH = Math.min(11, Math.max(7, t.grid.rows - 15));
	const left = -Math.floor(tankW / 2);
	const top = -Math.floor(t.grid.rows / 2) + 12 + Math.max(0, Math.floor((t.grid.rows - 14 - tankH) / 2));
	t.printAlign('left', 'top');
	const fishA = Math.floor(t.secs * 4) % tankW;
	const fishB = (tankW - 1 - Math.floor(t.secs * 3)) % tankW;
	const jelY = 2 + Math.round(Math.sin(t.secs * 2));
	const bubY = tankH - 3 - (Math.floor(t.secs * 3) % Math.max(2, tankH - 4));
	for (let r = 0; r < tankH; r++) {
		t.cellColor(useColors ? 12 + r : 8, useColors ? 28 + r * 2 : 22, useColors ? 56 + r * 2 : 38);
		t.charColor(85, 240, 215);
		for (let c = 0; c < tankW; c++) {
			let ch = null;
			if (r === tankH - 1)
				ch = c % 4 === 0 ? 'C' : c % 7 === 2 ? 'T' : c % 7 === 5 ? 'P' : c % 3 === 1 ? 'S' : 'W';
			else if (r === tankH - 2 && (c % 5 === 1 || c % 6 === 0)) ch = c % 5 === 1 ? 'W' : 'C';
			else if (r === tankH - 3 && c % 5 === 1) ch = 'W';
			else if (r === 1 && (c === fishA || c === (fishA + 2) % tankW)) ch = 'F';
			else if (r === 3 && (c === fishB || c === (fishB + 3) % tankW)) ch = 'F';
			else if (r === jelY && (c === 4 || c === Math.floor(tankW / 2) || c === tankW - 5)) ch = 'J';
			else if ((r === bubY || r === Math.max(0, bubY - 2)) && (c === 7 || c === tankW - 8)) ch = 'B';
			if (ch) t.print(ch, left + c, top + r);
		}
	}
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const mode = useColors ? 'TRUE (MULTI-COLOR RGB)' : 'FALSE (2-COLOR SONAR)';
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.print((' '.repeat(38) + '\n').repeat(8).slice(0, -1), left + 2, top + 2);
	const put = (r, txt, c) => {
		t.charColor(...c);
		t.print(txt, left + 3, top + 3 + r, { markup: false });
	};
	put(0, 'TEXTMODIFIER.USETILECOLORS', [120, 240, 180]);
	put(1, '------------------------------------', [70, 100, 140]);
	put(2, 'CONCEPT: CORAL REEF TILE COLORS', [140, 210, 255]);
	put(3, 'true keeps RGB; false remaps 2-bit.', [140, 160, 190]);
	put(4, `MODE: ${mode}`, [140, 255, 200]);
	put(5, 'CLICK OR SPACE: TOGGLE TILE COLORS', [255, 200, 80]);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fs = getFontSize();
	t.fontSize(fs);
	labelLayer.fontSize(fs);
});
