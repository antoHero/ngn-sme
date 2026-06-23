<?php

declare(strict_types=1);

namespace App\Domains\CRM\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Override;

class StoreCustomerRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:120'],
            'address' => ['nullable', 'string', 'max:100'],
        ];
    }

    #[Override]
    public function messages()
    {
        return [
            'name.required' => 'Please provide the name of the customer',
            'name.max' => 'The name of the customer should not be longer than 100 characters',
            'phone.required' => 'Please provide the phone number of the customer',
            'phone.max' => 'The phone number should not be longer than 20 characters',
            'email.email' => 'Please enter a valid email address',
            'email.max' => 'The email should not be longer than 120 characters',
            'address.max' => 'The address should not be longer than 100 characters',
        ];
    }
}
