export interface Jgd2011Zone {
  zone: number;
  epsg: number;
  code: string;
  name: string;
  region: string;
  prefectures: string[];
  lat0: number;
  lon0: number;
  lat0Dms: string;
  lon0Dms: string;
  proj4: string;
  label: string;
}

export const JGD2011_GEO_PROJ4 = "+proj=longlat +ellps=GRS80 +no_defs";

interface ZoneSeed {
  zone: number;
  epsg: number;
  region: string;
  prefectures: string[];
  lat0: number;
  lon0: number;
  lat0Dms: string;
  lon0Dms: string;
}

const ZONE_SEEDS: readonly ZoneSeed[] = [
  {
    zone: 1,
    epsg: 6669,
    region: "長崎・鹿児島の一部",
    prefectures: ["長崎県", "鹿児島県（離島部）"],
    lat0: 33.0,
    lon0: 129.5,
    lat0Dms: "33°00'00\"",
    lon0Dms: "129°30'00\"",
  },
  {
    zone: 2,
    epsg: 6670,
    region: "福岡・佐賀・熊本・大分・宮崎・鹿児島",
    prefectures: ["福岡県", "佐賀県", "熊本県", "大分県", "宮崎県", "鹿児島県"],
    lat0: 33.0,
    lon0: 131.0,
    lat0Dms: "33°00'00\"",
    lon0Dms: "131°00'00\"",
  },
  {
    zone: 3,
    epsg: 6671,
    region: "山口・島根・広島",
    prefectures: ["山口県", "島根県", "広島県"],
    lat0: 36.0,
    lon0: 132 + 10 / 60,
    lat0Dms: "36°00'00\"",
    lon0Dms: "132°10'00\"",
  },
  {
    zone: 4,
    epsg: 6672,
    region: "香川・愛媛・徳島・高知",
    prefectures: ["香川県", "愛媛県", "徳島県", "高知県"],
    lat0: 33.0,
    lon0: 133.5,
    lat0Dms: "33°00'00\"",
    lon0Dms: "133°30'00\"",
  },
  {
    zone: 5,
    epsg: 6673,
    region: "兵庫・鳥取・岡山",
    prefectures: ["兵庫県", "鳥取県", "岡山県"],
    lat0: 36.0,
    lon0: 134 + 20 / 60,
    lat0Dms: "36°00'00\"",
    lon0Dms: "134°20'00\"",
  },
  {
    zone: 6,
    epsg: 6674,
    region: "京都・大阪・福井・滋賀・三重・奈良・和歌山",
    prefectures: ["京都府", "大阪府", "福井県", "滋賀県", "三重県", "奈良県", "和歌山県"],
    lat0: 36.0,
    lon0: 136.0,
    lat0Dms: "36°00'00\"",
    lon0Dms: "136°00'00\"",
  },
  {
    zone: 7,
    epsg: 6675,
    region: "石川・富山・岐阜・愛知",
    prefectures: ["石川県", "富山県", "岐阜県", "愛知県"],
    lat0: 36.0,
    lon0: 137 + 10 / 60,
    lat0Dms: "36°00'00\"",
    lon0Dms: "137°10'00\"",
  },
  {
    zone: 8,
    epsg: 6676,
    region: "新潟・長野・山梨・静岡",
    prefectures: ["新潟県", "長野県", "山梨県", "静岡県"],
    lat0: 36.0,
    lon0: 138.5,
    lat0Dms: "36°00'00\"",
    lon0Dms: "138°30'00\"",
  },
  {
    zone: 9,
    epsg: 6677,
    region: "東京・福島・栃木・茨城・埼玉・千葉・群馬・神奈川",
    prefectures: [
      "東京都",
      "福島県",
      "栃木県",
      "茨城県",
      "埼玉県",
      "千葉県",
      "群馬県",
      "神奈川県",
    ],
    lat0: 36.0,
    lon0: 139 + 50 / 60,
    lat0Dms: "36°00'00\"",
    lon0Dms: "139°50'00\"",
  },
  {
    zone: 10,
    epsg: 6678,
    region: "青森・秋田・山形・岩手・宮城",
    prefectures: ["青森県", "秋田県", "山形県", "岩手県", "宮城県"],
    lat0: 40.0,
    lon0: 140 + 50 / 60,
    lat0Dms: "40°00'00\"",
    lon0Dms: "140°50'00\"",
  },
  {
    zone: 11,
    epsg: 6679,
    region: "北海道（小樽・函館・室蘭など西部）",
    prefectures: ["北海道（西部）"],
    lat0: 44.0,
    lon0: 140.25,
    lat0Dms: "44°00'00\"",
    lon0Dms: "140°15'00\"",
  },
  {
    zone: 12,
    epsg: 6680,
    region: "北海道（札幌・旭川・稚内・帯広など中部）",
    prefectures: ["北海道（中部）"],
    lat0: 44.0,
    lon0: 142.25,
    lat0Dms: "44°00'00\"",
    lon0Dms: "142°15'00\"",
  },
  {
    zone: 13,
    epsg: 6681,
    region: "北海道（北見・網走・釧路・根室など東部）",
    prefectures: ["北海道（東部）"],
    lat0: 44.0,
    lon0: 144.25,
    lat0Dms: "44°00'00\"",
    lon0Dms: "144°15'00\"",
  },
  {
    zone: 14,
    epsg: 6682,
    region: "東京（小笠原諸島など）",
    prefectures: ["東京都（小笠原諸島）"],
    lat0: 26.0,
    lon0: 142.0,
    lat0Dms: "26°00'00\"",
    lon0Dms: "142°00'00\"",
  },
  {
    zone: 15,
    epsg: 6683,
    region: "沖縄（本島・大東諸島など）",
    prefectures: ["沖縄県（本島周辺）"],
    lat0: 26.0,
    lon0: 127.5,
    lat0Dms: "26°00'00\"",
    lon0Dms: "127°30'00\"",
  },
  {
    zone: 16,
    epsg: 6684,
    region: "沖縄（宮古・八重山諸島）",
    prefectures: ["沖縄県（宮古・八重山）"],
    lat0: 26.0,
    lon0: 124.0,
    lat0Dms: "26°00'00\"",
    lon0Dms: "124°00'00\"",
  },
  {
    zone: 17,
    epsg: 6685,
    region: "沖縄（北大東・南大東など東部海域）",
    prefectures: ["沖縄県（大東諸島）"],
    lat0: 26.0,
    lon0: 131.0,
    lat0Dms: "26°00'00\"",
    lon0Dms: "131°00'00\"",
  },
  {
    zone: 18,
    epsg: 6686,
    region: "東京（沖ノ鳥島）",
    prefectures: ["東京都（沖ノ鳥島）"],
    lat0: 20.0,
    lon0: 136.0,
    lat0Dms: "20°00'00\"",
    lon0Dms: "136°00'00\"",
  },
  {
    zone: 19,
    epsg: 6687,
    region: "東京（南鳥島）",
    prefectures: ["東京都（南鳥島）"],
    lat0: 26.0,
    lon0: 154.0,
    lat0Dms: "26°00'00\"",
    lon0Dms: "154°00'00\"",
  },
];

