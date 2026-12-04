<?php

namespace App\Exception;

use App\Enum\TaskStatus;

/**
 * Exception MÉTIER : elle ne connaît pas HTTP.
 * C'est l'ApiExceptionSubscriber qui la traduit en réponse 422.
 */
final class InvalidTaskTransitionException extends \DomainException
{
    public function __construct(TaskStatus $from, TaskStatus $to)
    {
        parent::__construct(sprintf(
            'Impossible de passer une tâche de « %s » à « %s ».',
            $from->label(),
            $to->label(),
        ));
    }
}
