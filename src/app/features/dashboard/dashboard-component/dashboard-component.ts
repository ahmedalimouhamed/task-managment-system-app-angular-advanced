import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TaskService } from '../../../core/services/task-service';
import { UtilsService } from '../../../core/services/utils-service';
import { Task } from '../../../models/task';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-dashboard-component',
  imports: [RouterLink, CommonModule],
  templateUrl: './dashboard-component.html',
  styleUrl: './dashboard-component.scss'
})
export class DashboardComponent {
  private taskService = inject(TaskService);
  private utilsService = inject(UtilsService);


  stats = this.taskService.stats;
  recentTasks = computed(() => 
    this.taskService.tasks()
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
      .slice(0, 5)
  );

  urgentTasks = computed(() => 
    this.taskService.tasks()
      .filter(task => 
        task.priority === 'high' && 
        task.status !== 'completed' && 
        !this.utilsService.isOverdue(task.dueDate)
      )
      .slice(0, 3)
  );

  overdueTasks = computed(() => 
    this.taskService.tasks()
      .filter(task => 
        this.utilsService.isOverdue(task.dueDate!) &&
        task.status !== 'completed'
      )
      .slice(0, 3)
  );

  getCompletionPercentage():number {
    const stats = this.stats();
    return stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  }

  getPriorityColor(priority: Task['priority']): string{
    switch(priority){
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  }

  getStatusIcon(status: Task['status']): string{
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

  getProductivityScore():number{
    const stats = this.stats();
    if(stats.total === 0) return 0;

    const completeWeight = stats.completed * 1;
    const inProgressWeight = stats.inProgress * 0.5;
    const overDuePenalty = stats.overdue * 0.2;

    return Math.max(0, Math.round(((completeWeight + inProgressWeight - overDuePenalty) / stats.total) * 100));
  }

  getProductivityLevel(): string{
    const score = this.getProductivityScore();
    if(score >= 80) return 'Excellent';
    if(score >= 60) return 'bon';
    if(score >= 40) return 'Moyen';
    return 'A améliorer';
  }
}
