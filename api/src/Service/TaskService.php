<?php

namespace App\Service;

use App\Dto\CreateTaskRequest;
use App\Dto\UpdateTaskRequest;
use App\Entity\Project;
use App\Entity\Task;
use App\Enum\TaskStatus;
use App\Exception\InvalidTaskTransitionException;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Toute la logique d'écriture des tâches.
 * Les controllers ne font plus que : recevoir → déléguer ici → répondre.
 */
final class TaskService
{
    // Injection par le CONSTRUCTEUR : c'est la norme dans un service.
    // (Dans un controller, on peut aussi injecter directement dans la méthode.)
    public function __construct(
        private readonly EntityManagerInterface $em,
    ) {}

    public function create(Project $project, CreateTaskRequest $dto): Task
    {
        $task = (new Task())
            ->setTitle($dto->title)
            ->setDescription($dto->description)
            ->setPriority($dto->priority)
            ->setStatus($dto->status)
            ->setDueDate($dto->dueDate);

        $project->addTask($task);
        $this->em->persist($task);
        $this->em->flush();

        return $task;
    }

    public function update(Task $task, UpdateTaskRequest $dto): Task
    {
        // La règle métier est vérifiée AVANT de toucher à l'entité
        $this->assertCanTransition($task, $dto->status);

        $task
            ->setTitle($dto->title)
            ->setDescription($dto->description)
            ->setPriority($dto->priority)
            ->setStatus($dto->status)
            ->setDueDate($dto->dueDate);

        // Pas de persist() : la tâche est déjà suivie par Doctrine
        $this->em->flush();

        return $task;
    }

    /**
     * Changement de statut seul (drag & drop du kanban) : même règle métier que update().
     */
    public function changeStatus(Task $task, TaskStatus $status): Task
    {
        $this->assertCanTransition($task, $status);

        $task->setStatus($status);
        $this->em->flush();

        return $task;
    }

    public function delete(Task $task): void
    {
        $this->em->remove($task);
        $this->em->flush();
    }

    /**
     * Règle métier partagée par update() et changeStatus() : un seul endroit à maintenir.
     * L'exception est traduite en 422 par l'ApiExceptionSubscriber.
     */
    private function assertCanTransition(Task $task, TaskStatus $next): void
    {
        if (!$task->getStatus()->canTransitionTo($next)) {
            throw new InvalidTaskTransitionException($task->getStatus(), $next);
        }
    }
}
