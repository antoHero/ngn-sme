<?php

declare(strict_types=1);

namespace App\Domains\Sales\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSaleRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'id' => ['nullable', 'uuid'],       // offline-generated
            'customer_id' => ['nullable', 'uuid'],
            'pay_mode' => ['required', 'in:full,partial,credit'],
            'payment_method' => ['required', 'string'],
            'amount_paid' => ['nullable', 'numeric', 'min:0'],
            'note' => ['nullable', 'string', 'max:255'],
            'transacted_at' => ['nullable', 'date'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['nullable', 'uuid'],
            'items.*.name' => ['required', 'string'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.sell_unit' => ['required', 'string'],
            'items.*.stock_unit' => ['required', 'string'],
            'items.*.deducts_qty' => ['nullable', 'numeric'],
            'items.*.selling_price' => ['required', 'numeric', 'min:0'],
            'items.*.cost_price' => ['required', 'numeric', 'min:0'],
        ];
    }
}
