/**
 * @title Textmodifier.conversions
 */
const fontSize = () => (window.innerWidth < 700 ? 8 : 16);
const t = textmode.create({ width: window.innerWidth, height: window.innerHeight, fontSize: fontSize() });
const labelLayer = t.layers.add({ fontSize: fontSize() });
const FRAG_SHADER = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_image, u_charPaletteTexture;
uniform int u_charCount;
uniform ivec2 u_charPaletteDimensions;
uniform float u_isPrism, u_time;
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;
void main() {
	vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
	float lum = texture(u_image, uv).r;
	float edge = clamp(abs(lum - texture(u_image, uv + vec2(0.03, 0.02)).r) * 4.5 + lum * 0.3, 0.0, 1.0);
	float band = 0.5 + 0.5 * sin(lum * 14.0 - u_time * 3.0);
	float val = mix(clamp(lum * 0.75 + band * 0.25, 0.0, 1.0), edge, u_isPrism);
	int idx = clamp(int(val * float(u_charCount)), 0, max(u_charCount - 1, 0));
	o_character = vec4(texelFetch(u_charPaletteTexture, ivec2(idx % u_charPaletteDimensions.x, idx / u_charPaletteDimensions.x), 0).rg, 0.0, 0.0);
	vec3 col = mix(mix(vec3(1.0, 0.53, 0.22), vec3(1.0, 0.92, 0.55), band), mix(vec3(0.68, 0.43, 1.0), vec3(0.45, 0.92, 1.0), edge), u_isPrism);
	o_primaryColor = vec4(col * (0.35 + val * 0.65), 1.0);
	o_secondaryColor = vec4(mix(vec3(0.08, 0.03, 0.04), vec3(0.06, 0.04, 0.11), u_isPrism), 1.0);
}`;
const ctx = Object.assign(document.createElement('canvas'), { width: 160, height: 96 }).getContext('2d');
const MODES = ['magma-flow', 'prism-crystal', 'brightness'];
let waveTex = null;
let modeStep = 0;

async function registerCustom(id, isPrism) {
	const shader = await t.createMaterialShader(FRAG_SHADER);
	const createUniforms = (c) => ({ ...c.createBaseUniforms(), u_isPrism: isPrism, u_time: t.secs });
	t.conversions.register({ id, createShader: () => shader, createUniforms });
}
async function cycleMode(delta) {
	if (!waveTex) return;
	modeStep = (modeStep + delta + 3) % 3;
	if (modeStep !== 2 && !t.conversions.has('prism-crystal')) await registerCustom('prism-crystal', 1);
	waveTex.conversionMode(MODES[modeStep]);
	if (modeStep === 2) t.conversions.unregister('prism-crystal');
}
t.setup(async () => {
	await registerCustom('magma-flow', 0);
	await registerCustom('prism-crystal', 1);
	waveTex = t.createTexture(ctx.canvas).characters(' .:-=+*#%@').conversionMode('magma-flow');
});
t.mouseClicked(() => cycleMode(1));
t.keyPressed((e) => e.key === ' ' && cycleMode(1));
t.draw(() => {
	t.background(12, 10, 16);
	if (!waveTex) return;
	const grad = ctx.createRadialGradient(80 + Math.cos(t.secs) * 44, 48 + Math.sin(t.secs * 1.4) * 22, 4, 80, 48, 72);
	grad.addColorStop(0, '#ffffff');
	grad.addColorStop(1, '#120e18');
	ctx.fillStyle = grad;
	ctx.fillRect(0, 0, 160, 96);
	const safeTop = -Math.floor(t.grid.rows / 2) + 11;
	const availH = Math.max(8, Math.floor(t.grid.rows / 2) - safeTop - 3);
	t.translate(0, safeTop + Math.floor(availH / 2));
	t.image(waveTex, Math.max(16, t.grid.cols - 6), availH);
	t.resetMatrix();
	const prismActive = MODES[modeStep] === 'prism-crystal';
	t.cellColor(18, 14, 24);
	t.charColor(prismActive ? 175 : 255, prismActive ? 110 : 135, prismActive ? 255 : 55);
	t.print(`ACTIVE: ${MODES[modeStep]}`, -14, safeTop + availH + 1);
});
labelLayer.draw(() => {
	const [left, top] = [-Math.floor((labelLayer.grid.cols - 1) / 2), -Math.floor(labelLayer.grid.rows / 2)];
	const registered = ['magma-flow', 'prism-crystal'].filter((id) => t.conversions.has(id)).join(', ') || 'none';
	const rows = [
		['TEXTMODIFIER.CONVERSIONS', [120, 240, 180]],
		['------------------------------------', [70, 100, 140]],
		['CONCEPT: GLSL CONVERSION WORKBENCH', [140, 210, 255]],
		['has() = registered, not active.', [140, 160, 190]],
		[`ACTIVE: ${MODES[modeStep]}`, [140, 255, 200]],
		[`REGISTERED: ${registered}`, [140, 255, 200]],
		['CLICK/SPACE/ARROWS: CYCLE REGISTRY', [255, 200, 80]],
	];
	t.clear();
	t.cellColor(6, 10, 22);
	t.char(' ');
	t.translate(left + 20.5, top + 6);
	t.rect(38, rows.length + 2);
	t.resetMatrix();
	for (let i = 0; i < rows.length; i++) {
		t.charColor(...rows[i][1]);
		t.print(rows[i][0], left + 3, top + 3 + i, { markup: false });
	}
});
t.windowResized(() => {
	t.resizeCanvas(window.innerWidth, window.innerHeight);
	const size = fontSize();
	t.fontSize(size);
	for (const layer of t.layers.all) layer.fontSize(size);
});
