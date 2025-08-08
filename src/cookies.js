function setCookie(name, value, days = 365){
    let expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 *1000));
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;

}

function getCookie(name) {
    const nameEQ = name + "=";
    const cookies = document.cookie.split(";");
    for (let cookie of cookies){
        let c = cookie.trim();
        if (c.indexOf(nameEQ) === 0){
            return c.substring(nameEQ.length, c.length);
        }
    }
    return null;
}

function deleteCookie(name){
    return null;
}


const VIEW_TYPES = {
    WEEK: "week",
    DAY: "day",
    MONTH: "month"
}
function setViewPreference(viewType){
    if(Object.values(VIEW_TYPES).includes(viewType)){
        setCookie('userViewPreference', viewType, 365)
    }
    else {
        console.error("Invalid view type");
    }
}

function getViewPreference(){
    const preference = getCookie('userViewPreference');
    return preference && Object.values(VIEW_TYPES).includes(preference)
        ? preference
        : VIEW_TYPES.WEEK;
}

// To-Do List Functions
const TASKS_COOKIE_NAME = 'todoTasks';

function getTasks() {
    const tasksData = getCookie(TASKS_COOKIE_NAME);
    if (!tasksData) {
        return [];
    }
    
    try {
        const tasks = JSON.parse(decodeURIComponent(tasksData));
        return Array.isArray(tasks) ? tasks : [];
    } catch (error) {
        console.error('Error parsing tasks from cookie:', error);
        return [];
    }
}


function setTask(taskName, urgency) {
    // Validate inputs
    console.log(taskName);
    if (!taskName || typeof taskName !== 'string') {
        console.error('Task name must be a non-empty string');
        return false;
    }
    
    if (urgency < 1 || urgency > 5) {
        console.error('Urgency must be an integer between 1 and 5');
        return false;
    }
    
    const tasks = getTasks();
    
    // Check if task already exists (case-insensitive)
    const existingTaskIndex = tasks.findIndex(
        task => task.name.toLowerCase() === taskName.trim().toLowerCase()
    );
    
    const newTask = {
        id: Date.now() + Math.random(), // Simple unique ID
        name: taskName.trim(),
        urgency: urgency,
        created: new Date().toISOString()
    };
    
    if (existingTaskIndex !== -1) {
        // Update existing task
        tasks[existingTaskIndex] = { ...tasks[existingTaskIndex], ...newTask };
        console.log(`Updated existing task: ${taskName}`);
    } else {
        // Add new task
        tasks.push(newTask);
        console.log(`Added new task: ${taskName}`);
    }
    
    // Save to cookie
    try {
        const tasksJson = JSON.stringify(tasks);
        setCookie(TASKS_COOKIE_NAME, encodeURIComponent(tasksJson), 365);
        return true;
    } catch (error) {
        console.error('Error saving tasks to cookie:', error);
        return false;
    }
}

function removeTask(taskId) {
    const tasks = getTasks();
    const filteredTasks = tasks.filter(task => task.id !== taskId);
    
    if (filteredTasks.length === tasks.length) {
        console.error('Task not found');
        return false;
    }
    
    try {
        const tasksJson = JSON.stringify(filteredTasks);
        setCookie(TASKS_COOKIE_NAME, encodeURIComponent(tasksJson), 365);
        return true;
    } catch (error) {
        console.error('Error removing task:', error);
        return false;
    }
}
function removeTaskByName(taskName) {
    const tasks = getTasks();
    const filteredTasks = tasks.filter(
        task => task.name.toLowerCase() !== taskName.toLowerCase()
    );
    
    if (filteredTasks.length === tasks.length) {
        console.error('Task not found');
        return false;
    }
    
    try {
        const tasksJson = JSON.stringify(filteredTasks);
        setCookie(TASKS_COOKIE_NAME, encodeURIComponent(tasksJson), 365);
        return true;
    } catch (error) {
        console.error('Error removing task:', error);
        return false;
    }
}

export {
    setCookie, getCookie, deleteCookie, setViewPreference, getViewPreference, getTasks, setTask, removeTaskByName
}