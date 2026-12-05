import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { PUSH_NOTIFICATION_PORT } from '../notifications/application/push-notification.port';
import { getDatabaseUrl } from '../../common/database-url';
import { CHECK_RECOMMENDATION_CREDIT_USE_CASE } from '../credits/application/ports/in/check-recommendation-credit.use-case';
import { CONSUME_RECOMMENDATION_CREDIT_USE_CASE } from '../credits/application/ports/in/consume-recommendation-credit.use-case';
import { GET_CREDIT_BALANCE_USE_CASE } from '../credits/application/ports/in/get-credit-balance.use-case';
import { CreditsModule } from '../credits/credits.module';
import { LIST_EVENTS_USE_CASE } from '../events/application/ports/in/list-events.use-case';
import { EventsModule } from '../events/events.module';
import { GET_CURRENT_USER_USE_CASE } from '../users/application/ports/in/get-current-user.use-case';
import { UsersModule } from '../users/users.module';
import { SHARED_RESULT_LIMIT } from './domain/rule-based-recommender';
import { RecommendationsController } from './adapters/in/recommendations.controller';
import { InProcessRecommendationJobDispatcher } from './adapters/out/in-process-recommendation-job.dispatcher';
import { InMemoryRecommendationSessionRepository } from './adapters/out/in-memory-recommendation-session.repository';
import { OpenAiRecommendationEngineAdapter } from './adapters/out/openai-recommendation-engine.adapter';
import { PrismaRecommendationSessionRepository } from './adapters/out/prisma-recommendation-session.repository';
import { RuleBasedRecommendationEngineAdapter } from './adapters/out/rule-based-recommendation-engine.adapter';
import { VercelWaitUntilRecommendationJobDispatcher } from './adapters/out/vercel-wait-until-recommendation-job.dispatcher';
import { CREATE_RECOMMENDATION_SESSION_USE_CASE } from './application/ports/in/create-recommendation-session.use-case';
import { GET_RECOMMENDATION_SESSION_USE_CASE } from './application/ports/in/get-recommendation-session.use-case';
import { LIST_RECOMMENDATION_SESSIONS_USE_CASE } from './application/ports/in/list-recommendation-sessions.use-case';
import { RECOMMENDATION_ENGINE_PORT } from './application/ports/out/recommendation-engine.port';
import { RECOMMENDATION_JOB_DISPATCHER_PORT } from './application/ports/out/recommendation-job-dispatcher.port';
import { RECOMMENDATION_SESSION_REPOSITORY_PORT } from './application/ports/out/recommendation-session-repository.port';
import { RecommendationJobProcessor } from './application/services/recommendation-job.processor';
import { RecommendationSessionService } from './application/services/recommendation-session.service';

@Module({
  imports: [UsersModule, EventsModule, CreditsModule, NotificationsModule],
  controllers: [RecommendationsController],
  providers: [
    {
      provide: RECOMMENDATION_SESSION_REPOSITORY_PORT,
      useClass: getDatabaseUrl()
        ? PrismaRecommendationSessionRepository
        : InMemoryRecommendationSessionRepository,
    },
    {
      provide: RECOMMENDATION_ENGINE_PORT,
      useFactory: () => {
        if (process.env.BABYROO_RECOMMENDATION_ENGINE === 'openai') {
          return new OpenAiRecommendationEngineAdapter({
            apiKey: process.env.OPENAI_API_KEY ?? 'replace-me-openai-api-key',
            model: process.env.OPENAI_RECOMMENDATION_MODEL ?? 'gpt-5-mini',
            maxCandidates: Number(process.env.OPENAI_RECOMMENDATION_MAX_CANDIDATES ?? 20),
            maxResults: SHARED_RESULT_LIMIT,
            timeoutMs: Number(process.env.OPENAI_RECOMMENDATION_TIMEOUT_MS ?? 120000),
          });
        }

        return new RuleBasedRecommendationEngineAdapter();
      },
    },
    {
      provide: RecommendationJobProcessor,
      useFactory: (
        repository,
        listEventsUseCase,
        consumeRecommendationCreditUseCase,
        recommendationEngine,
        notifications,
      ) =>
        new RecommendationJobProcessor(
          repository,
          listEventsUseCase,
          consumeRecommendationCreditUseCase,
          recommendationEngine,
          notifications,
        ),
      inject: [
        RECOMMENDATION_SESSION_REPOSITORY_PORT,
        LIST_EVENTS_USE_CASE,
        CONSUME_RECOMMENDATION_CREDIT_USE_CASE,
        RECOMMENDATION_ENGINE_PORT,
        PUSH_NOTIFICATION_PORT,
      ],
    },
    {
      provide: RECOMMENDATION_JOB_DISPATCHER_PORT,
      useFactory: (processor: RecommendationJobProcessor) =>
        process.env.VERCEL
          ? new VercelWaitUntilRecommendationJobDispatcher(processor)
          : new InProcessRecommendationJobDispatcher(processor),
      inject: [RecommendationJobProcessor],
    },
    {
      provide: RecommendationSessionService,
      useFactory: (
        repository,
        getCurrentUserUseCase,
        checkRecommendationCreditUseCase,
        recommendationJobDispatcher,
        balances,
      ) =>
        new RecommendationSessionService(
          repository,
          getCurrentUserUseCase,
          checkRecommendationCreditUseCase,
          recommendationJobDispatcher,
          balances,
        ),
      inject: [
        RECOMMENDATION_SESSION_REPOSITORY_PORT,
        GET_CURRENT_USER_USE_CASE,
        CHECK_RECOMMENDATION_CREDIT_USE_CASE,
        RECOMMENDATION_JOB_DISPATCHER_PORT,
        GET_CREDIT_BALANCE_USE_CASE,
      ],
    },
    {
      provide: CREATE_RECOMMENDATION_SESSION_USE_CASE,
      useExisting: RecommendationSessionService,
    },
    {
      provide: LIST_RECOMMENDATION_SESSIONS_USE_CASE,
      useExisting: RecommendationSessionService,
    },
    {
      provide: GET_RECOMMENDATION_SESSION_USE_CASE,
      useExisting: RecommendationSessionService,
    },
  ],
})
export class RecommendationsModule {}
