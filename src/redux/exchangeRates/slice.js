import { createSlice } from "@reduxjs/toolkit";
import { fetchExchangeRates } from "./operations";


const initialState = {
  rates: {
    USD: null,
    EUR: null,
    PLN: null,
  },
  isLoading: false,
  error: null,
};

const exchangeRatesSlice = createSlice({
    name: 'exchangeRates',
    initialState,

    reducers: {},

    extraReducers: (builder) => {
        builder
        .addCase(fetchExchangeRates.pending, (state) => {
            state.isLoading = true;
            state.error = null
        })
         .addCase(fetchExchangeRates.fulfilled, (state, action) => {
            state.isLoading = false;
            state.rates = action.payload;
           
        })
         .addCase(fetchExchangeRates.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        })
    }
});

export const exchangeRatesReducer = exchangeRatesSlice.reducer
