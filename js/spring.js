// Modelo: x'' + 2*zeta*omega*x' + omega^2*(x - target) = 0
// Solución analítica para x(0)=x0 y v(0)=v0.
window.SpringMath = {
  acceleration(x, v, omega, zeta, target) {
    return -2 * zeta * omega * v - omega * omega * (x - target);
  },
  rk4(state, dt, omega, zeta, target) {
    const deriv = (s) => [s[1], this.acceleration(s[0], s[1], omega, zeta, target)];
    const add = (s, k, factor) => [s[0] + k[0] * factor, s[1] + k[1] * factor];
    const k1 = deriv(state);
    const k2 = deriv(add(state, k1, dt / 2));
    const k3 = deriv(add(state, k2, dt / 2));
    const k4 = deriv(add(state, k3, dt));
    return [
      state[0] + dt / 6 * (k1[0] + 2*k2[0] + 2*k3[0] + k4[0]),
      state[1] + dt / 6 * (k1[1] + 2*k2[1] + 2*k3[1] + k4[1])
    ];
  },
  exact(t, omega, zeta, target = 1, x0 = 0, v0 = 0) {
    // u=x-target; u(0)=x0-target, u'(0)=v0
    const u0 = x0 - target;
    const a = zeta * omega;
    const disc = zeta * zeta - 1;
    let u;
    if (Math.abs(disc) < 1e-8) {
      const c1 = u0;
      const c2 = v0 + a * u0;
      u = (c1 + c2 * t) * Math.exp(-a * t);
    } else if (disc < 0) {
      const wd = omega * Math.sqrt(1 - zeta*zeta);
      const c1 = u0;
      const c2 = (v0 + a*u0) / wd;
      u = Math.exp(-a*t) * (c1*Math.cos(wd*t) + c2*Math.sin(wd*t));
    } else {
      const root = omega * Math.sqrt(disc);
      const r1 = -a + root, r2 = -a - root;
      const c1 = (v0 - r2*u0) / (r1-r2);
      const c2 = u0-c1;
      u = c1*Math.exp(r1*t) + c2*Math.exp(r2*t);
    }
    return target + u;
  }
};
