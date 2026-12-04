<?php

namespace App\Dto;

use App\Enum\TaskStatus;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Données acceptées pour modifier une tâche (PUT = remplacement complet).
 * Volontairement séparé de CreateTaskRequest : les règles de modification
 * pourront évoluer indépendamment (ex. : interdire certains changements de statut).
 */
final class UpdateTaskRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 255)]
        public readonly string $title,

        public readonly TaskStatus $status,

        #[Assert\Range(min: 1, max: 3)]
        public readonly int $priority,

        #[Assert\Length(max: 1000)]
        public readonly ?string $description = null,

        public readonly ?\DateTimeImmutable $dueDate = null,
    ) {}
}
