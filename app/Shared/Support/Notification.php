<?php

declare(strict_types=1);

namespace App\Shared\Support;

use Illuminate\Http\RedirectResponse;

/**
 * Fluent flash-notification helper.
 *
 * Usage:
 *   return Notification::success('Product saved', 'Your stock has been updated.')->back();
 *   return Notification::error('Failed')->redirect(route('inventory.index'));
 */
final class Notification
{
    private function __construct(
        private readonly string $variant,
        private readonly string $title,
        private readonly ?string $description,
    ) {}

    public static function success(string $title, ?string $description = null): self
    {
        return new self('success', $title, $description);
    }

    public static function error(string $title, ?string $description = null): self
    {
        return new self('error', $title, $description);
    }

    public static function warning(string $title, ?string $description = null): self
    {
        return new self('warning', $title, $description);
    }

    public static function info(string $title, ?string $description = null): self
    {
        return new self('info', $title, $description);
    }

    /** Flash and redirect back. */
    public function back(): RedirectResponse
    {
        return back()->with('notification', $this->toArray());
    }

    /** Flash and redirect to a named route. */
    public function redirect(string $url): RedirectResponse
    {
        return redirect($url)->with('notification', $this->toArray());
    }

    /** @return array{variant: string, title: string, description: string|null} */
    public function toArray(): array
    {
        return [
            'variant' => $this->variant,
            'title' => $this->title,
            'description' => $this->description,
        ];
    }
}
