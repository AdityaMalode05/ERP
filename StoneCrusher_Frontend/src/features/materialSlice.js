import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getMaterial, deleteMaterial, updateMaterial, addMaterial } from "../services/materials";

export const fetchMaterials = createAsyncThunk("materials/fetchMaterials", async () => {
  const response = await getMaterial();
  return response.data;
});

export const addNewMaterial = createAsyncThunk("materials/addNewMaterial", async material => {
  return await addMaterial(material);
});

export const removeMaterial = createAsyncThunk("materials/removeMaterial", async name => {
  await deleteMaterial(name);
  return name;
});

export const editMaterial = createAsyncThunk(
  "materials/editMaterial",
  async ({ code, material }) => {
    return await updateMaterial(code, material);
  }
);

const materialSlice = createSlice({
  name: "materials",
  initialState: {
    data: [],
    status: "idle",
    error: null,
    searchQuery: "",
    selectedCategory: "",
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchMaterials.pending, state => {
        state.status = "loading";
      })
      .addCase(fetchMaterials.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchMaterials.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(addNewMaterial.fulfilled, (state, action) => {
        state.data.push(action.payload);
      })
      .addCase(removeMaterial.fulfilled, (state, action) => {
        state.data = state.data.filter(item => item.name !== action.payload);
      })
      .addCase(editMaterial.fulfilled, (state, action) => {
        state.data = state.data.map(item =>
          item.code === action.payload.code ? action.payload : item
        );
      });
  },
});

export const { setSearchQuery, setSelectedCategory } = materialSlice.actions;
export default materialSlice.reducer;
