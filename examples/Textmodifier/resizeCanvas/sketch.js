/**
 * @title Textmodifier.resizeCanvas
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});

const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
let compact = false;

// resizeCanvas sets both the pixel size and the character grid size.
t.mouseClicked(() => {
	compact = !compact;
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	// Keep the compact stage large enough for the label panel.
	const width = compact ? Math.max(44 * fontSize, Math.round(window.innerWidth * 0.82)) : window.innerWidth;
	const height = compact ? Math.max(22 * fontSize, Math.round(window.innerHeight * 0.78)) : window.innerHeight;
	t.resizeCanvas(width, height);
});

// Rulers mark every fifth cell, with a taller tick every tenth cell.
function rulerTick(index, majorGlyph, minorGlyph) {
	if (index % 10 === 0) return majorGlyph;
	if (index % 5 === 0) return '+';
	return minorGlyph;
}

t.draw(() => {
	t.background(6, 10, 22);
	const { cols, rows } = t.grid;
	const left = -Math.floor(cols / 2);
	const top = -Math.floor(rows / 2);
	const right = left + cols - 1;
	const bottom = top + rows - 1;
	// Ruler ticks along all four edges follow the current grid bounds.
	const horizontalRule = Array.from({ length: cols }, (_, column) => rulerTick(column, '|', '-')).join('');
	const verticalRule = Array.from({ length: rows - 2 }, (_, row) => rulerTick(row + 1, '-', '|')).join('\n');
	t.printAlign('left', 'top');
	t.charColor(65, 130, 195);
	t.print(horizontalRule, left, top);
	t.print(horizontalRule, left, bottom);
	t.print(verticalRule, left, top + 1);
	t.print(verticalRule, right, top + 1);
	const corner = Math.sin(t.secs * 4) > 0 ? '#' : '+';
	t.charColor(255, Math.round(170 + 85 * Math.sin(t.secs * 4)), 90);
	for (const cornerY of [top, bottom]) {
		t.print(corner, left, cornerY);
		t.print(corner, right, cornerY);
	}
	const stageY = Math.min(bottom - 4, Math.max(top + 14, Math.floor(rows * 0.16)));
	const span = Math.min(16, Math.floor(cols / 2) - 3);
	const info = [compact ? 'COMPACT STAGE' : 'FULL WINDOW', `${t.width} x ${t.height} PX`, `${cols} x ${rows} CELLS`];
	const paddedInfo = info.map((text) => ` ${text.padEnd(15)} `).join('\n');
	t.printAlign('center', 'middle');
	t.charColor(80, 165, 225);
	t.print(`<${'-'.repeat(span)} ${cols} COLS ${'-'.repeat(span)}>`, 0, stageY - 2);
	t.cellColor(14, 34, 62);
	t.charColor(compact ? 255 : 140, compact ? 210 : 240, compact ? 100 : 255);
	t.print(paddedInfo, 0, stageY + 1);
});

function drawLabel(rows) {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	const width = Math.max(...rows.map(([text]) => [...text].length)) + 2;
	t.clear();
	t.printAlign('left', 'top');
	t.cellColor(6, 10, 22);
	t.push();
	t.translate(left + 2 + (width - 1) / 2, top + 2 + (rows.length + 1) / 2);
	t.rect(width, rows.length + 2);
	t.pop();
	rows.forEach(([text, color], rowIndex) => {
		t.charColor(color[0], color[1], color[2]);
		t.print(text, left + 3, top + 3 + rowIndex);
	});
}

labelLayer.draw(() => {
	drawLabel([
		['TEXTMODIFIER.RESIZECANVAS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: CUSTOM CANVAS SIZE', [140, 210, 255]],
		['resizeCanvas(w, h) rebuilds the grid.', [140, 160, 190]],
		['------------------------------------', [70, 100, 140]],
		[`STAGE: ${compact ? 'COMPACT' : 'FULL'}  ${t.grid.cols}x${t.grid.rows}`, [140, 255, 200]],
		['Click: toggle full / compact stage.', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	compact = false;
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const fontSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(fontSize);
	for (const layer of t.layers.all) layer.fontSize(fontSize);
});
