<?php

namespace App\Dto;

use App\Enum\TaskStatus;
use Symfony\Component\Validator\Constraints as Assert;

final class CreateTaskRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 255)]
        public readonly string $title,

        #[Assert\Length(max: 1000)]
        public readonly ?string $description = null,

        #[Assert\Range(min: 1, max: 3)]
        public readonly int $priority = 2,

        public readonly TaskStatus $status = TaskStatus::ToDo,

        public readonly ?\DateTimeImmutable $dueDate = null,
    ) {}
}
