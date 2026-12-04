<?php

namespace App\Repository;

use App\Entity\Project;
use App\Entity\Task;
use App\Enum\TaskStatus;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\ORM\Tools\Pagination\Paginator;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Task>
 */
class TaskRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Task::class);
    }

    /**
     * Tâches d'un projet, filtrables par statut, triées par priorité, paginées.
     */
    public function findByProjectPaginated(Project $project, ?TaskStatus $status, int $page, int $limit): Paginator
    {
        // 't' est l'alias de Task dans la requête (comme "FROM task t" en SQL)
        $qb = $this->createQueryBuilder('t')
            ->andWhere('t.project = :project')
            ->setParameter('project', $project)   // TOUJOURS des paramètres : jamais de concaténation (injection SQL)
            ->orderBy('t.priority', 'ASC')
            ->addOrderBy('t.id', 'ASC')
            ->setFirstResult(($page - 1) * $limit) // OFFSET
            ->setMaxResults($limit);               // LIMIT

        // Filtre ajouté seulement s'il est demandé : le QueryBuilder se construit morceau par morceau
        if ($status !== null) {
            $qb->andWhere('t.status = :status')
                ->setParameter('status', $status);
        }

        // Le Paginator donne les résultats de la page ET le nombre total (via count())
        return new Paginator($qb);
    }
}
