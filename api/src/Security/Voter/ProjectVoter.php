<?php

namespace App\Security\Voter;

use App\Entity\Project;
use App\Entity\User;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Authorization\Voter\Voter;

/**
 * Répond à : « cet utilisateur peut-il voir / modifier CE projet ? »
 * Équivalent d'une Policy Laravel. Enregistré automatiquement (autoconfigure).
 *
 * @extends Voter<string, Project>
 */
final class ProjectVoter extends Voter
{
    // Des constantes plutôt que des strings partout : pas de faute de frappe possible
    public const VIEW = 'PROJECT_VIEW';
    public const EDIT = 'PROJECT_EDIT';

    // Suis-je concerné ? Seulement pour ces deux actions, et seulement sur un Project
    protected function supports(string $attribute, mixed $subject): bool
    {
        return in_array($attribute, [self::VIEW, self::EDIT], true)
            && $subject instanceof Project;
    }

    // La décision
    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token): bool
    {
        $user = $token->getUser();

        // Pas connecté → refusé
        if (!$user instanceof User) {
            return false;
        }

        /** @var Project $subject */
        return match ($attribute) {
            // Aujourd'hui, même règle pour les deux. Demain : VIEW pourrait aussi
            // autoriser les membres d'une équipe, et EDIT rester réservé au propriétaire.
            self::VIEW, self::EDIT => $subject->getOwner() === $user,
            default => false,
        };
    }
}
