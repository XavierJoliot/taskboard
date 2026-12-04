<?php

namespace App\DataFixtures;

use App\Entity\Project;
use App\Entity\Task;
use App\Entity\User;
use App\Enum\TaskStatus;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class AppFixtures extends Fixture
{
    // Les fixtures sont un service : on injecte le hasher par le constructeur
    public function __construct(
        private readonly UserPasswordHasherInterface $hasher,
    ) {}

    public function load(ObjectManager $manager): void
    {
        // Deux utilisateurs, mot de passe "password" pour les deux
        $users = [];
        foreach (['xavier@test.com', 'autre@test.com'] as $email) {
            $user = new User();
            $user->setEmail($email);
            $user->setPassword($this->hasher->hashPassword($user, 'password'));
            $manager->persist($user);
            $users[$email] = $user;
        }

        $projects = [
            'App mobile' => [
                'owner' => 'xavier@test.com',
                'tasks' => [
                    ['title' => 'UX', 'priority' => 1, 'status' => TaskStatus::Done],
                    ['title' => 'UI', 'priority' => 3, 'status' => TaskStatus::InProgress, 'dueDate' => '+3 days'],
                    ['title' => 'Développement', 'priority' => 2],
                ],
            ],
            'Site web' => [
                'owner' => 'xavier@test.com',
                'tasks' => [
                    ['title' => 'Images', 'priority' => 1, 'status' => TaskStatus::Done],
                    ['title' => 'UI', 'priority' => 2, 'dueDate' => '+1 week'],
                    ['title' => 'Copywriting', 'priority' => 3, 'status' => TaskStatus::InProgress],
                ],
            ],
            'Refonte ERP' => [
                'owner' => 'autre@test.com',   // ce projet n'est PAS à Xavier : servira à tester le Voter
                'tasks' => [
                    ['title' => 'Dashboard', 'priority' => 1, 'dueDate' => '-2 days'],
                    ['title' => 'Migration', 'priority' => 2],
                    ['title' => 'Importation', 'priority' => 3, 'status' => TaskStatus::Done],
                ],
            ],
        ];

        foreach ($projects as $projectName => $projectData) {
            $project = new Project();
            $project->setName($projectName);
            $project->setOwner($users[$projectData['owner']]);
            $manager->persist($project);

            foreach ($projectData['tasks'] as $taskData) {
                $task = new Task();
                $task->setTitle($taskData['title']);
                $task->setPriority($taskData['priority']);
                $task->setStatus($taskData['status'] ?? TaskStatus::ToDo);

                if (isset($taskData['dueDate'])) {
                    $task->setDueDate(new \DateTimeImmutable($taskData['dueDate']));
                }

                $project->addTask($task);
                $manager->persist($task);
            }
        }

        $manager->flush();
    }
}
