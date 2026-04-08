import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getAllSales, deleteSale, updateSale } from "../services/sales";

export const fetchSales = createAsyncThunk("sales/fetchSales", async () => {
  return await getAllSales();
});

export const removeSale = createAsyncThunk("sales/removeSale", async id => {
  await deleteSale(id);
  return id;
});

export const editSale = createAsyncThunk("sales/editSale", async ({ id, sale }) => {
  const updated = await updateSale(id, sale);
  return updated;
});

const salesSlice = createSlice({
  name: "sales",
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchSales.pending, state => {
        state.status = "loading";
      })
      .addCase(fetchSales.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchSales.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(removeSale.fulfilled, (state, action) => {
        state.data = state.data.filter(item => item.id !== action.payload);
      })
      .addCase(editSale.fulfilled, (state, action) => {
        state.data = state.data.map(item =>
          item.id === action.payload.id ? action.payload : item
        );
      });
  },
});

export default salesSlice.reducer;
