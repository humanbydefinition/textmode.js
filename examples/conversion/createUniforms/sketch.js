/**
 * @title conversion.TextmodeConversionStrategy.createUniforms
 */
const t = textmode.create({
	width: window.innerWidth,
	height: window.innerHeight,
	fontSize: window.innerWidth < 700 ? 8 : 16,
});
const labelLayer = t.layers.add({ fontSize: window.innerWidth < 700 ? 8 : 16 });
const sourceArt = Object.assign(document.createElement('canvas'), { width: 180, height: 96 });
const ctx = sourceArt.getContext('2d');
const state = { texture: null, freqs: [3, 6, 10, 15], freqIndex: 1, threshold: 0.5 };

const fragSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_image, u_charPaletteTexture;
uniform float u_phase, u_freq, u_threshold;
uniform int u_charCount;
uniform ivec2 u_charPaletteDimensions;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	float luma = dot(texture(u_image, vec2(v_uv.x, 1.0 - v_uv.y)).rgb, vec3(0.299, 0.587, 0.114));
	float level = clamp(luma * 0.65 + (0.5 + 0.5 * sin(v_uv.x * u_freq + u_phase + v_uv.y * 2.5)) * 0.38, 0.0, 1.0);
	int idx = clamp(int(level * float(u_charCount)), 0, max(u_charCount - 1, 0));
	int cols = max(u_charPaletteDimensions.x, 1);
	o_character = vec4(texelFetch(u_charPaletteTexture, ivec2(idx % cols, idx / cols), 0).rg, 0.0, 0.0);
	vec3 tone = level > u_threshold ? vec3(0.96, 0.42, 0.72) : vec3(0.32, 0.76, 0.98);
	o_primaryColor = vec4(tone * (0.45 + 0.55 * level), 1.0);
	o_secondaryColor = vec4(0.03, 0.04, 0.11, 1.0);
}`;

function buildUniforms(context) {
	state.threshold = 0.48 + 0.26 * Math.sin(t.secs * 1.6);
	const uniforms = context.createBaseUniforms();
	uniforms.u_phase = t.secs * 2.5;
	uniforms.u_freq = state.freqs[state.freqIndex];
	uniforms.u_threshold = state.threshold;
	return uniforms;
}
function stepFrequency() {
	state.freqIndex = (state.freqIndex + 1) % state.freqs.length;
}
t.setup(async () => {
	const sky = ctx.createLinearGradient(0, 0, 180, 96);
	sky.addColorStop(0, '#1e2959');
	sky.addColorStop(1, '#f472b6');
	ctx.fillStyle = sky;
	ctx.fillRect(0, 0, 180, 96);
	const mixerShader = await t.createMaterialShader(fragSource);
	t.conversions.register({ id: 'wave-mixer', createShader: () => mixerShader, createUniforms: buildUniforms });
	state.texture = t.createTexture(sourceArt).characters(' .:-=+*#%@').conversionMode('wave-mixer');
});
t.mouseClicked(stepFrequency);
t.keyPressed((event) => {
	if (event.key === ' ') stepFrequency();
});

t.draw(() => {
	t.background(7, 10, 26);
	if (!state.texture) return;
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const panelHeight = Math.max(6, Math.min(13, Math.floor(t.grid.rows / 2) - safeTop - 2));
	t.translate(0, safeTop + Math.floor(panelHeight / 2) + 1);
	t.image(state.texture, Math.min(48, t.grid.cols - 6), panelHeight);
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
	t.print('CONVERSION.STRATEGY.CREATEUNIFORMS', left + 3, top + 3);
	t.charColor(70, 100, 140);
	t.print('------------------------------------', left + 3, top + 4);
	t.charColor(140, 210, 255);
	t.print('createUniforms feeds shader/frame', left + 3, top + 5);
	t.charColor(140, 255, 200);
	t.print(`FREQ ${state.freqs[state.freqIndex]}  |  THRESH ${state.threshold.toFixed(2)}`, left + 3, top + 6);
	t.charColor(255, 200, 80);
	t.print('CLICK/SPACE: STEP WAVE FREQUENCY', left + 3, top + 7);
});

t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = window.innerWidth < 700 ? 8 : 16;
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
