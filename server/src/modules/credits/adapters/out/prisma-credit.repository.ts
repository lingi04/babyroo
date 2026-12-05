import { DEFAULT_STARTING_CREDITS } from '../../domain/credit-pricing';
import { Injectable } from '@nestjs/common';
import { ApplicationError } from '../../../../common/application-error';
import { createId } from '../../../../common/id';
import { getPrismaClient } from '../../../../common/prisma-client';
import {
  GooglePlayPurchase as PrismaGooglePlayPurchase,
  CreditLedgerEntry as PrismaCreditLedgerEntry,
  Prisma,
} from '../../../../generated/prisma/client';
import { CreditRepositoryPort } from '../../application/ports/out/credit-repository.port';
import {
  CreditBalance,
  CreditLedgerEntry,
  GooglePlayPurchaseRecord,
  GooglePlayPurchaseRecordInput,
} from '../../domain/credit.entity';

@Injectable()
export class PrismaCreditRepository implements CreditRepositoryPort {
  private readonly prisma = getPrismaClient();

  private readonly defaultStartingCredits = Number(
    process.env.DEFAULT_RECOMMENDATION_CREDITS ?? DEFAULT_STARTING_CREDITS,
  );

  async getBalance(userId: string): Promise<CreditBalance> {
    const account = await this.prisma.$transaction(tx => this.ensureAccount(userId, tx));

    return {
      userId,
      available: account.available,
    };
  }

  async grant(
    userId: string,
    amount: number,
    reason: string,
    metadata?: Record<string, unknown>,
  ): Promise<{ balance: CreditBalance; ledgerEntry: CreditLedgerEntry }> {
    return this.prisma.$transaction(async tx => {
      await this.ensureAccount(userId, tx);
      const [account, ledgerEntry] = await Promise.all([
        tx.creditAccount.update({
          where: { userId },
          data: {
            available: {
              increment: amount,
            },
          },
        }),
        tx.creditLedgerEntry.create({
          data: {
            id: createId('credit'),
            userId,
            amount,
            reason,
            metadata: metadata as Prisma.InputJsonValue,
          },
        }),
      ]);

      return {
        balance: {
          userId,
          available: account.available,
        },
        ledgerEntry: this.toDomainLedgerEntry(ledgerEntry),
      };
    });
  }

  async consume(
    userId: string,
    amount: number,
    reason: string,
  ): Promise<CreditBalance> {
    return this.prisma.$transaction(async tx => {
      await this.ensureAccount(userId, tx);
      return debitCreditAccount(tx, userId, amount, reason);
    });
  }

  async listLedger(userId: string): Promise<CreditLedgerEntry[]> {
    await this.prisma.$transaction(tx => this.ensureAccount(userId, tx));
    const entries = await this.prisma.creditLedgerEntry.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return entries.map(entry => this.toDomainLedgerEntry(entry));
  }

  async findGooglePlayPurchaseByToken(
    purchaseToken: string,
  ): Promise<GooglePlayPurchaseRecord | null> {
    const purchase = await this.prisma.googlePlayPurchase.findUnique({
      where: { purchaseToken },
    });

    return purchase ? this.toDomainGooglePlayPurchase(purchase) : null;
  }

