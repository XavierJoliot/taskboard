<?php

namespace App\Controller;

use App\Dto\ChangeTaskStatusRequest;
use App\Dto\UpdateTaskRequest;
use App\Entity\Task;
use App\Security\Voter\ProjectVoter;
use App\Service\TaskService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/tasks')]
class TaskController extends AbstractController
{
    #[Route('/{id}', name: 'task_show', methods: ['GET'], requirements: ['id' => '\d+'])]
    public function show(Task $task): JsonResponse
    {
        // Lève une 403 si le Voter refuse
        $this->denyAccessUnlessGranted(ProjectVoter::VIEW, $task->getProject());

        return $this->json($task, Response::HTTP_OK, [], ['groups' => ['task:read']]);
    }

    #[Route('/{id}', name: 'task_update', methods: ['PUT'], requirements: ['id' => '\d+'])]
    public function update(
        Task $task,
        #[MapRequestPayload] UpdateTaskRequest $dto,
        TaskService $taskService,
    ): JsonResponse {
        $this->denyAccessUnlessGranted(ProjectVoter::EDIT, $task->getProject());

        $taskService->update($task, $dto);

        return $this->json($task, Response::HTTP_OK, [], ['groups' => ['task:read']]);
    }

    // PATCH = modification PARTIELLE : seul le statut change (utilisé par le drag & drop du kanban)
    #[Route('/{id}/status', name: 'task_change_status', methods: ['PATCH'], requirements: ['id' => '\d+'])]
    public function changeStatus(
        Task $task,
        #[MapRequestPayload] ChangeTaskStatusRequest $dto,
        TaskService $taskService,
    ): JsonResponse {
        $this->denyAccessUnlessGranted(ProjectVoter::EDIT, $task->getProject());

        $taskService->changeStatus($task, $dto->status);

        return $this->json($task, Response::HTTP_OK, [], ['groups' => ['task:read']]);
    }

    #[Route('/{id}', name: 'task_delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    public function delete(Task $task, TaskService $taskService): Response
    {
        $this->denyAccessUnlessGranted(ProjectVoter::EDIT, $task->getProject());

        $taskService->delete($task);

        return new Response(null, Response::HTTP_NO_CONTENT);
    }
}
