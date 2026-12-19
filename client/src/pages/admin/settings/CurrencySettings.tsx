import { useOutletContext } from 'react-router-dom';

export default function CurrencySettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-4 text-xs">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Multi-Currency Configurations</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Default Currency</label>
          <input
            type="text"
            value={settings.currency.defaultCurrency}
            onChange={(e) => handleNestedChange('currency', 'defaultCurrency', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 uppercase"
          />
        </div>
        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300">Currency Symbol</label>
          <input
            type="text"
            value={settings.currency.currencySymbol}
            onChange={(e) => handleNestedChange('currency', 'currencySymbol', e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          />
        </div>
      </div>

      <div className="border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 uppercase text-[10px] tracking-wider">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Symbol</th>
              <th className="p-3">Exchange Rate (per 1 INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
            {settings.currency.exchangeRates.map((rateObj: any, idx: number) => (
              <tr key={rateObj.code}>
                <td className="p-3 font-bold">{rateObj.code}</td>
                <td className="p-3 font-mono">{rateObj.symbol}</td>
                <td className="p-3">
                  <input
                    type="number"
                    step="0.0001"
                    value={rateObj.rate}
                    onChange={(e) => {
                      const updated = [...settings.currency.exchangeRates];
                      updated[idx].rate = Number(e.target.value);
                      handleNestedChange('currency', 'exchangeRates', updated);
                    }}
                    className="px-2 py-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs w-28 text-gray-900 dark:text-white"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
