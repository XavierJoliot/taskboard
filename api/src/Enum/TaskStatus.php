<?php

namespace App\Enum;

enum TaskStatus: string
{
    case ToDo = 'todo';
    case InProgress = 'in_progress';
    case Done = 'done';

    public function label(): string
    {
        return match ($this) {
            self::ToDo => 'À faire',
            self::InProgress => 'En cours',
            self::Done => 'Terminée',
        };
    }

    /**
     * Règle métier : une tâche terminée peut être rouverte (en cours),
     * mais pas renvoyée à "à faire". Tout le reste est autorisé.
     */
    public function canTransitionTo(self $next): bool
    {
        return !($this === self::Done && $next === self::ToDo);
    }
}
