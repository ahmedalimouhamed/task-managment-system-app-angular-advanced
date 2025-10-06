import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {Router, ActivatedRoute} from '@angular/router';
import { TaskService } from '../../../core/services/task-service';
import { NotificationService } from '../../../core/services/notification-service';
import { UtilsService } from '../../../core/services/utils-service';
import { Task } from '../../../models/task';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss'
})
export class TaskForm implements OnInit {
  private taskService = inject(TaskService);
  private notificationService = inject(NotificationService);
  utilsService = inject(UtilsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);

  taskForm: FormGroup;
  isEditMode = false;
  currentTaskId: string | null = null;
  availableTags = this.taskService.availableTags;

  priorities = [
    { value: 'low', label: '🟢 Basse', color: '#10b981' },
    { value: 'medium', label: '🟡 Moyenne', color: '#f59e0b' },
    { value: 'high', label: '🔴 Haute', color: '#ef4444' }
  ];

  statuses = [
    { value: 'todo', label: '⏳ À faire', icon: '⏳' },
    { value: 'in-progress', label: '🔄 En cours', icon: '🔄' },
    { value: 'completed', label: '✅ Terminé', icon: '✅' }
  ];

  constructor(){
    this.taskForm = this.createForm();
  }

  ngOnInit(): void {
      this.route.params.subscribe(params => {
        if(params['id']){
          this.isEditMode = true;
          this.currentTaskId = params['id'];
          this.loadTaskForEdit();
        }
      })
  }

  private createForm(): FormGroup{
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      priority: ['medium', Validators.required],
      status: ['todo', Validators.required],
      dueDate: [null],
      tags: [[]]
    })
  }

  private loadTaskForEdit(): void{
    const task = this.taskService.tasks().find(t => t.id === this.currentTaskId);
    if(task){
      this.taskForm.patchValue({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ? this.formatDateForInput(task.dueDate) : null,
        tags: task.tags
      });
    }else{
      this.notificationService.error('Erreur', 'Tâche non trouvé');
      this.router.navigate(['/tasks']);
    }
  }

  private formatDateForInput(date: Date): string{
    return new Date(date).toISOString().split('T')[0]
  }

  onSubmit(): void{
    if(this.taskForm.valid){
      const formData = this.taskForm.value;
      const taskData = {
        ...formData,
        dueDate: formData.dueDate ? new Date(formData.dueDate) : null
      };

      try{
        if(this.isEditMode && this.currentTaskId){
          this.taskService.updateTask(this.currentTaskId, taskData);
          this.notificationService.success(
            'Tâche mise à jour',
            'la tâche a été modifiée avec succès'
          )
        }else{
          this.taskService.addTask(taskData);
          this.notificationService.success(
            'Tâche créée',
            'La tâche a été ajoutée avec succès'
          )
        }

        this.router.navigate(['/tasks']);
      }catch(error){
        this.notificationService.error(
          'Erreur',
          'Une erreur est survenue lors de la sauvgarde'
        );
      }
    }else{
      this.markFormGroupTouched();
      this.notificationService.warning(
        'Formulaire invalide',
        'veuillez corriger les erreurs dans le formulaire'
      );
    }
  }

  private markFormGroupTouched(): void{
    Object.keys(this.taskForm.controls).forEach(key => {
      const control = this.taskForm.get(key);
      control?.markAsTouched();
    })
  }

  toggleTag(tag: string): void{
    const currentTags = this.taskForm.get('tags')?.value || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter((t: string) => t !== tag)
      : [...currentTags, tag];
    this.taskForm.patchValue({tags: newTags});
  }

  addNewTag(event: Event): void{
    event.preventDefault();
    const input = event.target as HTMLInputElement;
    const newTag = input.value.trim();

    if(newTag && this.availableTags().includes(newTag)){
      this.toggleTag(newTag);
      input.value = '';
    }
  }

  cancel():void{
    if(this.taskForm.dirty){
      if(confirm('Voulez-vous vraiment annuler ? les modifications seront perdues.')){
        this.router.navigate(['/tasks']);
      }
    }else{
      this.router.navigate(['/tasks']);
    }
  }

  get today(): string{
    return new Date().toISOString().split('T')[0]
  }
}
