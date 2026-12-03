import { Controller, Get, Header, Inject, Param, Query } from '@nestjs/common';
import {
  COUNT_EVENTS_USE_CASE,
  CountEventsUseCase,
} from '../../application/ports/in/count-events.use-case';
import {
  GET_EVENT_DETAIL_USE_CASE,
  GetEventDetailUseCase,
} from '../../application/ports/in/get-event-detail.use-case';
import {
  LIST_EVENTS_USE_CASE,
  ListEventsUseCase,
} from '../../application/ports/in/list-events.use-case';
import { BabyrooEvent, EventListQuery } from '../../domain/event.entity';

@Controller('events')
export class EventsController {
  constructor(
    @Inject(LIST_EVENTS_USE_CASE)
    private readonly listEventsUseCase: ListEventsUseCase,
    @Inject(COUNT_EVENTS_USE_CASE)
    private readonly countEventsUseCase: CountEventsUseCase,
    @Inject(GET_EVENT_DETAIL_USE_CASE)
    private readonly getEventDetailUseCase: GetEventDetailUseCase,
  ) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  async list(@Query() query: EventListQuery) {
    const result = await this.listEventsUseCase.list(query);
    if (query.eligibilityVersion === '2') return result;
    return { ...result, events: result.events.map(event => legacyEvent(event, false)) };
  }

  @Get('count')
  @Header('Cache-Control', 'private, no-store')
  count(@Query() query: EventListQuery) {
    return this.countEventsUseCase.count(query);
  }

  @Get(':id')
  async getById(@Param('id') id: string, @Query('eligibilityVersion') version?: string) {
    const event = await this.getEventDetailUseCase.getById(id);
    return version === '2' ? event : legacyEvent(event, true);
  }
}

function legacyEvent(event: BabyrooEvent, detail: boolean): BabyrooEvent {
  if (event.ageYearBasis === 'international' || (event.ageYearMin == null && event.ageYearMax == null)) return event;
  const { ageYearBasis, ageYearMin, ageYearMax, ...safe } = event;
  if (!detail) return safe;
  const prefix = ageYearBasis === 'korean_counting' ? '세는나이 ' :
    ageYearBasis === 'calendar_year' ? '연 나이 ' : '';
  const requirement = ageYearMin == null ? `${ageYearMax}세 이하` :
    ageYearMax == null ? `${ageYearMin}세 이상` :
    ageYearMin === ageYearMax ? `${ageYearMin}세` : `${ageYearMin}~${ageYearMax}세`;
  const caution = prefix ? '' : ' · 나이 기준 확인 필요';
  return { ...safe, summary: `참여 대상: ${prefix}${requirement}${caution}\n\n${safe.summary}` };
}
