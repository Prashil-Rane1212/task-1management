import { createRootRoute, createRoute, createRouter, Outlet } from "@tanstack/react-router";
import { AppShell } from "./ui/AppShell";
import { BoardPage } from "./ui/BoardPage";
import { TaskDetailPage } from "./ui/TaskDetailPage";
import { TaskFormPage } from "./ui/TaskFormPage";

const rootRoute = createRootRoute({
  component: () => <AppShell><Outlet /></AppShell>,
});

const boardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: BoardPage,
});

const createRouteTask = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tasks/new",
  component: TaskFormPage,
});

const detailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tasks/$taskId",
  component: TaskDetailPage,
});

const editRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tasks/$taskId/edit",
  component: TaskFormPage,
});

const routeTree = rootRoute.addChildren([boardRoute, createRouteTask, detailRoute, editRoute]);
export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
