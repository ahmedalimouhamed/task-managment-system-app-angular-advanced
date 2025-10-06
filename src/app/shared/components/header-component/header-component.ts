import { Component, inject } from '@angular/core';
import { TaskService } from '../../../core/services/task-service';
import { SeedService } from '../../../core/services/seed-service';

@Component({
  selector: 'app-header-component',
  imports: [],
  templateUrl: './header-component.html',
  styleUrl: './header-component.scss'
})
export class HeaderComponent {
  private taskSrvice = inject(TaskService);
  private seedService = inject(SeedService);

  stats = this.taskSrvice.stats;
  currentDate = new Date();

  getFormattedDate(): string{
    return this.currentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  seedSampleData(): void{
    this.seedService.seedSampleData();
  }
}
