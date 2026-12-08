import {
  Body,
  Ecliptic,
  GeoVector,
  MakeTime,
  MoonPhase,
  SearchMoonQuarter,
  SiderealTime,
  SunPosition,
  e_tilt,
} from 'astronomy-engine';
import type {
  AstroAspect,
  AstroChart,
  BirthInput,
  ChartWarning,
  HouseCusp,
  HouseSystem,
  PlanetId,
  PlanetPlacement,
  SolarDate,
  ZodiacSignId,
} from '@/lib/engines/types';
import {
  daysInGregorianMonth,
  resolveSolarBirthToUtc,
  validateSolarDate,
} from '@/lib/engines/time';
import { lunarToSolar } from '@/lib/engines/lunar-calendar';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export const ZODIAC_SIGN_IDS: readonly ZodiacSignId[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const;

export const ZODIAC_SIGN_NAMES_VI: Record<ZodiacSignId, string> = {
  aries: 'Bạch Dương',
  taurus: 'Kim Ngưu',
  gemini: 'Song Tử',
  cancer: 'Cự Giải',
  leo: 'Sư Tử',
  virgo: 'Xử Nữ',
  libra: 'Thiên Bình',
  scorpio: 'Bọ Cạp',
  sagittarius: 'Nhân Mã',
  capricorn: 'Ma Kết',
  aquarius: 'Bảo Bình',
  pisces: 'Song Ngư',
};

export const PLANET_IDS: readonly PlanetId[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
] as const;

export const PLANET_NAMES_VI: Record<PlanetId, string> = {
  sun: 'Mặt Trời',
  moon: 'Mặt Trăng',
  mercury: 'Sao Thủy',
  venus: 'Sao Kim',
  mars: 'Sao Hỏa',
  jupiter: 'Sao Mộc',
  saturn: 'Sao Thổ',
  uranus: 'Sao Thiên Vương',
  neptune: 'Sao Hải Vương',
  pluto: 'Sao Diêm Vương',
};

const PLANET_BODY_MAP: Record<Exclude<PlanetId, 'sun'>, Body> = {
  moon: Body.Moon,
  mercury: Body.Mercury,
  venus: Body.Venus,
  mars: Body.Mars,
  jupiter: Body.Jupiter,
  saturn: Body.Saturn,
  uranus: Body.Uranus,
  neptune: Body.Neptune,
  pluto: Body.Pluto,
};

export function normalizeLongitude(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function longitudeToSignInfo(longitude: number): {
  sign: ZodiacSignId;
  signIndex: number;
  degreeInSign: number;
} {
  const norm = normalizeLongitude(longitude);
  const signIndex = Math.floor(norm / 30) % 12;
  return {
    sign: ZODIAC_SIGN_IDS[signIndex],
    signIndex,
    degreeInSign: norm - signIndex * 30,
  };
}

function signedCircularDiffDeg(a: number, b: number): number {
  let diff = normalizeLongitude(a) - normalizeLongitude(b);
  while (diff <= -180) diff += 360;
  while (diff > 180) diff -= 360;
  return diff;
}

export function getPlanetLongitudeAtUtc(planetId: PlanetId, utcDate: Date): number {
  const astroTime = MakeTime(utcDate);
  if (planetId === 'sun') {
    return normalizeLongitude(SunPosition(astroTime).elon);
  }
  const vec = GeoVector(PLANET_BODY_MAP[planetId], astroTime, true);
  return normalizeLongitude(Ecliptic(vec).elon);
}

export function isPlanetRetrogradeAtUtc(planetId: PlanetId, utcDate: Date): boolean {
  if (planetId === 'sun' || planetId === 'moon') {
    return false;
  }
  const dtMs = 6 * 3600_000;
  const lonBefore = getPlanetLongitudeAtUtc(planetId, new Date(utcDate.getTime() - dtMs));
  const lonAfter = getPlanetLongitudeAtUtc(planetId, new Date(utcDate.getTime() + dtMs));
  return signedCircularDiffDeg(lonAfter, lonBefore) < 0;
}

/**
 * Tính Ascendant, Midheaven (MC) và 12 Nhà theo giờ sao địa phương (GAST + lon/15).
 * Hỗ trợ `whole-sign` (mặc định) và `placidus` (tự fallback về `whole-sign` nếu |lat| > 66°).
 */
export function computeAnglesAndHouses(params: {
  utcDate: Date;
  lat: number;
  lon: number;
  requestedHouseSystem: HouseSystem;
}): {
  houseSystem: HouseSystem;
  highLatitudeFallback: boolean;
  ascendantLon: number;
  midheavenLon: number;
  cusps: HouseCusp[];
} {
  const { utcDate, lat, lon, requestedHouseSystem } = params;
  const highLatitudeFallback = Math.abs(lat) > 66;
  const effectiveSystem: HouseSystem =
    highLatitudeFallback && requestedHouseSystem === 'placidus'
      ? 'whole-sign'
      : requestedHouseSystem;

  const t = MakeTime(utcDate);
  const gastHours = SiderealTime(t);
  const lstHours = (((gastHours + lon / 15) % 24) + 24) % 24;
  const ramcRad = lstHours * 15 * DEG2RAD;
  const epsRad = e_tilt(t).tobl * DEG2RAD;
  const latRad = lat * DEG2RAD;

  const midheavenLon = normalizeLongitude(
    Math.atan2(Math.sin(ramcRad), Math.cos(ramcRad) * Math.cos(epsRad)) * RAD2DEG
  );

  const ascendantLon = normalizeLongitude(
    Math.atan2(
      Math.cos(ramcRad),
      -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))
    ) * RAD2DEG
  );

  const rawCuspLons: number[] = [];

  if (effectiveSystem === 'whole-sign') {
    const ascSignIdx = Math.floor(ascendantLon / 30) % 12;
    for (let h = 0; h < 12; h += 1) {
      rawCuspLons.push(((ascSignIdx + h) % 12) * 30);
    }
  } else {
    const solvePlacidusCusp = (isDiurnal: boolean, fraction: number): number => {
      let ra =
        ramcRad +
        (isDiurnal
          ? fraction * (Math.PI / 2)
          : Math.PI - fraction * (Math.PI / 2));

      for (let i = 0; i < 24; i += 1) {
        const eclLon = Math.atan2(Math.sin(ra), Math.cos(ra) * Math.cos(epsRad));
        const decl = Math.asin(Math.sin(epsRad) * Math.sin(eclLon));
        const adTerm = Math.max(-1, Math.min(1, Math.tan(latRad) * Math.tan(decl)));
        const ad = Math.asin(adTerm);
        ra = isDiurnal
          ? ramcRad + fraction * (Math.PI / 2 + ad)
          : ramcRad + Math.PI - fraction * (Math.PI / 2 - ad);
      }

      return normalizeLongitude(
        Math.atan2(Math.sin(ra), Math.cos(ra) * Math.cos(epsRad)) * RAD2DEG
      );
    };

    const h10 = midheavenLon;
    const h11 = solvePlacidusCusp(true, 1 / 3);
    const h12 = solvePlacidusCusp(true, 2 / 3);
    const h1 = ascendantLon;
    const h2 = solvePlacidusCusp(false, 2 / 3);
    const h3 = solvePlacidusCusp(false, 1 / 3);

    rawCuspLons.push(
      h1,
      h2,
      h3,
      normalizeLongitude(h10 + 180),
      normalizeLongitude(h11 + 180),
      normalizeLongitude(h12 + 180),
      normalizeLongitude(h1 + 180),
      normalizeLongitude(h2 + 180),
      normalizeLongitude(h3 + 180),
      h10,
      h11,
      h12
    );
  }

  const cusps: HouseCusp[] = rawCuspLons.map((cuspLon, idx) => {
    const info = longitudeToSignInfo(cuspLon);
    return {
      house: idx + 1,
      longitude: cuspLon,
      sign: info.sign,
      degreeInSign: info.degreeInSign,
    };
  });

  return {
    houseSystem: effectiveSystem,
    highLatitudeFallback,
    ascendantLon,
    midheavenLon,
    cusps,
  };
}

