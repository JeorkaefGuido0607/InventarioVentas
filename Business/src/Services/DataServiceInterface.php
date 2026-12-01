<?php
declare(strict_types=1);

namespace App\Services;

use Psr\Http\Message\ResponseInterface;

interface DataServiceInterface
{
    public function get(string $path, array $query = []): ResponseInterface;

    public function post(string $path, string $body): ResponseInterface;

    public function put(string $path, string $body): ResponseInterface;

    public function delete(string $path, array $query = []): ResponseInterface;
}
