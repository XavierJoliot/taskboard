<?php

namespace App\Service;

use App\Dto\CreateProjectRequest;
use App\Dto\UpdateProjectRequest;
use App\Entity\Project;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Toute la logique d'écriture des projets (même rôle que TaskService pour les tâches).
 * Les controllers ne font plus que : recevoir → déléguer ici → répondre.
 */
final class ProjectService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
    ) {}

    public function create(User $owner, CreateProjectRequest $dto): Project
    {
        $project = (new Project())
            ->setName($dto->name)
            ->setOwner($owner);

        $this->em->persist($project);
        $this->em->flush();

        return $project;
    }

    public function rename(Project $project, UpdateProjectRequest $dto): Project
    {
        $project->setName($dto->name);

        // Pas de persist() : le projet est déjà suivi par Doctrine.
        // Le callback #[ORM\PreUpdate] de Project met à jour updatedAt automatiquement.
        $this->em->flush();

        return $project;
    }

    public function delete(Project $project): void
    {
        // Les tâches partent avec le projet : orphanRemoval: true sur Project::$tasks
        // implique un cascade remove côté Doctrine (DELETE des tâches, puis du projet).
        $this->em->remove($project);
        $this->em->flush();
    }
}
