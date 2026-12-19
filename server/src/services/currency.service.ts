import { BusinessSettings, IExchangeRate } from '../models/businessSettings.model';

export class CurrencyService {
  /**
   * Convert an amount from base currency (INR) to target currency code
   */
  static async convertCurrency(
    amount: number,
    targetCurrencyCode: string
  ): Promise<{ convertedAmount: number; symbol: string; rate: number }> {
    const settings = await BusinessSettings.findOne();
    const rates = settings?.currency?.exchangeRates || [];

    const currencyObj = rates.find(
      (r) => r.code.toUpperCase() === targetCurrencyCode.toUpperCase()
    );

    if (!currencyObj) {
      return { convertedAmount: amount, symbol: '₹', rate: 1 };
    }

    const convertedAmount = Math.round(amount * currencyObj.rate * 100) / 100;
    return {
      convertedAmount,
      symbol: currencyObj.symbol,
      rate: currencyObj.rate,
    };
  }

  /**
   * Get all active exchange rates
   */
  static async getExchangeRates(): Promise<IExchangeRate[]> {
    const settings = await BusinessSettings.findOne();
    return settings?.currency?.exchangeRates || [];
  }
}
