function getTodayKey() {
  return "tasks_" + new Date().toISOString().split('T')[0];
}

function loadTasks() {
  return JSON.parse(localStorage.getItem(getTodayKey())) || [];
}

function saveTasks() {
  localStorage.setItem(getTodayKey(), JSON.stringify(tasks));
}

let tasks = loadTasks();

function renderTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  let completed = 0;

  tasks.forEach((task, index) => {
    const li = document.createElement("li");

    // Checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;

    // Text
    const text = document.createElement("span");
    text.textContent = task.text;

    if (task.done) {
      text.classList.add("completed");
      completed++;
    }

    checkbox.onchange = () => {
      tasks[index].done = checkbox.checked;
      saveTasks();
      renderTasks();
      updateHistory();
      updateChart();
    };

    // EDIT
    const editBtn = document.createElement("button");
    editBtn.innerText = "✏️";
    editBtn.onclick = () => {
      const newText = prompt("Edit task:", task.text);
      if (newText && newText.trim()) {
        tasks[index].text = newText.trim();
        saveTasks();
        renderTasks();
      }
    };

    // DELETE
    const deleteBtn = document.createElement("button");
    deleteBtn.innerText = "❌";
    deleteBtn.onclick = () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
      updateHistory();
      updateChart();
    };

    // BUTTON GROUP
    const right = document.createElement("div");
    right.appendChild(editBtn);
    right.appendChild(deleteBtn);

    // LEFT GROUP
    const left = document.createElement("div");
    left.appendChild(checkbox);
    left.appendChild(text);
    left.style.display = "flex";
    left.style.gap = "10px";

    li.appendChild(left);
    li.appendChild(right);

    list.appendChild(li);
  });

  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  document.getElementById("progress").innerText = percent + "%";

  localStorage.setItem("progress_" + getTodayKey(), percent);
}

function addTask() {
  const input = document.getElementById("taskInput");
  const text = input.value.trim();

  if (!text) return;

  tasks.push({ text, done: false });
  input.value = "";

  saveTasks();
  renderTasks();
}

function updateHistory() {
  const historyList = document.getElementById("historyList");
  historyList.innerHTML = "";

  Object.keys(localStorage).forEach(key => {
    if (key.startsWith("progress_tasks_")) {
      const date = key.replace("progress_tasks_", "");
      const value = localStorage.getItem(key);

      const li = document.createElement("li");
      li.textContent = date + " → " + value + "%";
      historyList.appendChild(li);
    }
  });
}

let chart;

function updateChart() {
  const labels = [];
  const data = [];

  Object.keys(localStorage).forEach(key => {
    if (key.startsWith("progress_tasks_")) {
      labels.push(key.replace("progress_tasks_", ""));
      data.push(parseInt(localStorage.getItem(key)));
    }
  });

  const ctx = document.getElementById("progressChart").getContext("2d");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Progress %",
        data: data,
        fill: false
      }]
    }
  });
}

// Show date
document.getElementById("date").innerText = new Date().toDateString();

renderTasks();
updateHistory();
updateChart();
const checkboxes = document.querySelectorAll("input[type='checkbox']");

checkboxes.forEach((box, index) => {
  box.checked = localStorage.getItem("task_" + index) === "true";

  box.addEventListener("change", () => {
    localStorage.setItem("task_" + index, box.checked);
  });
});