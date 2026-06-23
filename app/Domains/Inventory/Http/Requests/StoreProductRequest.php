<?php

declare(strict_types=1);

namespace App\Domains\Inventory\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'id'   => ['nullable', 'string', 'max:36'],
            'name' => ['required', 'string', 'max:120'],
            'unit' => ['required', 'string', 'max:30'],
            'cost_price' => ['required', 'numeric', 'min:0'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'quantity' => ['nullable', 'numeric', 'min:0'],
            'low_stock_threshold' => ['nullable', 'integer', 'min:0'],
            'emoji' => ['nullable', 'string', 'max:10'],
            'barcode' => ['nullable', 'string', 'max:60'],
            'sub_unit' => ['nullable', 'array'],
            'sub_unit.name' => ['required_with:sub_unit', 'string', 'max:30'],
            'sub_unit.ratio' => ['required_with:sub_unit', 'integer', 'min:1'],
            'sub_unit.selling_price' => ['required_with:sub_unit', 'numeric', 'min:0'],
        ];
    }
}
