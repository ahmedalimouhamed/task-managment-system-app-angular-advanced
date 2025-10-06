import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task } from '../../models/task';

@Injectable({
  providedIn: 'root'
})
export class TaskApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/tasks';

  getAllTasks():Observable<Task[]>{
    return this.http.get<Task[]>(`${this.apiUrl}`)
  }

  getTask(id: string): Observable<Task>{
    return this.http.get<Task>(`${this.apiUrl}/${id}`);
  }

  createTask(task: Omit<Task, 'id'>):Observable<Task>{
    return this.http.post<Task>(this.apiUrl, task);
  }

  updateTask(id: string, task: Partial<Task>): Observable<Task>{
    return this.http.patch<Task>(`${this.apiUrl}/$id`, task);
  }

  deleteTask(id: string): Observable<void>{
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
  }
}
