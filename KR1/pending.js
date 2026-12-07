import { demoTasks } from "../practice-02/src/data.js";
import { getPendingTasks } from "../practice-02/src/task-service.js";

const pendingDemo = getPendingTasks(demoTasks);
console.log("getPendingTasks(demoTasks) -> id:", pendingDemo.map((task) => task.id));

const pendingEmpty = getPendingTasks([]);
console.log("getPendingTasks([]) ->", pendingEmpty);
