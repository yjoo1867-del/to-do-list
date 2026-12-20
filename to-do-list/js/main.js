// add task - render tasks - toggle check box - delete task - timer - report - theme

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskCategory = document.getElementById("taskCategory");
const taskList = document.getElementById("taskList");
const clearBtn = document.getElementById("clearBtn");
const themeBtn = document.getElementById("themeBtn");

const trackerTab = document.getElementById("trackerTab");
const reportTab = document.getElementById("reportTab");
const trackerPage = document.getElementById("trackerPage");
const reportPage = document.getElementById("reportPage");

// tasks are saved in localStorage so they stay after refresh
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let runningId = null;
let timerInterval = null;
let barChart = null;
let pieChart = null;

// colors of each category in the doughnut chart
const categoryColors = {
  Work: "#fbbf24",
  Study: "#22c55e",
  Meeting: "#3b82f6",
  Other: "#94a3b8",
  General: "#a855f7",
};

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// 65 seconds => 00:01:05
function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;

  return (
    String(h).padStart(2, "0") +
    ":" +
    String(m).padStart(2, "0") +
    ":" +
    String(s).padStart(2, "0")
  );
}

// Add Task
taskForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const title = taskInput.value.trim();
  const category = taskCategory.value || "General";

  if (title === "") {
    alert("Please enter a task!");
    return;
  }

  const newTask = {
    id: Date.now(),
    title: title,
    category: category,
    completed: false,
    seconds: 0,
  };

  tasks.push(newTask);
  saveTasks();

  taskInput.value = "";
  taskCategory.value = "";

  renderTasks();
});

// Delete Task
function deleteTask(id) {
  if (runningId === id) {
    stopTimer();
  }

  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });

  saveTasks();
  renderTasks();
}

// Check / Uncheck Task
function toggleTask(id) {
  tasks.forEach(function (task) {
    if (task.id === id) {
      task.completed = !task.completed;

      // stop the timer if the task is completed
      if (task.completed && runningId === id) {
        stopTimer();
      }
    }
  });

  saveTasks();
  renderTasks();
}

// Clear Completed: deletes every task that has a check mark
clearBtn.addEventListener("click", function () {
  tasks = tasks.filter(function (task) {
    if (task.completed && runningId === task.id) {
      stopTimer();
    }
    return !task.completed;
  });

  saveTasks();
  renderTasks();
});

// Timer
function toggleTimer(id) {
  // if the same task is running => pause it
  if (runningId === id) {
    stopTimer();
    renderTasks();
    return;
  }

  // stop any other running task, then start this one
  stopTimer();
  runningId = id;

  timerInterval = setInterval(function () {
    tasks.forEach(function (task) {
      if (task.id === runningId) {
        task.seconds++;

        const timerEl = document.getElementById("timer-" + task.id);
        if (timerEl) {
          timerEl.textContent = formatTime(task.seconds);
        }
      }
    });

    saveTasks();
  }, 1000);

  renderTasks();
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  runningId = null;
}

function renderTasks() {
  // Tasks length = 0 << empty state
  if (tasks.length === 0) {
    taskList.innerHTML = `<p class='text-center my-4 text-muted'>No Tasks Yet, Add your first Task!</p>`;
    return;
  }

  let html = "";

  // render tasks if length > 0
  tasks.forEach(function (task) {
    const isRunning = runningId === task.id;

    html += `
        <article class="task-item-card card border ${task.completed ? "completed" : ""}">
            <div
              class="card-body d-flex flex-wrap justify-content-between align-items-center gap-3 px-4 py-3"
            >
              <div class="d-flex align-items-center gap-3">
                <input
                  type="checkbox"
                  onChange='toggleTask(${task.id})'
                  id=${task.id}
                  ${task.completed ? "checked" : ""}
                  class="form-check-input task-checkbox m-0"
                  aria-label="Mark ${task.title} as completed"
                />
                <div>
                  <label for=${task.id} class="task-title d-block mb-1">
                    ${task.title}
                  </label>
                  <span class="task-badge d-inline-block rounded-pill">
                    ${task.category}
                  </span>
                  ${task.completed ? "<span class='task-completed'>Completed</span>" : ""}
                </div>
              </div>
              <div class="d-flex align-items-center gap-3 ms-auto">
                <span id="timer-${task.id}" class="task-timer">${formatTime(task.seconds)}</span>

                <button
                  type="button"
                  onClick='toggleTimer(${task.id})'
                  class="btn action-circle-btn play-btn ${isRunning ? "running" : ""} rounded-circle d-inline-flex align-items-center justify-content-center"
                  aria-label="Start or pause timer"
                >
                  <i class="fa-solid ${isRunning ? "fa-pause" : "fa-play"}" aria-hidden="true"></i>
                </button>

                <button
                  type="button"
                  onClick='deleteTask(${task.id})'
                  class="btn action-circle-btn delete-btn rounded-circle d-inline-flex align-items-center justify-content-center"
                  aria-label="Delete task"
                >
                  <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
                </button>
              </div>
            </div>
        </article>
    `;
  });

  taskList.innerHTML = html;
}

