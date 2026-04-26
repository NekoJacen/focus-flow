const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskDescription = document.getElementById("taskDescription");
const clearAllBtn = document.getElementById("clearAllBtn");
const errorPopup = document.getElementById("errorPopup");
const totalTasksEl = document.getElementById("totalTasks");
const todoTasksEl = document.getElementById("todoTasks");
const completedTasksEl = document.getElementById("completedTasks");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");

// Load tasks when page opens
document.addEventListener("DOMContentLoaded", loadTasks);

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", function(e){
    if (e.key === "Enter"){
        addTask();
    }
});
const darkModeBtn = document.getElementById("darkModeBtn");

// LOAD saved theme on startup
document.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark");
        darkModeBtn.textContent = "☀️";
    } else {
        document.body.classList.remove("dark");
        darkModeBtn.textContent = "🌙";
    }
});

darkModeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    // update icon
    darkModeBtn.textContent = isDark ? "☀️" : "🌙";

    // SAVE choice
    localStorage.setItem("theme", isDark ? "dark" : "light");
});
let focusMode = false;
function applyFocusModeToAll() {
    document.querySelectorAll("li").forEach(applyFocusModeToTask);
}

function toggleFocusMode() {
    focusMode = !focusMode;

    focusBtn.textContent = focusMode ? "Focus: ON" : "Focus Mode";
    applyFocusModeToAll();

    document.querySelectorAll("li").forEach(li => {
        if (!focusMode) {
            li.classList.remove("dim");
            return;
        }

        const isHigh = li.dataset.priority === "high";
        const isCompleted = li.classList.contains("completed");
        const isOverdue = li.classList.contains("overdue");

        const dateText = li.querySelector("p:last-child")?.textContent || "";
        const today = new Date().toDateString();

        let isToday = false;
        if (dateText.includes("Due:")) {
            const dueDate = new Date(dateText.replace("Due: ", ""));
            isToday = dueDate.toDateString() === today;
        }

        if (isHigh || isOverdue || isToday) {
            li.classList.remove("dim");
        } else {
            li.classList.add("dim");
        }
    });
}
function applyFocusModeToTask(li) {
    const isHigh = li.dataset.priority === "high";
    const isOverdue = li.classList.contains("overdue");

    const dateText = li.querySelector("p:last-child")?.textContent || "";
    const today = new Date().toDateString();

    let isToday = false;
    if (dateText.includes("Due:")) {
        const dueDate = new Date(dateText.replace("Due: ", ""));
        isToday = dueDate.toDateString() === today;
    }

    if (isHigh || isOverdue || isToday) {
        li.classList.remove("dim");
    } else {
        li.classList.add("dim");
    }
}

const focusBtn = document.getElementById("focusBtn");
focusBtn.addEventListener("click", toggleFocusMode);

const todayBtn = document.getElementById("todayBtn");
todayBtn.addEventListener("click", filterToday);

function updateCounter() {
    const allTasks = taskList.querySelectorAll("li");
    const completedTasks = taskList.querySelectorAll("li.completed");

    const total = allTasks.length;
    const completed = completedTasks.length;
    const todo = total - completed;

    totalTasksEl.textContent = "Total: " + total;
    todoTasksEl.textContent = "To Do: " + todo;
    completedTasksEl.textContent = "Completed: " + completed;
}
function launchConfetti() {
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement("div");
        confetti.classList.add("confetti");

        confetti.style.left = Math.random() * 100 + "vw";
        confetti.style.animationDuration = (Math.random() * 2 + 1) + "s";

        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 3000);
    }
}
function addTask() {
    const taskText = taskInput.value.trim();
    const description = taskDescription.value.trim();
    const priority = prioritySelect.value;
    const dueDate = dueDateInput.value;

    // ERROR CHECK
    if (taskText === "") {
        showError("Please enter a task!!");
        return;
    }

    createTaskElement(taskText, description, false, priority, dueDate);
    saveTask(taskText, description, false, priority, dueDate);

    updateCounter();
    sortTasks();

    taskInput.value = "";
    taskDescription.value = "";
}

function showError(message){
    errorPopup.textContent = message;
    errorPopup.style.display ="block";

    setTimeout(() =>{
        errorPopup.style.display ="none";
    }, 3000);

}

