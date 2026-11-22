
import { validateTaskDraft } from "./src/form-validation.js";

const tasks = [];

const validResult = validateTaskDraft(
  {
    id: "20",
    title: " Изучить localStorage ",
    priority: "high",
  },
  tasks,
);

const invalidResult = validateTaskDraft(
  {
    id: "20",
    title: " ",
    priority: "high",
  },
  tasks,
);

console.log("Проверка 1 — корректное название:");
console.log(JSON.stringify(validResult, null, 2));

console.log("\nПроверка 2 — название из пробелов:");
console.log(JSON.stringify(invalidResult, null, 2));
