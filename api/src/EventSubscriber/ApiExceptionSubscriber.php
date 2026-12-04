<?php

namespace App\EventSubscriber;

use App\Exception\InvalidTaskTransitionException;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\Validator\Exception\ValidationFailedException;

/**
 * Transforme toute exception levée sur /api en réponse JSON uniforme :
 * { "error": { "code": 404, "message": "..." } }
 */
final class ApiExceptionSubscriber implements EventSubscriberInterface
{
    public function __construct(
        // true en dev, false en prod : on n'affiche le détail des bugs qu'en dev
        #[Autowire('%kernel.debug%')]
        private readonly bool $debug,
    ) {}

    public static function getSubscribedEvents(): array
    {
        // Priorité -10 : APRÈS le log de l'erreur par Symfony (priorité 0),
        // AVANT sa page d'erreur HTML (priorité -128).
        return [KernelEvents::EXCEPTION => ['onKernelException', -10]];
    }

    public function onKernelException(ExceptionEvent $event): void
    {
        // On ne touche qu'aux routes de l'API
        if (!str_starts_with($event->getRequest()->getPathInfo(), '/api')) {
            return;
        }

        $exception = $event->getThrowable();
        $previous = $exception->getPrevious();

        // 1. Validation échouée (MapRequestPayload) → 422 avec le détail par champ
        if ($previous instanceof ValidationFailedException) {
            $status = Response::HTTP_UNPROCESSABLE_ENTITY;
            $error = ['message' => 'Les données envoyées sont invalides.', 'violations' => []];

            foreach ($previous->getViolations() as $violation) {
                $error['violations'][] = [
                    'field' => $violation->getPropertyPath(),
                    'message' => $violation->getMessage(),
                ];
            }
        }
        // 2. Règle métier violée → 422
        elseif ($exception instanceof InvalidTaskTransitionException) {
            $status = Response::HTTP_UNPROCESSABLE_ENTITY;
            $error = ['message' => $exception->getMessage()];
        }
        // 3. Erreur HTTP (404, 405, 400…) → on garde son code
        elseif ($exception instanceof HttpExceptionInterface) {
            $status = $exception->getStatusCode();
            // Le message par défaut d'une 404 Doctrine révèle le nom de nos classes : on le remplace
            $message = $status === Response::HTTP_NOT_FOUND
                ? 'Ressource introuvable.'
                : ($exception->getMessage() ?: Response::$statusTexts[$status]);
            $error = ['message' => $message];
        }
        // 4. Tout le reste = un bug → 500, sans aucun détail en prod (fuite d'informations)
        else {
            $status = Response::HTTP_INTERNAL_SERVER_ERROR;
            $error = ['message' => $this->debug ? $exception->getMessage() : 'Erreur interne du serveur.'];
        }

        // setResponse() arrête la propagation : la page HTML de Symfony n'est pas générée
        $event->setResponse(new JsonResponse(['error' => ['code' => $status] + $error], $status));
    }
}
