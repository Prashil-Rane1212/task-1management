import { Router } from "express";
import * as tasks from "./controllers/task-controller.js";

export const apiRouter = Router();

apiRouter.get("/tasks", tasks.list);
apiRouter.post("/tasks", tasks.create);
apiRouter.get("/tasks/stats", tasks.stats);
apiRouter.get("/tasks/:id", tasks.get);
apiRouter.patch("/tasks/:id", tasks.update);
apiRouter.delete("/tasks/:id", tasks.remove);
apiRouter.get("/tasks/:id/activities", tasks.activities);
apiRouter.get("/users", tasks.users);
