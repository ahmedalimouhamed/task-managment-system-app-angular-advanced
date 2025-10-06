import { Injectable, signal, computed, effect, Signal } from '@angular/core';
import {Task, TaskFilters, TaskStats} from '../../models/task'

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSignal = signal<Task[]>(this.loadFromLocalStorage());
  private filtersSignal = signal<TaskFilters>(this.getDefaultFilters());

  private priorities = ['low', 'medium', 'high'] as const;
  private statuses = ['todo', 'in-progress', 'complered'] as const;
  private defaultTags = ['work', 'personal', 'shopping', 'health', 'learning'];

  public tasks = this.tasksSignal.asReadonly();
  public filters = this.filtersSignal.asReadonly();

  public filteredTasks: Signal<Task[]> = computed(() => {
    const tasks = this.tasks();
    const filters = this.filters();

    return tasks
      .filter(task => this.matchesFilters(task, filters))
      .sort((a, b) => this.sortTasks(a, b, filters));
  });

  public stats = computed(() : TaskStats => {
    const tasks = this.tasks();
    const now = new Date();

    return{
      total: tasks.length,
      completed: tasks.filter(t => t.status === 'completed').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      todo: tasks.filter(t => t.status === 'todo').length,
      overdue: tasks.filter(t => 
        t.dueDate && 
        t.status !== 'completed' &&
        new Date(t.dueDate) < now
      ).length
    }
  });

  public availableTags = computed(() => {
    const allTags = this.tasks().flatMap(task => task.tags);
    return [...new Set([...this.defaultTags, ...allTags])];
  });

  constructor(){
    effect(() => {
      const tasks = this.tasks();
      this.saveToLocalStorage(tasks);
    });
  }

  addTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>): void{
    const newTask: Task = {
      ...taskData,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: null
    };

    this.tasksSignal.update(tasks => [...tasks, newTask]);
  }

  updatTask(id: string, updates: Partial<Task>): void{
    this.tasksSignal.update(tasks => 
      tasks.map(task => 
        task.id === id
          ? {
            ...task,
            ...updates,
            updatedAt: new Date(),
            completedAt: updates.status === 'completed' ? new Date() : task.completedAt
          }
          : task
      )
    )
  }

  deleteTask(id: string): void{
    this.tasksSignal.update(tasks => tasks.filter(task => task.id !== id));
  }

  updateFilters(filters: Partial<TaskFilters>):void{
    this.filtersSignal.update(current => ({...current, ...filters}));
  }

  clearFilters(): void{
    this.filtersSignal.set(this.getDefaultFilters());
  }

  private matchesFilters(task: Task, filters: TaskFilters): boolean{
    const matchesSearch = !filters.search || 
      task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      task.description.toLowerCase().includes(filters.search.toLowerCase());

    const matchesStatus = filters.status === 'all' || task.status === filters.status;
    const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;
    const matchesTags = filters.tags.length === 0 ||
      filters.tags.some(tag => task.tags.includes(tag))

    return matchesSearch && matchesStatus && matchesPriority && matchesTags;
  }

  private sortTasks(a: Task, b: Task, filters: TaskFilters): number{
    const order = filters.sortOrder === 'asc' ? 1 : -1;

    switch(filters.sortBy){
      case 'dueDate': return this.compareDates(a.dueDate, b.dueDate) * order;
      case 'priority': return this.comparePriority(a.priority, b.priority) * order;
      case 'createdAt': return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * order;
      case 'title': return a.title.localeCompare(b.title) * order;
      default: return 0;
    }
  }

  private compareDates(a:Date| null, b: Date | null): number{
    if(!a && !b) return 0;
    if(!a) return 1;
    if(!b) return -1;
    return new Date(a).getTime() - new Date(b).getTime();
  }

  private comparePriority(a:Task['priority'], b: Task['priority']): number{
    const priorityOrder = {high: 3, medium: 2, low: 1};
    return priorityOrder[a] - priorityOrder[b];
  }

  private generateId(): string{
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  private getDefaultFilters(): TaskFilters{
    return {
      search: '',
      status: 'all',
      priority: 'all',
      tags: [],
      sortBy: 'dueDate',
      sortOrder: 'asc'
    };
  }

  private loadFromLocalStorage(): Task[]{
    if(typeof window !== 'undefined' && window.localStorage){
      const saved = localStorage.getItem('task-manager-tasks');
      if(saved){
        const tasks = JSON.parse(saved);
        return tasks.map((task: any) => ({
          ...task,
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
          createdDate: new Date(task.createdAt),
          updatedAt: new Date(task.createdAt),
          completedAt: task.comptetedAt ? new Date(task.completedAt) : null
        }))
      }
    }
    return [];
  }

  private saveToLocalStorage(tasks: Task[]): void{
    if(typeof window !== 'undefined' && window.localStorage){
      localStorage.setItem('task-manager-tasks', JSON.stringify(tasks));
    }
  }

}
