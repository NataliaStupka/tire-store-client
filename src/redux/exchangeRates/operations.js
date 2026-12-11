// Отримання курсів валют для адміністратора

import { createAsyncThunk } from "@reduxjs/toolkit";
import { tireApi } from "../auth/operations";

export const fetchExchangeRates = createAsyncThunk(
    'exchangeRates/fetchExchangeRates',
    async(_, thunkAPI) => {
        try {
            const response = await tireApi.get("/tires/exchange-rates")

            return response.data.data
        } catch(error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || error.message,
            )
        }
    }
)