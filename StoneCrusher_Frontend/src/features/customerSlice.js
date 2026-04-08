import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getCustomers, deleteCustomer, updateCustomer, addCustomer } from "../services/customer";

export const fetchCustomers = createAsyncThunk("customers/fetchCustomers", async () => {
  return await getCustomers();
});

export const addNewCustomer = createAsyncThunk("customers/addNewCustomer", async customer => {
  return await addCustomer(customer);
});

export const removeCustomer = createAsyncThunk("customers/removeCustomer", async id => {
  await deleteCustomer(id);
  return id;
});

export const editCustomer = createAsyncThunk("customers/editCustomer", async ({ id, customer }) => {
  return await updateCustomer(id, customer);
});

const customerSlice = createSlice({
  name: "customers",
  initialState: {
    data: [],
    status: "idle",
    error: null,
    searchQuery: "",
    currentPage: 1,
    itemsPerPage: 10,
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    setItemsPerPage: (state, action) => {
      state.itemsPerPage = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCustomers.pending, state => {
        state.status = "loading";
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addNewCustomer.fulfilled, (state, action) => {
        state.data.push(action.payload);
      })
      .addCase(removeCustomer.fulfilled, (state, action) => {
        state.data = state.data.filter(item => item.id !== action.payload);
      })
      .addCase(editCustomer.fulfilled, (state, action) => {
        state.data = state.data.map(item =>
          item.id === action.payload.id ? action.payload : item
        );
      });
  },
});

export const { setSearchQuery, setCurrentPage, setItemsPerPage } = customerSlice.actions;
export default customerSlice.reducer;
