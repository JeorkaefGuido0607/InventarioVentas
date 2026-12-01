<?php
declare (strict_types=1);

namespace App\Validators;

abstract class BaseValidator {
    abstract protected function reglas(): array;

    protected function opcionales(): array {
        return [];
    }

    public function validate (array $data, bool $parcial = false): array {
        $errores =[];
        $opcionales = $this->opcionales();

        foreach ($this->reglas() as $campo => $config) {
            if ($parcial && !array_key_exists($campo, $data))
                continue;
            $valor =$data[$campo] ?? null;
            $regla = $config['regla'];
            $mensaje = $config['mensaje'];
            if(in_array($campo, $opcionales, true) && ($valor === null || $valor === ""))
                continue;
            if($regla->validate($valor)->hasFailed()){
                $errores [$campo] = $mensaje;
            }
        }
        return $errores;
    }
}
