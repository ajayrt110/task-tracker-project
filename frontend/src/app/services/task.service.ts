import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Task } from '../task.model';

@Injectable({
  providedIn: 'root'    //One single instance for the entire app. (refer about instance later)
})


//This clean separation ensures the Service is strictly responsible for how to talk to the API, while the Component decides what to do with the data when it arrives.


export class TaskService {

  // The base URL pointing directly to running Node/Express backend
  private apiUrl = 'http://localhost:3000/api/tasks';



  constructor(private http : HttpClient) { }


  // 1. GET ALL TASKS
  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(this.apiUrl);   //Network responses arrive as raw text/JSON. The angle brackets <Task[]> tell TypeScript to cast the parsed JSON into your strongly typed Task interface so you get autocomplete and compile-time error checking.
  }

  // 2. CREATE A TASK
  addTask(title: string): Observable<Task> {
    return this.http.post<Task>(this.apiUrl, { title });  //This is ES6 shorthand for { title: title }. Angular's HttpClient automatically serializes this JavaScript object into a JSON string (JSON.stringify) and sets the request header to Content-Type: application/json.
  }

  // 3. TOGGLE STATUS (PATCH)
  updateTaskStatus(id: number, isCompleted: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, { isCompleted });  // Template literal -- Dynamically appends the task ID to the route. If id is 2, the URL becomes: http://localhost:3000/api/tasks/2.
  }

  // 4. DELETE A TASK
  deleteTask(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }


  // this.taskService.getTasks(); --- Nothing happens! will do nothing over the network. The request only fires when the Component actually subscribes to it:
}

