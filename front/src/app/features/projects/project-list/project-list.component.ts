import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ProjectNameFormComponent } from '../components/project-name-form/project-name-form.component';
import { Project } from '../models/project.model';
import { ProjectListStore } from '../state/project-list.store';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [RouterLink, DatePipe, ProjectNameFormComponent, ConfirmDialogComponent],
  providers: [ProjectListStore],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.css',
  // Un clic n'importe où dans la page referme le menu ⋯ ouvert
  host: { '(document:click)': 'openMenuId.set(null)' },
})
export class ProjectListComponent implements OnInit {
  readonly store = inject(ProjectListStore);

  // États d'interface : quel formulaire / menu / dialogue est ouvert
  readonly showCreate = signal(false);
  readonly openMenuId = signal<number | null>(null);
  readonly renamingId = signal<number | null>(null);
  readonly projectToDelete = signal<Project | null>(null);

  // ngOnInit : cycle de vie, appelé une fois à l'affichage (≈ useEffect(..., []))
  ngOnInit(): void {
    this.store.load();
  }

  toggleMenu(event: MouseEvent, id: number): void {
    // stopPropagation : le clic ne remonte pas jusqu'au document (qui refermerait le menu aussitôt)
    event.stopPropagation();
    this.openMenuId.update((current) => (current === id ? null : id));
  }

  async onCreate(name: string): Promise<void> {
    if (await this.store.create(name)) {
      this.showCreate.set(false);
    }
  }

  async onRename(id: number, name: string): Promise<void> {
    if (await this.store.rename(id, name)) {
      this.renamingId.set(null);
    }
  }

  async onConfirmDelete(project: Project): Promise<void> {
    if (await this.store.delete(project.id)) {
      this.projectToDelete.set(null);
    }
  }
}
