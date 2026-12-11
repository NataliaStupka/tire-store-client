export const selectExchangeRates = (state) => state.exchangeRates.rates;

export const selectExchangeRatesLoading = (state) =>
  state.exchangeRates.isLoading;

export const selectExchangeRatesError = (state) => state.exchangeRates.error;
