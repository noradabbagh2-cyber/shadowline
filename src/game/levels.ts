import { V } from '../physics/constants';
import type { Vec2 } from '../physics/types';
import type { Layout, Level, Settings } from './types';

const DEG = Math.PI / 180;

function polar(origin: Vec2, bearingDeg: number, distanceM: number): Vec2 {
  return {
    x: origin.x + distanceM * Math.cos(bearingDeg * DEG),
    y: origin.y + distanceM * Math.sin(bearingDeg * DEG),
  };
}

const START_REACTOR: Vec2 = { x: V.LAYOUT_REACTOR_X_M, y: V.LAYOUT_REACTOR_Y_M };

/** Fixed mission objective: same place in both levels. */
export const SCIENCE_SITE: Vec2 = polar(
  START_REACTOR,
  V.LAYOUT_HABITAT_BEARING_DEG + V.LAYOUT_SITE_OFF_AXIS_DEG,
  V.LAYOUT_SITE_DISTANCE_M,
);

/** The published reference layout: habitat on the shield axis, 1 km from the reactor. */
export function referenceLayout(): Layout {
  return {
    reactor: { ...START_REACTOR },
    habitat: polar(START_REACTOR, V.LAYOUT_HABITAT_BEARING_DEG, V.LAYOUT_HABITAT_DISTANCE_M),
    waypoints: [],
    berms: [],
  };
}

/**
 * What the player sees when a level opens.
 * Level 1 opens with the reactor too close to the habitat (same direction, over the limit), so the
 * player has to change something. Level 2 always opens with the published reference layout.
 */
export function startLayout(levelId: Level['id']): Layout {
  const layout = referenceLayout();
  if (levelId === 1) {
    layout.reactor = polar(layout.habitat, V.LAYOUT_HABITAT_BEARING_DEG + 180, V.LAYOUT_LEVEL1_START_DISTANCE_M);
  }
  return layout;
}

export function defaultSettings(): Settings {
  return {
    habitatHoursPerDay: V.HABITAT_HOURS_DEFAULT,
    habitatShieldFactor: V.HABITAT_SHIELD_FACTOR_DEFAULT,
    k: V.K_DEFAULT_PER_CM,
    bermThicknessM: V.BERM_THICKNESS_DEFAULT_M,
  };
}

export const LEVELS: readonly Level[] = [
  {
    id: 1,
    name: 'Artemis Sortie',
    missionDays: V.MISSION_DAYS_SORTIE,
    scienceSite: SCIENCE_SITE,
    brief:
      'A crew visits for 33 days, but the reactor was placed too close to the habitat and the crew would get too much radiation. Drag the reactor on the map to fix the layout, then submit it.',
  },
  {
    id: 2,
    name: 'Permanent Outpost',
    missionDays: V.MISSION_DAYS_OUTPOST,
    scienceSite: SCIENCE_SITE,
    brief:
      'Now the crew stays all year. This is the published layout, with the reactor 1 km from the habitat. It is within the limit for a 33-day visit, but not for 365 days. Redesign it: use distance, regolith berms, terrain, or an EVA route that stays in the shield shadow.',
  },
];
