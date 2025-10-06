import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router'
import { TaskService } from '../../../core/services/task-service';
import { NotificationService } from '../../../core/services/notification-service';
import { UtilsService } from '../../../core/services/utils-service';
import { Task } from '../../../models/task';

@Component({
  selector: 'app-task-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss'
})
export class TaskDetail implements OnInit {
  private taskService = inject(TaskService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
  utilsService = inject(UtilsService);
  task = signal<Task | null>(null);
  isLoading = signal(true);
  priorities: Array<Task['priority']> = ['low', 'medium', 'high']
  statuses : Array<Task['status']> = ['todo', 'in-progress', 'completed']

  ngOnInit(): void {
      this.route.params.subscribe(params => {
        this.loadTask(params['id'])
      })
  }
  private loadTask(taskId: string): void{
    this.isLoading.set(true);
    const foundTask = this.taskService.tasks().find(t => t.id == taskId);

    if(foundTask){
      this.task.set(foundTask);
    }else{
      this.notificationService.error('Erreur', 'Tâche non trouvé');
      this.router.navigate(['/tasks']);
    }

    this.isLoading.set(false);
  }

  toggleStatus(): void{
    const currentTask = this.task();
    if(!currentTask) return;
    const newStatus = currentTask.status === 'completed' ? 'todo' : 'completed';
    this.taskService.updateTask(currentTask.id, {status: newStatus});

    this.loadTask(currentTask.id);
    this.notificationService.success(
      'Statut mis à jour',
      `Tâhe marquée comme  ${newStatus === 'completed' ? 'terminée' : 'à faire'}`
    );
  }

  updatePriority(priority: Task['priority']): void{
    const currentTask = this.task();
    if(!currentTask) return;

    this.taskService.updateTask(currentTask.id, {priority});
    this.loadTask(currentTask.id);

    this.notificationService.success('Piorité mise à jour', 'la priorité a été modifiée')
  }

  updateStatus(status: Task['status']): void{
    const currentTask = this.task();
    if(!currentTask) return;

    this.taskService.updateTask(currentTask.id, {status});
    this.loadTask(currentTask.id);

    this.notificationService.success('Statut mis à jour', 'le statut a été modifié');
  }

  deleteTask(): void{
    const currentTask = this.task();
    if(!currentTask) return;

    if(confirm("Etes-vous sûr de vouloir spprimer cette tâche? cette action est irrevisible.")){
      this.taskService.deleteTask(currentTask.id);
      this.notificationService.success('Tâche supprimée', 'la tache a été supprimée avec succès');
      this.router.navigate(['/tasks']);
    }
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

  isOverdue(): boolean{
    const task = this.task(); 
    return task ? this.utilsService.isOverdue(task.dueDate) : false;
  }

  formatDate(date: Date | null): string{
    return this.utilsService.formatDate(date);
  }

  getDayUntilDue():number{
    const task = this.task();
    return task ? this.utilsService.getDaysUntilDue(task.dueDate): Infinity;
  }

  copyTaskLink():void{
    const task = this.task();
    if(task){
      const url = `${window.location.origin}/tasks/${task.id}`;
      navigator.clipboard.writeText(url).then(() => {
        this.notificationService.success('Lien copié', 'le lient de la tâche a été copié dans le presse-papier');
      })
    }
  }
}
