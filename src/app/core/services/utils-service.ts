import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {
  formatDate(date: Date | null): string{
    if(!date) return 'Aucune date';

    const now = new Date();
    const taskDate = new Date(date);
    const diffTime = taskDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if(diffDays === 0) return 'Aujoud\'hui';
    if(diffDays === 1) return 'Demain';
    if(diffDays === -1) return 'Hier';
    if(diffDays < 0) return `Il y a ${Math.abs(diffDays)} jour(s)`;
    if(diffDays < 7) return `Dans ${diffDays} jou(s)`;

    return taskDate.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  isOverdue(date: Date | null): boolean{
    if(!date) return false;
    return new Date(date) < new Date();
  }

  getDaysUntilDue(date: Date | null): number{
    if(!date) return Infinity;

    const now = new Date();
    const dueDate = new Date(date);
    const diffTime = dueDate.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  generateColorFromString(str: string): string{
    let hash = 0;
    for(let i = 0; i <= str.length; i++){
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    const hue = hash % 360;
    return `hsl(${hue}, 70%, 50%)`
  }

  truncateTest(text: string, maxLength: number): string{
    if(text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void{
    let timeout: ReturnType<typeof setTimeout>;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait)
    }
  }
}
