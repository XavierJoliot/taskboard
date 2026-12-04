<?php

namespace App\Controller;

use App\Entity\User;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

class MeController extends AbstractController
{
    // GET /api/me : qui suis-je ? (le front s'en sert pour afficher l'utilisateur connecté)
    #[Route('/api/me', name: 'api_me', methods: ['GET'])]
    public function me(#[CurrentUser] User $user): JsonResponse
    {
        // #[CurrentUser] : Symfony injecte l'utilisateur identifié par le token
        return $this->json($user, 200, [], ['groups' => ['user:read']]);
    }
}
