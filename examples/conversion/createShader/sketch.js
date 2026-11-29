/**
 * @title conversion.TextmodeConversionStrategy.createShader
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const sourceArt = Object.assign(document.createElement('canvas'), { width: 160, height: 96 });
const ctx = sourceArt.getContext('2d');
const state = { texture: null, mode: 'thermal' };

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
	float heat = texture(u_image, vec2(v_uv.x, 1.0 - v_uv.y)).r;
	int idx = clamp(int(heat * float(u_charCount)), 0, max(u_charCount - 1, 0));
	int cols = max(u_charPaletteDimensions.x, 1);
	o_character = vec4(texelFetch(u_charPaletteTexture, ivec2(idx % cols, idx / cols), 0).rg, 0.0, 0.0);
	vec3 glow = mix(vec3(0.14, 0.72, 0.32), vec3(1.0, 0.76, 0.2), smoothstep(0.4, 0.95, heat));
	float edge = step(0.76, abs(fract(heat * 5.0) - 0.5) * 2.0);
	o_primaryColor = vec4(mix(glow, vec3(0.95, 1.0, 0.72), edge * 0.6), 1.0);
	o_secondaryColor = vec4(0.03, 0.05, 0.04, 1.0);
}`;

function toggleMode() {
	if (!state.texture) return;
	state.mode = state.mode === 'thermal' ? 'brightness' : 'thermal';
	state.texture.conversionMode(state.mode);
}
t.setup(async () => {
	const thermalShader = await t.createMaterialShader(fragSource);
	t.conversions.register({
		id: 'thermal',
		createShader: () => thermalShader,
		createUniforms: (context) => context.createBaseUniforms(),
	});
	state.texture = t.createTexture(sourceArt).characters(' .:-=+*#%@').conversionMode('thermal');
});
t.mouseClicked(toggleMode);
t.keyPressed((event) => {
	if (event.key === ' ') toggleMode();
});

t.draw(() => {
	t.background(8, 10, 10);
	if (!state.texture) return;
	const coreX = 80 + Math.cos(t.secs * 1.3) * 34;
	const coreY = 48 + Math.sin(t.secs * 1.7) * 18;
	const glow = ctx.createRadialGradient(coreX, coreY, 4, 80, 48, 70);
	glow.addColorStop(0, '#ffffff');
	glow.addColorStop(1, '#101010');
	ctx.fillStyle = glow;
	ctx.fillRect(0, 0, 160, 96);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const scopeHeight = Math.max(6, Math.min(16, Math.floor(t.grid.rows / 2) - safeTop - 2));
	t.translate(0, safeTop + Math.floor(scopeHeight / 2) + 1);
	t.image(state.texture, Math.min(44, t.grid.cols - 8), scopeHeight);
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
	t.print('CONVERSION.STRATEGY.CREATESHADER', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('createShader returns GLSL pass', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`ACTIVE MODE: ${state.mode.toUpperCase()}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: TOGGLE THERMAL/DEFAULT', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