function createTaskElement(taskText, description, completed, priority, dueDate) {
    const li = document.createElement("li");
    li.dataset.priority = priority;
    li.classList.add(`priority-${priority}`);

    if (priority === "high") {
    li.classList.add("priority-high");
    } else if (priority === "medium") {
    li.classList.add("priority-medium");
    } else {
    li.classList.add("priority-low");
    }

    if (completed) {
        li.classList.add("completed");
    }

    // Title
    const title = document.createElement("strong");
    title.textContent = taskText;

    // Description
    const desc = document.createElement("p");
    desc.textContent = description || "";
    desc.style.margin = "5px 0 0 0";
    desc.style.fontSize = "14px";

    const textContainer = document.createElement("div");
    textContainer.appendChild(title);
    textContainer.appendChild(desc);

    const date = document.createElement("p");
    if (dueDate){
        const formatted = new Date(dueDate).toLocaleString();
        date.textContent ="Due: " + formatted;
        date.style.fontSize ="12px";
        date.style.opacity ="0.7";
        textContainer.appendChild(date);
    }
    if (dueDate && !completed) {
    const now = new Date();
    const taskDate = new Date(dueDate);

    if (taskDate < now) {
        li.classList.add("overdue");
    }
}
    // Toggle complete
    const checkBtn = document.createElement("button");
    checkBtn.textContent = "✓";
    checkBtn.classList.add("check-btn");

    if (completed) {
    li.classList.add("completed");
    checkBtn.classList.add("checked");
    }
    if (focusMode) toggleFocusMode();
 checkBtn.addEventListener("click", () => {
    li.classList.toggle("completed");
        launchConfetti();
    checkBtn.classList.toggle("checked");

    if (li.classList.contains("completed")) {
        li.classList.remove("priority-high", "priority-medium", "priority-low");
    } else {
        li.classList.add(`priority-${li.dataset.priority}`);
    }
    if (focusMode) {
    applyFocusModeToTask(li);
    }
    updateStorage();
    updateCounter();
    sortTasks();
});

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "X";

    deleteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    li.remove();
    updateStorage();
    updateCounter();
    sortTasks();
    });
    //check box
    const rightSide = document.createElement("div");
    rightSide.style.display = "flex";
    rightSide.style.alignItems = "center";
    rightSide.style.gap = "10px";

    rightSide.appendChild(checkBtn);
    rightSide.appendChild(deleteBtn);

    li.style.display = "flex";
    li.style.justifyContent = "space-between";
    li.style.alignItems = "center";

    // LEFT = text
    li.appendChild(textContainer);

    // RIGHT = checkbox + delete
    li.appendChild(rightSide);

    taskList.appendChild(li);
}
clearAllBtn.addEventListener("click", () => {
    taskList.innerHTML = "";

    // HARD RESET storage
    localStorage.removeItem("tasks");

    updateCounter();
});
let todayMode = false;

function filterToday() {
    todayMode = !todayMode;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    document.querySelectorAll("li").forEach(li => {

        // RESET MODE → show everything
        if (!todayMode) {
            li.style.display = "";
            return;
        }

        const isOverdue = li.classList.contains("overdue");

        const dateText = li.querySelector("p:last-child")?.textContent;

        // If no due date → only show if overdue
        if (!dateText || !dateText.includes("Due:")) {
            li.style.display = isOverdue ? "" : "none";
            return;
        }

        const dueDate = new Date(dateText.replace("Due: ", ""));
        dueDate.setHours(0, 0, 0, 0);

        const isToday = dueDate.getTime() === today.getTime();

        // SHOW if TODAY OR OVERDUE
        li.style.display = (isToday || isOverdue) ? "" : "none";
    });
}
function saveTask(text, description, completed, priority, dueDate) {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push({ text, description, completed, priority, dueDate });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];

    taskList.innerHTML = ""; // 🔥 IMPORTANT RESET

    tasks.forEach(task => {
        createTaskElement(task.text, task.description || "", task.completed, task.priority, task.dueDate);
    });

    updateCounter(); // keep synced
    sortTasks();
}

function updateStorage() {
    const tasks = [];

    const allTasks = document.querySelectorAll("li");

    // 🔥 SAFETY CHECK: if nothing exists, clear storage and stop
    if (allTasks.length === 0) {
        localStorage.setItem("tasks", JSON.stringify([]));
        return;
    }

    allTasks.forEach(li => {
        const title = li.querySelector("strong").textContent;
        const description = li.querySelector("p")?.textContent || "";

        const dateText = li.querySelector("p:last-child")?.textContent || "";
        const dueDate = dateText.includes("Due:") 
            ? dateText.replace("Due: ", "") 
            : "";

        tasks.push({
            text: title,
            description: description,
            completed: li.classList.contains("completed"),
            priority: li.dataset.priority,
            dueDate: dueDate
        });
    });

    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function isOverdue(li) {
    const dateText = li.querySelector("p:last-child")?.textContent || "";
    if (!dateText.includes("Due:")) return false;

    const dueDate = new Date(dateText.replace("Due: ", ""));
    return dueDate < new Date();
}

function sortTasks() {
    const tasks = Array.from(taskList.children);

    const priorityOrder = {
        high: 1,
        medium: 2,
        low: 3
    };

    tasks.sort((a, b) => {
        const aCompleted = a.classList.contains("completed");
        const bCompleted = b.classList.contains("completed");

        const aOverdue = isOverdue(a);
        const bOverdue = isOverdue(b);

        const aPriority = priorityOrder[a.dataset.priority];
        const bPriority = priorityOrder[b.dataset.priority];

        // 1. OVERDUE FIRST
        if (aOverdue !== bOverdue) {
            return aOverdue ? -1 : 1;
        }

        // 2. COMPLETED LAST
        if (aCompleted !== bCompleted) {
            return aCompleted ? 1 : -1;
        }

        // 3. PRIORITY SORT
        return aPriority - bPriority;
    });

    tasks.forEach(task => taskList.appendChild(task));
}
document.addEventListener("DOMContentLoaded", () => {
    const onboarding = document.getElementById("onboardingOverlay");
    const closeOnboarding = document.getElementById("closeOnboarding");
    const helpBtn = document.getElementById("helpBtn");

    // show only first time
    const seen = localStorage.getItem("seenOnboarding");

    if (!seen) {
        onboarding.classList.remove("hidden");
    }

    // close onboarding
    closeOnboarding.addEventListener("click", () => {
        onboarding.classList.add("hidden");
        localStorage.setItem("seenOnboarding", "true");
    });

    // reopen anytime
    helpBtn.addEventListener("click", () => {
        onboarding.classList.remove("hidden");
    });
});