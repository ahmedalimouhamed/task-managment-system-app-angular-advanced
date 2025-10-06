import { Injectable, inject } from '@angular/core';
import {TaskService} from './task-service';

@Injectable({
  providedIn: 'root'
})
export class SeedService {
  private taskService = inject(TaskService);

  seedSampleData(): void{
    if(this.taskService.tasks().length > 0){
      console.log("Date Already exists, skipping seed");
      return;
    }

     const sampleTasks = [
      {
        title: 'Planifier le projet Angular',
        description: 'Créer la structure et les composants principaux',
        priority: 'high' as const,
        status: 'completed' as const,
        dueDate: new Date('2024-01-15'),
        tags: ['work', 'angular']
      },
      {
        title: 'Faire les courses',
        description: 'Acheter des fruits, légumes et produits ménagers',
        priority: 'medium' as const,
        status: 'todo' as const,
        dueDate: new Date('2024-01-20'),
        tags: ['personal', 'shopping']
      },
      {
        title: 'Réviser TypeScript',
        description: 'Se préparer pour les concepts avancés',
        priority: 'high' as const,
        status: 'in-progress' as const,
        dueDate: new Date('2024-01-25'),
        tags: ['learning', 'typescript']
      },
      {
        title: 'Sport',
        description: '30 minutes de course à pied',
        priority: 'low' as const,
        status: 'todo' as const,
        dueDate: null,
        tags: ['health', 'personal']
      },
      {
        title: 'Réunion d\'équipe',
        description: 'Préparer le point hebdomadaire',
        priority: 'medium' as const,
        status: 'todo' as const,
        dueDate: new Date('2024-01-18'),
        tags: ['work']
      }
    ];

    sampleTasks.forEach(task => this.taskService.addTask(task));
    console.log('Sample data seeded successfully!')
  }

  clearAllData():void{
    if(confirm('Etes vous sur de voloir supprimer toutes les données?')){
      localStorage.removeItem('task-manager-tasks');
      window.location.reload();
    }
  }
}