// Tabs
function showTracker(e) {
  e.preventDefault();
  trackerPage.classList.remove("d-none");
  reportPage.classList.add("d-none");
  trackerTab.classList.add("active");
  reportTab.classList.remove("active");
}

function showReport(e) {
  e.preventDefault();
  trackerPage.classList.add("d-none");
  reportPage.classList.remove("d-none");
  reportTab.classList.add("active");
  trackerTab.classList.remove("active");

  renderReport();
}

trackerTab.addEventListener("click", showTracker);
reportTab.addEventListener("click", showReport);

// Daily Report
function renderReport() {
  // numbers
  let totalSeconds = 0;
  let doneCount = 0;

  tasks.forEach(function (task) {
    totalSeconds += task.seconds;
    if (task.completed) {
      doneCount++;
    }
  });

  document.getElementById("statTime").textContent = formatTime(totalSeconds);
  document.getElementById("statTotal").textContent = tasks.length;
  document.getElementById("statDone").textContent = doneCount;

  // chart colors depend on the theme
  const isDark = document.body.classList.contains("dark-mode");
  Chart.defaults.font.family = "Poppins";
  Chart.defaults.color = isDark ? "#a1a1aa" : "#6b7280";
  Chart.defaults.borderColor = isDark ? "#3f3f46" : "#e5e7eb";

  // Bar chart: minutes per task
  const taskNames = tasks.map(function (task) {
    return task.title;
  });
  const taskMinutes = tasks.map(function (task) {
    return Number((task.seconds / 60).toFixed(2));
  });

  if (barChart) {
    barChart.destroy();
  }

  barChart = new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels: taskNames,
      datasets: [
        {
          data: taskMinutes,
          backgroundColor: "#fbbf24",
          borderRadius: 4,
        },
      ],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          beginAtZero: true,
          suggestedMax: 10,
          title: { display: true, text: "Minutes" },
          ticks: {
            callback: function (value) {
              return value + "m";
            },
          },
        },
        y: {
          title: { display: true, text: "Tasks" },
        },
      },
    },
  });

  // Doughnut chart: time per category
  const categoryTotals = {};

  tasks.forEach(function (task) {
    if (categoryTotals[task.category] === undefined) {
      categoryTotals[task.category] = 0;
    }
    categoryTotals[task.category] += task.seconds;
  });

  let pieLabels = Object.keys(categoryTotals);
  let pieData = Object.values(categoryTotals);
  let pieColors = pieLabels.map(function (name) {
    return categoryColors[name] || "#94a3b8";
  });

  // no time tracked yet => show an empty gray ring instead of nothing
  if (totalSeconds === 0) {
    pieLabels = ["No time tracked yet"];
    pieData = [1];
    pieColors = [isDark ? "#3f3f46" : "#e5e7eb"];
  }

  if (pieChart) {
    pieChart.destroy();
  }

  pieChart = new Chart(document.getElementById("pieChart"), {
    type: "doughnut",
    data: {
      labels: pieLabels,
      datasets: [
        {
          data: pieData,
          backgroundColor: pieColors,
          borderWidth: 0,
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: {
        legend: {
          position: "bottom",
          labels: { boxWidth: 30, boxHeight: 6 },
        },
        tooltip: {
          callbacks: {
            label: function (item) {
              if (totalSeconds === 0) {
                return item.label;
              }
              return item.label + ": " + formatTime(item.raw);
            },
          },
        },
      },
    },
  });
}

// Dark Mode
function applyTheme(isDark) {
  const icon = themeBtn.querySelector("i");

  if (isDark) {
    document.body.classList.add("dark-mode");
    document.documentElement.setAttribute("data-bs-theme", "dark");
    icon.className = "fa-regular fa-sun";
  } else {
    document.body.classList.remove("dark-mode");
    document.documentElement.setAttribute("data-bs-theme", "light");
    icon.className = "fa-regular fa-moon";
  }

  localStorage.setItem("darkMode", isDark);
}

themeBtn.addEventListener("click", function () {
  const isDark = !document.body.classList.contains("dark-mode");
  applyTheme(isDark);

  // redraw charts with the new colors if the report is open
  if (!reportPage.classList.contains("d-none")) {
    renderReport();
  }
});

applyTheme(localStorage.getItem("darkMode") === "true");
renderTasks();