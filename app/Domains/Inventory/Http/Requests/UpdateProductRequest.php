<?php

declare(strict_types=1);

namespace App\Domains\Inventory\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:120'],
            'unit' => ['sometimes', 'string', 'max:30'],
            'cost_price' => ['sometimes', 'numeric', 'min:0'],
            'selling_price' => ['sometimes', 'numeric', 'min:0'],
            'quantity_delta' => ['nullable', 'numeric'],   // delta, not absolute
            'low_stock_threshold' => ['nullable', 'integer', 'min:0'],
            'emoji' => ['nullable', 'string', 'max:10'],
            'barcode' => ['nullable', 'string', 'max:60'],
            'sub_unit' => ['nullable', 'array'],
            'sub_unit.name' => ['nullable', 'string', 'max:30'],
            'sub_unit.ratio' => ['required_with:sub_unit.name', 'integer', 'min:1'],
            'sub_unit.selling_price' => ['required_with:sub_unit.name', 'numeric', 'min:0'],
        ];
    }
}
