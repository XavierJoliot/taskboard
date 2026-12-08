<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

/**
 * Données acceptées pour créer un projet.
 * Le propriétaire n'est PAS dans le body : c'est l'utilisateur connecté (impossible à usurper).
 */
final class CreateProjectRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 255)]
        public readonly string $name,
    ) {}
}
