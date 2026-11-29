/**
 * @title conversion.TextmodeConversionManager.unregister
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const sourceArt = Object.assign(document.createElement('canvas'), { width: 160, height: 96 });
const ctx = sourceArt.getContext('2d');
const state = { texture: null, busy: false };

const fragSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_image, u_charPaletteTexture;
uniform int u_charCount;
uniform ivec2 u_charPaletteDimensions;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	float level = clamp(texture(u_image, vec2(v_uv.x, 1.0 - v_uv.y)).r * (0.72 + 0.28 * sin(v_uv.x * 75.0) * sin(v_uv.y * 45.0)), 0.0, 1.0);
	int idx = clamp(int(level * float(u_charCount)), 0, max(u_charCount - 1, 0));
	int cols = max(u_charPaletteDimensions.x, 1);
	o_character = vec4(texelFetch(u_charPaletteTexture, ivec2(idx % cols, idx / cols), 0).rg, 0.0, 0.0);
	o_primaryColor = vec4(mix(vec3(0.35, 0.76, 1.0), vec3(1.0, 0.54, 0.16), level), 1.0);
	o_secondaryColor = vec4(0.05, 0.03, 0.06, 1.0);
}`;

async function toggleCartridge() {
	if (!state.texture || state.busy) return;
	if (t.conversions.has('ember-grid')) {
		state.texture.conversionMode('brightness');
		t.conversions.unregister('ember-grid');
		return;
	}
	state.busy = true;
	const shader = await t.createMaterialShader(fragSource);
	t.conversions.register({
		id: 'ember-grid',
		createShader: () => shader,
		createUniforms: (context) => context.createBaseUniforms(),
	});
	state.texture.conversionMode('ember-grid');
	state.busy = false;
}
t.setup(async () => {
	state.texture = t.createTexture(sourceArt).characters(' .:-=+*#%@').charColorMode('sampled');
	await toggleCartridge();
});
t.mouseClicked(toggleCartridge);
t.keyPressed((event) => {
	if (event.key === ' ') toggleCartridge();
});

t.draw(() => {
	t.background(8, 8, 12);
	if (!state.texture) return;
	ctx.fillStyle = '#0e1324';
	ctx.fillRect(0, 0, 160, 96);
	ctx.fillStyle = '#bae6fd';
	ctx.fillRect(60 + Math.cos(t.secs * 1.8) * 48, 28 + Math.sin(t.secs * 1.8) * 18, 40, 40);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const viewHeight = Math.max(6, Math.min(14, Math.floor(t.grid.rows / 2) - safeTop - 2));
	t.translate(0, safeTop + Math.floor(viewHeight / 2) + 1);
	t.image(state.texture, Math.min(44, t.grid.cols - 8), viewHeight);
	t.resetMatrix();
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
	t.print('CONVERSION.MANAGER.UNREGISTER', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('unregister drops filter & falls back', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`has('ember-grid'): ${t.conversions.has('ember-grid')}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: EJECT / INSERT FILTER', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
