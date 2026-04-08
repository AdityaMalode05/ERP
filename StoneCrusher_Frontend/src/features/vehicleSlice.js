import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getVehicle, deleteVehicle, updateVehicle, addVehicle } from "../services/vehicle";

export const fetchVehicles = createAsyncThunk("vehicles/fetchVehicles", async () => {
  return await getVehicle();
});

export const addNewVehicle = createAsyncThunk("vehicles/addNewVehicle", async vehicle => {
  const response = await addVehicle(vehicle);
  return response.data;
});

export const removeVehicle = createAsyncThunk("vehicles/removeVehicle", async id => {
  await deleteVehicle(id);
  return id;
});

export const editVehicle = createAsyncThunk("vehicles/editVehicle", async ({ id, vehicle }) => {
  return await updateVehicle(id, vehicle);
});

const vehicleSlice = createSlice({
  name: "vehicles",
  initialState: {
    data: [],
    status: "idle",
    error: null,
    searchQuery: "",
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchVehicles.pending, state => {
        state.status = "loading";
      })
      .addCase(fetchVehicles.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchVehicles.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addNewVehicle.fulfilled, (state, action) => {
        state.data.push(action.payload);
      })
      .addCase(removeVehicle.fulfilled, (state, action) => {
        state.data = state.data.filter(item => item.id !== action.payload);
      })
      .addCase(editVehicle.fulfilled, (state, action) => {
        state.data = state.data.map(item =>
          item.id === action.payload.id ? action.payload : item
        );
      });
  },
});

export const { setSearchQuery } = vehicleSlice.actions;
export default vehicleSlice.reducer;
