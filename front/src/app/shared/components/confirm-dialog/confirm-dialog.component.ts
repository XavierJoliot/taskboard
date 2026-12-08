// Boîte de confirmation réutilisable (remplace window.confirm, bloquant et impossible à styler).
// Purement presentational : elle affiche un titre et un message et émet confirmed / cancelled.
// C'est le parent qui décide quand l'afficher (@if) et quoi faire de la réponse.
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Échap = Annuler, comme une boîte de dialogue native
  host: { '(document:keydown.escape)': 'cancel()' },
})
export class ConfirmDialogComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('Supprimer');
  // busy : action en cours (ex. : on attend l'API) → boutons désactivés
  readonly busy = input(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  private readonly cancelButton = viewChild.required<ElementRef<HTMLButtonElement>>('cancelButton');

  constructor() {
    // Focus sur « Annuler » à l'ouverture : l'action destructrice n'est jamais celle par défaut
    afterNextRender(() => this.cancelButton().nativeElement.focus());
  }

  cancel(): void {
    if (!this.busy()) {
      this.cancelled.emit();
    }
  }
}
