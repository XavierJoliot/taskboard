<?php

namespace App\Controller;

use App\Dto\CreateProjectRequest;
use App\Dto\CreateTaskRequest;
use App\Dto\UpdateProjectRequest;
use App\Entity\Project;
use App\Entity\User;
use App\Enum\TaskStatus;
use App\Repository\ProjectRepository;
use App\Repository\TaskRepository;
use App\Security\Voter\ProjectVoter;
use App\Service\ProjectService;
use App\Service\TaskService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryParameter;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/projects')]
class ProjectController extends AbstractController
{
    // Une LISTE se filtre dans la requête (pas avec le Voter) : seulement mes projets
    #[Route('', name: 'project_list', methods: ['GET'])]
    public function list(ProjectRepository $projectRepository): JsonResponse
    {
        $projects = $projectRepository->findBy(['owner' => $this->getUser()]);

        return $this->json($projects, Response::HTTP_OK, [], ['groups' => ['project:list']]);
    }

    // Pas de Voter ici : tout utilisateur connecté peut créer un projet, dont il devient propriétaire
    #[Route('', name: 'project_create', methods: ['POST'])]
    public function create(
        #[MapRequestPayload] CreateProjectRequest $dto,
        #[CurrentUser] User $user,
        ProjectService $projectService,
    ): JsonResponse {
        $project = $projectService->create($user, $dto);

        return $this->json($project, Response::HTTP_CREATED, [], ['groups' => ['project:list']]);
    }

    // #[IsGranted] : le Voter est consulté AVANT d'entrer dans la méthode.
    // 'project' = le nom de l'argument $project ci-dessous
    #[Route('/{id}', name: 'project_show', methods: ['GET'], requirements: ['id' => '\d+'])]
    #[IsGranted(ProjectVoter::VIEW, 'project')]
    public function show(Project $project): JsonResponse
    {
        return $this->json($project, Response::HTTP_OK, [], ['groups' => ['project:read', 'task:read']]);
    }

    #[Route('/{id}', name: 'project_update', methods: ['PUT'], requirements: ['id' => '\d+'])]
    #[IsGranted(ProjectVoter::EDIT, 'project')]
    public function update(
        Project $project,
        #[MapRequestPayload] UpdateProjectRequest $dto,
        ProjectService $projectService,
    ): JsonResponse {
        $projectService->rename($project, $dto);

        return $this->json($project, Response::HTTP_OK, [], ['groups' => ['project:list']]);
    }

    #[Route('/{id}', name: 'project_delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    #[IsGranted(ProjectVoter::EDIT, 'project')]
    public function delete(Project $project, ProjectService $projectService): Response
    {
        $projectService->delete($project);

        // 204 No Content : succès, rien à renvoyer
        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    #[Route('/{id}/tasks', name: 'project_task_list', methods: ['GET'], requirements: ['id' => '\d+'])]
    #[IsGranted(ProjectVoter::VIEW, 'project')]
    public function listTasks(
        Project $project,
        TaskRepository $taskRepository,
        #[MapQueryParameter] ?string $status = null,
        #[MapQueryParameter] int $page = 1,
        #[MapQueryParameter] int $limit = 10,
    ): JsonResponse {
        $statusFilter = null;
        if ($status !== null) {
            $statusFilter = TaskStatus::tryFrom($status)
                ?? throw new BadRequestHttpException(sprintf('Statut inconnu : "%s".', $status));
        }

        $page = max(1, $page);
        $limit = min(50, max(1, $limit));

        $paginator = $taskRepository->findByProjectPaginated($project, $statusFilter, $page, $limit);
        $total = count($paginator);

        return $this->json([
            'items' => iterator_to_array($paginator),
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
            'pages' => (int) ceil($total / $limit),
        ], Response::HTTP_OK, [], ['groups' => ['task:read']]);
    }

    #[Route('/{id}/tasks', name: 'project_task_create', methods: ['POST'], requirements: ['id' => '\d+'])]
    #[IsGranted(ProjectVoter::EDIT, 'project')]
    public function createTask(
        Project $project,
        #[MapRequestPayload] CreateTaskRequest $dto,
        TaskService $taskService,
    ): JsonResponse {
        $task = $taskService->create($project, $dto);

        return $this->json($task, Response::HTTP_CREATED, [], ['groups' => ['task:read']]);
    }
}
