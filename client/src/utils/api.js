import { getToken } from "./auth";

const API_BASE = "http://localhost:5000";

export function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  };
}

export async function readJson(response) {
  let data = {};
  try {
    data = await response.json();
  } catch (err) {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

export const endpoints = {
  API_BASE,
};
