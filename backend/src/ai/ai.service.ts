import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { TransactionType } from '../transactions/enums';

export interface MlPrediction {
  fraudProbability: number;
  isFraud: boolean;
  shapValues: Record<string, number>;
  topFeatures: { feature: string; shap_value: number; feature_value: number }[];
}

interface PredictResponse {
  fraud_probability: number;
  is_fraud: boolean;
  shap_values: Record<string, number>;
  top_features: { feature: string; shap_value: number; feature_value: number }[];
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly aiUrl: string;

  constructor(private readonly config: ConfigService) {
    this.aiUrl = this.config.get<string>('aiService.url') || 'http://localhost:8000';
  }

  async predict(params: {
    transactionId: string;
    amount: number;
    transactionType: TransactionType;
    senderBalanceBefore: number;
    senderBalanceAfter: number;
    hourOfDay: number;
  }): Promise<MlPrediction | null> {
    try {
      const { data } = await axios.post<PredictResponse>(`${this.aiUrl}/predict`, {
        transaction_id:        params.transactionId,
        amount:                params.amount,
        transaction_type:      params.transactionType,
        sender_balance_before: params.senderBalanceBefore,
        sender_balance_after:  params.senderBalanceAfter,
        hour_of_day:           params.hourOfDay,
      });

      return {
        fraudProbability: data.fraud_probability,
        isFraud:          data.is_fraud,
        shapValues:       data.shap_values ?? {},
        topFeatures:      data.top_features ?? [],
      };
    } catch (err) {
      // AI service unavailable — fail open (don't block the transaction)
      this.logger.warn(`AI service unreachable: ${(err as Error).message}`);
      return null;
    }
  }
}
