<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

/**
 * Données acceptées pour modifier un projet (PUT = remplacement complet : aujourd'hui, seul le nom).
 * Séparé de CreateProjectRequest pour que les deux puissent évoluer indépendamment.
 */
final class UpdateProjectRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 255)]
        public readonly string $name,
    ) {}
}
