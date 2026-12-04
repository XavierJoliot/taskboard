<?php

namespace App\Dto;

use App\Enum\TaskStatus;

/**
 * Corps de PATCH /api/tasks/{id}/status : uniquement le nouveau statut.
 * Le typage en enum suffit comme validation : une valeur inconnue est rejetée (422) à la désérialisation.
 */
final class ChangeTaskStatusRequest
{
    public function __construct(
        public readonly TaskStatus $status,
    ) {}
}
