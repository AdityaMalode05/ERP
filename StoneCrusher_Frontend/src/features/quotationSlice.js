import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchAllQuotations, deleteQuotation, submitQuotation } from "../services/Quotations";

export const fetchQuotations = createAsyncThunk("quotations/fetchQuotations", async () => {
  const response = await fetchAllQuotations();
  console.log("Raw API Response in slice:", response);
  
  // Handle the paginated response structure
  const quotationsData = response.content || response || [];
  
  // Transform the data to match the expected format
  const transformedData = quotationsData.map(quotation => ({
    ...quotation,
    date: quotation.quotationDate || quotation.date,
    amount: quotation.items ? 
      quotation.items.reduce((total, item) => total + (item.amount || 0), 0) : 
      quotation.amount || 0
  }));
  
  console.log("Transformed data in slice:", transformedData);
  return transformedData;
});

export const addQuotation = createAsyncThunk("quotations/addQuotation", async quotation => {
  return await submitQuotation(quotation);
});

export const removeQuotation = createAsyncThunk("quotations/removeQuotation", async id => {
  await deleteQuotation(id);
  return id;
});

const quotationSlice = createSlice({
  name: "quotations",
  initialState: {
    data: [],
    status: "idle",
    error: null,
    searchQuery: "",
    dateFilter: { from: "", to: "" },
    isModalOpen: false,
    currentQuotation: null,
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setDateFilter: (state, action) => {
      state.dateFilter = action.payload;
    },
    setIsModalOpen: (state, action) => {
      state.isModalOpen = action.payload;
    },
    setCurrentQuotation: (state, action) => {
      state.currentQuotation = action.payload;
    },
    updateQuotation: (state, action) => {
      const index = state.data.findIndex(q => q.quotationNumber === action.payload.quotationNumber);
      if (index !== -1) {
        state.data[index] = action.payload;
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchQuotations.pending, state => {
        state.status = "loading";
      })
      .addCase(fetchQuotations.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchQuotations.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addQuotation.fulfilled, (state, action) => {
        state.data.push(action.payload);
      })
      .addCase(removeQuotation.fulfilled, (state, action) => {
        state.data = state.data.filter(item => item.id !== action.payload);
      });
  },
});

export const {
  setSearchQuery,
  setDateFilter,
  setIsModalOpen,
  setCurrentQuotation,
  updateQuotation,
} = quotationSlice.actions;
export default quotationSlice.reducer;
