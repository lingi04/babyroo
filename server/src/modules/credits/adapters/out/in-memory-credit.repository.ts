import { DEFAULT_STARTING_CREDITS } from '../../domain/credit-pricing';
import { Injectable } from '@nestjs/common';
import { ApplicationError } from '../../../../common/application-error';
import { createId } from '../../../../common/id';
import { CreditRepositoryPort } from '../../application/ports/out/credit-repository.port';
import {
  CreditBalance,
  CreditLedgerEntry,
  GooglePlayPurchaseRecord,
  GooglePlayPurchaseRecordInput,
} from '../../domain/credit.entity';

@Injectable()
export class InMemoryCreditRepository implements CreditRepositoryPort {
  private readonly balances = new Map<string, number>();
  private readonly ledger: CreditLedgerEntry[] = [];
  private readonly googlePlayPurchases = new Map<string, GooglePlayPurchaseRecord>();
  private readonly defaultStartingCredits = Number(process.env.DEFAULT_RECOMMENDATION_CREDITS ?? DEFAULT_STARTING_CREDITS);

  async getBalance(userId: string): Promise<CreditBalance> {
    return this.ensureBalance(userId);
  }

  private ensureBalance(userId: string): CreditBalance {
    if (!this.balances.has(userId)) {
      this.balances.set(userId, this.defaultStartingCredits);
      this.ledger.push({
        id: createId('credit'),
        userId,
        amount: this.defaultStartingCredits,
        reason: 'starting_credits',
        createdAt: new Date().toISOString(),
      });
    }
    return { userId, available: this.balances.get(userId) ?? 0 };
  }

  async grant(
    userId: string,
    amount: number,
    reason: string,
    metadata?: Record<string, unknown>,
  ): Promise<{ balance: CreditBalance; ledgerEntry: CreditLedgerEntry }> {
    const balance = this.ensureBalance(userId);
    const next = balance.available + amount;
    const ledgerEntry = {
      id: createId('credit'),
      userId,
      amount,
      reason,
      metadata,
      createdAt: new Date().toISOString(),
    };

    this.balances.set(userId, next);
    this.ledger.push(ledgerEntry);

    return {
      balance: { userId, available: next },
      ledgerEntry,
    };
  }

  reserve(userId: string, amount: number) {
    const balance = this.ensureBalance(userId);
    if (balance.available < amount) throw new ApplicationError('INSUFFICIENT_CREDITS', 'Not enough credits', 402);
    this.balances.set(userId, balance.available - amount);
  }

  finishReservation(userId: string, amount: number, success: boolean, sessionId: string) {
    if (success) {
      this.ledger.push({ id: createId('credit'), userId, amount: -amount, reason: 'recommendation_session',
        metadata: { recommendationSessionId: sessionId }, createdAt: new Date().toISOString() });
    } else {
      this.balances.set(userId, this.ensureBalance(userId).available + amount);
    }
  }

  async consume(userId: string, amount: number, reason: string): Promise<CreditBalance> {
    return this.debit(userId, amount, reason);
  }

  debit(userId: string, amount: number, reason: string, metadata?: Record<string, unknown>): CreditBalance {
    const balance = this.ensureBalance(userId);
    if (balance.available < amount) {
      throw new ApplicationError(
        'INSUFFICIENT_CREDITS',
        'Not enough recommendation credits',
        402,
      );
    }
    const next = balance.available - amount;
    this.balances.set(userId, next);
    this.ledger.push({
      id: createId('credit'),
      userId,
      amount: -amount,
      reason,
      metadata,
      createdAt: new Date().toISOString(),
    });
    return { userId, available: next };
  }

  async listLedger(userId: string): Promise<CreditLedgerEntry[]> {
    return this.ledger
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findGooglePlayPurchaseByToken(
    purchaseToken: string,
  ): Promise<GooglePlayPurchaseRecord | null> {
    return this.googlePlayPurchases.get(purchaseToken) ?? null;
  }

  async recordGooglePlayPurchase(input: GooglePlayPurchaseRecordInput): Promise<{
    balance: CreditBalance;
    ledgerEntry: CreditLedgerEntry;
    purchase: GooglePlayPurchaseRecord;
  }> {
    const previous = this.pendingPurchases.get(input.purchaseToken);
    if (previous) {
      const result = await previous;
      if (result.purchase.userId !== input.userId) {
        throw new ApplicationError(
          'GOOGLE_PLAY_PURCHASE_ALREADY_CREDITED',
          'Purchase belongs to another user',
          409,
        );
      }
      return result;
    }
    const pending = this.recordPurchase(input);
    this.pendingPurchases.set(input.purchaseToken, pending);
    try {
      return await pending;
    } finally {
      this.pendingPurchases.delete(input.purchaseToken);
    }
  }

  private readonly pendingPurchases = new Map<
    string,
    Promise<{
      balance: CreditBalance;
      ledgerEntry: CreditLedgerEntry;
      purchase: GooglePlayPurchaseRecord;
    }>
  >();

  private async recordPurchase(input: GooglePlayPurchaseRecordInput) {
    const existingPurchase = await this.findGooglePlayPurchaseByToken(
      input.purchaseToken,
    );

    if (existingPurchase) {
      if (existingPurchase.userId !== input.userId) {
        throw new ApplicationError(
          'GOOGLE_PLAY_PURCHASE_ALREADY_CREDITED',
          'Purchase belongs to another user',
          409,
        );
      }
      const balance = this.ensureBalance(existingPurchase.userId);
      const ledgerEntry =
        this.ledger.find(entry => entry.id === existingPurchase.creditedLedgerEntryId) ??
        this.ledger[0];

      return {
        balance,
        ledgerEntry,
        purchase: existingPurchase,
      };
    }

    const { balance, ledgerEntry } = await this.grant(
      input.userId,
      input.credits,
      'google_play_credit_purchase',
      input.ledgerMetadata,
    );
    const purchase: GooglePlayPurchaseRecord = {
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
      createdAt: new Date().toISOString(),
    };

    this.googlePlayPurchases.set(input.purchaseToken, purchase);

    return {
      balance,
      ledgerEntry,
      purchase,
    };
  }
}
