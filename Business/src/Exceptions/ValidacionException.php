<?php
declare(strict_types=1);

namespace App\Exceptions;

final class ValidacionException extends ApiException
{
    public function __construct(private array $errores, int $status = 422)
    {
        parent::__construct($status, ['errores' => $errores]);
    }

    public function getErrores(): array
    {
        return $this->errores;
    }
}
