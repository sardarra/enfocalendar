
class TasksAPI{
    constructor(backendURL){
        this.backendURL = backendURL + "/tasks/data"
    }

    //Integer.parseInt()

    async getAllTasks() {
    try {
        const response = await fetch(`${this.backendURL}/`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('All tasks:', data);
        return data;
    } catch (error) {
        console.error('Error fetching tasks:', error);
        throw error;
    }
};

// 2. GET TASKS BY USER (with createdBy filter)
    async getTasksByUser (userId) {
    try {
        const response = await fetch(`${this.backendURL}/?createdBy=${encodeURIComponent(userId)}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Tasks by user:', data.data);
        return data.data;
    } catch (error) {
        console.error('Error fetching tasks by user:', error);
        throw error;
    }
};

// 3. CREATE A NEW TASK
    async createTask (title, urgencyInStringForm, createdBy) {
        const urgency = parseInt(urgencyInStringForm);


        console.log(title);
        console.log(urgency);
        console.log(createdBy);
    try {
        const response = await fetch(`${this.backendURL}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: title,
                urgency: urgency,
                createdBy: createdBy
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Task created:', data);
        return data;
    } catch (error) {
        console.error('Error creating task:', error);
        throw error;
    }
};

// 4. UPDATE TASK URGENCY BY TITLE
    async updateTaskUrgency (title, newUrgency) {
    try {
        const response = await fetch(`${this.backendURL}/title/${encodeURIComponent(title)}/urgency`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                urgency: newUrgency
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Task urgency updated:', data);
        return data;
    } catch (error) {
        console.error('Error updating task urgency:', error);
        throw error;
    }
};

// 5. DELETE TASK BY TITLE
    async deleteTasksByTitle (title){
    try {
        const response = await fetch(`${this.backendURL}/title/${encodeURIComponent(title)}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Task deleted:', data);
        return data;
    } catch (error) {
        console.error('Error deleting task:', error);
        throw error;
    }
};


}

export default TasksAPI;