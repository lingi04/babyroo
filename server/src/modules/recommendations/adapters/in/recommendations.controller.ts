import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Inject,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../../../common/auth.guard';
import { CurrentUser, RequestUser } from '../../../../common/current-user.decorator';
import {
  CREATE_RECOMMENDATION_SESSION_USE_CASE,
  CreateRecommendationSessionUseCase,
} from '../../application/ports/in/create-recommendation-session.use-case';
import {
  GET_RECOMMENDATION_SESSION_USE_CASE,
  GetRecommendationSessionUseCase,
} from '../../application/ports/in/get-recommendation-session.use-case';
import {
  LIST_RECOMMENDATION_SESSIONS_USE_CASE,
  ListRecommendationSessionsUseCase,
} from '../../application/ports/in/list-recommendation-sessions.use-case';
import { RecommendationSessionService } from '../../application/services/recommendation-session.service';
import { publicRecommendationSession } from '../../domain/recommendation-unlock';
import { CreateRecommendationSessionInput } from '../../domain/recommendation.entity';

@Controller('recommendation-sessions')
@UseGuards(AuthGuard)
export class RecommendationsController {
  constructor(
    @Inject(CREATE_RECOMMENDATION_SESSION_USE_CASE)
    private readonly createRecommendationSessionUseCase: CreateRecommendationSessionUseCase,
    @Inject(LIST_RECOMMENDATION_SESSIONS_USE_CASE)
    private readonly listRecommendationSessionsUseCase: ListRecommendationSessionsUseCase,
    @Inject(GET_RECOMMENDATION_SESSION_USE_CASE)
    private readonly getRecommendationSessionUseCase: GetRecommendationSessionUseCase,
    private readonly sessions: RecommendationSessionService,
  ) {}

  @Post()
  @HttpCode(204)
  async createSession(
    @CurrentUser() user: RequestUser,
    @Body() body: CreateRecommendationSessionInput,
    @Res({ passthrough: true })
    response: { setHeader(name: string, value: string): void },
  ) {
    const session = await this.createRecommendationSessionUseCase.createSession(user.id, body);
    response.setHeader('X-Recommendation-Session-Id', session.id);
  }

  @Get()
  @Header('Cache-Control', 'private, no-store')
  async listSessions(@CurrentUser() user: RequestUser) {
    const sessions = await this.listRecommendationSessionsUseCase.listSessions(user.id);
    return sessions.map(publicRecommendationSession);
  }

  @Get('pricing')
  pricing(@CurrentUser() user: RequestUser) {
    return this.createRecommendationSessionUseCase.pricing(user.id);
  }

  @Get(':sessionId')
  @Header('Cache-Control', 'private, no-store')
  async getSession(@CurrentUser() user: RequestUser, @Param('sessionId') sessionId: string) {
    return publicRecommendationSession(await this.getRecommendationSessionUseCase.getSession(user.id, sessionId));
  }

  @Post(':sessionId/unlock')
  @HttpCode(200)
  @Header('Cache-Control', 'private, no-store')
  async unlock(@CurrentUser() user: RequestUser, @Param('sessionId') sessionId: string) {
    return publicRecommendationSession(await this.sessions.unlock(user.id, sessionId));
  }
}
