import './Tasks.css';
import {useState, useEffect} from 'react';
import check from '../images/Check square.png';
//import {getTasks, setTask, removeTaskByName} from '../cookies';

// import api for tasks
import TasksAPI from '../enfocalendar-api/tasks.js';

export default function Tasks({
    userID
}){
    const [tasks, setTasks] = useState([{title: "Dummy", urgency: 1, createdBy: 'Dummy'}]);

    const [taskModalInput, setTaskModalInput] = useState({
        title: "",
        urgency: 4
    })
    const [showTaskModal, setShowTaskModal] = useState(false);

    const [loading, setLoading] = useState(false);

    // Set up api
    const devMode = false;
    const backendUrl = devMode ? 'http://localhost:4000' : 'https://site--enfocalendar-backend--42t79f57dcdb.code.run';
    const tasksAPI = new TasksAPI(backendUrl);
    




    async function handleDeleteTaskByName(name){
        // removeTaskByName(name);

        await tasksAPI.deleteTasksByTitle(name);
        await loadTasks();

    }
    async function handleAddTask(){
        await tasksAPI.createTask(taskModalInput.title, taskModalInput.urgency, userID);
        //console.log("Tasks: " + tasksAPI.getTasksByUser(userID))
        await loadTasks();
        setShowTaskModal(false);
    }

    async function loadTasks() {
        setLoading(true);
        try {
            const userTasks = await tasksAPI.getTasksByUser(userID);
            setTasks(sortTasks(userTasks));
        }
        catch(error) {
            console.error("Error loading tasks: " + error);
            setTasks([]);
        }
        finally {
            setLoading(false);
        }
        
    }

    useEffect(() => {
        loadTasks();
    }, [userID]);

    

    //setTasks(tasksAPI.getTasksByUser(userID));

    //  merge sort by urgency

    function sortTasks(tasks){
        let newList = [];

        for (let taskUrgency = 5; taskUrgency >= 1; taskUrgency--){
            for (let taskIndex=0; taskIndex < tasks.length; taskIndex++){
                if(tasks[taskIndex].urgency == taskUrgency){
                    newList.push(tasks[taskIndex]);
                }
            }
        }
        return newList;
    }


    return(
        <div className='tasks'>
            <div className='tasks-container'>
                {tasks.map((task) => 
                    <div className='task'>
                        {loading ? 'Loading Tasks' : task.title}
                        <img src={check} onClick={() => handleDeleteTaskByName(task.title)} />
                    </div>
                )}                
            </div>

            <button className='add-task-button' onClick={() => setShowTaskModal(true)}>Add Task</button>


            {showTaskModal && (
                <div className='task-modal'>
                    <div className='task-modal-box'>
                        <div id='modal-header'>
                            <h1>New Task</h1>
                            <hr />                            
                        </div>
                        <div id="modal-body">
                            <h3>Name of Task</h3>
                            <input onChange={(e) => setTaskModalInput({...taskModalInput, title: e.target.value})} className='task-modal-task-input' ></input>
                            <h3>Urgency of Task</h3>
                            <select 
                                value={taskModalInput.urgency}
                                onChange={(e) => setTaskModalInput({...taskModalInput, urgency: e.target.value})}
                                class='urgency-dropdown'
                            > 
                                <option value={1}>1 (Not that important)</option>
                                <option value={2}>2</option>
                                <option value={3}>3</option>
                                <option value={4}>4</option>
                                <option value={5}>5 (Very Important)</option>

                            </select>
                        </div>
                        <div id='modal-footer'>
                            <hr></hr>
                            <div className='buttons' >
                            
                            <button onClick={handleAddTask} className='save-task'>Save Task</button>
                            <button onClick={() => setShowTaskModal(false)} className='close-modal'>Cancel</button>    

                            </div>                        
                        </div>
                        

                    </div>
                </div>
            )}
        </div>
    )
}