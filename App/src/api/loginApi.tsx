import React from "react";
import axios from "axios";

export const loginAPi = axios.create({
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});