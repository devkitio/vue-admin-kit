import { createCustomerStore } from "./customerStore";

const store = createCustomerStore();

export const api = store.api;
export const records = store.records;
