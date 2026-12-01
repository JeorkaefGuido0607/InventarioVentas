<?php
declare(strict_types=1);

namespace App\Services;

use Psr\Http\Message\ResponseInterface;

final class ApiResult
{
    public function __construct(
        public readonly int $status,
        public readonly array $body
    ) {}

    public static function desde(ResponseInterface $response): self
    {
        $body = json_decode((string) $response->getBody(), true);

        if (!is_array($body)) {
            return new self(502, ['error' => 'Respuesta inválida del servicio de datos.']);
        }

        if (isset($body['errors']) && !isset($body['errores'])) {
            $body['errores'] = $body['errors'];
            unset($body['errors']);
        }

        return new self($response->getStatusCode(), $body);
    }

    public function exitoso(): bool
    {
        return $this->status >= 200 && $this->status < 300;
    }

    public function data(): array
    {
        $data = $this->body['data'] ?? [];
        return is_array($data) ? $data : [];
    }
}