function buildProj4String(lat0: number, lon0: number): string {
  return `+proj=tmerc +lat_0=${lat0} +lon_0=${lon0} +k=0.9999 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs`;
}

export const JGD2011_ZONES: readonly Jgd2011Zone[] = ZONE_SEEDS.map((seed) => {
  const name = `第${seed.zone}系`;
  const code = `EPSG:${seed.epsg}`;
  return {
    ...seed,
    name,
    code,
    proj4: buildProj4String(seed.lat0, seed.lon0),
    label: `${name} (${code})：${seed.region}`,
  };
});

export function getZoneByNumber(zoneNumber: number): Jgd2011Zone {
  const found = JGD2011_ZONES.find((z) => z.zone === zoneNumber);
  if (!found) {
    throw new Error(`未対応の座標系番号です: ${zoneNumber}（1〜19を指定してください）`);
  }
  return found;
}

export function getZoneByEpsg(epsg: number): Jgd2011Zone | undefined {
  return JGD2011_ZONES.find((z) => z.epsg === epsg);
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371.0088;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * 中心緯度経度から最寄りのJGD2011平面直角座標系（第1〜19系）を推定する。
 */
export function estimateZoneFromLatLon(
  lat: number,
  lon: number
): { zone: Jgd2011Zone; distanceKm: number } {
  let best = JGD2011_ZONES[8]; // default Zone 9
  let minDistance = Number.POSITIVE_INFINITY;

  for (const zone of JGD2011_ZONES) {
    const dist = haversineDistanceKm(lat, lon, zone.lat0, zone.lon0);
    if (dist < minDistance) {
      minDistance = dist;
      best = zone;
    }
  }

  return { zone: best, distanceKm: minDistance };
}
