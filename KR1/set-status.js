import { demoTasks } from "../practice-02/src/data.js";
import { findTaskById, setTaskCompleted } from "../practice-02/src/task-service.js";

const result = setTaskCompleted(demoTasks, 4, true);
console.log("setTaskCompleted(demoTasks, 4, true) -> ok:", result.ok);
console.log("Исходная запись id = 4, completed:", findTaskById(demoTasks, 4).completed);
console.log("Новая запись id = 4, completed:", findTaskById(result.tasks, 4).completed);
console.log("");

const failResult = setTaskCompleted(demoTasks, 777, true);
console.log("setTaskCompleted(demoTasks, 777, true) ->", failResult);
console.log("demoTasks после отказа (id:completed):", demoTasks.map((task) => `${task.id}:${task.completed}`).join(", "));
