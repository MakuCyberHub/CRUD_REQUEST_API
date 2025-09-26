import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskRequest } from './dto/create-task.request';
import { TaskStatus } from './enums/task-status.enum';
export interface Task {
  id: number;
  name: string;
  description: string;
  status: TaskStatus;
  createdAt: Date;
  createdBy?: string;
}

let tasks: Task[] = [
    { 
      "id": 1, 
      "name": "task1", 
      "description": "Prepare the project documentation and finalize the overview.", 
      "status" : TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    {
      "id": 2, 
      "name": "task2", 
      "description": "Review pull requests and check code quality for the new feature.",
      "status" : TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    {
      "id": 3, 
      "name": "task3", "description": "Update the database schema to include new user preferences.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 4, 
      "name": "task4", 
      "description": "Fix the login bug reported by QA on the staging environment.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 5, 
      "name": "task5",
      "description": "Optimize API calls to improve response time for dashboard data.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 6, 
      "name": "task6",
      "description": "Test the mobile app UI on multiple devices for compatibility.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 7,
      "name": "task7",
      "description": "Implement pagination on the task list page for better usability.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 8,
      "name": "task8",
      "description": "Deploy the updated version of the backend service to production.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 9,
      "name": "task9",
      "description": "Write unit tests for the task service to improve coverage.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 10,
      "name": "task10",
      "description": "Research and integrate an email notification service.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    {
      "id": 11,
      "name": "task11",
      "description": "Set up environment variables for staging and production builds.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 12,
      "name": "task12", 
      "description": "Conduct user interviews to collect feedback on the new dashboard.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 13,
      "name": "task13",
      "description": "Design wireframes for the updated profile management screen.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    {
      "id": 14,
      "name": "task14",
      "description": "Migrate old task data into the new database system.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 15,
      "name": "task15",
      "description": "Improve search functionality by adding fuzzy matching.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()},
    { "id": 16,
      "name": "task16", 
      "description": "Refactor the task controller to simplify logic and improve readability.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 17,
      "name": "task17",
      "description": "Configure CI/CD pipelines to automate deployment steps.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 18,
     "name": "task18",
     "description": "Update third-party libraries to the latest stable versions.",
     "status": TaskStatus.PENDING,
     "createdAt" : new Date()
    },
    {
      "id": 19,
      "name": "task19",
      "description": "Add dark mode support to the web application interface.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 20,
      "name": "task20",
      "description": "Investigate error logs to identify the root cause of crashes.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 21,
      "name": "task21",
      "description": "Implement JWT authentication for securing API routes.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    {
      "id": 22,
      "name": "task22",
      "description": "Create onboarding documentation for new developers.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 23,
      "name": "task23",
      "description": "Fix layout issues on the settings page for smaller screens.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 24,
      "name": "task24",
      "description": "Set up Redis caching to improve API performance.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 25,
      "name": "task25",
      "description": "Perform load testing to evaluate system scalability.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 26,
      "name": "task26",
      "description": "Add file upload functionality for user profile images.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 27,
       "name": "task27",
       "description": "Write end-to-end tests for the task management module.",
       "status": TaskStatus.PENDING,
       "createdAt" : new Date()
    },
    { 
      "id": 28,
      "name": "task28",
      "description": "Integrate third-party analytics to track user engagement.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    {
      "id": 29,
      "name": "task29",
      "description": "Update error handling to return user-friendly messages.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 30,
      "name": "task30", 
      "description": "Research potential improvements for database indexing.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 31,
      "name": "task31", 
      "description": "Enable two-factor authentication for enhanced security.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 32,
      "name": "task32",
      "description": "Update the landing page with the latest marketing content.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 33,
      "name": "task33",
      "description": "Fix inconsistencies in date formatting across the application.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 34,
      "name": "task34",
      "description": "Set up a monitoring dashboard for system health metrics.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 35,
      "name": "task35",
      "description": "Enhance search filters to allow multiple field selections.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 36,
      "name": "task36",
      "description": "Update API documentation in Swagger for new endpoints.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 37,
      "name": "task37",
      "description": "Improve form validation for better user experience.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 38,
      "name": "task38",
      "description": "Implement role-based access control for admin features.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 39,
      "name": "task39",
      "description": "Fix caching issues causing outdated data to appear.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
    { 
      "id": 40,
      "name": "task40",
      "description": "This is task number 40, the name of the task that we work on and is working successfully.",
      "status": TaskStatus.PENDING,
      "createdAt" : new Date()
    },
];

@Injectable()
export class TaskService {
  getTasks(page: number, limit: number){
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const data = tasks.slice(startIndex, endIndex);
    if (data.length === 0) {
      throw new NotFoundException(`No more data available`);
    
    }
    return { 
      status: 201,
      message: 'Tasks fetched successfully',
      data, 
      total: tasks.length, 
      page, 
      limit
  }
  }

  deleteTaskById(id: number) {
    const task = tasks.find( task => task.id == id);
    if(!task)
    throw new NotFoundException(`Task with this ${id} number does not exist`);
    tasks = tasks.filter( task => task.id != id);
    return `Task with ID Number ${id} is deleted successfully`;
  }
  
  findAllTasks(): Task[] {
    return tasks;
  }
  findTaskById(id: number): Task | undefined {
    const task = tasks.find(task => task.id == id);
    if (!task) throw new NotFoundException(`Task with this ${id} number does not exist`);
    return task;
  }
  create(createTaskRequest: CreateTaskRequest): Task[] {
    // TODO: Find the task with the request name, if exists return conflict
    const taskExists = tasks.find(
      (task) =>
        task.name.toLowerCase() === createTaskRequest.name.toLowerCase(),
    );

    if (taskExists) throw new ConflictException('Task with this name exists');

    // TODO: Generate the new task ID (numerical ID)
    let id: number = 0;
    // Case Two: there is at least one task, ID = LastID + 1
    if (tasks.length > 0) {
      const lastTask = tasks[tasks.length - 1];
      id = lastTask.id + 1;
    }
    // Case One: there is no task, ID = 1
    else if (tasks.length === 0) id = 1;
    // const id = tasks.length > 0 ? (tasks[tasks.length - 1]).id + 1 : 1;

    const newTask: Task = {
      id,
      ...createTaskRequest,
      createdAt: new Date(),
      status: TaskStatus.PENDING,
    };

    tasks.push(newTask);

    return tasks;
  }
    updateTaskByName(name: string, updatedTask: CreateTaskRequest) {
        const task = tasks.find( task => task.name == name);
        if(!task)
            throw new NotFoundException('Task with this name does not exist');
        const updatedDesc = updatedTask.description ? updatedTask.description : task.description;
        const UpdatedTask = {
            ...task,
            description: updatedDesc,
           
        }
     tasks = tasks.filter(task => task.name != name);

     tasks.push(UpdatedTask)

     return UpdatedTask
    }
}