function findHouseForLongitude(planetLon: number, cusps: readonly HouseCusp[]): number {
  const normLon = normalizeLongitude(planetLon);
  for (let i = 0; i < 12; i += 1) {
    const start = cusps[i].longitude;
    const end = cusps[(i + 1) % 12].longitude;
    if (start < end) {
      if (normLon >= start && normLon < end) return i + 1;
    } else {
      if (normLon >= start || normLon < end) return i + 1;
    }
  }
  return 1;
}

const MAJOR_ASPECTS: ReadonlyArray<{
  type: AstroAspect['type'];
  angle: number;
  maxOrb: number;
}> = [
  { type: 'conjunction', angle: 0, maxOrb: 8 },
  { type: 'sextile', angle: 60, maxOrb: 5 },
  { type: 'square', angle: 90, maxOrb: 7 },
  { type: 'trine', angle: 120, maxOrb: 7 },
  { type: 'opposition', angle: 180, maxOrb: 8 },
];

export function computeMajorAspects(
  planets: readonly PlanetPlacement[]
): AstroAspect[] {
  const aspects: AstroAspect[] = [];
  for (let i = 0; i < planets.length; i += 1) {
    for (let j = i + 1; j < planets.length; j += 1) {
      const pA = planets[i];
      const pB = planets[j];
      const separation = Math.abs(signedCircularDiffDeg(pA.longitude, pB.longitude));
      for (const asp of MAJOR_ASPECTS) {
        const orb = Math.abs(separation - asp.angle);
        if (orb <= asp.maxOrb) {
          aspects.push({
            planetA: pA.id,
            planetB: pB.id,
            type: asp.type,
            angle: asp.angle,
            orb: Number(orb.toFixed(2)),
          });
          break;
        }
      }
    }
  }
  return aspects;
}

