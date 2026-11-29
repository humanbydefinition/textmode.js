/**
 * @title Textmodifier.gamepadButtonReleased
 */
const fontSize = window.innerWidth < 700 ? 8 : 16;
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize });
const labelLayer = t.layers.add({ fontSize });
const columnLift = new Array(8).fill(0);
const sparks = [];
const lastRelease = { buttonName: 'NONE', previousValue: 0, count: 0 };

// The edge callback fires once when a held button crosses the release threshold.
t.gamepadButtonReleased((data) => {
	const slot = data.buttonIndex % columnLift.length;
	columnLift[slot] = 1;
	lastRelease.buttonName = data.standardButtonName || `button ${data.buttonIndex}`;
	lastRelease.previousValue = data.previousButton.value;
	lastRelease.count += 1;
	sparks.unshift({ slot, rise: 0.3 });
	if (sparks.length > 10) sparks.length = 10;
});

t.draw(() => {
	t.background(6, 14, 18);
	const { cols, rows } = t.grid;
	const topY = -Math.floor(rows / 2) + 15;
	const bottomY = Math.floor((rows - 1) / 2) - 3;
	const baseY = bottomY - 1;
	const maxHeight = Math.min(14, Math.max(5, bottomY - topY - 4));
	const spacing = Math.max(4, Math.min(6, Math.floor((cols - 6) / 8)));
	t.printAlign('center', 'middle');

	// Resting columns shimmer; a release stretches one upward, then it settles.
	for (let index = 0; index < columnLift.length; index += 1) {
		columnLift[index] *= 0.89;
		const lift = columnLift[index];
		const cellX = Math.round((index - 3.5) * spacing);
		const shimmer = 0.5 + 0.5 * Math.sin(t.frameCount * 0.11 + index * 0.85);
		const baseHeight = 3 + Math.round(shimmer * 2);
		const height = Math.min(maxHeight, baseHeight + Math.round(lift * (maxHeight - baseHeight)));
		t.cellColor(6, 14, 18);
		t.charColor(lift > 0.2 ? 190 : 90, lift > 0.2 ? 255 : 195, lift > 0.2 ? 235 : 180);
		t.print(`R${index}`, cellX, bottomY);
		for (let level = 0; level < height; level += 1) {
			const isCap = level === height - 1;
			const boost = Math.round(shimmer * 35 + lift * (isCap ? 135 : 80));
			t.cellColor(isCap ? Math.round(18 + lift * 55) : 12, 40 + boost, 52 + boost);
			t.charColor(isCap ? 225 : 110, 255, isCap ? 245 : Math.round(190 + shimmer * 60));
			const body = level % 2 === 0 ? '~~~' : '(|)';
			t.print(isCap ? '===' : lift > 0.25 ? '|||' : body, cellX, baseY - level);
		}
	}
	for (const spark of sparks) {
		spark.rise += 0.4;
		if (spark.rise > 6) continue;
		const cellX = Math.round((spark.slot - 3.5) * spacing);
		t.cellColor(6, 14, 18);
		t.charColor(255, 255, Math.round(255 - spark.rise * 25));
		t.print(spark.rise < 2 ? '^' : '*', cellX, Math.max(topY, Math.round(baseY - 3 - spark.rise)));
	}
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
		['TEXTMODIFIER.GAMEPADBUTTONRELEASED', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: RELEASE EDGE CALLBACK', [140, 210, 255]],
		['Fires once when a pressed button lifts.', [140, 160, 190]],
		[`RELEASED: ${lastRelease.buttonName}`, [140, 255, 200]],
		[`PREVIOUS: ${lastRelease.previousValue.toFixed(2)} RELEASES: ${lastRelease.count}`, [140, 255, 200]],
		['Release a button to snap a column.', [255, 200, 80]],
	]);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const nextSize = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(nextSize);
	for (const layer of t.layers.all) layer.fontSize(nextSize);
});
