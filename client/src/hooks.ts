import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { TaskInput, TaskPatch } from "../../shared/types";

export function useUsers() {
  return useQuery({ queryKey: ["users"], queryFn: api.users, staleTime: 5 * 60_000 });
}

export function useStats() {
  return useQuery({ queryKey: ["stats"], queryFn: api.stats, staleTime: 30_000 });
}

export function useActivities(taskId: string) {
  return useQuery({ queryKey: ["activities", taskId], queryFn: () => api.activities(taskId) });
}

export function useTaskMutations() {
  const client = useQueryClient();
  const refresh = () => Promise.all([
    client.invalidateQueries({ queryKey: ["tasks"] }),
    client.invalidateQueries({ queryKey: ["stats"] }),
  ]);
  const create = useMutation({ mutationFn: (input: TaskInput) => api.createTask(input), onSuccess: refresh });
  const update = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: TaskPatch }) => api.updateTask(id, patch),
    onSuccess: (_task, variables) => Promise.all([
      refresh(),
      client.invalidateQueries({ queryKey: ["task", variables.id] }),
      client.invalidateQueries({ queryKey: ["activities", variables.id] }),
    ]),
  });
  const remove = useMutation({ mutationFn: api.deleteTask, onSuccess: refresh });
  return { create, update, remove };
}
