/**
 * @title Textmodifier.cellColor2
 */
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
const mistLayer = t.layers.add({ fontSize: getFontSize() });
const labelLayer = t.layers.add({ fontSize: getFontSize() });
const ALPHAS = [215, 140, 70];
const ALPHA_NAMES = ['FROSTED', 'TINTED', 'SHEER'];
let alphaIndex = 1;
t.mousePressed(() => (alphaIndex = (alphaIndex + 1) % ALPHAS.length));
t.keyPressed((e) => e.key === ' ' && (alphaIndex = (alphaIndex + 1) % ALPHAS.length));
t.draw(() => {
	const { cols, rows } = t.grid;
	const [left, bottom] = [-Math.floor(cols / 2), Math.floor(rows / 2) - 1];
	const safeTop = -Math.floor(rows / 2) + 11;
	const reefH = Math.max(10, bottom - safeTop);
	t.background(8, 16, 28);
	t.printAlign('left', 'top');
	for (let y = safeTop; y <= bottom; y++) {
		const depth = (y - safeTop) / reefH;
		const shelf = Math.floor(3 + Math.sin((left + cols) * 0.2) * 1.5);
		const colBand = `~.${depth > 0.72 ? '=' : '-'}`;
		t.cellColor(10, Math.round(28 - depth * 12), Math.round(52 - depth * 20));
		t.charColor(40, Math.round(110 + (1 - depth) * 70), Math.round(160 + (1 - depth) * 65));
		if (y % 3 === 0) t.print(colBand.repeat(Math.ceil(cols / 3)).slice(0, cols), left, y);
		if (y > bottom - shelf) {
			t.cellColor(32, 26, 38);
			t.charColor(215, 175, 115);
			t.print('=#%='.repeat(Math.ceil(cols / 4)).slice(0, cols), left, y);
		}
	}
	for (let x = left + 2; x < left + cols - 4; x += 6) {
		const tower = 4 + (Math.abs(x * 7) % Math.max(5, Math.floor(reefH * 0.65)));
		for (let s = 1; s <= tower; s++) {
			const sway = Math.round(Math.sin(t.secs * 2.1 + x * 0.4 + s * 0.5) * 0.6);
			const isKelp = Math.abs(x) % 12 < 6;
			t.cellColor(isKelp ? 10 : 48, isKelp ? 38 : 18, isKelp ? 34 : 36);
			t.charColor(...(isKelp ? [70, 240, 165] : s === tower ? [255, 205, 85] : [255, 95, 150]));
			t.print(isKelp ? (s % 2 === 0 ? '(|)' : ')/(') : s === tower ? '{*}' : '|#|', x + sway, bottom - s);
		}
	}
	for (let f = 0; f < 6; f++) {
		const dir = f % 2 === 0 ? 1 : -1;
		const span = cols + 10;
		const rawX = Math.floor(t.secs * (5 + f * 1.3) + f * 14) % span;
		const fx = left - 5 + (dir > 0 ? rawX : span - rawX);
		const fy = safeTop + 1 + Math.floor(((f + 0.4) / 6.2) * Math.max(6, reefH - 4));
		t.cellColor(18, 42, 70);
		t.charColor(...(f % 3 === 0 ? [255, 200, 75] : f % 3 === 1 ? [255, 110, 170] : [115, 240, 255]));
		t.print(dir > 0 ? '>==*>' : '<*==<', fx, fy);
	}
});
mistLayer.draw(() => {
	const { cols, rows } = mistLayer.grid;
	const [left, safeTop] = [-Math.floor(cols / 2), -Math.floor(rows / 2) + 11];
	const spanH = Math.max(8, rows - 12);
	const [paneW, paneH] = [Math.max(12, Math.floor(cols * 0.27)), Math.max(6, Math.floor(spanH * 0.56))];
	t.clear();
	t.char(' ');
	for (let p = 0; p < 3; p++) {
		const x = left + (Math.floor(t.secs * (5 + p * 2) + p * 22) % (cols + paneW)) - paneW;
		const y = safeTop + Math.floor((p / 3) * Math.max(2, spanH - paneH));
		t.cellColor([185, 215, 240][p], ALPHAS[alphaIndex]);
		t.resetMatrix();
		t.translate(x + paneW / 2, y + paneH / 2);
		t.rect(paneW, paneH);
	}
});
labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5.5);
	t.rect(38, 8);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('TEXTMODIFIER.CELLCOLOR2', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('CONCEPT: REEF GLASS PANES', left + 3, top + 5);
	t.charColor(140, 160, 190);
	t.print('cellColor(gray, a) veils reef art.', left + 3, top + 6);
	t.charColor(140, 255, 200);
	t.print(`PANE ALPHA: ${ALPHAS[alphaIndex]} (${ALPHA_NAMES[alphaIndex]})`, left + 3, top + 7);
	t.charColor(255, 200, 80);
	t.print('CLICK OR SPACE: CYCLE GLASS ALPHA', left + 3, top + 8);
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = getFontSize();
	t.fontSize(size);
	mistLayer.fontSize(size);
	labelLayer.fontSize(size);
});
