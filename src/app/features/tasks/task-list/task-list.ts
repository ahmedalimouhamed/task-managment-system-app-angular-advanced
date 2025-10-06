import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TaskService } from '../../../core/services/task-service';
import { NotificationService } from '../../../core/services/notification-service';
import { UtilsService } from '../../../core/services/utils-service';
import { Task, TaskFilters } from '../../../models/task';
import { RouterLink } from "@angular/router";
import { SeedService } from '../../../core/services/seed-service';
import { PriorityColorPipe } from '../../../shared/pipes/priority-color-pipe';
import { StatusIconPipe } from '../../../shared/pipes/status-icon-pipe';
import { FormatDatePipe } from '../../../shared/pipes/format-date-pipe';
import { TruncatePipe } from '../../../shared/pipes/truncate-pipe';

@Component({
  selector: 'app-task-list',
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    RouterLink,
    PriorityColorPipe,
    StatusIconPipe,
    FormatDatePipe,
    TruncatePipe
  ],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss'
})
export class TaskList implements OnInit {
  private taskService = inject(TaskService);
  private notificationService = inject(NotificationService);
  utilsService = inject(UtilsService);
  private fb = inject(FormBuilder);
  private taskSeed = inject(SeedService)

  filtersForm: FormGroup;
  showFilters = signal(false);
  viewMode = signal<'list' | 'grid'>('list');

  filteredTasks = this.taskService.filteredTasks;
  availableTags = this.taskService.availableTags;
  stats = this.taskService.stats;

  constructor(){
    this.filtersForm = this.createFiltersForm();
    this.taskSeed.seedSampleData();
  }

  ngOnInit(): void {
      this.filtersForm.valueChanges.subscribe(filters => {
        this.taskService.updateFilters(filters)
        console.log('filters', filters)
      });
  }

  private createFiltersForm(): FormGroup{
    return this.fb.group({
      search: [''],
      status: ['all'],
      priority: ['all'],
      tags: [[]],
      sortBy: ['dueDate'],
      sortOrder: ['asc']
    });
  }

  toggleFilters(): void{
    this.showFilters.update(show => !show)
  }

  clearFilters(): void{
    this.filtersForm.patchValue({
      search: '',
      status: 'all',
      priority: 'all',
      tags: [],
      sortBy: 'dueDate',
      sortOrder: 'asc'
    })
  }

  toggleViewMode(): void{
    this.viewMode.update(mode => mode === 'list' ? 'grid': 'list');
  }

  toggleTaskStatus(task: Task): void{
    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    this.taskService.updateTask(task.id, {status:newStatus});

    this.notificationService.success(
      'Statut mis à jour',
      `Tâche marquée comme ${newStatus} === 'completed' ? 'terminée' : 'à faire'`
    );
  }

  deleteTask(taskId: string): void{
    if(confirm('Etes vous sure de vouloir supprimer cette tâche?')){
      this.taskService.deleteTask(taskId);
      this.notificationService.success('Tâche supprimée', 'La tâche a été supprimée avec sccès');
    }
  }

  toggleTagFilters(tag: string): void{
    const currentTags = this.filtersForm.get('tags')?.value || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter((t: string) => t !== tag)
      : [...currentTags, tag];

    this.filtersForm.patchValue({tags: newTags})
  }

  getPriorityColor(priority: string): string{
    switch(priority){
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  }

  getStatusIcon(status: string): string{
    switch (status) {
      case 'completed': return '✅';
      case 'in-progress': return '🔄';
      case 'todo': return '⏳';
      default: return '📝';
    }
  }

  isOverdue(task: Task): boolean{
    return this.utilsService.isOverdue(task.dueDate);
  }

  formatDate(date: Date | null): string{
    return this.utilsService.formatDate(date);
  }
}
