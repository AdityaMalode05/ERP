import { configureStore } from "@reduxjs/toolkit";
import salesReducer from "./features/salesSlice";
import quotationReducer from "./features/quotationSlice";
import customerReducer from "./features/customerSlice";
import materialReducer from "./features/materialSlice";
import vehicleReducer from "./features/vehicleSlice";
import uiReducer from "./features/uiSlice";

const store = configureStore({
  reducer: {
    sales: salesReducer,
    quotations: quotationReducer,
    customers: customerReducer,
    materials: materialReducer,
    vehicles: vehicleReducer,
    ui: uiReducer,
  },
});

export default store;