  async recordGooglePlayPurchase(input: GooglePlayPurchaseRecordInput): Promise<{
    balance: CreditBalance;
    ledgerEntry: CreditLedgerEntry;
    purchase: GooglePlayPurchaseRecord;
  }> {
    return this.prisma.$transaction(async tx => {
      const existingPurchase = await tx.googlePlayPurchase.findUnique({
        where: { purchaseToken: input.purchaseToken },
      });

      if (existingPurchase) {
        if (existingPurchase.userId !== input.userId) {
          throw new ApplicationError(
            'GOOGLE_PLAY_PURCHASE_ALREADY_CREDITED',
            'Purchase belongs to another user',
            409,
          );
        }
        const [account, ledgerEntry] = await Promise.all([
          this.ensureAccount(existingPurchase.userId, tx),
          tx.creditLedgerEntry.findUniqueOrThrow({
            where: { id: existingPurchase.creditedLedgerEntryId },
          }),
        ]);

        return {
          balance: {
            userId: existingPurchase.userId,
            available: account.available,
          },
          ledgerEntry: this.toDomainLedgerEntry(ledgerEntry),
          purchase: this.toDomainGooglePlayPurchase(existingPurchase),
        };
      }

      await this.ensureAccount(input.userId, tx);
      const ledgerEntry = await tx.creditLedgerEntry.create({
        data: {
          id: createId('credit'),
          userId: input.userId,
          amount: input.credits,
          reason: 'google_play_credit_purchase',
          metadata: input.ledgerMetadata as Prisma.InputJsonValue,
        },
      });
      const [account, purchase] = await Promise.all([
        tx.creditAccount.update({
          where: { userId: input.userId },
          data: {
            available: {
              increment: input.credits,
            },
          },
        }),
        tx.googlePlayPurchase.create({
          data: {
            id: createId('gplay'),
            userId: input.userId,
            productId: input.productId,
            packageName: input.packageName,
            purchaseToken: input.purchaseToken,
            orderId: input.orderId,
            purchaseState: input.purchaseState,
            consumptionState: input.consumptionState,
            acknowledgementState: input.acknowledgementState,
            credits: input.credits,
            creditedLedgerEntryId: ledgerEntry.id,
            rawResponse: input.rawResponse as Prisma.InputJsonValue,
          },
        }),
      ]);

      return {
        balance: {
          userId: input.userId,
          available: account.available,
        },
        ledgerEntry: this.toDomainLedgerEntry(ledgerEntry),
        purchase: this.toDomainGooglePlayPurchase(purchase),
      };
    });
  }

  private async ensureAccount(
    userId: string,
    tx: Prisma.TransactionClient,
  ) {
    const existingAccount = await tx.creditAccount.findUnique({
      where: { userId },
    });

    if (existingAccount) {
      return existingAccount;
    }

    const { count } = await tx.creditAccount.createMany({
      skipDuplicates: true,
      data: {
        userId,
        available: this.defaultStartingCredits,
      },
    });

    if (count && this.defaultStartingCredits > 0) {
      await tx.creditLedgerEntry.create({
        data: {
          id: createId('credit'),
          userId,
          amount: this.defaultStartingCredits,
          reason: 'starting_credits',
        },
      });
    }

    return tx.creditAccount.findUniqueOrThrow({ where: { userId } });
  }

  private toDomainLedgerEntry(
    entry: PrismaCreditLedgerEntry,
  ): CreditLedgerEntry {
    return {
      id: entry.id,
      userId: entry.userId,
      amount: entry.amount,
      reason: entry.reason,
      metadata: entry.metadata as Record<string, unknown> | undefined,
      createdAt: entry.createdAt.toISOString(),
    };
  }

  private toDomainGooglePlayPurchase(
    purchase: PrismaGooglePlayPurchase,
  ): GooglePlayPurchaseRecord {
    return {
      id: purchase.id,
      userId: purchase.userId,
      productId: purchase.productId,
      packageName: purchase.packageName,
      purchaseToken: purchase.purchaseToken,
      orderId: purchase.orderId ?? undefined,
      purchaseState: purchase.purchaseState ?? undefined,
      consumptionState: purchase.consumptionState ?? undefined,
      acknowledgementState: purchase.acknowledgementState ?? undefined,
      credits: purchase.credits,
      creditedLedgerEntryId: purchase.creditedLedgerEntryId,
      createdAt: purchase.createdAt.toISOString(),
    };
  }
}

export async function debitCreditAccount(
  tx: Prisma.TransactionClient,
  userId: string,
  amount: number,
  reason: string,
  metadata?: Prisma.InputJsonObject,
): Promise<CreditBalance> {
  const account = await tx.creditAccount.updateManyAndReturn({
    where: { userId, available: { gte: amount } },
    data: { available: { decrement: amount } },
  });
  if (account.length === 0) {
    throw new ApplicationError('INSUFFICIENT_CREDITS', 'Not enough credits', 402);
  }

  await tx.creditLedgerEntry.create({
    data: { id: createId('credit'), userId, amount: -amount, reason, metadata },
  });
  return { userId, available: account[0].available };
}
