import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Task } from './task.model';
import { TaskService } from './services/task.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'frontend';
  //When a variable is declared directly inside a class (outside of any method or constructor), it is called a Property (or Class Field).

  tasks : Task[] = [];

  newTaskTitle : string = '';
  
  constructor(private taskservice : TaskService) {}

  ngOnInit() : void {
    this.loadTasks();
  }
  

  loadTasks() : void {
    this.taskservice.getTasks().subscribe({
      next: (data) => {
        this.tasks = data;
        console.log('Tasks fetched from SQLite:', this.tasks);
      },
      error: (err) => {
        console.error('Error fetching tasks from server' , err);    // console.error -- Renders with a bright red background, a red warning icon, and high-contrast text. When scanning through dozens of normal application logs, errors stand out instantly.
      }
    });
  }

  addTask() : void {
    
    if(!this.newTaskTitle.trim()){    // in js an empty string is considered false 
      //console.log('emptystring');
      return;
    }

    this.taskservice.addTask(this.newTaskTitle.trim()).subscribe({
      next:(createdTask) => {
        // Option A: Add the newly created task to the front of our local array
        //Your Express API returns the single newly created row ({ id, title, isCompleted }) with status 201.
        //Instead of making an extra round-trip network call to fetch all tasks again, unshift() inserts that returned object right at index 0 (the top of the list). The UI updates instantaneously.
        this.tasks.unshift(createdTask);

        //Reset input box
        this.newTaskTitle = '';
      },

      error: (err) => {
        console.error('Error adding task', err);
      }

    });

  }


  toggleTask(task : Task) : void {      //Each task is sent as a parameter and the api needs only id and changedstatus as api parameters(payload) 
    
    const updatedStatus = task.isCompleted ? 0 : 1;   // changes it the opposite value (if 0 => 1 and if 1 => 0)

    this.taskservice.updateTaskStatus(task.id , updatedStatus).subscribe({
      
      next : () => {
        task.isCompleted = updatedStatus;  // Update the local task object directly in memory
      },
      error : (err) => {
        console.error('Error updating task status' , err);
      }

    });

  }


  deleteTask(task : Task , event : MouseEvent) : void {
    event.stopPropagation();

    this.taskservice.deleteTask(task.id).subscribe({
    
    next : () => {
      this.tasks = this.tasks.filter(t => t.id !== task.id)  //t: Represents each individual task item as the filter loops through this.tasks one by one.  
                            //filter() does not modify or mutate the original array in place. It always produces a fresh array.
    },
    error : (err) => {
      console.error('Error deleting task', err);
    }

    })

  }





}