function pushUniqueWarning(list: ChartWarning[], w: ChartWarning): void {
  if (!list.includes(w)) {
    list.push(w);
  }
}

export interface ComputeAstroChartOptions {
  houseSystem?: HouseSystem;
}

/**
 * Lập Bản Đồ Sao Phương Tây (Natal Chart):
 * - 10 thiên thể (Mặt Trời .. Diêm Vương), hỗ trợ nghịch hành.
 * - Khi có giờ sinh và địa điểm: tính Ascendant, MC và 12 Nhà (`whole-sign` mặc định hoặc `placidus`,
 *   tự động về `whole-sign` nếu |lat| > 66°).
 * - Khi thiếu giờ sinh (`time === null`): kiểm tra 00:00 và 23:59 giờ địa phương để phát hiện hành tinh
 *   đổi cung (`possibleSigns: [A, B]` và `ambiguous-sign-unknown-time`), đồng thời ẩn Rising và 12 Nhà.
 */
export function computeAstroChart(
  input: BirthInput,
  options?: ComputeAstroChartOptions
): AstroChart {
  const requestedHouseSystem: HouseSystem = options?.houseSystem ?? 'whole-sign';
  const calendar = input.calendar ?? 'solar';

  const solarDate: SolarDate =
    calendar === 'lunar'
      ? lunarToSolar({
          year: input.date.year,
          month: input.date.month,
          day: input.date.day,
          isLeapMonth: Boolean(input.isLeapMonth),
        })
      : (() => {
          validateSolarDate(input.date);
          return input.date;
        })();

  const resolvedTime = resolveSolarBirthToUtc({
    date: solarDate,
    time: input.time,
    tzOffsetMinutes: input.tzOffsetMinutes,
    place: input.place,
  });

  const warnings: ChartWarning[] = [...resolvedTime.warnings];
  const hasPlace = Boolean(
    input.place &&
      Number.isFinite(input.place.lat) &&
      Number.isFinite(input.place.lon)
  );

  let planets: PlanetPlacement[];
  let houses: HouseCusp[] | null = null;
  let ascendant: AstroChart['ascendant'] = null;
  let midheaven: AstroChart['midheaven'] = null;
  let houseSystem: HouseSystem | null = null;
  let highLatitudeFallback = false;

  if (resolvedTime.utcDate === null) {
    // Thiếu giờ sinh: tính tại 00:00, 12:00 (tham chiếu) và 23:59 giờ địa phương
    const startUtcRes = resolveSolarBirthToUtc({
      date: solarDate,
      time: { hour: 0, minute: 0 },
      tzOffsetMinutes: resolvedTime.tzOffsetMinutes,
      place: input.place,
    });
    const noonUtcRes = resolveSolarBirthToUtc({
      date: solarDate,
      time: { hour: 12, minute: 0 },
      tzOffsetMinutes: resolvedTime.tzOffsetMinutes,
      place: input.place,
    });
    const endUtcRes = resolveSolarBirthToUtc({
      date: solarDate,
      time: { hour: 23, minute: 59 },
      tzOffsetMinutes: resolvedTime.tzOffsetMinutes,
      place: input.place,
    });

    const startUtc = startUtcRes.utcDate!;
    const noonUtc = noonUtcRes.utcDate!;
    const endUtc = endUtcRes.utcDate!;

    let anySignChanged = false;
    planets = PLANET_IDS.map((planetId) => {
      const lonStart = getPlanetLongitudeAtUtc(planetId, startUtc);
      const lonNoon = getPlanetLongitudeAtUtc(planetId, noonUtc);
      const lonEnd = getPlanetLongitudeAtUtc(planetId, endUtc);

      const signStart = longitudeToSignInfo(lonStart).sign;
      const signNoonInfo = longitudeToSignInfo(lonNoon);
      const signEnd = longitudeToSignInfo(lonEnd).sign;

      let possibleSigns: [ZodiacSignId, ZodiacSignId] | undefined;
      if (signStart !== signEnd) {
        anySignChanged = true;
        possibleSigns = [signStart, signEnd];
      }

      return {
        id: planetId,
        longitude: lonNoon,
        sign: signNoonInfo.sign,
        degreeInSign: signNoonInfo.degreeInSign,
        isRetrograde: isPlanetRetrogradeAtUtc(planetId, noonUtc),
        house: null,
        ...(possibleSigns ? { possibleSigns } : {}),
      };
    });

    if (anySignChanged) {
      pushUniqueWarning(warnings, 'ambiguous-sign-unknown-time');
    }
  } else {
    const utcDate = resolvedTime.utcDate;

    if (hasPlace && input.place) {
      const angleResult = computeAnglesAndHouses({
        utcDate,
        lat: input.place.lat,
        lon: input.place.lon,
        requestedHouseSystem,
      });

      houseSystem = angleResult.houseSystem;
      highLatitudeFallback = angleResult.highLatitudeFallback;
      houses = angleResult.cusps;

      const ascInfo = longitudeToSignInfo(angleResult.ascendantLon);
      ascendant = {
        longitude: angleResult.ascendantLon,
        sign: ascInfo.sign,
        degreeInSign: ascInfo.degreeInSign,
      };

      const mcInfo = longitudeToSignInfo(angleResult.midheavenLon);
      midheaven = {
        longitude: angleResult.midheavenLon,
        sign: mcInfo.sign,
        degreeInSign: mcInfo.degreeInSign,
      };
    }

    planets = PLANET_IDS.map((planetId) => {
      const lon = getPlanetLongitudeAtUtc(planetId, utcDate);
      const signInfo = longitudeToSignInfo(lon);
      return {
        id: planetId,
        longitude: lon,
        sign: signInfo.sign,
        degreeInSign: signInfo.degreeInSign,
        isRetrograde: isPlanetRetrogradeAtUtc(planetId, utcDate),
        house: houses ? findHouseForLongitude(lon, houses) : null,
      };
    });
  }

  const aspects = computeMajorAspects(planets);

  return {
    utcDate: resolvedTime.utcDate,
    tzOffsetMinutes: resolvedTime.tzOffsetMinutes,
    houseSystem,
    requestedHouseSystem,
    highLatitudeFallback,
    ascendant,
    midheaven,
    houses,
    planets,
    aspects,
    warnings,
  };
}

