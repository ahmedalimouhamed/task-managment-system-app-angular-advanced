import { Injectable, inject } from '@angular/core';
import { NotificationService } from './notification-service';

@Injectable({
  providedIn: 'root'
})
export class PersistenceService {
  private notificationService = inject(NotificationService);

  save<T>(key: string, data: T): void{
    try{
      localStorage.setItem(`task-manage-${key}`, JSON.stringify(data))
    }catch(error){
      this.notificationService.error(
        'Erreur de sauvegarde',
        'Impossible de dsauvegarder les données'
      );
      console.error('Save error : ', error);
    }
  }

  load<T>(key: string, defaultValue: T):T{
    try{
      const saved = localStorage.getItem(`task-manager-${key}`);
      return saved ? JSON.parse(saved) : defaultValue;
    }catch(error){
      this.notificationService.error(
        'Erreur de chargement',
        'Impossible de charger les données'
      );
      console.log('Load error', error);
      return defaultValue
    }
  }

  remove(key: string): void{
    try{
      localStorage.removeItem(`task-manager-${key}`);
    }catch(error){
      console.error('Rmove error : ', error)
    }
  }

  clearAll(): void{
    try{
      const keys = Object.keys(localStorage).filter(key => 
        key.startsWith('task-manager-')
      )
      keys.forEach(key => localStorage.removeItem(key))
    }catch(error){
      console.error('Clear all error : ', error)
    }
  }

  exportData():void{
    try{
      const data: any = {};
      const keys = Object.keys(localStorage).filter(key =>
        key.startsWith('task-manager-')
      );

      keys.forEach(key =>{
        data[key] =localStorage.getItem(key);
      });

      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json'
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `task-manager-backup-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);

      this.notificationService.success(
        'Export réussi',
        'Vos données ont été exportées avec succèes'
      );

    }catch(error){
      this.notificationService.error(
        'Erreur d\'export',
        'Impossible d\'exporter les données'
      );
    }
  }

  importData(file: File): Promise<void>{
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try{
          const data = JSON.parse(e.target?.result as string);

          Object.keys(data).forEach(key => {
            if(key.startsWith('task-manager-')){
              localStorage.setItem(key, data[key])
            }
          });

          this.notificationService.success(
            'Import réussi',
            'vos données ont été importées avec succès'
          )
          resolve();
        }catch(error){
          this.notificationService.error(
            'Erreur d\'import',
            'Le fichier est introuvable'
          );
          reject(error);
        }
      };

      reader.onerror = () => {
        this.notificationService.error(
          'Erreur de lecture',
          'Impossible de lire le fichier'
        );
        reject(new Error('file reading error'));
      };

      reader.readAsText(file);
    })
  }
}
