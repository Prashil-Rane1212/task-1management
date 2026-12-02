import { QueryClient } from "@tanstack/react-query";
import { DbClient, collectionOptions } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import type { Task } from "../../shared/types";
import { fetchTasks } from "./api";

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

export const dbClient = new DbClient({ queryClient });

export const tasksCollection = collectionOptions("tasks", (client) =>
  queryCollectionOptions<Task>({
    id: "tasks",
    queryKey: ["tasks"],
    queryFn: (context) => fetchTasks(context.signal),
    queryClient: client.requireDependency<QueryClient>("queryClient"),
    getKey: (task) => task.id,
    staleTime: 30_000,
  }),
);
