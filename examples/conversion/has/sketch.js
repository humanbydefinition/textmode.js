/**
 * @title conversion.TextmodeConversionManager.has
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const slots = ['brightness', 'neon-scan', 'halftone', 'ghost'];
const state = { shader: null };

const stubFrag = `#version 300 es
precision highp float;
layout(location = 0) out vec4 color;
void main() { color = vec4(0.0); }`;

function toggleNeonScan() {
	if (!state.shader) return;
	if (t.conversions.has('neon-scan')) {
		t.conversions.unregister('neon-scan');
		return;
	}
	t.conversions.register({
		id: 'neon-scan',
		createShader: () => state.shader,
		createUniforms: (context) => context.createBaseUniforms(),
	});
}

t.setup(async () => {
	state.shader = await t.createMaterialShader(stubFrag);
	toggleNeonScan();
});
t.mouseClicked(toggleNeonScan);
t.keyPressed((event) => {
	if (event.key === ' ') toggleNeonScan();
});

t.draw(() => {
	t.background(14, 18, 10);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const availableRows = Math.max(10, Math.floor(t.grid.rows / 2) - safeTop - 1);
	const cardWidth = Math.max(18, Math.min(26, Math.floor((t.grid.cols - 6) / 2)));
	const startY = safeTop + Math.floor((availableRows - 12) / 2) + 2;
	const probeIndex = Math.floor(t.secs * 1.5) % slots.length;
	t.printAlign('center', 'middle');
	for (let index = 0; index < slots.length; index += 1) {
		const slotId = slots[index];
		const found = t.conversions.has(slotId);
		const cardX = (index % 2 === 0 ? -1 : 1) * (Math.floor(cardWidth / 2) + 1);
		const cardY = startY + Math.floor(index / 2) * 7;
		const active = index === probeIndex;
		t.translate(cardX, cardY);
		t.char(' ');
		t.cellColor(found ? 24 : 34, found ? 36 : 18, found ? 16 : 18);
		t.rect(cardWidth, 5);
		t.charColor(active ? 255 : 210, active ? 235 : 220, active ? 120 : 190);
		t.print(active ? `> ${slotId.toUpperCase()} <` : slotId.toUpperCase(), 0, -1);
		t.charColor(found ? 150 : 255, found ? 245 : 115, found ? 95 : 105);
		const pulse = active && Math.floor(t.secs * 4) % 2 === 0 ? '*' : 'o';
		t.print(found ? `${pulse} [FOUND]` : `${pulse} [MISSING]`, 0, 1);
		t.resetMatrix();
	}
});

labelLayer.draw(() => {
	const left = -Math.floor((labelLayer.grid.cols - 1) / 2);
	const top = -Math.floor(labelLayer.grid.rows / 2);
	t.clear();
	t.printAlign('left', 'top');
	t.char(' ');
	t.cellColor(6, 10, 22);
	t.translate(left + 20.5, top + 5);
	t.rect(38, 7);
	t.resetMatrix();
	t.charColor(120, 240, 180);
	t.print('CONVERSION.MANAGER.HAS', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('has(id) checks registered filters', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`has('neon-scan'): ${t.conversions.has('neon-scan')}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: TOGGLE NEON-SCAN', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
