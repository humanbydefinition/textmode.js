/**
 * @title Textmodifier.isDisposed
 */
const MODES = ['NOMINAL', 'OVERDRIVE', 'PURGE'];
const getFontSize = () => (window.innerWidth < 700 ? 8 : 16);

function showDisposedPage(onRestart) {
	document.body.innerHTML =
		'<button autofocus style="position:fixed;inset:0;padding:24px;border:8px solid #fff;box-sizing:border-box;background:#000;color:#fff;font:16px/1.5 monospace;cursor:pointer;"><b style="font-size:24px;">TEXTMODIFIER.ISDISPOSED</b><br><br>t.isDisposed is true<br>Click to restart</button>';
	document.body.firstElementChild.onclick = () => {
		document.body.innerHTML = '';
		onRestart();
	};
}

function startSketch() {
	const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: getFontSize() });
	const labelLayer = t.layers.add({ fontSize: getFontSize() });
	let modeIndex = 0;
	let watchdogTicks = 0;
	// Halt background interval work immediately once t.isDisposed becomes true.
	const watchdog = setInterval(() => (t.isDisposed ? clearInterval(watchdog) : (watchdogTicks += 1)), 200);
	t.mouseClicked(() => (modeIndex = (modeIndex + 1) % MODES.length));
	t.keyPressed((e) => {
		if (e.key === ' ' || e.key === 'ArrowRight') modeIndex = (modeIndex + 1) % MODES.length;
		else if (e.key.toLowerCase() === 'd' && !t.isDisposed) {
			t.destroy();
			clearInterval(watchdog);
			showDisposedPage(startSketch);
		}
	});
	t.draw(() => {
		t.background(10, 14, 22);
		const safeTop = -Math.floor(t.grid.rows / 2) + 11;
		const bottom = Math.floor((t.grid.rows - 1) / 2);
		const midY = Math.round((safeTop + bottom) / 2);
		const bayW = Math.min(44, Math.max(22, t.grid.cols - 4));
		const bayH = Math.max(8, Math.min(12, bottom - safeTop - 2));
		const topEdge = midY - Math.floor(bayH / 2);
		const bankX = Math.floor(bayW / 2) - 4;
		const mode = MODES[modeIndex];
		const speed = mode === 'OVERDRIVE' ? 5.0 : mode === 'PURGE' ? 3.2 : 2.0;
		const accent = mode === 'OVERDRIVE' ? [255, 195, 85] : mode === 'PURGE' ? [105, 225, 255] : [110, 255, 165];
		t.printAlign('center', 'middle');
		for (let r = topEdge + 1; r < topEdge + bayH - 1; r++) {
			const phase = Math.sin(t.secs * speed + r * 0.7);
			t.cellColor(14, 34, 46);
			t.charColor(...accent);
			t.print(phase > 0 ? '[##]' : '[::]', -bankX, r, { markup: false });
			t.print(phase < 0 ? '[##]' : '[::]', bankX, r, { markup: false });
		}
		for (let dx = -bankX + 4; dx <= bankX - 4; dx++) {
			const wy = midY + Math.round(Math.sin(t.secs * speed + dx * 0.45) * Math.max(1, Math.floor(bayH / 3) - 1));
			t.cellColor(24, 48, 62);
			t.charColor(...accent);
			t.print(mode === 'PURGE' ? '~' : '=', dx, wy);
		}
		t.cellColor(10, 14, 22);
		t.charColor(185, 220, 245);
		const footer = `ISDISPOSED:${t.isDisposed} | WATCHDOG #${watchdogTicks % 1000}`;
		t.print(footer, 0, Math.min(bottom, topEdge + bayH + 1), { markup: false });
	});
	labelLayer.draw(() => {
		const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
		const top = -Math.floor(labelLayer.grid.rows / 2);
		const rows = [
			['TEXTMODIFIER.ISDISPOSED', [120, 240, 180]],
			['------------------------------------', [70, 100, 140]],
			['CONCEPT: PERMANENT DISPOSE GUARD', [140, 210, 255]],
			['t.isDisposed turns true on destroy().', [140, 160, 190]],
			[`DISPOSED:${t.isDisposed}  LOAD:${MODES[modeIndex]}`, [140, 255, 200]],
			['CLICK/SPACE: LOAD | D: DESTROY', [255, 200, 80]],
		];
		t.clear();
		t.printAlign('left', 'top');
		t.cellColor(6, 10, 22);
		for (let r = 0; r < rows.length + 2; r++) t.print(' '.repeat(39), left + 2, top + 2 + r);
		rows.forEach(([text, color], i) => {
			t.charColor(...color);
			t.print(text, left + 3, top + 3 + i, { markup: false });
		});
	});
	t.windowResized(() => {
		t.resizeCanvas(window.innerWidth, window.innerHeight);
		const size = getFontSize();
		t.fontSize(size);
		for (const layer of t.layers.all) layer.fontSize(size);
	});
}
startSketch();
