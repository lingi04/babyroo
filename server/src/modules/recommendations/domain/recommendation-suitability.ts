import type { BabyrooEvent } from '../../events/domain/event.entity';

export function outingType(event: BabyrooEvent): string {
  const name = event.title + ' ' + event.venueName;
  if (event.source === 'seoul_kids_cafe' || /서울형\s*키즈카페/.test(name)) return 'seoul_kids_cafe';
  if (/아쿠아리움|수족관|aquarium/i.test(name)) return 'aquarium';
  if (/어린이\s*박물관|서울상상나라/.test(name)) return 'children_museum';
  if (/키즈\s*카페/.test(name)) return 'kids_cafe';
  if (/실내\s*놀이터|놀이\s*공간/.test(name)) return 'indoor_playground';
  if (/동물원|동물\s*농장/.test(name)) return 'zoo';
  if (/식물원|수목원/.test(name)) return 'botanical_garden';
  if (/도서관/.test(name)) return 'library';
  if (/과학관/.test(name)) return 'science_museum';
  if (/박물관|기념관/.test(name)) return 'museum';
  if (/미술관|갤러리/.test(name)) return 'art_gallery';
  if (/물놀이터|워터파크/.test(name)) return 'water_park';
  if (/놀이터|어린이공원/.test(name)) return 'playground';
  if (/뮤지컬/.test(name)) return 'musical';
  if (/인형극/.test(name)) return 'puppet_show';
  return event.category;
}

/** Only interpret explicit numeric activity recommendations stated by the venue. */
export function activityAgeBounds(event: BabyrooEvent): { min?: number; max?: number } {
  const lower: number[] = [];
  const upper: number[] = [];
  for (const source of [event.summary, ...(event.visitNotes ?? [])]) {
    // Convert a labeled numeric recommendation into the same form as prose.
    const text = source.replace(
      /권장\s*(?:관람\s*|이용\s*|참여\s*)?(?:연령|나이)\s*(?:은|는|[:：])?\s*((?:만\s*)?\d{1,3}\s*(?:개월\s*)?(?:[~～–-]\s*\d{1,3}\s*개월|(?:개월|세)\s*(?:이상|이하)))/g,
      '$1 권장',
    );
    for (const match of text.matchAll(/(?:(만)\s*)?(\d{1,3})\s*(개월|세)\s*(이상|이하)\s*(?:아이|아동|어린이|유아)?\s*(?:에게\s*)?(?:관람을?\s*|이용을?\s*|참여를?\s*)?권장/g)) {
      const [, international, count, unit, direction] = match;
      if (unit === '세' && !international) continue;
      const minimum = Number(count) * (unit === '세' ? 12 : 1);
      if (direction === '이상') lower.push(minimum);
      else upper.push(minimum + (unit === '세' ? 11 : 0));
    }
    for (const match of text.matchAll(/(\d{1,3})\s*(?:개월\s*)?[~～–-]\s*(\d{1,3})\s*개월\s*(?:아이|아동|어린이|유아)?\s*(?:에게\s*)?(?:관람을?\s*|이용을?\s*|참여를?\s*)?권장/g)) {
      lower.push(Number(match[1]));
      upper.push(Number(match[2]));
    }
  }
  return { min: lower.length ? Math.max(...lower) : undefined, max: upper.length ? Math.min(...upper) : undefined };
}
