<?php

declare(strict_types=1);

namespace App\Http;

use App\Models\User;
use InvalidArgumentException;

/**
 * Greets users by name.
 */
final class Greeter
{
    private const DEFAULT_NAME = 'world';

    public function __construct(private readonly array $users = []) {}

    public function greet(?string $name = null): string
    {
        $name ??= self::DEFAULT_NAME;
        if (trim($name) === '') {
            throw new InvalidArgumentException("Empty name");
        }
        return "Hello, {$name}!";
    }

    public function greetAll(): array
    {
        return array_map(fn (User $user) => $this->greet($user->name), $this->users);
    }
}

$greeter = new Greeter();
echo $greeter->greet('Ada'), PHP_EOL;
?>
<p>Rendered at <?= date('H:i') ?></p>