export interface SynastryResult {
  score: number;
  summary: string;
  crossAspects: Array<{
    planetA: PlanetId;
    planetB: PlanetId;
    type: AstroAspect['type'];
    orb: number;
  }>;
}

/**
 * Đối chiếu tương hợp Synastry giữa hai bản đồ sao cá nhân.
 */
export function computeSynastryBetweenCharts(
  chartA: AstroChart,
  chartB: AstroChart
): SynastryResult {
  const crossAspects: SynastryResult['crossAspects'] = [];
  let harmonicBonus = 0;

  for (const pA of chartA.planets) {
    for (const pB of chartB.planets) {
      const separation = Math.abs(signedCircularDiffDeg(pA.longitude, pB.longitude));
      for (const asp of MAJOR_ASPECTS) {
        const orb = Math.abs(separation - asp.angle);
        if (orb <= asp.maxOrb - 1.5) {
          crossAspects.push({
            planetA: pA.id,
            planetB: pB.id,
            type: asp.type,
            orb: Number(orb.toFixed(2)),
          });

          if (asp.type === 'trine' || asp.type === 'sextile') {
            harmonicBonus += 4;
          } else if (asp.type === 'conjunction') {
            harmonicBonus += 3;
          } else {
            harmonicBonus -= 1;
          }
          break;
        }
      }
    }
  }

  const score = Math.max(54, Math.min(96, 72 + harmonicBonus));
  const summary =
    score >= 82
      ? 'Hai bản đồ sao tạo nhiều góc chiếu tam hợp và lục hợp hài hòa, hỗ trợ sự đồng cảm tự nhiên.'
      : score >= 70
        ? 'Sự giao thoa giữa hai bản đồ sao vừa có điểm nâng đỡ vừa có lực hút đối lập giúp hai bên trưởng thành.'
        : 'Nhiều góc vuông góc và đối xung đòi hỏi sự thấu hiểu ranh giới cá nhân và lắng nghe kiên nhẫn.';

  return {
    score,
    summary,
    crossAspects: crossAspects.slice(0, 14),
  };
}

