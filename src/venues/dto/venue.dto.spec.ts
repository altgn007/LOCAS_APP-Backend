import { CrowdLevel, crowdLevel, distanceMeters } from './venue.dto.js';

describe('crowdLevel', () => {
  it.each([
    [0, CrowdLevel.Quiet],
    [0.29, CrowdLevel.Quiet],
    [0.3, CrowdLevel.Moderate],
    [0.59, CrowdLevel.Moderate],
    [0.6, CrowdLevel.Busy],
    [0.84, CrowdLevel.Busy],
    [0.85, CrowdLevel.Packed],
    [1.4, CrowdLevel.Packed], // more check-ins than seats
  ])('maps occupancy %d to %s', (occupancy, level) => {
    expect(crowdLevel(occupancy)).toBe(level);
  });
});

describe('distanceMeters', () => {
  it('is zero for the same point', () => {
    expect(distanceMeters(41.0258, 28.974, 41.0258, 28.974)).toBe(0);
  });

  it('matches the known distance between Galata Tower and Taksim Square', () => {
    // ~1.6 km as the crow flies.
    const d = distanceMeters(41.0256, 28.9741, 41.0369, 28.985);
    expect(d).toBeGreaterThan(1500);
    expect(d).toBeLessThan(1700);
  });

  it('is symmetric', () => {
    expect(distanceMeters(41, 29, 40.99, 28.98)).toBe(
      distanceMeters(40.99, 28.98, 41, 29),
    );
  });
});
