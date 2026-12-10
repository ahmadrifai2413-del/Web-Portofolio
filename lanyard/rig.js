import { Vector3 } from 'three/src/Three.Core.js';

const step = 1 / 120;
const count = 7;
export const cardHeight = 1.42;
export const hardware = .23;
const foot = hardware + cardHeight - .08;
const halfBase = .42;

function particle(x, y, z, inverseMass) {
  const p = new Vector3(x, y, z);
  return { p, previous: p.clone(), inverseMass };
}

// Three non-collinear particles form the rigid badge. A picked point is
// expressed in this triangle, so an off-centre pull applies a real torque.
export class BadgeRig {
  constructor() {
    this.nodes = [];
    this.links = [];
    this.across = new Vector3();
    this.up = new Vector3();
    this.normal = new Vector3();
    this.delta = new Vector3();
    this.work = new Vector3();
    this.drag = null;
    this.reset(1);
  }

  reset(length) {
    this.length = length;
    this.nodes = Array.from({ length: count + 1 }, (_, i) =>
      particle(0, -i * length / count, 0, i === 0 ? 0 : i === count ? 2.8 : 15));
    this.rope = this.nodes.map(n => n.p);
    this.eye = this.nodes[count];
    this.left = particle(-halfBase, -length - foot, 0, 2.4);
    this.right = particle(halfBase, -length - foot, 0, 2.4);
    this.nodes.push(this.left, this.right);
    this.links = [];
    const join = (a, b) => this.links.push([a, b, a.p.distanceTo(b.p)]);
    for (let i = 0; i < count; i++) join(this.nodes[i], this.nodes[i + 1]);
    join(this.eye, this.left);
    join(this.eye, this.right);
    join(this.left, this.right);
    this.drag = null;
    this.basis();
  }

  basis() {
    this.across.subVectors(this.right.p, this.left.p).normalize();
    this.up.addVectors(this.right.p, this.left.p).multiplyScalar(-.5).add(this.eye.p).normalize();
    this.normal.crossVectors(this.across, this.up).normalize();
    this.up.crossVectors(this.normal, this.across).normalize();
  }

  grab(point) {
    const offset = this.work.subVectors(point, this.eye.p);
    const row = -offset.dot(this.up) / foot;
    const side = offset.dot(this.across) / halfBase;
    this.drag = {
      weights: [1 - row, (row - side) / 2, (row + side) / 2],
      target: point.clone(), goal: point.clone()
    };
  }

  kick(x, z) {
    this.left.previous.x -= x * step;
    this.right.previous.x -= x * step;
    this.left.previous.z -= z * step;
    this.right.previous.z += z * step;
  }

  advance() {
    this.basis();
    // Woven webbing resists twisting about its vertical axis. Apply equal
    // and opposite impulses at the two lower corners to unwind it.
    const twist = Math.atan2(this.across.z, this.across.x);
    const torque = twist * 5.5 * step * step;
    this.right.p.addScaledVector(this.normal, -torque);
    this.left.p.addScaledVector(this.normal, torque);
    for (let i = 1; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      this.delta.subVectors(n.p, n.previous).multiplyScalar(.988);
      n.previous.copy(n.p);
      n.p.add(this.delta);
      n.p.y -= 23 * step * step;
    }

    const grip = this.drag;
    if (grip) grip.target.lerp(grip.goal, .26);
    for (let iteration = 0; iteration < 16; iteration++) {
      for (const [a, b, length] of this.links) {
        this.delta.subVectors(b.p, a.p);
        const distance = Math.max(.00001, this.delta.length());
        const factor = (distance - length) / (distance * (a.inverseMass + b.inverseMass));
        a.p.addScaledVector(this.delta, a.inverseMass * factor);
        b.p.addScaledVector(this.delta, -b.inverseMass * factor);
      }
      if (grip) {
        const [a, b, c] = grip.weights;
        const mass = a*a*this.eye.inverseMass + b*b*this.left.inverseMass + c*c*this.right.inverseMass;
        this.delta.copy(grip.target).addScaledVector(this.eye.p, -a)
          .addScaledVector(this.left.p, -b).addScaledVector(this.right.p, -c).multiplyScalar(.26 / mass);
        this.eye.p.addScaledVector(this.delta, a * this.eye.inverseMass);
        this.left.p.addScaledVector(this.delta, b * this.left.inverseMass);
        this.right.p.addScaledVector(this.delta, c * this.right.inverseMass);
      }
    }
    this.basis();
    let speed = 0;
    for (const node of this.nodes) speed = Math.max(speed, node.p.distanceToSquared(node.previous));
    return speed;
  }
}

export const fixedStep = step;
