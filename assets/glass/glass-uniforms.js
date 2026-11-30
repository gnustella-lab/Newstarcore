/*
  The numbers that set the glass's shape and look. The shape is normalised: width 1 is
  the canvas width, height 0.4 makes a 2.5:1 pill, and radius 0.3 is the corner in the
  same units. The look is split by theme because the same additive rim that reads on the
  dark ground is too bright on the light one.
*/

export const GLASS_SHAPE = { width: 1.0, height: 0.4, radius: 0.3 };

export const GLASS_LOOK = {
  light: {
    lensRefraction: 0.3,
    sharp: 0.5,
    f0: 0.04,
    dispersion: 0.012,
    specPower: 32.0,
    edgeHighlight: 1.2,
    rimStrength: 0.08,
    fresnel: 0.2,
  },
  dark: {
    lensRefraction: 0.3,
    sharp: 0.5,
    f0: 0.04,
    dispersion: 0.008,
    specPower: 32.0,
    edgeHighlight: 2.0,
    rimStrength: 0.15,
    fresnel: 0.3,
  },
};

export const GLASS_UNIFORM_FLOATS = 16;

export function packGlassUniforms(target, canvas, shape, look) {
  target.set([
    canvas.x, canvas.y,
    canvas.width, canvas.height,
    shape.width, shape.height, shape.radius,
    look.lensRefraction, look.sharp, look.f0, look.dispersion,
    look.specPower, look.edgeHighlight, look.rimStrength, look.fresnel,
  ]);
}
