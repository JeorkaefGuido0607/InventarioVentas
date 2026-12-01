<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Services\AuthService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class AuthController extends BaseController
{
    public function login(Request $request, Response $response): Response
    {
        $sesion = $this->container->get(AuthService::class)->login($this->body($request));

        return $this->json($response, $sesion, 200);
    }

    public function perfil(Request $request, Response $response): Response
    {
        return $this->json($response, ['data' => AuthService::perfil($this->usuario($request))], 200);
    }
}
