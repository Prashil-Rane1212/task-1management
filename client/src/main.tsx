import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { DbProvider } from "@tanstack/react-db";
import { RouterProvider } from "@tanstack/react-router";
import { dbClient, queryClient } from "./data";
import { router } from "./router";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <DbProvider client={dbClient}>
        <RouterProvider router={router} />
      </DbProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
