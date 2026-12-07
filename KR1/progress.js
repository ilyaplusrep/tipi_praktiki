"use strict";

const maxTasks = 1000;

function showProgress(totalTasks, completedTasks) {
  console.log(`Входные данные: totalTasks = ${totalTasks}, completedTasks = ${completedTasks}`);

  if (typeof totalTasks !== "number" || typeof completedTasks !== "number") {
    console.log("Ошибка: количество задач должно быть числом, а не строкой или другим типом.");
  } else if (!Number.isFinite(totalTasks) || !Number.isFinite(completedTasks)) {
    console.log("Ошибка: недопустимое числовое значение (NaN или Infinity).");
  } else if (!Number.isInteger(totalTasks) || !Number.isInteger(completedTasks)) {
    console.log("Ошибка: количество задач должно быть целым числом.");
  } else if (totalTasks < 0 || completedTasks < 0) {
    console.log("Ошибка: количество задач не может быть отрицательным.");
  } else if (totalTasks > maxTasks) {
    console.log(`Ошибка: общее количество задач превышает верхнюю границу ${maxTasks}.`);
  } else if (completedTasks > totalTasks) {
    console.log("Ошибка: выполнено больше задач, чем существует.");
  } else if (totalTasks === 0) {
    console.log("Задач пока нет");
  } else {
    const remainingTasks = totalTasks - completedTasks;
    const percentage = (completedTasks / totalTasks) * 100;

    let status;
    if (completedTasks === 0) {
      status = "Не начато";
    } else if (completedTasks === totalTasks) {
      status = "Завершено";
    } else {
      status = "В работе";
    }

    console.log(`Всего задач: ${totalTasks}`);
    console.log(`Выполнено: ${completedTasks}`);
    console.log(`Осталось: ${remainingTasks}`);
    console.log(`Прогресс: ${percentage.toFixed(1)}%`);
    console.log(`Статус: ${status}`);
  }

  console.log("");
}

showProgress(12, 5);
showProgress(0, 0);
showProgress(5, 6);
