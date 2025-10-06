import { Injectable, signal, computed, effect, Signal, inject } from '@angular/core';
import {Task, TaskFilters, TaskStats} from '../../models/task'
import { TaskApiService } from './task-api-service';
import { NotificationService } from './notification-service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private taskApi = inject(TaskApiService);
  private notificationService = inject(NotificationService);

  private tasksSignal = signal<Task[]>([]);
  private filtersSignal = signal<TaskFilters>(this.getDefaultFilters());
  private isLoading = signal(false);
  private priorities = ['low', 'medium', 'high'] as const;
  private statuses = ['todo', 'in-progress', 'completed'] as const;
  private defaultTags = ['work', 'personal', 'shopping', 'health', 'learning'];

  public tasks = this.tasksSignal.asReadonly();
  public filters = this.filtersSignal.asReadonly();
  public loading = this.isLoading.asReadonly();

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
    this.loadTasks()
  }

  loadTasks(): void{
    this.isLoading.set(true);
    this.taskApi.getAllTasks().subscribe({
      next: (tasks) => {
        this.tasksSignal.set(tasks);
        this.isLoading.set(false);
      },

      error: error => {
        this.notificationService.error('Erreur', 'Impossible d charger les taches');
        this.isLoading.set(false)
        console.error('Error loading tasks : ', error);
      }
    })
  }

  addTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>): void{
    const newTask: Omit<Task, 'id'> = {
      ...taskData,
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: taskData.status === 'completed' ? new Date() : null
    };

    this.taskApi.createTask(newTask).subscribe({
      next: (task) => {
        this.tasksSignal.update(tasks => [...tasks, task]);
        this.notificationService.success('Succès', 'Tache créé avec succès');
      },

      error: (error) => {
        this.notificationService.error('erreur', 'Impossible de créer la tâche');
        console.error('Error creating task', error);
      }
    })
  }

  updateTask(id: string, updates: Partial<Task>): void{

    const updateData = {
      ...updates,
      updatedAt: new Date(),
      completedAt: updates.status === 'completed' ? new Date() : undefined
    };

    this.taskApi.updateTask(id, updateData).subscribe({
      next: (updatedTask) => {
        this.tasksSignal.update(tasks => 
          tasks.map(task => task.id === id ? updatedTask : task)
        );
        this.notificationService.success('succès', 'tâche mise à jour');
      },
      error: (error) => {
        this.notificationService.error('Erreur', 'Impossible de mettre à jour la tâche');
        console.error('Error updating task', error);
      }
    })
  }

  deleteTask(id: string): void{
    this.taskApi.deleteTask(id).subscribe({
      next: () => {
        this.tasksSignal.update(tasks => tasks.filter(task => task.id !== id));
        this.notificationService.success('Succès', 'Tâche supprimé');
      },

      error: (error) => {
        this.notificationService.error('Erreur', 'Impossible de supprimer la tâche');
        console.error('Error deleting task : ', error);
      }
    })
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
}