export interface MoonPhaseEvent {
  quarter: 0 | 1 | 2 | 3;
  nameVi: string;
  utcIso: string;
}

export interface AstroCalendarMonthSnapshot {
  year: number;
  month: number;
  moonQuarters: MoonPhaseEvent[];
  midMonthMoonPhaseAngle: number;
  retrogradePlanetsMidMonth: PlanetId[];
  midMonthPlanets: Array<{
    id: PlanetId;
    sign: ZodiacSignId;
    degreeInSign: number;
    isRetrograde: boolean;
  }>;
}

const QUARTER_NAMES_VI = [
  'Trăng Mới (Sóc · 0°)',
  'Thượng Huyền (90°)',
  'Trăng Tròn (Vọng · 180°)',
  'Hạ Huyền (270°)',
] as const;

/**
 * Tạo dữ liệu Lịch Thiên Văn cho một tháng Dương lịch (pha Mặt Trăng, hành tinh nghịch hành).
 */
export function computeAstronomicalMonthSnapshot(
  year: number,
  month: number
): AstroCalendarMonthSnapshot {
  const days = daysInGregorianMonth(year, month);
  const startUtc = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
  const endUtcMs = Date.UTC(year, month - 1, days, 23, 59, 59);

  const moonQuarters: MoonPhaseEvent[] = [];
  let mq = SearchMoonQuarter(startUtc);
  while (mq.time.date.getTime() <= endUtcMs) {
    moonQuarters.push({
      quarter: mq.quarter as 0 | 1 | 2 | 3,
      nameVi: QUARTER_NAMES_VI[mq.quarter],
      utcIso: mq.time.date.toISOString(),
    });
    mq = SearchMoonQuarter(mq.time.AddDays(1));
  }

  const midUtc = new Date(Date.UTC(year, month - 1, 15, 12, 0, 0));
  const midMonthMoonPhaseAngle = MoonPhase(midUtc);

  const midMonthPlanets = PLANET_IDS.map((id) => {
    const lon = getPlanetLongitudeAtUtc(id, midUtc);
    const signInfo = longitudeToSignInfo(lon);
    return {
      id,
      sign: signInfo.sign,
      degreeInSign: signInfo.degreeInSign,
      isRetrograde: isPlanetRetrogradeAtUtc(id, midUtc),
    };
  });

  const retrogradePlanetsMidMonth = midMonthPlanets
    .filter((p) => p.isRetrograde)
    .map((p) => p.id);

  return {
    year,
    month,
    moonQuarters,
    midMonthMoonPhaseAngle,
    retrogradePlanetsMidMonth,
    midMonthPlanets,
  };
}
